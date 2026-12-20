import type { NextRequest } from "next/server";
import { handleVisit } from "@/lib/auth/handle";

export const POST = (request: NextRequest) => handleVisit(request, "redeem");
