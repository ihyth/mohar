import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SetupFlow } from "@/components/owner/SetupFlow";
import { hasCafe } from "@/lib/cafe/service";
import { getDb } from "@/lib/db/client";
import { rightSignInCode } from "@/lib/local";
import { finishSetup } from "../actions";

export const metadata: Metadata = { title: "Set up your stamp card", robots: { index: false }, referrer: "no-referrer" };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

/**
 * First run only, from the link `pnpm local` opens and prints. Its secret code proves this is the
 * person at the computer, not someone else on the Wi-Fi. Once a cafe exists, it sends everyone to the front door.
 */
export default async function Setup({ params }: { params: Promise<{ code: string }> }) {
  // Read the cookies first: it tells Next.js to build this page per request.
  await cookies();
  const { code } = await params;
  if (await hasCafe(await getDb())) redirect("/");
  if (!rightSignInCode(code)) redirect("/setup");
  return <SetupFlow finish={finishSetup} code={code} />;
}
