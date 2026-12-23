import { auctionFactory, auctionTotal } from "../src/game/v2/auctions";
import { RULES } from "../src/game/config";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, afterAll, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { AccountStore, accountChange } from "../src/server/accounts/store";
import {
  AccountError,
  databaseError,
  verifiedPlayer,
} from "../src/server/accounts/client";
import type {
  AccountRepository,
  AccountRecord,
  AccountChange,
} from "../src/server/accounts/repository";
const db = new PGlite();
const a = randomUUID(),
  b = randomUUID();
const now = Date.now();
const repo: AccountRepository = {
  async load(player, key) {
    const r = await db.query<AccountRecord>(
      "select state,revision::integer from v2_private_state where player_id=$1",
      [player],
    );
    const profile = await db.query<{ company_name: string }>(
      "select company_name from profiles where id=$1",
      [player],
    );
    const op = key
      ? await db.query(
          "select 1 from v2_operations where player_id=$1 and request_key=$2",
          [player, key],
        )
      : { rows: [] };
    return {
      record: r.rows[0],
      company: profile.rows[0].company_name,
      processed: op.rows.length > 0,
    };
  },
  async consume(player) {
    await db.query("select consume_account_request_v2($1)", [player]);
  },
  async commit(c) {
    try {
      const r = await db.query<{
        result: { revision: number; replay: boolean };
      }>("select commit_account_v2($1,$2,$3,$4,$5,$6) as result", [
        c.player,
        c.expected_revision,
        c.request_key,
        JSON.stringify(c.state),
        JSON.stringify(c.entries),
        c.due_at,
      ]);
      return r.rows[0].result;
    } catch (e) {
      databaseError(e as Error);
    }
  },
  async due() {
    const r = await db.query<{
      result: {
        player_id: string;
        state: AccountRecord["state"];
        revision: number;
      }[];
    }>("select claim_due_accounts_v2() as result");
    return r.rows[0].result;
  },
  async ping() {
    await db.exec("select account_health_v2()");
  },
};
const store = new AccountStore(repo);
beforeAll(async () => {
  await db.exec(
    `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;grant usage on schema auth to authenticated;`,
  );
  for (const n of [
    "202612210001_foundation",
    "202612210002_admin",
    "202612210003_gameplay_v2",
    "202612210004_account_runtime",
  ])
    await db.exec(readFileSync(`supabase/migrations/${n}.sql`, "utf8"));
  for (const [id, name] of [
    [a, "conta_a"],
    [b, "conta_b"],
  ])
    await db.query("insert into auth.users values($1,$2)", [
      id,
      JSON.stringify({
        username: name,
        company_name: name,
        accepted_terms: true,
      }),
    ]);
}, 30000);
afterAll(() => db.close());
it("inicia capital uma vez, recupera por identidade e isola contas", async () => {
  const first = await store.request(a, undefined, now);
  const saved = await store.request(
    a,
    {
      type: "favorite",
      carId: first.cars[0].id,
      key: randomUUID(),
      revision: first.revision,
    },
    now,
  );
  expect(saved.favorites.includes(first.cars[0].id)).toBe(true);
  const otherDevice = await new AccountStore(repo).request(a, undefined, now);
  expect(otherDevice.favorites.includes(first.cars[0].id)).toBe(true);
  const second = await store.request(b, undefined, now);
  expect(second.favorites.length === 0).toBe(true);
  expect(second.cash).toBe(3000000);
  expect(first.demoTools).toBe(false);
  expect(first.scenarioTools).toBe(false);
  expect(
    (await db.query("select * from wallet_ledger where player_id=$1", [a]))
      .rows,
  ).toHaveLength(1);
});
it("replay não repete compra, ledger conserva saldo e revisão obsoleta é rejeitada", async () => {
  const g = await store.request(a, undefined, now);
  const car = g.cars.find(
    (c) => c.status === "market" && c.price + 25000 < g.cash,
  )!;
  expect(car).toBeTruthy();
  const action = {
    type: "buy" as const,
    carId: car.id,
    key: randomUUID(),
    revision: g.revision,
  };
  // Legacy liabilities may require explicit consent, as in the UI.
  const purchased = await store.request(
    a,
    { ...action, choice: "accept-liabilities" },
    now,
  );
  const replay = await store.request(
    a,
    { ...action, choice: "accept-liabilities" },
    now,
  );
  expect(replay.cash).toBe(purchased.cash);
  expect(replay.buys).toBe(1);
  await expect(
    store.request(
      a,
      {
        type: "favorite",
        carId: car.id,
        key: randomUUID(),
        revision: g.revision,
      },
      now,
    ),
  ).rejects.toMatchObject({ code: "revision_conflict" });
  const wallet = await db.query<{ balance: string; total: string }>(
    "select w.balance,(select sum(amount) from wallet_ledger where player_id=w.player_id) total from wallets w where player_id=$1",
    [a],
  );
  expect(Number(wallet.rows[0].balance)).toBe(purchased.cash);
  expect(Number(wallet.rows[0].total)).toBe(purchased.cash);
});
it("nega cenários e alteração de saldo sem lançamento; rollback preserva dados", async () => {
  const loaded = await repo.load(b);
  const g = loaded.record!.state;
  await expect(
    store.request(
      b,
      {
        type: "demo-scenario",
        choice: "rich",
        key: randomUUID(),
        revision: g.revision,
      },
      now,
    ),
  ).rejects.toBeInstanceOf(AccountError);
  const bad = structuredClone(g);
  bad.cash += 100;
  await expect(
    repo.commit(accountChange(b, loaded.record!, bad)),
  ).rejects.toBeInstanceOf(AccountError);
  expect((await repo.load(b)).record!.state.cash).toBe(g.cash);
});
it("não reinicializa conta com operações legadas", async () => {
  const id = randomUUID();
  await db.query("insert into auth.users values($1,$2)", [
    id,
    JSON.stringify({
      username: "conta_legada",
      company_name: "Loja antiga",
      accepted_terms: true,
    }),
  ]);
  await db.query("update wallets set balance=2999000 where player_id=$1", [id]);
  await expect(store.request(id, undefined, now)).rejects.toMatchObject({
    code: "migration_required",
  });
  expect((await repo.load(id)).record).toBeUndefined();
});
it("RPCs e snapshots privados negados ao navegador e compra antiga revogada", async () => {
  await db.exec("set role authenticated");
  try {
    for (const sql of [
      "select * from v2_private_state",
      "select * from v2_runtime",
      "select * from v2_shared_room",
      "select account_health_v2()",
      `select purchase_npc_listing('${randomUUID()}','${randomUUID()}')`,
    ])
      await expect(db.exec(sql)).rejects.toThrow("permission denied");
  } finally {
    await db.exec("reset role");
  }
});
it("lote multi-conta é atômico se uma carteira divergir", async () => {
  const ra = (await repo.load(a)).record!,
    rb = (await repo.load(b)).record!;
  const room = { id: "test" };
  const changes: AccountChange[] = [
    accountChange(a, ra, structuredClone(ra.state)),
    accountChange(b, rb, structuredClone(rb.state)),
  ];
  changes[1].expected_revision--;
  await expect(
    db.query("select commit_account_room_v2(0,$1,$2)", [
      JSON.stringify(room),
      JSON.stringify(changes),
    ]),
  ).rejects.toThrow("Revision mismatch");
  expect((await repo.load(a)).record!.revision).toBe(ra.revision);
  expect((await db.query("select * from v2_shared_room")).rows).toHaveLength(0);
});
it("valida sessão pelo SDK e nunca usa identidade do corpo", async () => {
  const provider = () =>
    ({
      auth: {
        getUser: async (token: string) => ({
          data: {
            user: token === "valid" ? { id: a, is_anonymous: false } : null,
          },
          error: token === "valid" ? null : new Error("invalid"),
        }),
      },
    }) as Parameters<typeof verifiedPlayer>[1] extends () => infer T
      ? T
      : never;
  expect(
    await verifiedPlayer(
      new Request("http://local", {
        headers: { authorization: "Bearer valid" },
      }),
      provider,
    ),
  ).toBe(a);
  await expect(
    verifiedPlayer(
      new Request("http://local", {
        headers: { authorization: "Bearer invalid" },
      }),
      provider,
    ),
  ).rejects.toMatchObject({ status: 401 });
});

it("recupera cadastro Auth anterior à instalação sem conceder capital em duplicidade", async () => {
  const id = randomUUID();
  await db.exec("alter table auth.users disable trigger create_player");
  try {
    await db.query("insert into auth.users values($1,$2)", [
      id,
      JSON.stringify({
        username: "antes_da_base",
        company_name: "Antes da base",
        accepted_terms: true,
      }),
    ]);
  } finally {
    await db.exec("alter table auth.users enable trigger create_player");
  }
  await repo.consume(id);
  await repo.consume(id);
  const g = await store.request(id, undefined, now);
  expect(g.cash).toBe(3000000);
  expect(
    (await db.query("select * from wallet_ledger where player_id=$1", [id]))
      .rows,
  ).toHaveLength(1);
});

it("leilão entre contas reserva, devolve excedente e liquida uma única vez", async () => {
  const { AccountRooms } = await import("../src/server/accounts/room");
  const rooms = new AccountRooms(store, {
    async loadRoom() {
      const r = await db.query<{
        value: {
          revision: number;
          state: import("../src/server/rooms").Room;
        } | null;
      }>("select load_account_room_v2() as value");
      return r.rows[0].value;
    },
    async loadPlayers(ids) {
      const map = new Map<string, AccountRecord>();
      for (const id of ids) {
        const r = (await repo.load(id)).record;
        if (r) map.set(id, r);
      }
      return map;
    },
    async commitRoom(revision, state, changes) {
      try {
        await db.query("select commit_account_room_v2($1,$2,$3)", [
          revision,
          JSON.stringify(state),
          JSON.stringify(changes),
        ]);
      } catch (e) {
        databaseError(e as Error);
      }
    },
  });
  let room = (await rooms.request(a, undefined, now))!;
  // Select a deterministic affordable lot in the private test database. Never
  // change player capital to bypass eligibility, and exercise both real bids.
  const budget = Math.min(
    (await repo.load(a)).record!.state.cash,
    (await repo.load(b)).record!.state.cash,
  );
  let seed = 1,
    lot = auctionFactory(seed, now);
  while (
    auctionTotal(lot, lot.bid + 2 * RULES.bidStep) > budget &&
    seed < 10000
  )
    lot = auctionFactory(++seed, now);
  expect(auctionTotal(lot, lot.bid + 2 * RULES.bidStep)).toBeLessThanOrEqual(
    budget,
  );
  const fixture = (await rooms.repository.loadRoom())!;
  fixture.state.lot = lot;
  fixture.state.lot.id = fixture.state.id;
  await db.query("update v2_shared_room set state=$1", [
    JSON.stringify(fixture.state),
  ]);
  room = (await rooms.request(a, undefined, now))!;
  room = (await rooms.request(
    a,
    {
      type: "join",
      accepted: true,
      key: randomUUID(),
      revision: room.revision,
    },
    now,
  ))!;
  room = (await rooms.request(
    b,
    {
      type: "join",
      accepted: true,
      key: randomUUID(),
      revision: room.revision,
    },
    now,
  ))!;
  const firstBid = {
    type: "bid" as const,
    key: randomUUID(),
    revision: room.revision,
  };
  room = (await rooms.request(b, firstBid, now))!;
  const beforeReplay = (await repo.load(b)).record!;
  await rooms.request(b, firstBid, now);
  expect((await repo.load(b)).record!.state.cash).toBe(beforeReplay.state.cash);
  {
    room = (await rooms.request(
      a,
      { type: "bid", key: randomUUID(), revision: room.revision },
      now,
    ))!;
    const bAfter = (await repo.load(b)).record!.state;
    expect(bAfter.onlineReserved).toBe(room.deposit);
    expect(bAfter.cash + bAfter.onlineReserved!).toBe(
      beforeReplay.state.cash + beforeReplay.state.onlineReserved!,
    );
  }
  const leader = (await rooms.repository.loadRoom())!.state.leader!;
  expect(leader).toBe(a);
  await rooms.processDue(room.ends + 1);
  const winner = (await repo.load(leader)).record!.state;
  expect(winner.onlineReserved).toBe(0);
  expect(winner.cars.some((c) => c.status === "transit")).toBe(true);
  const revision = (await repo.load(leader)).record!.revision;
  await rooms.processDue(room.ends + 2);
  expect((await repo.load(leader)).record!.revision).toBe(revision);
  for (const id of [a, b]) {
    const row = (
      await db.query<{ balance: string; total: string }>(
        "select balance,(select sum(amount) from wallet_ledger where player_id=$1) total from wallets where player_id=$1",
        [id],
      )
    ).rows[0];
    expect(Number(row.balance)).toBe(Number(row.total));
  }
});

it("worker retoma pendências sem renovar o limite de despesas por ausência", async () => {
  const last = (await repo.load(b)).record!.state.simulation.lastDay;
  await db.exec(
    "update v2_runtime set next_due=now()-interval '1 second',lease_until=null where player_id in(select player_id from v2_private_state)",
  );
  await store.processDue(last + 20 * 600000);
  const after = (await repo.load(b)).record!;
  expect(after.state.simulation.absenceDaysCharged).toBe(7);
  await db.exec(
    "update v2_runtime set next_due=now()-interval '1 second',lease_until=null where player_id in(select player_id from v2_private_state)",
  );
  await store.processDue(last + 30 * 600000);
  const again = (await repo.load(b)).record!;
  expect(again.state.simulation.absenceDaysCharged).toBe(7);
  expect(again.state.simulation.operatingPaid).toBe(
    after.state.simulation.operatingPaid,
  );
});

it("inicializa empresa Unicode sem cortar caracteres ou invalidar JSON do progresso", async () => {
  const id = randomUUID(),
    company = "A".repeat(39) + "🚗";
  await db.query("insert into auth.users values($1,$2)", [
    id,
    JSON.stringify({
      username: "empresa_unicode",
      company_name: company,
      accepted_terms: true,
    }),
  ]);
  const game = await store.request(id, undefined, now);
  expect(game.simulation.company.name).toBe(company);
  expect(Array.from(game.simulation.company.name)).toHaveLength(40);
  expect((await repo.load(id)).record!.state.simulation.company.name).toBe(
    company,
  );
});
