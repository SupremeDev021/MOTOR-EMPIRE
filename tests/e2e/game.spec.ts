import { test, expect } from "@playwright/test";
test("landing e ciclo jogável completo", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { name: /Todo império/ }),
  ).toBeVisible();
  await page.getByRole("link", { name: "Jogar agora", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Explorar marketplace", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Detalhes Fiat Uno", exact: true })
    .click();
  const modal = page.getByRole("dialog");
  await modal
    .getByRole("button", {
      name: /^(Conversar com vendedor|Negociar repasse)$/,
    })
    .click();
  await expect(
    modal.getByRole("log", { name: "Histórico da negociação" }),
  ).toBeVisible();
  await modal
    .getByRole("button", { name: "Quantos donos teve?", exact: true })
    .click();
  await expect(
    modal.getByRole("log").getByText(/O histórico virtual registra/),
  ).toBeVisible();
  await modal
    .getByRole("button", { name: "Fazer proposta", exact: true })
    .click();
  await modal.getByLabel("Sua proposta (R$)").fill("12860");
  await modal.getByRole("button", { name: "Enviar proposta" }).click();
  await expect(
    modal.getByRole("log").getByText(/Fechado! Atualizei o anúncio/),
  ).toBeVisible();
  await modal
    .getByRole("button", { name: "Comprar veículo", exact: true })
    .click();
  await expect(
    modal.getByText("Compra concluída!", { exact: true }),
  ).toBeVisible();
  await modal.getByRole("button", { name: "Ver veículo na garagem" }).click();
  await expect(
    modal.getByRole("button", { name: /Revisão geral/ }),
  ).toBeVisible();
  await modal.getByRole("button", { name: "Fechar detalhes" }).click();
  await page.getByRole("button", { name: /^(Minha garagem|Garagem)$/ }).click();
  await expect(
    page.getByRole("heading", { name: "Minha garagem", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Detalhes Fiat Uno", exact: true })
    .click();

  await modal.getByRole("button", { name: /Revisão geral/ }).click();
  await expect(modal.getByText("Seu veículo está na oficina.")).toBeVisible();
  await expect(modal.getByLabel("Preço do anúncio (R$)")).toBeVisible({
    timeout: 15000,
  });
  await modal.getByLabel("Preço do anúncio (R$)").fill("19000");
  await modal
    .getByRole("button", { name: "Anunciar veículo", exact: true })
    .click();
  await expect(
    modal.getByRole("log").getByText(/Posso oferecer/),
  ).toBeVisible();
  await modal
    .getByRole("button", { name: "Como será o pagamento?", exact: true })
    .click();
  await expect(
    modal.getByRole("log").getByText(/Pagamento integral em moeda virtual/),
  ).toBeVisible();
  await modal.getByRole("button", { name: "Pedir uma oferta melhor" }).click();
  await modal.getByRole("button", { name: "Aceitar e concluir venda" }).click();
  await expect(
    modal.getByRole("heading", { name: "Negócio fechado!", exact: true }),
  ).toBeVisible();
  await modal.getByRole("button", { name: /Consultar financeiro/ }).click();
  await expect(
    page.getByRole("cell", {
      name: "Venda para NPC (líquida de taxa)",
      exact: true,
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("API isola sessões e rejeita replay financeiro e origem cruzada", async ({
  request,
  playwright,
}) => {
  const first = await request.get("/api/game");
  const state = await first.json();
  const key = crypto.randomUUID();
  for (const amount of [1, 10000000000]) {
    const rejected = await request.post("/api/game", {
      headers: { Origin: "http://127.0.0.1:3000" },
      data: {
        type: "negotiate",
        carId: "v0",
        amount,
        key: crypto.randomUUID(),
        revision: state.revision,
      },
    });
    expect(rejected.status()).toBe(400);
    expect((await rejected.json()).error).toContain("Proposta permitida");
  }
  const body = { type: "buy", carId: "v0", key, revision: state.revision };
  const opts = { headers: { Origin: "http://127.0.0.1:3000" }, data: body };
  const bought = await request.post("/api/game", opts);
  expect(bought.ok()).toBeTruthy();
  const result = await bought.json();
  const repeated = await request.post("/api/game", opts);
  expect((await repeated.json()).cash).toBe(result.cash);
  const stale = await request.post("/api/game", {
    ...opts,
    data: { ...body, key: crypto.randomUUID() },
  });
  expect(stale.status()).toBe(409);
  const crossed = await request.post("/api/game", {
    ...opts,
    headers: { Origin: "https://attacker.invalid" },
  });
  expect(crossed.status()).toBe(403);
  const second = await playwright.request.newContext({
    baseURL: "http://127.0.0.1:3000",
  });
  expect((await (await second.get("/api/game")).json()).cash).toBe(3000000);
  await second.dispose();
});

test("filtros, leilão NPC e navegação sem erros de navegador", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await page.screenshot({
    path: `test-results/dashboard-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Explorar marketplace", exact: true })
    .click();
  await page.getByLabel("Buscar marca ou modelo").fill("inexistente");
  await expect(page.getByText("Nenhum veículo por aqui.")).toBeVisible();
  await page.getByLabel("Buscar marca ou modelo").fill("");
  await page
    .getByRole("button", { name: "Cabe no meu saldo", exact: true })
    .click();
  await page.screenshot({
    path: `test-results/marketplace-${test.info().project.name}.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.getByRole("button", { name: "Leilões", exact: true }).click();
  await page.getByRole("button", { name: /Dar lance de/ }).click();
  await expect(page.getByText(/Você lidera/)).toBeVisible();
  await expect(page.getByText(/Você lidera/)).not.toBeVisible({
    timeout: 12000,
  });
  await page.getByRole("button", { name: "Notificações", exact: true }).click();
  await expect(
    page.getByText(
      "Seu lance foi superado por Augusto • NPC. A reserva foi devolvida.",
    ),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("compra por origem pública configurada com Host interno", async ({
  request,
}) => {
  const g = await (await request.get("/api/game")).json();
  const origin = `https://${process.env.CODEX_PREVIEW_HOST || "preview.motor-empire.test"}`;
  const response = await request.post("/api/game", {
    headers: { Origin: origin },
    data: {
      type: "buy",
      carId: "v0",
      key: crypto.randomUUID(),
      revision: g.revision,
    },
  });
  expect(response.status()).toBe(200);
  const bought = await response.json();
  expect(bought.cars.find((c: { id: string }) => c.id === "v0").status).toBe(
    "garage",
  );
  expect(bought.cash).toBeLessThan(g.cash);
});

test("repasse abre conversa, envia respostas e preserva histórico ao reabrir", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  const menu = page.getByRole("button", { name: "Abrir menu" });
  if (await menu.isVisible()) await menu.click();
  await page.getByRole("button", { name: "Repasses", exact: true }).click();
  await page
    .getByRole("button", { name: "Detalhes Chevrolet Celta", exact: true })
    .click();
  const modal = page.getByRole("dialog");
  await modal
    .getByRole("button", { name: "Negociar repasse", exact: true })
    .click();
  const log = modal.getByRole("log", { name: "Histórico da negociação" });
  await modal
    .getByRole("button", { name: "Está tudo funcionando?", exact: true })
    .click();
  await expect(log.getByText(/A condição mecânica está em/)).toBeVisible();
  await modal
    .getByLabel("Escolha uma resposta", { exact: true })
    .selectOption("owners");
  await modal
    .getByRole("button", { name: "Enviar resposta", exact: true })
    .click();
  await expect(log.getByText(/O histórico virtual registra/)).toBeVisible();
  await page.screenshot({
    path: `test-results/negociacao-${test.info().project.name}.png`,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await modal
    .getByRole("button", { name: "Voltar aos detalhes", exact: true })
    .click();
  await modal
    .getByRole("button", { name: "Negociar repasse", exact: true })
    .click();
  await expect(log.getByText(/A condição mecânica está em/)).toHaveCount(1);
  await modal
    .getByRole("button", { name: "Fazer proposta", exact: true })
    .click();
  await modal.getByLabel("Sua proposta (R$)").fill("1");
  await expect(
    modal.getByRole("button", { name: "Enviar proposta", exact: true }),
  ).toBeDisabled();
  await expect(modal.locator("#proposal-limits")).toContainText("Mínimo");
  await modal.getByLabel("Sua proposta (R$)").fill("238735");
  await modal.getByLabel("Sua proposta (R$)").press("Tab");
  await expect(modal.getByLabel("Sua proposta (R$)")).toHaveValue(
    /^R\$\s238\.735,00$/,
  );
  await expect(
    modal.getByRole("button", { name: "Enviar proposta", exact: true }),
  ).toBeDisabled();
  await modal.getByLabel("Sua proposta (R$)").fill("12.000,01");
  await expect(modal.getByLabel("Sua proposta (R$)")).toHaveValue(
    "R$ 12.000,01",
  );
  await page.screenshot({
    path: `test-results/proposta-${test.info().project.name}.png`,
  });
  await modal
    .getByRole("button", { name: "Enviar proposta", exact: true })
    .click();
  await expect(log.getByText(/Aceito a partir de/)).toBeVisible();
  await expect(log.getByText(/Minha proposta é/)).toContainText("12.000,01");
  const state = await (await page.request.get("/api/game")).json();
  expect(state.cash).toBe(3000000);
});
