import { eq } from "drizzle-orm";
import type { Db } from "./client";
import { business, card, outlet, staff } from "./schema";

export const DEMO_SLUG = "test-cafe";

/** The test cafe, for tests and the dev-only tools. Made the first time it's asked for. Never used by real setup. */
export async function ensureTestCafe(db: Db) {
  const [found] = await db.select({ businessId: card.businessId }).from(card).where(eq(card.slug, DEMO_SLUG));
  if (found) return found.businessId;
  return db.transaction(async (tx) => {
    const [cafe] = await tx.insert(business).values({ name: "Test Cafe" }).returning();
    const businessId = cafe!.id;
    await tx.insert(outlet).values({ businessId, name: "Adyar", lat: 13.0067, lng: 80.2574, address: "Adyar, Chennai" });
    await tx.insert(staff).values({ businessId, name: "Test staff", role: "owner" });
    await tx.insert(card).values({
      businessId,
      slug: DEMO_SLUG,
      title: "Test Cafe stamp card",
      brandColour: "#d21f3c",
      textColour: "#ffffff",
      rewardText: "Free filter coffee",
    });
    return businessId;
  });
}
