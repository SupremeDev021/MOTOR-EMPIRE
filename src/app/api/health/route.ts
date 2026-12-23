import { accountRequired } from "@/server/accounts/client";
import { getAccountStore } from "@/server/accounts/runtime";
import { NextResponse } from "next/server";
import { getStore } from "@/server/store";
import { version } from "../../../../package.json";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    if (accountRequired()) await getAccountStore().repository.ping();
    else getStore().db.prepare("SELECT 1 AS ready").get();
    return NextResponse.json(
      {
        status: "ok",
        version,
        storage: accountRequired() ? "supabase" : "single-server",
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
