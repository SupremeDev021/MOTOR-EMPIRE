import { createClient } from "@supabase/supabase-js";
import { chromium } from "@playwright/test";
import { request } from "node:http";
import { spawn } from "node:child_process";
import { randomUUID, randomBytes } from "node:crypto";
import {
  writeFileSync,
  existsSync,
  readFileSync,
  openSync,
  mkdirSync,
} from "node:fs";
import assert from "node:assert/strict";
if (process.env.MOTOR_HOSTED_HTTP_TEST !== "1")
  throw Error(
    "Use MOTOR_HOSTED_HTTP_TEST=1 para autorizar a criação e limpeza das contas temporárias no Supabase configurado.",
  );
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key =
    process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)
  throw Error("Configuração Supabase incompleta.");
const admin = createClient(url, key, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const base = "http://127.0.0.1:3001";
mkdirSync(".data/accounts", { recursive: true, mode: 0o700 });
const owned = [],
  journal = ".data/accounts/runtime-test-users.json";
if (existsSync(journal) && JSON.parse(readFileSync(journal)).length)
  throw Error("Pending owned test users in journal");
const save = () =>
  writeFileSync(journal, JSON.stringify(owned), { mode: 0o600 });
const cron = randomBytes(32).toString("hex");
const child = spawn("npm", ["run", "start", "--", "--port", "3001"], {
  env: {
    ...process.env,
    MOTOR_REQUIRE_AUTH: "1",
    MOTOR_ACCOUNT_WORKER: "1",
    MOTOR_DEMO_SCENARIOS: "0",
    CRON_SECRET: cron,
  },
  detached: true,
  stdio: [
    "ignore",
    openSync(".data/accounts/runtime-server.log", "a"),
    openSync(".data/accounts/runtime-server-errors.log", "a"),
  ],
});
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const api = (path, session, body, secret) =>
  new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : undefined;
    const req = request(
      base + path,
      {
        method: body ? "POST" : "GET",
        headers: {
          ...(session
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
          ...(secret ? { Authorization: `Bearer ${secret}` } : {}),
          ...(body
            ? {
                "Content-Type": "application/json",
                "Content-Length": Buffer.byteLength(payload),
                Origin: base,
              }
            : {}),
        },
      },
      (res) => {
        let text = "";
        res.on("data", (chunk) => (text += chunk));
        res.on("end", () => {
          try {
            resolve({ status: res.statusCode, body: JSON.parse(text) });
          } catch {
            reject(Error("Invalid API response"));
          }
        });
      },
    );
    req.on("error", reject);
    req.setTimeout(20000, () => req.destroy(Error("Local API timeout")));
    req.end(payload);
  });
let browser;
const clients = [];
const evidence = { checks: [], base, checkedAt: new Date().toISOString() };
async function action(session, body) {
  const id = randomUUID();
  for (let n = 0; n < 6; n++) {
    const current = await api("/api/game", session);
    assert.equal(current.status, 200);
    if (current.body.life?.pending && body.type !== "life-choice") {
      const event = current.body.life.pending;
      const choice = event.choices.find(
        (c) => c.goodCash >= 0 && c.badCash >= 0,
      );
      assert.ok(choice, "Every life event needs a choice without payment");
      await action(session, {
        type: "life-choice",
        eventId: event.id,
        choice: choice.id,
      });
      continue;
    }
    const result = await api("/api/game", session, {
      ...body,
      key: id,
      revision: current.body.revision,
    });
    if (result.status === 409) continue;
    assert.equal(result.status, 200, result.body.error);
    return result.body;
  }
  throw Error("Repeated revision conflicts");
}
try {
  for (let n = 0; n < 25; n++) {
    try {
      if ((await api("/api/health")).status === 200) break;
    } catch {}
    await sleep(400);
  }
  assert.equal((await api("/api/health")).body.storage, "supabase");
  assert.equal((await api("/api/game")).status, 401);
  assert.equal(
    (await api("/api/game", { access_token: "invalid-runtime-test-token" }))
      .status,
    401,
  );
  assert.equal((await api("/api/internal/tick")).status, 401);
  evidence.checks.push("published-mode-auth-and-health");
  for (let n = 0; n < 2; n++) {
    const tag = randomUUID().replaceAll("-", "").slice(0, 12),
      email = `me-http-${tag}@example.invalid`,
      password = `Me!${randomUUID()}aA1`;
    const created = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        username: `me_http_${tag}`,
        company_name: `ME Homologação ${n}`,
        accepted_terms: true,
        motor_test_tag: tag,
      },
    });
    assert.equal(created.error, null);
    owned.push({ id: created.data.user.id, tag });
    save();
    const client = createClient(
      url,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const login = await client.auth.signInWithPassword({ email, password });
    assert.equal(login.error, null);
    const another = createClient(
      url,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const login2 = await another.auth.signInWithPassword({ email, password });
    assert.equal(login2.error, null);
    clients.push({
      id: created.data.user.id,
      session: login.data.session,
      second: login2.data.session,
      client,
      another,
    });
  }
  const a = clients[0],
    b = clients[1];
  for (const account of clients)
    await action(account.session, { type: "guide-complete" });
  browser = await chromium.launch({
    headless: true,
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox"],
  });
  const contexts = [];
  for (const [, session, viewport] of [
    [a, a.session, { width: 1440, height: 960 }],
    [a, a.second, { width: 390, height: 844 }],
    [b, b.session, { width: 1280, height: 900 }],
  ]) {
    const context = await browser.newContext({ viewport });
    await context.addInitScript(
      ({ storageKey, session }) =>
        localStorage.setItem(storageKey, JSON.stringify(session)),
      {
        storageKey: `sb-${new URL(url).hostname.split(".")[0]}-auth-token`,
        session,
      },
    );
    const page = await context.newPage();
    await page.goto(base + "/jogar");
    if (viewport.width < 850)
      await page
        .getByRole("button", { name: "Abrir menu", exact: true })
        .click();
    try {
      await page
        .getByRole("link", { name: "Salvo na sua conta" })
        .waitFor({ timeout: 30000 });
    } catch (e) {
      console.log("UI CHECK", await page.locator("body").innerText());
      await page.screenshot({
        path: ".data/accounts/hosted-runtime-failure.png",
      });
      throw e;
    }
    contexts.push({ context, page });
  }
  await action(a.session, {
    type: "shop-settings",
    settings: { name: "ME Loja validada" },
  });
  const same = await api("/api/game", a.second),
    other = await api("/api/game", b.session);
  assert.equal(same.body.simulation.company.name, "ME Loja validada");
  assert.notEqual(other.body.simulation.company.name, "ME Loja validada");
  evidence.checks.push(
    "real-browser-desktop-mobile-two-devices-and-account-isolation",
  );
  const before = (await api("/api/game", a.session)).body;
  const borrowed = await action(a.session, {
    type: "take-loan",
    amount: 300000,
    term: 3,
    choice: "accept",
  });
  const loan = borrowed.simulation.loans.at(-1);
  assert.equal(borrowed.cash, before.cash + 297000);
  const settled = await action(a.session, {
    type: "settle-loan",
    choice: loan.id,
  });
  assert.equal(settled.cash, before.cash - 3000);
  evidence.checks.push("bank-contract-and-early-settlement");
  const privateState = await admin
    .from("v2_private_state")
    .select("state")
    .eq("player_id", a.id)
    .single();
  assert.equal(privateState.error, null);
  const cash = settled.cash;
  const car = privateState.data.state.cars
    .filter(
      (c) =>
        c.status === "market" &&
        c.price + 25000 + 10000 < cash &&
        !["media", "grande"].includes(c.damageClass) &&
        c.registry &&
        !c.registry.bankSearch &&
        !c.registry.financing &&
        !c.registry.taxes &&
        !c.registry.licensing &&
        !c.registry.fines.some((f) => !f.paid),
    )
    .sort((x, y) => x.price - y.price)[0];
  assert.ok(car);
  const bought = await action(a.session, { type: "buy", carId: car.id });
  assert.equal(bought.buys, 1);
  const diagnostic = await action(a.session, {
    type: "diagnose",
    carId: car.id,
    choice: "motor",
  });
  const job = diagnostic.cars.find((c) => c.id === car.id).jobs[0];
  assert.ok(
    job.ends - job.started >= 60000 && job.ends - job.started <= 300000,
  );
  // Close every browser: completion below must come from the hosted adapter's
  // worker, before any player request triggers catch-up.
  for (const c of contexts) await c.context.close();
  await browser.close();
  browser = undefined;
  let done = false;
  while (Date.now() < job.ends + 45000) {
    await sleep(2000);
    const r = await admin
      .from("v2_private_state")
      .select("state")
      .eq("player_id", a.id)
      .single();
    assert.equal(r.error, null);
    const c = r.data.state.cars.find((c) => c.id === car.id);
    if (
      c.components
        .filter((p) => p.group === "motor")
        .every((p) => p.diagnosed) &&
      !c.jobs.length
    ) {
      done = true;
      break;
    }
  }
  assert.equal(done, true, "diagnosis must finish with browser closed");
  evidence.checks.push("purchase-and-offline-workshop-worker");
  const ready = (await api("/api/game", a.session)).body;
  const readyCar = ready.cars.find((c) => c.id === car.id);
  await action(a.session, {
    type: "list",
    carId: car.id,
    amount: readyCar.market,
  });
  assert.equal(
    (await api("/api/game", a.session)).body.cars.find((c) => c.id === car.id)
      .offer,
    undefined,
  );
  let sold;
  for (let attempt = 0; attempt < 5 && !sold; attempt++) {
    let contact;
    const deadline = Date.now() + 90000;
    while (Date.now() < deadline) {
      await sleep(2500);
      const current = await api("/api/game", a.session);
      assert.equal(current.status, 200);
      contact = current.body.cars.find((c) => c.id === car.id).sale?.active;
      if (contact) break;
    }
    assert.ok(contact, "Delayed buyer must arrive");
    const checked = await action(a.session, {
      type: "buyer-check",
      carId: car.id,
      contactId: contact.id,
    });
    if (
      checked.cars.find((c) => c.id === car.id).sale.active.checkResult ===
      "pending"
    ) {
      await action(a.session, {
        type: "buyer-decline",
        carId: car.id,
        contactId: contact.id,
      });
      continue;
    }
    sold = await action(a.session, {
      type: "sell",
      carId: car.id,
      contactId: contact.id,
    });
  }
  assert.ok(sold, "A checked buyer must complete the trade");
  assert.equal(sold.sales, 1);
  assert.equal(sold.cars.find((c) => c.id === car.id).status, "sold");
  evidence.checks.push("listing-and-vehicle-sale");
  assert.equal(
    (await api("/api/internal/tick", undefined, undefined, cron)).status,
    200,
  );
  evidence.checks.push("authenticated-cron-endpoint");
  for (const account of clients) {
    const state = await api("/api/game", account.session);
    if (state.body.life?.pending) {
      const event = state.body.life.pending;
      const choice = event.choices.find(
        (c) => c.goodCash >= 0 && c.badCash >= 0,
      );
      await action(account.session, {
        type: "life-choice",
        eventId: event.id,
        choice: choice.id,
      });
    }
    const room = await api("/api/auction-room", account.session);
    assert.equal(room.status, 200);
    const oldCash = (await api("/api/game", account.session)).body.cash;
    const join = await api("/api/auction-room", account.session, {
      type: "join",
      accepted: true,
      key: randomUUID(),
      revision: room.body.revision,
    });
    if (join.status === 400 && join.body.error === "Sala encerrada.") continue;
    assert.equal(join.status, 200, join.body.error);
    assert.equal(
      (await api("/api/game", account.session)).body.cash,
      oldCash - join.body.deposit,
    );
    const leave = await api("/api/auction-room", account.session, {
      type: "leave",
      key: randomUUID(),
      revision: join.body.revision,
    });
    assert.equal(leave.status, 200, leave.body.error);
    assert.equal((await api("/api/game", account.session)).body.cash, oldCash);
  }
  evidence.checks.push("shared-auction-deposit-and-refund");
  for (const account of clients) {
    const r = await admin
      .from("wallets")
      .select("balance")
      .eq("player_id", account.id)
      .single();
    assert.equal(r.error, null);
    const l = await admin
      .from("wallet_ledger")
      .select("amount")
      .eq("player_id", account.id);
    assert.equal(l.error, null);
    assert.equal(
      Number(r.data.balance),
      l.data.reduce((sum, e) => sum + Number(e.amount), 0),
    );
  }
  evidence.checks.push("wallet-ledger-conservation");
  evidence.status = "passed";
  console.log(JSON.stringify(evidence));
} finally {
  if (browser) await browser.close();
  try {
    process.kill(-child.pid, "SIGTERM");
  } catch (error) {
    if (error.code !== "ESRCH") throw error;
  }
  for (const c of clients) {
    await c.client.auth.signOut();
    await c.another.auth.signOut();
  }
  for (const row of [...owned]) {
    const lookup = await admin.auth.admin.getUserById(row.id);
    assert.equal(
      lookup.data.user?.user_metadata.motor_test_tag,
      row.tag,
      "cleanup owner marker",
    );
    const r = await admin
      .from("v2_private_state")
      .select("state")
      .eq("player_id", row.id)
      .maybeSingle();
    assert.equal(r.error, null);
    assert.equal(
      r.data?.state.onlineReserved ?? 0,
      0,
      "Never delete account with shared collateral",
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
      assert.equal(r.error, null, `cleanup ${table}`);
    }
    const removed = await admin.auth.admin.deleteUser(row.id);
    assert.equal(removed.error, null);
    owned.splice(
      owned.findIndex((r) => r.id === row.id),
      1,
    );
    save();
  }
  evidence.cleaned = owned.length === 0;
  writeFileSync(
    ".data/accounts/runtime-validation.json",
    JSON.stringify(evidence, null, 2),
  );
}
