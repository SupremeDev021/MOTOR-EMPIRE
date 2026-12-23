export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { accountRequired, accountConfigured } =
      await import("./server/accounts/client");
    if (!accountRequired()) {
      const { getStore } = await import("./server/store");
      getStore();
    }
    if (
      process.env.VERCEL !== "1" &&
      process.env.MOTOR_ACCOUNT_WORKER === "1" &&
      accountConfigured()
    ) {
      const { startAccountWorker } = await import("./server/accounts/runtime");
      startAccountWorker();
    }
  }
}
