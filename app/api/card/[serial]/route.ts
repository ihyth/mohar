import { getDb } from "@/lib/db/client";
import { getPass } from "@/lib/pass/service";

/** The open web card asks this every few seconds. */
export async function GET(_: Request, { params }: { params: Promise<{ serial: string }> }) {
  const view = await getPass(await getDb(), (await params).serial);
  return Response.json(view, { status: view ? 200 : 404, headers: { "Cache-Control": "no-store" } });
}
