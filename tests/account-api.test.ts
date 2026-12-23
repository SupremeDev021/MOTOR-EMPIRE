import { beforeEach, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { createGame } from "../src/game/engine";
const mocks = vi.hoisted(() => ({ request: vi.fn() }));
vi.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: {
      getUser: async (token: string) => ({
        data: {
          user:
            token === "valid-a"
              ? {
                  id: "00000000-0000-4000-8000-000000000001",
                  is_anonymous: false,
                }
              : null,
        },
        error: token === "valid-a" ? null : new Error("invalid"),
      }),
    },
  }),
}));
vi.mock("../src/server/accounts/runtime", () => ({
  getAccountStore: () => ({ request: mocks.request }),
  processAccounts: vi.fn(),
}));
import { GET, POST } from "../src/app/api/game/route";
import { GET as cron } from "../src/app/api/internal/tick/route";
beforeEach(() => {
  vi.stubEnv("MOTOR_REQUIRE_AUTH", "1");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
  vi.stubEnv("SUPABASE_SECRET_KEY", "server-only-test-value");
  mocks.request.mockReset();
  mocks.request.mockResolvedValue(createGame(0, 12345));
});
it("modo publicado exige sessão e token inválido não recupera cookie local", async () => {
  const cases: Record<string, string>[] = [
    { cookie: "me_demo_v2=old-guest" },
    { authorization: "Bearer invalid", cookie: "me_demo_v2=old-guest" },
  ];
  for (const headers of cases) {
    const r = await GET(
      new NextRequest("http://example.test/api/game", { headers }),
    );
    expect(r.status).toBe(401);
    expect(r.headers.get("set-cookie")).toBeNull();
  }
  expect(mocks.request).not.toHaveBeenCalled();
});
it("conta verificada recebe projeção pública sem gravar cookie e sem parâmetros privados", async () => {
  const r = await GET(
    new NextRequest("http://example.test/api/game", {
      headers: { authorization: "Bearer valid-a" },
    }),
  );
  expect(r.status).toBe(200);
  expect(mocks.request).toHaveBeenCalledWith(
    "00000000-0000-4000-8000-000000000001",
  );
  const g = await r.json();
  expect(g.identity).toEqual({
    kind: "account",
    id: "00000000-0000-4000-8000-000000000001",
  });
  expect(g.simulation.seed).toBeUndefined();
  expect(g.auction.npcBudget).toBeUndefined();
  expect(r.headers.get("cache-control")).toBe("no-store");
  expect(r.headers.get("set-cookie")).toBeNull();
});
it("corpo não pode trocar a identidade nem aceitar cenário por parâmetro de usuário", async () => {
  const r = await POST(
    new NextRequest("http://example.test/api/game", {
      method: "POST",
      headers: {
        origin: "http://example.test",
        authorization: "Bearer valid-a",
      },
      body: JSON.stringify({
        type: "favorite",
        carId: "v0",
        key: crypto.randomUUID(),
        revision: 0,
        player: "00000000-0000-4000-8000-000000000002",
      }),
    }),
  );
  expect(r.status).toBe(400);
  expect(mocks.request).not.toHaveBeenCalled();
});
it("cron permanece fechado sem segredo ou com credencial inválida", async () => {
  vi.stubEnv("CRON_SECRET", "");
  expect(
    (await cron(new Request("http://example.test/api/internal/tick"))).status,
  ).toBe(401);
  vi.stubEnv("CRON_SECRET", "abcd");
  for (const value of ["Bearer wrong", "Bearer éééé"])
    expect(
      (
        await cron(
          new Request("http://example.test/api/internal/tick", {
            headers: { authorization: value },
          }),
        )
      ).status,
    ).toBe(401);
});
