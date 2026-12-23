import { verifiedPlayer, AccountError } from "@/server/accounts/client";
import { getAccountRooms } from "@/server/accounts/runtime";
import { RULES } from "@/game/config";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getStore } from "@/server/store";
import { roomRequest } from "@/server/rooms";
import { isTrustedOrigin } from "@/security/origin";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const schema = z
  .object({
    type: z.enum(["join", "bid", "leave"]),
    accepted: z.boolean().optional(),
    key: z.uuid(),
    revision: z.number().int().nonnegative(),
  })
  .strict();
async function reply(req: NextRequest, action?: z.infer<typeof schema>) {
  const player = await verifiedPlayer(req);
  if (player)
    return NextResponse.json(await getAccountRooms().request(player, action), {
      headers: { "Cache-Control": "no-store" },
    });
  const store = getStore();
  const current = store.request(req.cookies.get("me_demo_v2")?.value);
  if (current.error)
    return NextResponse.json(
      { error: current.error },
      { status: current.status },
    );
  const result = roomRequest(store, current.id, action);
  const res = NextResponse.json(result, {
    headers: { "Cache-Control": "no-store" },
  });
  res.cookies.set("me_demo_v2", current.id, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: RULES.sessionMs / 1000,
  });
  return res;
}
export async function GET(req: NextRequest) {
  try {
    return await reply(req);
  } catch (e) {
    return NextResponse.json(
      { error: (e as Error).message },
      { status: e instanceof AccountError ? e.status : 400 },
    );
  }
}
export async function POST(req: NextRequest) {
  try {
    if (
      !isTrustedOrigin(req.headers.get("origin"), req.url, {
        directHost: req.headers.get("host") ?? undefined,
        previewHost: process.env.CODEX_PREVIEW_HOST,
        siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
      })
    )
      return NextResponse.json(
        { error: "Origem não autorizada." },
        { status: 403 },
      );
    if (Number(req.headers.get("content-length") ?? 0) > 2048)
      return NextResponse.json(
        { error: "Requisição muito grande." },
        { status: 413 },
      );
    return await reply(req, schema.parse(await req.json()));
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError ? "Dados inválidos." : (e as Error).message,
      },
      { status: e instanceof AccountError ? e.status : 400 },
    );
  }
}
