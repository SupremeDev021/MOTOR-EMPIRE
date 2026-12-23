import { getSupabase } from "./supabase";
import type { Game } from "@/game/engine";
export type PlayerGame = Game & {
  identity: { kind: "guest" } | { kind: "account"; id: string };
};
export function identityOf(g: PlayerGame) {
  return g.identity?.kind === "account" ? g.identity.id : "guest";
}
export async function gameFetch(
  path: "/api/game" | "/api/auction-room",
  init: RequestInit = {},
  expectedIdentity?: string,
) {
  const client = getSupabase();
  const result = client ? await client.auth.getSession() : null;
  if (result?.error)
    throw Error("Não foi possível verificar sua sessão. Entre novamente.");
  const session = result?.data.session;
  const identity = session?.user.id ?? "guest";
  if (expectedIdentity && expectedIdentity !== identity)
    throw Error("A conta mudou. Aguarde a atualização da partida.");
  const headers = new Headers(init.headers);
  if (session) headers.set("Authorization", `Bearer ${session.access_token}`);
  const response = await fetch(path, { ...init, headers, cache: "no-store" });
  const current = client ? await client.auth.getSession() : null;
  if (
    current?.error ||
    (current?.data.session?.user.id ?? "guest") !== identity
  )
    throw Error("A conta mudou. Aguarde a atualização da partida.");
  return response;
}
