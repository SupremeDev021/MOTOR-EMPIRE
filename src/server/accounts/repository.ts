import type { SupabaseClient } from "@supabase/supabase-js";
import type { Game } from "../../game/engine";
import { getAccountClient, databaseError, AccountError } from "./client";
export type AccountRecord = { state: Game; revision: number };
export type AccountChange = {
  player: string;
  expected_revision: number;
  request_key: string;
  state: Game;
  entries: Game["ledger"];
  due_at: string;
};
export interface AccountRepository {
  load(
    player: string,
    key?: string,
  ): Promise<{ record?: AccountRecord; processed: boolean; company: string }>;
  consume(player: string): Promise<void>;
  commit(change: AccountChange): Promise<{ revision: number; replay: boolean }>;
  due(): Promise<{ player_id: string; state: Game; revision: number }[]>;
  ping(): Promise<void>;
}
export class SupabaseAccountRepository implements AccountRepository {
  constructor(public client: SupabaseClient = getAccountClient()) {}
  async load(player: string, key?: string) {
    const [snapshot, profile, operation] = await Promise.all([
      this.client
        .from("v2_private_state")
        .select("revision,state")
        .eq("player_id", player)
        .maybeSingle(),
      this.client
        .from("profiles")
        .select("company_name")
        .eq("id", player)
        .maybeSingle(),
      key
        ? this.client
            .from("v2_operations")
            .select("revision")
            .eq("player_id", player)
            .eq("request_key", key)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
    ]);
    for (const result of [snapshot, profile, operation])
      if (result.error) databaseError(result.error);
    if (!profile.data)
      throw new AccountError(
        "Complete o cadastro da conta para continuar.",
        409,
        "profile_required",
      );
    if (
      snapshot.data &&
      (!Array.isArray(snapshot.data.state?.cars) ||
        snapshot.data.state.simulation?.version !== 2)
    )
      throw new AccountError(
        "O progresso desta conta precisa de revisão de migração.",
        409,
        "migration_required",
      );
    return {
      record: snapshot.data as AccountRecord | undefined,
      processed: !!operation.data,
      company: profile.data.company_name as string,
    };
  }
  async consume(player: string) {
    const r = await this.client.rpc("consume_account_request_v2", { player });
    if (r.error) databaseError(r.error);
  }
  async commit(c: AccountChange) {
    const r = await this.client.rpc("commit_account_v2", {
      player: c.player,
      expected_revision: c.expected_revision,
      request_key: c.request_key,
      new_state: c.state,
      entries: c.entries,
      due_at: c.due_at,
    });
    if (r.error) databaseError(r.error);
    return r.data as { revision: number; replay: boolean };
  }
  async due() {
    const r = await this.client.rpc("claim_due_accounts_v2", {
      batch_size: 50,
    });
    if (r.error) databaseError(r.error);
    return r.data as { player_id: string; state: Game; revision: number }[];
  }
  async ping() {
    const r = await this.client.rpc("account_health_v2");
    if (r.error) databaseError(r.error);
    if (r.data?.protocol !== 1)
      throw new AccountError("Atualização do armazenamento pendente.");
  }
}
