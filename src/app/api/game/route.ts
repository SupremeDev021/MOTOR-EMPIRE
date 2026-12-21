import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createGame, act, tick, Game } from "@/game/engine";
import { RULES } from "@/game/config";
import { isTrustedOrigin } from "@/security/origin";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
type Session = {
  game: Game;
  expires: number;
  window: number;
  count: number;
  keys: Set<string>;
};
const globalStore = globalThis as typeof globalThis & {
  motorSessions?: Map<string, Session>;
};
const sessions = (globalStore.motorSessions ??= new Map());
const schema = z
  .object({
    type: z.enum([
      "favorite",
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
    ]),
    carId: z.string().max(50).optional(),
    amount: z.number().int().positive().max(1e12).optional(),
    choice: z.string().max(30).optional(),
    key: z.uuid(),
    revision: z.number().int().nonnegative(),
  })
  .strict();
function session(req: NextRequest) {
  const now = Date.now();
  for (const [k, s] of sessions) if (s.expires < now) sessions.delete(k);
  let id = req.cookies.get("me_demo")?.value;
  let s = id ? sessions.get(id) : undefined;
  if (!s) {
    if (sessions.size >= 1000)
      throw Error("Demonstração temporariamente lotada.");
    id = crypto.randomUUID();
    s = {
      game: {
        ...createGame(now),
        demoTools: process.env.NODE_ENV !== "production",
      },
      expires: now + RULES.sessionMs,
      window: now,
      count: 0,
      keys: new Set(),
    };
    sessions.set(id, s);
  }
  if (now - s.window > 60000) {
    s.count = 0;
    s.window = now;
  }
  if (++s.count > 180) throw Error("Muitas requisições. Aguarde um minuto.");
  tick(s.game, now);
  return { id: id!, s };
}
function response(id: string, s: Session) {
  const res = NextResponse.json(
    {
      ...s.game,
      cars: s.game.cars.map((c) => ({ ...c, negotiationFloor: undefined })),
      auction: { ...s.game.auction, npcBudget: undefined, npcNext: undefined },
    },
    {
      headers: { "Cache-Control": "no-store" },
    },
  );
  res.cookies.set("me_demo", id, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 86400,
  });
  return res;
}
export async function GET(req: NextRequest) {
  try {
    const { id, s } = session(req);
    return response(id, s);
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 429 });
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
    const { id, s } = session(req);
    if (s.keys.has(action.key)) return response(id, s);
    if (action.revision !== s.game.revision)
      return NextResponse.json(
        { error: "Seu estado foi atualizado em outra aba. Tente novamente." },
        { status: 409 },
      );
    s.game = act(s.game, action);
    s.keys.add(action.key);
    if (s.keys.size > 2000) s.keys.delete(s.keys.values().next().value!);
    return response(id, s);
  } catch (e) {
    return NextResponse.json(
      {
        error:
          e instanceof z.ZodError ? "Dados inválidos." : (e as Error).message,
      },
      { status: 400 },
    );
  }
}
