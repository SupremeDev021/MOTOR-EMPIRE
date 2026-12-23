import { AccountStore } from "./store";
import { SupabaseAccountRepository } from "./repository";
import { AccountRooms, SupabaseRoomRepository } from "./room";
let store: AccountStore | undefined;
let rooms: AccountRooms | undefined;
export function getAccountStore() {
  return (store ??= new AccountStore(new SupabaseAccountRepository()));
}
export function getAccountRooms() {
  return (rooms ??= new AccountRooms(
    getAccountStore(),
    new SupabaseRoomRepository(
      getAccountStore().repository as SupabaseAccountRepository,
    ),
  ));
}
let running = false;
export async function processAccounts() {
  if (running) return { busy: true };
  running = true;
  try {
    await getAccountRooms().processDue();
    const completed = await getAccountStore().processDue();
    return { completed };
  } finally {
    running = false;
  }
}
export function startAccountWorker() {
  const timer = setInterval(() => {
    void processAccounts().catch(() =>
      console.error("account_worker_unavailable"),
    );
  }, 1000);
  timer.unref();
}
