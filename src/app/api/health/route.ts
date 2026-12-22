import { NextResponse } from "next/server";
import { ensureSeeded } from "@/server/repository";
import { checkDatabaseConnection } from "@/server/db";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureSeeded();
  const databaseConnected = await checkDatabaseConnection();
  return NextResponse.json({
    status: databaseConnected ? "ok" : "degraded",
    database: databaseConnected ? "connected" : "unavailable",
    app: "Crestfolio",
    timestamp: new Date().toISOString(),
  });
}
