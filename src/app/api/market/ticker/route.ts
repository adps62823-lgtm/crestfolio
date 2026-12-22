import { NextResponse } from "next/server";
import { getTickerQuotes } from "@/server/repository";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({ quotes: await getTickerQuotes() });
}
