import { sql } from "drizzle-orm";
import {
  check,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid().primaryKey().defaultRandom();
const time = (name: string) => timestamp(name, { withTimezone: true });
const createdAt = () => time("created_at").notNull().defaultNow();

export const staffRole = pgEnum("staff_role", ["owner", "staff"]);
// "redeemed" in the spec is momentary (full -> active), so it is never stored.
export const passState = pgEnum("pass_state", ["invited", "active", "full", "removed"]);
export const visitKind = pgEnum("visit_kind", ["stamp", "redeem"]);
export const walletProvider = pgEnum("wallet_provider", ["apple", "google"]);

export const business = pgTable("business", {
  id: id(),
  name: text().notNull(),
  logoUrl: text("logo_url"),
  plan: text().notNull().default("pilot"),
  createdAt: createdAt(),
});

export const outlet = pgTable(
  "outlet",
  {
    id: id(),
    businessId: uuid("business_id").notNull().references(() => business.id, { onDelete: "cascade" }),
    name: text().notNull(),
    lat: doublePrecision().notNull(),
    lng: doublePrecision().notNull(),
    address: text().notNull(),
  },
  (t) => [index("outlet_business_idx").on(t.businessId)],
);

// Pilot sign-in: owners use email, staff join by a one-time link. Phone OTP comes later.
export const staff = pgTable(
  "staff",
  {
    id: id(),
    businessId: uuid("business_id").notNull().references(() => business.id, { onDelete: "cascade" }),
    name: text().notNull(),
    role: staffRole().notNull(),
    email: text(),
    phone: text(),
    /** Set instead of deleting, so the audit log keeps who stamped. */
    removedAt: time("removed_at"),
  },
  (t) => [
    uniqueIndex("staff_business_email_idx").on(t.businessId, t.email),
    uniqueIndex("staff_business_phone_idx").on(t.businessId, t.phone),
  ],
);

/** One-time join links. Only a hash is stored. */
export const staffInvite = pgTable(
  "staff_invite",
  {
    id: id(),
    tokenHash: text("token_hash").notNull().unique(),
    staffId: uuid("staff_id").notNull().references(() => staff.id, { onDelete: "cascade" }),
    expiresAt: time("expires_at").notNull(),
    usedAt: time("used_at"),
    createdAt: createdAt(),
  },
  (t) => [index("staff_invite_staff_idx").on(t.staffId)],
);

export const session = pgTable(
  "session",
  {
    id: id(),
    /** Hash of the cookie value. The raw token is never stored. */
    tokenHash: text("token_hash").notNull().unique(),
    staffId: uuid("staff_id").notNull().references(() => staff.id, { onDelete: "cascade" }),
    /** Where this person is stamping today. Owners may have none. */
    outletId: uuid("outlet_id").references(() => outlet.id, { onDelete: "set null" }),
    expiresAt: time("expires_at").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("session_staff_idx").on(t.staffId)],
);

export const card = pgTable(
  "card",
  {
    id: id(),
    businessId: uuid("business_id").notNull().references(() => business.id, { onDelete: "cascade" }),
    slug: text().notNull().unique(),
    title: text().notNull(),
    brandColour: text("brand_colour").notNull(),
    textColour: text("text_colour").notNull(),
    stampCount: integer("stamp_count").notNull().default(8),
    rewardText: text("reward_text").notNull(),
    cooldownHours: integer("cooldown_hours").notNull().default(4),
    icon: text().notNull().default("cup"),
  },
  (t) => [
    index("card_business_idx").on(t.businessId),
    check("card_stamp_count", sql`${t.stampCount} in (6, 8, 10)`),
    check("card_cooldown_hours", sql`${t.cooldownHours} between 1 and 24`),
  ],
);

export const invite = pgTable(
  "invite",
  {
    id: id(),
    cardId: uuid("card_id").notNull().references(() => card.id, { onDelete: "cascade" }),
    slug: text().notNull().unique(),
    eventName: text("event_name").notNull(),
    startsAt: time("starts_at").notNull(),
    venueOutletId: uuid("venue_outlet_id").notNull().references(() => outlet.id),
  },
  (t) => [index("invite_card_idx").on(t.cardId)],
);

export const pass = pgTable(
  "pass",
  {
    id: id(),
    /** Random 22-char id. This is all the QR code holds. */
    serial: text().notNull().unique(),
    cardId: uuid("card_id").notNull().references(() => card.id, { onDelete: "cascade" }),
    inviteId: uuid("invite_id").references(() => invite.id, { onDelete: "set null" }),
    state: passState().notNull().default("active"),
    stamps: integer().notNull().default(0),
    cycles: integer().notNull().default(0),
    authToken: text("auth_token").notNull(),
    googleObjectId: text("google_object_id").unique(),
    guestName: text("guest_name"),
    guestPhone: text("guest_phone"),
    lastStampAt: time("last_stamp_at"),
    createdAt: createdAt(),
    updatedAt: time("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("pass_card_idx").on(t.cardId),
    check("pass_serial_length", sql`length(${t.serial}) = 22`),
    check("pass_stamps_range", sql`${t.stamps} between 0 and 10`),
    check("pass_cycles_range", sql`${t.cycles} >= 0`),
  ],
);

/** Audit log: one row per stamp or redemption. */
export const visit = pgTable(
  "visit",
  {
    id: id(),
    passId: uuid("pass_id").notNull().references(() => pass.id, { onDelete: "cascade" }),
    staffId: uuid("staff_id").notNull().references(() => staff.id),
    outletId: uuid("outlet_id").notNull().references(() => outlet.id),
    kind: visitKind().notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    index("visit_pass_idx").on(t.passId, t.createdAt),
    index("visit_outlet_idx").on(t.outletId, t.createdAt),
  ],
);

/** Retry queue. Written in the same transaction as the stamp, so no update is lost. */
export const walletUpdate = pgTable(
  "wallet_update",
  {
    id: id(),
    passId: uuid("pass_id").notNull().references(() => pass.id, { onDelete: "cascade" }),
    provider: walletProvider().notNull(),
    attempts: integer().notNull().default(0),
    nextAttemptAt: time("next_attempt_at").notNull().defaultNow(),
    doneAt: time("done_at"),
    lastError: text("last_error"),
    createdAt: createdAt(),
  },
  (t) => [index("wallet_update_due_idx").on(t.nextAttemptAt).where(sql`${t.doneAt} is null`)],
);

export const appleDevice = pgTable("apple_device", {
  id: id(),
  deviceLibraryId: text("device_library_id").notNull().unique(),
  pushToken: text("push_token").notNull(),
});

export const appleRegistration = pgTable(
  "apple_registration",
  {
    deviceId: uuid("device_id").notNull().references(() => appleDevice.id, { onDelete: "cascade" }),
    passId: uuid("pass_id").notNull().references(() => pass.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.deviceId, t.passId] }), index("apple_registration_pass_idx").on(t.passId)],
);

export const consentLog = pgTable(
  "consent_log",
  {
    id: id(),
    passId: uuid("pass_id").notNull().references(() => pass.id, { onDelete: "cascade" }),
    noticeVersion: text("notice_version").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("consent_log_pass_idx").on(t.passId)],
);
