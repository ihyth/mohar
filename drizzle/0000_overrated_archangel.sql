CREATE TYPE "public"."pass_state" AS ENUM('invited', 'active', 'full', 'removed');--> statement-breakpoint
CREATE TYPE "public"."staff_role" AS ENUM('owner', 'staff');--> statement-breakpoint
CREATE TYPE "public"."visit_kind" AS ENUM('stamp', 'redeem');--> statement-breakpoint
CREATE TYPE "public"."wallet_provider" AS ENUM('apple', 'google');--> statement-breakpoint
CREATE TABLE "apple_device" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"device_library_id" text NOT NULL,
	"push_token" text NOT NULL,
	CONSTRAINT "apple_device_device_library_id_unique" UNIQUE("device_library_id")
);
--> statement-breakpoint
CREATE TABLE "apple_registration" (
	"device_id" uuid NOT NULL,
	"pass_id" uuid NOT NULL,
	CONSTRAINT "apple_registration_device_id_pass_id_pk" PRIMARY KEY("device_id","pass_id")
);
--> statement-breakpoint
CREATE TABLE "business" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"logo_url" text,
	"plan" text DEFAULT 'pilot' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "card" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"business_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"brand_colour" text NOT NULL,
	"text_colour" text NOT NULL,
	"stamp_count" integer DEFAULT 8 NOT NULL,
	"reward_text" text NOT NULL,
	"cooldown_hours" integer DEFAULT 4 NOT NULL,
	"icon" text DEFAULT 'cup' NOT NULL,
	CONSTRAINT "card_slug_unique" UNIQUE("slug"),
	CONSTRAINT "card_stamp_count" CHECK ("card"."stamp_count" in (6, 8, 10)),
	CONSTRAINT "card_cooldown_hours" CHECK ("card"."cooldown_hours" between 1 and 24)
);
--> statement-breakpoint
CREATE TABLE "consent_log" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pass_id" uuid NOT NULL,
	"notice_version" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "invite" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"card_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"event_name" text NOT NULL,
	"starts_at" timestamp with time zone NOT NULL,
	"venue_outlet_id" uuid NOT NULL,
	CONSTRAINT "invite_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "outlet" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"business_id" uuid NOT NULL,
	"name" text NOT NULL,
	"lat" double precision NOT NULL,
	"lng" double precision NOT NULL,
	"address" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pass" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"serial" text NOT NULL,
	"card_id" uuid NOT NULL,
	"invite_id" uuid,
	"state" "pass_state" DEFAULT 'active' NOT NULL,
	"stamps" integer DEFAULT 0 NOT NULL,
	"cycles" integer DEFAULT 0 NOT NULL,
	"auth_token" text NOT NULL,
	"google_object_id" text,
	"guest_name" text,
	"guest_phone" text,
	"last_stamp_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "pass_serial_unique" UNIQUE("serial"),
	CONSTRAINT "pass_google_object_id_unique" UNIQUE("google_object_id"),
	CONSTRAINT "pass_serial_length" CHECK (length("pass"."serial") = 22),
	CONSTRAINT "pass_stamps_range" CHECK ("pass"."stamps" between 0 and 10),
	CONSTRAINT "pass_cycles_range" CHECK ("pass"."cycles" >= 0)
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"token_hash" text NOT NULL,
	"staff_id" uuid NOT NULL,
	"outlet_id" uuid,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "session_token_hash_unique" UNIQUE("token_hash")
);
--> statement-breakpoint
CREATE TABLE "staff" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"business_id" uuid NOT NULL,
	"name" text NOT NULL,
	"role" "staff_role" NOT NULL,
	"email" text,
	"phone" text
);
--> statement-breakpoint
CREATE TABLE "visit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pass_id" uuid NOT NULL,
	"staff_id" uuid NOT NULL,
	"outlet_id" uuid NOT NULL,
	"kind" "visit_kind" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "wallet_update" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pass_id" uuid NOT NULL,
	"provider" "wallet_provider" NOT NULL,
	"attempts" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"done_at" timestamp with time zone,
	"last_error" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "apple_registration" ADD CONSTRAINT "apple_registration_device_id_apple_device_id_fk" FOREIGN KEY ("device_id") REFERENCES "public"."apple_device"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "apple_registration" ADD CONSTRAINT "apple_registration_pass_id_pass_id_fk" FOREIGN KEY ("pass_id") REFERENCES "public"."pass"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "card" ADD CONSTRAINT "card_business_id_business_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."business"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "consent_log" ADD CONSTRAINT "consent_log_pass_id_pass_id_fk" FOREIGN KEY ("pass_id") REFERENCES "public"."pass"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invite" ADD CONSTRAINT "invite_card_id_card_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."card"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "invite" ADD CONSTRAINT "invite_venue_outlet_id_outlet_id_fk" FOREIGN KEY ("venue_outlet_id") REFERENCES "public"."outlet"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "outlet" ADD CONSTRAINT "outlet_business_id_business_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."business"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pass" ADD CONSTRAINT "pass_card_id_card_id_fk" FOREIGN KEY ("card_id") REFERENCES "public"."card"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "pass" ADD CONSTRAINT "pass_invite_id_invite_id_fk" FOREIGN KEY ("invite_id") REFERENCES "public"."invite"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_staff_id_staff_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_outlet_id_outlet_id_fk" FOREIGN KEY ("outlet_id") REFERENCES "public"."outlet"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staff" ADD CONSTRAINT "staff_business_id_business_id_fk" FOREIGN KEY ("business_id") REFERENCES "public"."business"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visit" ADD CONSTRAINT "visit_pass_id_pass_id_fk" FOREIGN KEY ("pass_id") REFERENCES "public"."pass"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visit" ADD CONSTRAINT "visit_staff_id_staff_id_fk" FOREIGN KEY ("staff_id") REFERENCES "public"."staff"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "visit" ADD CONSTRAINT "visit_outlet_id_outlet_id_fk" FOREIGN KEY ("outlet_id") REFERENCES "public"."outlet"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wallet_update" ADD CONSTRAINT "wallet_update_pass_id_pass_id_fk" FOREIGN KEY ("pass_id") REFERENCES "public"."pass"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "apple_registration_pass_idx" ON "apple_registration" USING btree ("pass_id");--> statement-breakpoint
CREATE INDEX "card_business_idx" ON "card" USING btree ("business_id");--> statement-breakpoint
CREATE INDEX "consent_log_pass_idx" ON "consent_log" USING btree ("pass_id");--> statement-breakpoint
CREATE INDEX "invite_card_idx" ON "invite" USING btree ("card_id");--> statement-breakpoint
CREATE INDEX "outlet_business_idx" ON "outlet" USING btree ("business_id");--> statement-breakpoint
CREATE INDEX "pass_card_idx" ON "pass" USING btree ("card_id");--> statement-breakpoint
CREATE INDEX "session_staff_idx" ON "session" USING btree ("staff_id");--> statement-breakpoint
CREATE UNIQUE INDEX "staff_business_email_idx" ON "staff" USING btree ("business_id","email");--> statement-breakpoint
CREATE UNIQUE INDEX "staff_business_phone_idx" ON "staff" USING btree ("business_id","phone");--> statement-breakpoint
CREATE INDEX "visit_pass_idx" ON "visit" USING btree ("pass_id","created_at");--> statement-breakpoint
CREATE INDEX "visit_outlet_idx" ON "visit" USING btree ("outlet_id","created_at");--> statement-breakpoint
CREATE INDEX "wallet_update_due_idx" ON "wallet_update" USING btree ("next_attempt_at") WHERE "wallet_update"."done_at" is null;