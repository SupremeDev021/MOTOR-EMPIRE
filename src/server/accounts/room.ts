import { GameStore } from "../store";
import { roomRequest, roomView, processRoomTick, type Room } from "../rooms";
import { AccountError, databaseError } from "./client";
import { accountChange, AccountStore } from "./store";
import {
  SupabaseAccountRepository,
  type AccountRecord,
  type AccountChange,
} from "./repository";
export type RoomAction = {
  type: "join" | "bid" | "leave";
  key: string;
  revision: number;
  accepted?: boolean;
};
export interface RoomRepository {
  loadRoom(): Promise<{ revision: number; state: Room } | null>;
  loadPlayers(ids: string[]): Promise<Map<string, AccountRecord>>;
  commitRoom(
    revision: number,
    state: Room,
    changes: AccountChange[],
  ): Promise<void>;
}
export class SupabaseRoomRepository implements RoomRepository {
  constructor(public accounts: SupabaseAccountRepository) {}
  async loadRoom() {
    const r = await this.accounts.client.rpc("load_account_room_v2");
    if (r.error) databaseError(r.error);
    return r.data as { revision: number; state: Room } | null;
  }
  async loadPlayers(ids: string[]) {
    if (!ids.length) return new Map<string, AccountRecord>();
    const r = await this.accounts.client
      .from("v2_private_state")
      .select("player_id,state,revision")
      .in("player_id", ids);
    if (r.error) databaseError(r.error);
    return new Map(
      (r.data ?? []).map((row) => [
        row.player_id,
        { state: row.state, revision: row.revision },
      ]),
    );
  }
  async commitRoom(revision: number, state: Room, changes: AccountChange[]) {
    const r = await this.accounts.client.rpc("commit_account_room_v2", {
      expected_revision: revision,
      new_room: state,
      changes,
    });
    if (r.error) databaseError(r.error);
  }
}
// SQLite is only an in-memory computation bridge for the existing transactional
// engine. PostgreSQL remains the sole authority: room AND every affected wallet
// are committed together by one compare-and-set RPC. No local files are used.
export class AccountRooms {
  constructor(
    public accounts: AccountStore,
    public repository: RoomRepository,
  ) {}
  async request(player: string, action?: RoomAction, now = Date.now()) {
    await this.accounts.request(player, undefined, now);
    for (let attempt = 0; ; attempt++) {
      try {
        return await this.run(player, action, now);
      } catch (error) {
        if (
          attempt >= 2 ||
          !(error instanceof AccountError) ||
          error.code !== "revision_conflict"
        )
          throw error;
      }
    }
  }
  private async run(
    player: string | undefined,
    action: RoomAction | undefined,
    now: number,
  ) {
    const loaded = await this.repository.loadRoom();
    if (
      !player &&
      (!loaded || loaded.state.closed || loaded.state.lot.ends > now)
    )
      return undefined;
    const room = loaded?.state;
    // Only inactive spectators can be pruned. Deposits/participants survive absence.
    if (room)
      for (const [id, member] of Object.entries(room.members)) {
        if (!member.joined && now - member.seen > 900000)
          delete room.members[id];
      }
    const ids = [
      ...new Set([
        ...(room && !room.closed
          ? Object.entries(room.members)
              .filter(([, m]) => m.joined)
              .map(([id]) => id)
          : []),
        ...(player ? [player] : []),
      ]),
    ];
    if (
      ids.length > 100 ||
      (player &&
        room &&
        !room.members[player] &&
        !room.closed &&
        Object.keys(room.members).length >= 100)
    )
      throw new AccountError(
        "A sala está cheia. Tente novamente mais tarde.",
        429,
        "room_full",
      );
    const records = await this.repository.loadPlayers(ids);
    if (ids.some((id) => !records.has(id)))
      throw new AccountError(
        "Um participante está indisponível. A liquidação será tentada novamente.",
      );
    const processed =
      player && action
        ? (await this.accounts.repository.load(player, action.key)).processed
        : false;
    if (processed && room && player) return roomView(room, player, now);
    const memory = new GameStore(":memory:");
    try {
      for (const [id, record] of records)
        memory.save(
          id,
          {
            game: structuredClone(record.state),
            expires: now + 86400000,
            window: now,
            count: 0,
            keys: [],
          },
          now,
        );
      if (room)
        memory.db
          .prepare("INSERT INTO demo_rooms VALUES(?,?,?,?)")
          .run(
            room.id,
            JSON.stringify(room),
            room.lot.ends,
            room.closed ? 1 : 0,
          );
      let result;
      try {
        if (player) result = roomRequest(memory, player, action, now);
        else memory.transaction(() => processRoomTick(memory, now));
      } catch (error) {
        throw new AccountError((error as Error).message, 400, "invalid_action");
      }
      const row = memory.db
        .prepare("SELECT state FROM demo_rooms ORDER BY rowid DESC LIMIT 1")
        .get() as { state: string };
      const next: Room = JSON.parse(row.state);
      const changes: AccountChange[] = [];
      for (const [id, previous] of records) {
        const state = memory.load(id)!.game;
        if (JSON.stringify(state) !== JSON.stringify(previous.state))
          changes.push(
            accountChange(
              id,
              previous,
              state,
              id === player ? action?.key : undefined,
            ),
          );
      }
      await this.repository.commitRoom(loaded?.revision ?? 0, next, changes);
      return result;
    } finally {
      memory.db.close();
    }
  }
  async processDue(now = Date.now()) {
    for (let attempt = 0; ; attempt++) {
      try {
        await this.run(undefined, undefined, now);
        return;
      } catch (error) {
        if (
          attempt >= 2 ||
          !(error instanceof AccountError) ||
          error.code !== "revision_conflict"
        )
          throw error;
      }
    }
  }
}
