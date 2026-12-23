import { registryBlocked } from "../src/game/registry-record";
import { it, expect } from "vitest";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";
import { mkdirSync, writeFileSync, existsSync, readFileSync } from "node:fs";
import {
  getAccountClient,
  verifiedPlayer,
} from "../src/server/accounts/client";
import { SupabaseAccountRepository } from "../src/server/accounts/repository";
import { AccountStore } from "../src/server/accounts/store";
// Explicit opt-in only. No signup/confirmation/recovery email is sent. The test
// owns only the tagged accounts it creates; no existing account is modified.
it.skipIf(process.env.MOTOR_HOSTED_TEST !== "1")(
  "Supabase hospedado: Auth, duas contas/dispositivos, CAS, ledger, replay e RLS",
  async () => {
    const admin = getAccountClient();
    const repo = new SupabaseAccountRepository(admin);
    await repo.ping(); // No test users before the installation is complete.
    const journal = ".data/accounts/hosted-test-users.json";
    mkdirSync(".data/accounts", { recursive: true });
    const pending: { id: string; tag: string }[] = existsSync(journal)
      ? JSON.parse(readFileSync(journal, "utf8"))
      : [];
    if (pending.length)
      throw Error(
        "Há contas de teste pendentes no journal privado. Limpe somente os IDs registrados antes de uma nova rodada.",
      );
    const created: { id: string; tag: string }[] = [];
    const save = () =>
      writeFileSync(journal, JSON.stringify(created, null, 2), { mode: 0o600 });
    const clients = [];
    try {
      for (let n = 0; n < 2; n++) {
        const tag = randomUUID().replaceAll("-", "").slice(0, 12);
        const email = `me-test-${tag}@example.invalid`,
          password = `Me!${randomUUID()}aA1`;
        const r = await admin.auth.admin.createUser({
          email,
          password,
          email_confirm: true,
          user_metadata: {
            username: `me_test_${tag}`,
            company_name: `ME homologação ${n}`,
            accepted_terms: true,
            motor_test_tag: tag,
          },
        });
        if (r.error)
          throw Error(
            `Criação da conta de teste falhou (${r.error.status ?? "auth"}).`,
          );
        created.push({ id: r.data.user.id, tag });
        save();
        const client = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          { auth: { persistSession: false, autoRefreshToken: false } },
        );
        const login = await client.auth.signInWithPassword({ email, password });
        expect(login.error).toBeNull();
        const token = login.data.session!.access_token;
        const player = await verifiedPlayer(
          new Request("http://test", {
            headers: { authorization: `Bearer ${token}` },
          }),
        );
        expect(player).toBe(r.data.user.id);
        const second = createClient(
          process.env.NEXT_PUBLIC_SUPABASE_URL!,
          process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
          { auth: { persistSession: false, autoRefreshToken: false } },
        );
        const login2 = await second.auth.signInWithPassword({
          email,
          password,
        });
        expect(login2.error).toBeNull();
        expect((await second.auth.getUser()).data.user?.id).toBe(player);
        clients.push({ client, second, player: player! });
      }
      const store = new AccountStore(repo),
        a = clients[0],
        b = clients[1];
      let g = await store.request(a.player);
      const second = await store.request(b.player);
      expect(g.cash).toBe(3000000);
      expect(second.cash).toBe(3000000);
      const action = {
        type: "favorite" as const,
        carId: g.cars[0].id,
        key: randomUUID(),
        revision: g.revision,
      };
      g = await store.request(a.player, action);
      expect(
        (
          await new AccountStore(new SupabaseAccountRepository(admin)).request(
            a.player,
          )
        ).favorites,
      ).toContain(action.carId);
      expect((await store.request(b.player)).favorites).not.toContain(
        action.carId,
      );
      const stale = g.revision;
      const results = await Promise.allSettled([
        store.request(a.player, {
          type: "favorite",
          carId: g.cars[1].id,
          key: randomUUID(),
          revision: stale,
        }),
        store.request(a.player, {
          type: "favorite",
          carId: g.cars[2].id,
          key: randomUUID(),
          revision: stale,
        }),
      ]);
      expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(1);
      expect(results.filter((r) => r.status === "rejected")).toHaveLength(1);
      g = await store.request(a.player);
      const car = g.cars.find(
        (c) =>
          c.status === "market" &&
          c.price + 25000 < g.cash &&
          !registryBlocked(c),
      )!;
      expect(car).toBeTruthy();
      const buy = {
        type: "buy" as const,
        carId: car.id,
        key: randomUUID(),
        revision: g.revision,
      };
      const bought = await store.request(a.player, buy);
      const replay = await store.request(a.player, buy);
      expect(replay.buys).toBe(1);
      expect(replay.cash).toBe(bought.cash);
      const wallet = await admin
        .from("wallets")
        .select("balance")
        .eq("player_id", a.player)
        .single();
      expect(wallet.error).toBeNull();
      expect(Number(wallet.data?.balance)).toBe(bought.cash);
      const ledger = await admin
        .from("wallet_ledger")
        .select("amount")
        .eq("player_id", a.player);
      expect(ledger.error).toBeNull();
      expect(ledger.data?.reduce((s, e) => s + Number(e.amount), 0)).toBe(
        bought.cash,
      );
      const privateRead = await a.client.from("v2_private_state").select("*");
      expect(privateRead.error).not.toBeNull();
      const privateWrite = await a.client.rpc("commit_v2_state", {
        player: a.player,
        expected_revision: 0,
        request_key: randomUUID(),
        new_state: { cash: 99999999 },
        entries: [],
      });
      expect(privateWrite.error).not.toBeNull();
      const ownWallets = await a.client.from("wallets").select("player_id");
      expect(ownWallets.error).toBeNull();
      expect(ownWallets.data?.map((r) => r.player_id)).toEqual([a.player]);
      const otherState = await b.client
        .from("v2_private_state")
        .select("*")
        .eq("player_id", a.player);
      expect(otherState.error).not.toBeNull();
      for (const c of clients) {
        await c.client.auth.signOut();
        await c.second.auth.signOut();
      }
    } finally {
      // Exact IDs + marker checked again. Refuse cleanup of any untagged account.
      for (const row of [...created]) {
        const lookup = await admin.auth.admin.getUserById(row.id);
        if (
          lookup.error ||
          lookup.data.user?.user_metadata.motor_test_tag !== row.tag
        )
          throw Error(
            "Limpeza interrompida: marcador da conta de teste não confere.",
          );
        for (const table of [
          "v2_operations",
          "v2_runtime",
          "v2_private_state",
          "wallet_ledger",
          "wallets",
          "garages",
          "player_progress",
        ]) {
          const r = await admin.from(table).delete().eq("player_id", row.id);
          if (r.error)
            throw Error(
              `Limpeza pendente da tabela ${table}; IDs preservados no journal privado.`,
            );
        }
        const removed = await admin.auth.admin.deleteUser(row.id);
        if (removed.error)
          throw Error(
            "Limpeza Auth pendente; ID preservado no journal privado.",
          );
        created.splice(
          created.findIndex((r) => r.id === row.id),
          1,
        );
        save();
      }
    }
  },
  120000,
);
