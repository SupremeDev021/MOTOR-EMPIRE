import { it, expect } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { readFileSync } from "node:fs";
it("instalador vazio é atômico e recusa reinstalação sem apagar o progresso", async () => {
  const db = new PGlite();
  try {
    await db.exec(
      `create role anon;create role authenticated;create role service_role bypassrls;create schema auth;create table auth.users(id uuid primary key,raw_user_meta_data jsonb);create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;`,
    );
    const sql = readFileSync("supabase/install-account-runtime.sql", "utf8");
    await db.exec(sql);
    expect(
      (
        await db.query<{ r: { ready: boolean } }>(
          "select account_health_v2() r",
        )
      ).rows[0].r.ready,
    ).toBe(true);
    expect((await db.query("select * from vehicle_models")).rows).toHaveLength(
      100,
    );
    await db.exec(
      `insert into auth.users values('00000000-0000-4000-8000-000000000009','{"username":"preservar","company_name":"Não apagar","accepted_terms":true}')`,
    );
    await expect(db.exec(sql)).rejects.toThrow("Base existente");
    await db.exec("rollback");
    const r = await db.query<{ balance: string }>(
      "select balance from wallets where player_id='00000000-0000-4000-8000-000000000009'",
    );
    expect(Number(r.rows[0].balance)).toBe(3000000);
  } finally {
    await db.close();
  }
}, 30000);
