import { verifiedPlayer, AccountError } from "@/server/accounts/client";
import { getAccountStore } from "@/server/accounts/runtime";
import { RULES } from "@/game/config";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isTrustedOrigin } from "@/security/origin";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
import { getStore, gameView, StoredSession } from "@/server/store";
const schema = z
  .object({
    type: z.enum([
      "favorite",
      "guide-complete",
      "buyer-check",
      "buyer-decline",
      "life-choice",
      "plate-query",
      "regularize-vehicle",
      "career-checkin",
      "career-claim",
      "career-cosmetic",
      "career-equip",
      "inbox-update",
      "care-service",
      "chat-open",
      "chat-reply",
      "negotiate",
      "buy",
      "repair",
      "list",
      "counter",
      "unlist",
      "sell",
      "upgrade",
      "claim",
      "bid",
      "new-auction",
      "demo-plan",
      "demo-scenario",
      "credit-review",
      "bank-talk",
      "take-loan",
      "pay-installment",
      "settle-loan",
      "amortize",
      "renegotiate",
      "pay-bill",
      "recovery-work",
      "shop-settings",
      "lease-premise",
      "hire",
      "fire",
      "train",
      "diagnose",
      "repair-components",
      "auction-inspect",
      "scrap",
      "auction-join",
      "auto-bid",
      "collect-auction",
      "leave-auction",
    ]),
    carId: z.string().max(50).optional(),
    contactId: z.string().max(100).optional(),
    eventId: z
      .string()
      .regex(/^life-[1-9]\d*$/)
      .max(50)
      .optional(),
    amount: z.number().int().positive().max(1e12).optional(),
    choice: z.string().max(180).optional(),
    inboxMode: z.enum(["read", "archive", "unarchive", "mute"]).optional(),
    term: z.number().int().min(1).max(12).optional(),
    componentIds: z.array(z.string().max(40)).max(40).optional(),
    settings: z
      .object({
        name: z.string().max(40).optional(),
        city: z.string().max(30).optional(),
        specialty: z.string().max(30).optional(),
        accent: z.string().max(20).optional(),
        targetMargin: z.number().int().optional(),
        discountLimit: z.number().int().optional(),
        marketing: z.number().int().optional(),
      })
      .strict()
      .optional(),
    key: z.uuid(),
    revision: z.number().int().nonnegative(),
  })
  .strict();
function response(id: string, s: StoredSession) {
  const res = NextResponse.json(
    { ...gameView(s.game), identity: { kind: "guest" } },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
  res.cookies.set("me_demo_v2", id, {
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
    const player = await verifiedPlayer(req);
    if (player)
      return NextResponse.json(
        {
          ...gameView(await getAccountStore().request(player)),
          identity: { kind: "account", id: player },
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    const r = getStore().request(req.cookies.get("me_demo_v2")?.value);
    if (r.error)
      return NextResponse.json({ error: r.error }, { status: r.status });
    return response(r.id, r.session);
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof AccountError
            ? e.message
            : "Não foi possível carregar sua partida.",
        code: e instanceof AccountError ? e.code : undefined,
      },
      { status: e instanceof AccountError ? e.status : 503 },
    );
  }
}
export async function POST(req: NextRequest) {
  try {
    const origin = req.headers.get("origin");
    if (
      !isTrustedOrigin(origin, req.url, {
        directHost: req.headers.get("host") || undefined,
        siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
        previewHost: process.env.CODEX_PREVIEW_HOST,
      })
    )
      return NextResponse.json(
        { error: "Origem não autorizada." },
        { status: 403 },
      );
    if (Number(req.headers.get("content-length") ?? 0) > 4096)
      return NextResponse.json(
        { error: "Requisição muito grande." },
        { status: 413 },
      );
    const action = schema.parse(await req.json());
    const player = await verifiedPlayer(req);
    if (player)
      return NextResponse.json(
        {
          ...gameView(await getAccountStore().request(player, action)),
          identity: { kind: "account", id: player },
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    const result = getStore().request(
      req.cookies.get("me_demo_v2")?.value,
      action,
    );
    if (result.error)
      return NextResponse.json(
        { error: result.error },
        { status: result.status },
      );
    return response(result.id, result.session);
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
