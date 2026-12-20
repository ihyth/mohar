import type { Db } from "./client";
import { business, card, outlet, staff } from "./schema";

export const DEMO_SLUG = "test-cafe";

/** One test cafe for local use. Does nothing if any cafe exists. */
export async function seed(db: Db) {
  if ((await db.$count(business)) > 0) return;
  await db.transaction(async (tx) => {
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
  });
}
