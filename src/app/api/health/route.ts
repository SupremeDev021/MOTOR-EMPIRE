import { NextResponse } from "next/server";
import { getStore } from "@/server/store";
import { version } from "../../../../package.json";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function GET() {
  try {
    getStore().db.prepare("SELECT 1 AS ready").get();
    return NextResponse.json(
      {
        status: "ok",
        version,
        storage: "single-server",
        database: "reachable",
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { status: "unavailable" },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
