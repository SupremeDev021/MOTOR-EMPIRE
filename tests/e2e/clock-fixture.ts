import { DatabaseSync } from "node:sqlite";
import { resolve, dirname, basename } from "node:path";
import type { Page } from "@playwright/test";
import type { Game } from "../../src/game/engine";
// Test-runner-only clock fixture. No production endpoint or runtime flag exists.
export async function advanceContract(
  page: Page,
  kind: "jobs" | "buyer" | "documentation" | "life",
) {
  const base = new URL(page.url());
  if (
    base.hostname !== "127.0.0.1" ||
    base.port !== (process.env.E2E_PORT || "3001")
  )
    throw Error("Clock fixture requires isolated loopback server");
  const path = resolve(process.env.MOTOR_E2E_DB || ".data/e2e.sqlite");
  if (
    dirname(path) !== resolve(".data") ||
    !/^e2e(?:[-\w]*)\.sqlite$/.test(basename(path))
  )
    throw Error("Clock fixture requires a dedicated e2e database");
  const id = (await page.context().cookies(base.origin)).find(
    (c) => c.name === "me_demo_v2",
  )?.value;
  if (!id) throw Error("Missing test session");
  const db = new DatabaseSync(path);
  try {
    db.exec("PRAGMA busy_timeout=5000; BEGIN IMMEDIATE");
    const row = db
      .prepare("SELECT state FROM demo_sessions WHERE id=?")
      .get(id) as { state: string };
    const session = JSON.parse(row.state),
      g = session.game as Game,
      now = Date.now();
    let contracts = 0;
    if (kind === "life") {
      if (!g.life?.nextAt || g.life.pending)
        throw Error("Missing scheduled life decision");
      g.life.nextAt = now - 1;
      contracts++;
    }
    for (const c of g.cars) {
      if (kind === "jobs")
        for (const j of c.jobs ?? []) {
          const duration = j.ends - j.started!;
          if (duration < 60000 || duration > 300000)
            throw Error("Invalid service contract");
          j.ends = now - 1;
          contracts++;
        }
      if (kind === "buyer" && c.status === "listed" && c.sale?.nextAt) {
        c.sale.nextAt = now - 1;
        contracts++;
      }
      if (kind === "documentation" && c.documentationJob) {
        const j = c.documentationJob,
          duration = j.ends - j.started;
        if (duration < 60000 || duration > 300000)
          throw Error("Invalid document contract");
        j.ends = now - 1;
        contracts++;
      }
    }
    if (!contracts) throw Error("No contract to advance");
    db.prepare("UPDATE demo_sessions SET state=?,next_due=? WHERE id=?").run(
      JSON.stringify(session),
      now - 1,
      id,
    );
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  } finally {
    db.close();
  }
  await page.request.get("/api/game");
}
