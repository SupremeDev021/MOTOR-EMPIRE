import { PGlite } from "@electric-sql/pglite";
import { beforeAll, afterAll, describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
const db = new PGlite();
const player = "00000000-0000-4000-8000-000000000001";
const other = "00000000-0000-4000-8000-000000000002";
beforeAll(async () => {
  await db.exec(
    `create role anon;create role authenticated;create role service_role;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;grant usage on schema auth to authenticated;grant execute on function auth.uid() to authenticated;`,
  );
  await db.exec(
    readFileSync("supabase/migrations/202612210001_foundation.sql", "utf8"),
  );
  await db.exec(
    readFileSync("supabase/migrations/202612210002_admin.sql", "utf8"),
  );
  await db.exec(
    readFileSync("supabase/migrations/202612210003_gameplay_v2.sql", "utf8"),
  );
  await db.exec(readFileSync("supabase/seed.sql", "utf8"));
  await db.query(
    `insert into auth.users values ($1,'{"username":"jogador_1","company_name":"Primeira loja","accepted_terms":true}'),($2,'{"username":"jogador_2","company_name":"Segunda loja","accepted_terms":true}')`,
    [player, other],
  );
  await db.exec(
    `insert into public.vehicle_models(id,brand,name,category,reference_cents) values('m1','Fiat','Palio','Popular',1800000) on conflict do nothing;insert into public.vehicles(id,model_id) values('10000000-0000-4000-8000-000000000001','m1');insert into public.marketplace_listings(id,vehicle_id,price_cents) values('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001',1400000);`,
  );
}, 30000);
afterAll(async () => {
  await db.close();
});
describe("migration Postgres em PGlite (não substitui Supabase hospedado)", () => {
  it("seed é repetível e cria 100 modelos", async () => {
    await db.exec(readFileSync("supabase/seed.sql", "utf8"));
    expect((await db.query("select * from vehicle_models")).rows).toHaveLength(
      100,
    );
  });
  it("concede capital inicial uma única vez e exige termos", async () => {
    const r = await db.query<{ balance: number }>(
      "select balance from wallets where player_id=$1",
      [player],
    );
    expect(Number(r.rows[0].balance)).toBe(3000000);
    await expect(
      db.exec(
        `insert into auth.users values('00000000-0000-4000-8000-000000000003','{"username":"sem_termos","company_name":"Teste"}')`,
      ),
    ).rejects.toThrow("Terms");
  });
  it("RLS isola carteiras e nega alterações diretas", async () => {
    await db.exec(
      `set role authenticated;select set_config('request.jwt.claim.sub','${player}',false);`,
    );
    try {
      expect((await db.query("select * from wallets")).rows).toHaveLength(1);
      await expect(
        db.exec("update wallets set balance=999999999"),
      ).rejects.toThrow("permission denied");
    } finally {
      await db.exec("reset role");
    }
  });
  it("RPC compra atomicamente e rejeita reuso e segunda compra", async () => {
    await db.exec(
      `set role authenticated;select set_config('request.jwt.claim.sub','${player}',false);`,
    );
    try {
      await db.query(`select purchase_npc_listing($1,$2)`, [
        "20000000-0000-4000-8000-000000000001",
        "30000000-0000-4000-8000-000000000001",
      ]);
      const wallet = await db.query<{ balance: string }>(
        "select balance from wallets",
      );
      expect(Number(wallet.rows[0].balance)).toBe(1575000);
      await expect(
        db.query(`select purchase_npc_listing($1,$2)`, [
          "20000000-0000-4000-8000-000000000001",
          "30000000-0000-4000-8000-000000000001",
        ]),
      ).rejects.toThrow("already processed");
      await expect(
        db.query(`select purchase_npc_listing($1,$2)`, [
          "20000000-0000-4000-8000-000000000001",
          "30000000-0000-4000-8000-000000000002",
        ]),
      ).rejects.toThrow("unavailable");
      expect(
        (await db.query("select * from vehicles where owner_id=auth.uid()"))
          .rows,
      ).toHaveLength(1);
    } finally {
      await db.exec("reset role");
    }
  });
  it("nega RPC administrativa para usuário comum", async () => {
    await db.exec(
      `set role authenticated;select set_config('request.jwt.claim.sub','${other}',false);`,
    );
    try {
      await expect(db.exec("select public.admin_summary()")).rejects.toThrow(
        "Administrator",
      );
    } finally {
      await db.exec("reset role");
    }
  });
  it("admin valida configuração e registra auditoria", async () => {
    await db.exec(
      `insert into admin_roles values('${player}','admin');set role authenticated;select set_config('request.jwt.claim.sub','${player}',false);`,
    );
    try {
      await expect(
        db.exec(
          `select admin_set_economy('{"startingCash":null,"transferFee":25000}')`,
        ),
      ).rejects.toThrow("Invalid");
      await db.exec(
        `select admin_set_economy('{"startingCash":3500000,"transferFee":25000}')`,
      );
      const result = await db.query<{
        admin_summary: { settings: { startingCash: number } };
      }>("select admin_summary()");
      expect(result.rows[0].admin_summary.settings.startingCash).toBe(3500000);
    } finally {
      await db.exec("reset role");
    }
    expect((await db.query("select * from audit_logs")).rows).toHaveLength(1);
  });
  it("RLS não concede direitos administrativos nem de pagamentos", async () => {
    await db.exec(
      `set role authenticated;select set_config('request.jwt.claim.sub','${other}',false);`,
    );
    try {
      await expect(
        db.exec(`insert into admin_roles values('${other}','admin')`),
      ).rejects.toThrow("permission denied");
      await expect(
        db.exec(
          `insert into payment_events(provider_event_id,event_type) values('fake','paid')`,
        ),
      ).rejects.toThrow("permission denied");
    } finally {
      await db.exec("reset role");
    }
  });
});

it("V2 privado não expõe defeitos ou snapshots e recusa commit financeiro no navegador", async () => {
  await db.exec(
    `set role authenticated;select set_config('request.jwt.claim.sub','${player}',false);`,
  );
  try {
    await expect(db.exec("select * from v2_private_state")).rejects.toThrow(
      "permission denied",
    );
    await expect(db.exec("select * from vehicle_components")).rejects.toThrow(
      "permission denied",
    );
    await expect(
      db.query(`select commit_v2_state($1,0,$2,'{"cash":9999999}','[]')`, [
        player,
        crypto.randomUUID(),
      ]),
    ).rejects.toThrow("permission denied");
  } finally {
    await db.exec("reset role");
  }
});

it("commit V2 service-only conserva ledger, rejeita alteração sem lançamento e faz replay", async () => {
  const key = crypto.randomUUID();
  await db.exec("set role service_role");
  try {
    const args = [
      other,
      key,
      JSON.stringify({ cash: 2990000 }),
      JSON.stringify([{ amount: -10000, description: "Diagnóstico V2" }]),
    ];
    const call = () =>
      db.query<{ commit_v2_state: number }>(
        "select commit_v2_state($1,0,$2,$3,$4)",
        args,
      );
    expect((await call()).rows[0].commit_v2_state).toBe(1);
    expect((await call()).rows[0].commit_v2_state).toBe(1);
    await expect(
      db.query("select commit_v2_state($1,1,$2,$3,'[]')", [
        other,
        crypto.randomUUID(),
        JSON.stringify({ cash: 9999999 }),
      ]),
    ).rejects.toThrow("conserve");
  } finally {
    await db.exec("reset role");
  }
  const r = await db.query<{ balance: string }>(
    "select balance from wallets where player_id=$1",
    [other],
  );
  expect(Number(r.rows[0].balance)).toBe(2990000);
});
