import { getDb } from "@/lib/db/client";
import { noteOpenCard } from "@/lib/dev/open-card";
import { getPass } from "@/lib/pass/service";

/** The open web card asks this every few seconds. */
export async function GET(_: Request, { params }: { params: Promise<{ serial: string }> }) {
  const { serial } = await params;
  const view = await getPass(await getDb(), serial);
  if (view) noteOpenCard(serial);
  return Response.json(view, { status: view ? 200 : 404, headers: { "Cache-Control": "no-store" } });
}
