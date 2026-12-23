import { test, expect } from "@playwright/test";
import { advanceContract } from "./clock-fixture";
const origin = `http://127.0.0.1:${process.env.E2E_PORT || "3001"}`;
test("guia inicial usa a carteira da partida, pode ser concluído e não reabre", async ({
  page,
}) => {
  const loaded = page.waitForResponse(
    (r) =>
      r.url().endsWith("/api/game") &&
      r.request().method() === "GET" &&
      r.status() === 200,
  );
  await page.goto("/jogar");
  await loaded;
  const guide = page.getByRole("dialog", { name: "Tutorial" });
  await expect(guide).toBeVisible();
  await expect(guide).toContainText("R$ 30.000");
  const initial = await (await page.request.get("/api/game")).json();
  expect(initial.cash).toBe(3000000);
  for (let i = 0; i < 6; i++)
    await guide.getByRole("button", { name: "Próximo", exact: true }).click();
  await guide.getByRole("button", { name: "Vamos jogar", exact: true }).click();
  await expect(guide).toHaveCount(0);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await expect(guide).toHaveCount(0);
  const final = await (await page.request.get("/api/game")).json();
  expect(final.cash).toBe(initial.cash);
  expect(final.ledger).toEqual(initial.ledger);
  expect(final.guide.completed).toBe(true);
});
test("oficina diagnostica todos os sistemas e permite selecionar todas as peças reparáveis", async ({
  page,
}) => {
  await page.goto("/jogar");
  await page
    .getByRole("button", { name: "Começar a jogar", exact: true })
    .click();
  let state = await (await page.request.get("/api/game")).json();
  const bought = await page.request.post("/api/game", {
    headers: { origin },
    data: {
      type: "buy",
      carId: "v0",
      key: crypto.randomUUID(),
      revision: state.revision,
    },
  });
  expect(bought.status()).toBe(200);
  await page.goto("/jogar#oficina");
  await expect(
    page.getByRole("heading", { name: "Oficina", exact: true }),
  ).toBeVisible();
  const action = page.getByRole("button", {
    name: /Diagnosticar todas as peças/,
  });
  await action.click();
  await expect(
    page.getByText("Diagnóstico em andamento", { exact: true }),
  ).toBeVisible();
  state = await (await page.request.get("/api/game")).json();
  expect(state.cars[0].jobs[0].keys.length).toBe(
    state.cars[0].components.length,
  );
  await advanceContract(page, "jobs");
  await page
    .getByRole("button", { name: /Selecionar todas as peças reparáveis/ })
    .click();
  const boxes = page.locator('.workshop-panel input[type="checkbox"]:enabled');
  expect(await boxes.count()).toBeGreaterThan(7);
  for (const box of await boxes.all()) await expect(box).toBeChecked();
  await page
    .getByRole("button", { name: "Limpar seleção", exact: true })
    .click();
  for (const box of await boxes.all()) await expect(box).not.toBeChecked();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
