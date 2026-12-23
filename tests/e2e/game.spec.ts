import { test, expect, Page, Locator } from "@playwright/test";
import { money } from "../../src/game/config";
import { parseBRL } from "../../src/game/currency";
const origin = `http://127.0.0.1:${process.env.E2E_PORT || "3001"}`;
async function clickAction(page: Page, button: Locator) {
  for (let i = 0; i < 3; i++) {
    const response = page.waitForResponse(
      (r) => r.url().endsWith("/api/game") && r.request().method() === "POST",
    );
    await button.click();
    const r = await response;
    if (r.status() === 409) {
      await expect(button).toBeEnabled();
      continue;
    }
    expect(r.status(), JSON.stringify(await r.json())).toBe(200);
    return;
  }
  throw Error("Estado não estabilizou para a ação.");
}
async function nav(page: Page, label: string) {
  const menu = page.getByRole("button", { name: "Abrir menu" });
  if (
    !(await page
      .getByRole("button", { name: label, exact: true })
      .isVisible()) &&
    (await menu.isVisible())
  )
    await menu.click();
  await page.getByRole("button", { name: label, exact: true }).click();
}
test("ciclo V2: conversa, compra, diagnóstico, reparo, anúncio e venda auditável", async ({
  page,
}) => {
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
  await clickAction(
    page,
    modal.getByRole("button", { name: "Conversar com vendedor", exact: true }),
  );
  const log = modal.getByRole("log");
  await clickAction(
    page,
    modal.getByRole("button", { name: "Quantos donos teve?", exact: true }),
  );
  await expect(log.getByText(/O histórico virtual registra/)).toBeVisible();
  let state = await (await page.request.get("/api/game")).json();
  await modal
    .getByRole("button", { name: "Fazer proposta", exact: true })
    .click();
  await modal
    .getByLabel("Sua proposta (R$)")
    .fill(money(Math.round(state.cars[0].price * 0.95)));
  await clickAction(
    page,
    modal.getByRole("button", { name: "Enviar proposta", exact: true }),
  );
  await expect(log.getByText(/Minha proposta é/)).toBeVisible();
  await clickAction(
    page,
    modal.getByRole("button", { name: "Comprar veículo", exact: true }),
  );
  await expect(
    modal.getByRole("heading", { name: "Compra concluída!", exact: true }),
  ).toBeVisible();
  await modal.getByRole("button", { name: "Ver veículo na garagem" }).click();
  await clickAction(
    page,
    modal.getByRole("button", { name: /^Diagnosticar motor/ }),
  );
  const component = modal.getByRole("checkbox", { name: /^Cabeçote/ });
  await expect(component).toBeEnabled({ timeout: 15000 });
  await component.check();
  await clickAction(
    page,
    modal.getByRole("button", {
      name: "Contratar reparos selecionados",
      exact: true,
    }),
  );
  await expect(
    modal.getByText("Reparo em andamento", { exact: true }),
  ).toBeVisible();
  await expect(modal.getByLabel("Preço do anúncio (R$)")).toBeVisible({
    timeout: 15000,
  });
  state = await (await page.request.get("/api/game")).json();
  await modal
    .getByLabel("Preço do anúncio (R$)")
    .fill(String(Math.round(state.cars[0].market / 100)));
  await clickAction(
    page,
    modal.getByRole("button", { name: "Anunciar veículo", exact: true }),
  );
  await expect(
    modal.getByRole("log").getByText(/Posso oferecer/),
  ).toBeVisible();
  await clickAction(
    page,
    modal.getByRole("button", { name: "Como será o pagamento?", exact: true }),
  );
  await clickAction(
    page,
    modal.getByRole("button", { name: "Pedir uma oferta melhor", exact: true }),
  );
  await clickAction(
    page,
    modal.getByRole("button", {
      name: "Aceitar e concluir venda",
      exact: true,
    }),
  );
  await expect(
    modal.getByRole("heading", { name: "Negócio fechado!", exact: true }),
  ).toBeVisible();
  await modal.getByRole("button", { name: "Consultar financeiro" }).click();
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
test("API preserva idempotência, limites, revisão, origem e isolamento", async ({
  request,
  playwright,
}) => {
  const state = await (await request.get("/api/game")).json();
  expect(state.cars[0].components[0]).not.toHaveProperty("condition");
  expect(state.simulation).not.toHaveProperty("seed");
  for (const amount of [1, 10000000000]) {
    const r = await request.post("/api/game", {
      headers: { Origin: origin },
      data: {
        type: "negotiate",
        carId: "v0",
        amount,
        key: crypto.randomUUID(),
        revision: state.revision,
      },
    });
    expect(r.status()).toBe(400);
  }
  const data = {
    type: "buy",
    carId: "v0",
    key: crypto.randomUUID(),
    revision: state.revision,
  };
  const opts = { headers: { Origin: origin }, data };
  const bought = await request.post("/api/game", opts);
  expect(bought.status()).toBe(200);
  const cash = (await bought.json()).cash;
  expect((await (await request.post("/api/game", opts)).json()).cash).toBe(
    cash,
  );
  expect(
    (
      await request.post("/api/game", {
        ...opts,
        data: { ...data, key: crypto.randomUUID() },
      })
    ).status(),
  ).toBe(409);
  expect(
    (
      await request.post("/api/game", {
        ...opts,
        headers: { Origin: "https://attacker.invalid" },
      })
    ).status(),
  ).toBe(403);
  const other = await playwright.request.newContext({ baseURL: origin });
  expect((await (await other.get("/api/game")).json()).cash).toBe(3000000);
  await other.dispose();
});
test("filtros e leilão NPC exigem edital e caução e reservam custos", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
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
    path: `test-results/marketplace-v2-${test.info().project.name}.png`,
    fullPage: true,
  });
  await nav(page, "Leilões");
  await expect(
    page.getByRole("button", { name: "Entrar e prestar caução" }),
  ).toBeDisabled();
  await page.getByRole("checkbox", { name: /Aceito o edital/ }).check();
  await clickAction(
    page,
    page.getByRole("button", { name: "Entrar e prestar caução" }),
  );
  await clickAction(page, page.getByRole("button", { name: /^Dar lance de/ }));
  const g = await (await page.request.get("/api/game")).json();
  expect(g.auction.reserved).toBeGreaterThan(100000);
  expect(g.cash + g.auction.reserved).toBe(3000000);
  await page.screenshot({
    path: `test-results/leilao-v2-${test.info().project.name}.png`,
    fullPage: true,
  });
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("origem pública configurada permite compra com Host interno", async ({
  request,
}) => {
  const g = await (await request.get("/api/game")).json();
  const r = await request.post("/api/game", {
    headers: {
      Origin: `https://${process.env.CODEX_PREVIEW_HOST || "preview.motor-empire.test"}`,
    },
    data: {
      type: "buy",
      carId: "v0",
      key: crypto.randomUUID(),
      revision: g.revision,
    },
  });
  expect(r.status()).toBe(200);
  expect((await r.json()).cars[0].status).toBe("garage");
});
test("repasse preserva conversa e campo BRL rejeita propostas fora da faixa", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await nav(page, "Repasses");
  await page
    .getByRole("button", { name: "Detalhes Chevrolet Celta", exact: true })
    .click();
  const modal = page.getByRole("dialog");
  await clickAction(
    page,
    modal.getByRole("button", { name: "Negociar repasse", exact: true }),
  );
  await clickAction(
    page,
    modal.getByRole("button", { name: "Está tudo funcionando?", exact: true }),
  );
  const log = modal.getByRole("log");
  await expect(log.getByText(/A condição mecânica está em/)).toBeVisible();
  await modal
    .getByLabel("Escolha uma resposta", { exact: true })
    .selectOption("owners");
  await clickAction(
    page,
    modal.getByRole("button", { name: "Enviar resposta", exact: true }),
  );
  await expect(log.getByText(/O histórico virtual registra/)).toBeVisible();
  await modal.getByRole("button", { name: "Voltar aos detalhes" }).click();
  await clickAction(
    page,
    modal.getByRole("button", { name: "Negociar repasse", exact: true }),
  );
  await expect(log.getByText(/A condição mecânica está em/)).toHaveCount(1);
  await modal
    .getByRole("button", { name: "Fazer proposta", exact: true })
    .click();
  await modal.getByLabel("Sua proposta (R$)").fill("1");
  await expect(
    modal.getByRole("button", { name: "Enviar proposta", exact: true }),
  ).toBeDisabled();
  await modal.getByLabel("Sua proposta (R$)").fill("238735");
  await modal.getByLabel("Sua proposta (R$)").press("Tab");
  await expect(modal.getByLabel("Sua proposta (R$)")).toHaveValue(
    /^R\$\s238\.735,00$/,
  );
  await expect(
    modal.getByRole("button", { name: "Enviar proposta", exact: true }),
  ).toBeDisabled();
  const g = await (await page.request.get("/api/game")).json();
  const cents = Math.ceil(g.cars[1].price * 0.7) + 1;
  await modal.getByLabel("Sua proposta (R$)").fill(money(cents));
  expect(
    parseBRL(await modal.getByLabel("Sua proposta (R$)").inputValue()),
  ).toBe(cents);
  await page.screenshot({
    path: `test-results/proposta-v2-${test.info().project.name}.png`,
  });
  await clickAction(
    page,
    modal.getByRole("button", { name: "Enviar proposta", exact: true }),
  );
  await expect(log.getByText(/Essa proposta não atende/)).toBeVisible();
  expect((await (await page.request.get("/api/game")).json()).cash).toBe(
    3000000,
  );
});
test("loja e ME Bank persistem configuração, equipe, contrato e quitação", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await nav(page, "Minha loja");
  await page.getByLabel("Nome da loja", { exact: true }).fill("Auto Norte V2");
  await clickAction(
    page,
    page.getByRole("button", { name: "Salvar configurações da loja" }),
  );
  await expect(
    page.getByRole("heading", { name: "Auto Norte V2" }),
  ).toBeVisible();
  await clickAction(
    page,
    page.getByRole("button", { name: "Contratar mecânico", exact: true }),
  );
  await page.screenshot({
    path: `test-results/loja-v2-${test.info().project.name}.png`,
    fullPage: true,
  });
  await nav(page, "ME Bank");
  await page.getByLabel("Valor solicitado (R$)").fill("3.000,00");
  await page.getByRole("checkbox", { name: /Li o custo total/ }).check();
  const before = await (await page.request.get("/api/game")).json();
  await clickAction(
    page,
    page.getByRole("button", { name: "Contratar crédito virtual" }),
  );
  const borrowed = await (await page.request.get("/api/game")).json();
  expect(borrowed.cash).toBe(before.cash + 297000);
  expect(borrowed.simulation.loans).toHaveLength(1);
  await page.screenshot({
    path: `test-results/banco-v2-${test.info().project.name}.png`,
    fullPage: true,
  });
  await clickAction(
    page,
    page.getByRole("button", { name: "Quitar com desconto de juros futuros" }),
  );
  const settled = await (await page.request.get("/api/game")).json();
  expect(settled.simulation.loans[0].status).toBe("paid");
  expect(settled.cash).toBe(before.cash - 3000);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("sala online mostra sessões reais, valida revisão e devolve reserva de superado", async ({
  playwright,
}) => {
  const a = await playwright.request.newContext({ baseURL: origin }),
    b = await playwright.request.newContext({ baseURL: origin });
  try {
    let ra = await (await a.get("/api/auction-room")).json();
    let rb = await (await b.get("/api/auction-room")).json();
    expect(rb.online.length).toBeGreaterThanOrEqual(2);
    expect(rb.mode).toBe("members-only");
    const post = async (ctx: typeof a, type: string, revision: number) => {
      const r = await ctx.post("/api/auction-room", {
        headers: { Origin: origin },
        data: { type, accepted: true, key: crypto.randomUUID(), revision },
      });
      expect(r.status(), JSON.stringify(await r.json())).toBe(200);
      return r.json();
    };
    ra = await post(a, "join", ra.revision);
    rb = await (await b.get("/api/auction-room")).json();
    rb = await post(b, "join", rb.revision);
    ra = await (await a.get("/api/auction-room")).json();
    await post(a, "bid", ra.revision);
    rb = await (await b.get("/api/auction-room")).json();
    rb = await post(b, "bid", rb.revision);
    expect(rb.leading).toBe(true);
    const ga = await (await a.get("/api/game")).json();
    expect(ga.onlineReserved).toBe(100000);
    expect(ga.onlineSlot).toBe(false);
  } finally {
    await a.dispose();
    await b.dispose();
  }
});

test("cenário de homologação prepara empresa uma vez e permanece após recarregar", async ({
  page,
}) => {
  await page.goto("/jogar");
  const button = page.getByRole("button", {
    name: "Lojista estabelecido",
    exact: true,
  });
  await expect(button).toBeVisible();
  await clickAction(page, button);
  await expect(button).toHaveCount(0);
  const before = await (await page.request.get("/api/game")).json();
  expect(before.simulation.company.premise).toBe("yard");
  expect(before.simulation.company.employees).toHaveLength(1);
  await page.reload();
  await expect(
    page.getByText("Lojista estabelecido", { exact: true }),
  ).toBeVisible();
  const after = await (await page.request.get("/api/game")).json();
  expect(after.cash).toBe(before.cash);
  expect(after.scenarioTools).toBe(true);
});

test("referências combinadas: catálogo, lista, tema e propostas recebidas", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Ativar tema claro" }).click();
  await expect(page.locator(".game-shell")).toHaveAttribute(
    "data-theme",
    "light",
  );
  await page.reload();
  await expect(page.locator(".game-shell")).toHaveAttribute(
    "data-theme",
    "light",
  );
  await nav(page, "Marketplace");
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await page
    .getByRole("button", { name: "Visualização Lista", exact: true })
    .click();
  await expect(page.locator(".fusion-market")).toHaveClass(/layout-list/);
  await page
    .getByRole("button", { name: "Visualização Grade", exact: true })
    .click();
  await expect(page.locator(".fusion-market")).toHaveClass(/layout-grid/);
  await page.screenshot({
    path: `test-results/fusion-catalog-light-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page.getByRole("button", { name: /Propostas recebidas/ }).click();
  await expect(page.getByText("Ainda sem propostas ativas.")).toBeVisible();
  await page
    .getByRole("button", { name: "Mercado online", exact: true })
    .click();
  await expect(
    page.getByText("EM DESENVOLVIMENTO", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "À venda", exact: true }).click();
  await page.getByRole("button", { name: "Ativar tema escuro" }).click();
  await page
    .getByRole("button", { name: "Visualização Automático", exact: true })
    .click();
  await page.screenshot({
    path: `test-results/fusion-classifieds-${test.info().project.name}.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("mensagens permitem pesquisar, arquivar, silenciar e retomar negociação", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Explorar marketplace", exact: true })
    .click();
  await page
    .getByRole("button", { name: "Detalhes Fiat Uno", exact: true })
    .click();
  await clickAction(
    page,
    page.getByRole("button", { name: "Conversar com vendedor", exact: true }),
  );
  await page
    .getByRole("button", { name: "Fechar conversa", exact: true })
    .click();
  await nav(page, "Mensagens");
  await page.getByLabel("Pesquisar mensagens").fill("Fiat Uno");
  const row = page.locator(".inbox-row");
  await expect(row).toHaveCount(1);
  await clickAction(
    page,
    row.getByRole("button", { name: "Silenciar", exact: true }),
  );
  await clickAction(
    page,
    row.getByRole("button", { name: "Arquivar", exact: true }),
  );
  await expect(row).toHaveCount(0);
  await page.getByRole("button", { name: /Arquivadas/ }).click();
  await expect(row).toHaveCount(1);
  await clickAction(
    page,
    row.getByRole("button", { name: "Desarquivar", exact: true }),
  );
  await page.getByRole("button", { name: "Conversas", exact: true }).click();
  await clickAction(page, row.getByRole("button", { name: /Abrir conversa/ }));
  await expect(page.getByRole("log")).toContainText("Ainda está disponível?");
  await page
    .getByRole("button", { name: "Fazer proposta", exact: true })
    .click();
  const slider = page.getByRole("slider", {
    name: "Ajustar valor da proposta",
  });
  await slider.focus();
  await slider.press("Home");
  await expect(
    page.getByText("NEGOCIAÇÃO GUIADA", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Total com transferência", { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: `test-results/fusion-guided-${test.info().project.name}.png`,
    fullPage: true,
  });
  await page
    .getByRole("button", { name: "Fechar conversa", exact: true })
    .click();
  await page.getByLabel("Pesquisar mensagens").fill("");
  await page.screenshot({
    path: `test-results/fusion-inbox-${test.info().project.name}.png`,
    fullPage: true,
  });
});
test("oficina oferece estética paga com prazo e preserva danos desconhecidos", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  let g = await (await page.request.get("/api/game")).json();
  const r = await page.request.post("/api/game", {
    headers: { Origin: origin },
    data: {
      type: "buy",
      carId: "v0",
      key: crypto.randomUUID(),
      revision: g.revision,
    },
  });
  expect(r.status()).toBe(200);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await nav(page, "Oficina");
  await expect(
    page.getByRole("button", {
      name: "Contratar Lavagem completa",
      exact: true,
    }),
  ).toBeEnabled();
  g = await (await page.request.get("/api/game")).json();
  const cash = g.cash;
  await clickAction(
    page,
    page.getByRole("button", {
      name: "Contratar Lavagem completa",
      exact: true,
    }),
  );
  const after = await (await page.request.get("/api/game")).json();
  expect(after.cash).toBe(cash - 8000);
  expect(after.cars[0].components[0]).not.toHaveProperty("condition");
  await expect(
    page.getByText("Estética em andamento", { exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: `test-results/fusion-workshop-${test.info().project.name}.png`,
    fullPage: true,
  });
});

test("carreira registra presença, guarda capítulos e mostra coleção adquirida", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  const cookieResponse = await page.request.get("/api/game");
  expect(cookieResponse.headers()["set-cookie"]).toContain("Max-Age=2592000");
  await nav(page, "Carreira");
  await clickAction(
    page,
    page.getByRole("button", { name: "Registrar presença", exact: true }),
  );
  await expect(
    page.getByRole("button", {
      name: "Presença de hoje registrada",
      exact: true,
    }),
  ).toBeDisabled();
  let state = await (await page.request.get("/api/game")).json();
  expect(state.cash).toBe(3000000);
  expect(state.career.credits).toBe(1);
  const r = await page.request.post("/api/game", {
    headers: { Origin: origin },
    data: {
      type: "buy",
      carId: "v0",
      key: crypto.randomUUID(),
      revision: state.revision,
    },
  });
  expect(r.status()).toBe(200);
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await nav(page, "Carreira");
  await clickAction(
    page,
    page
      .locator(".award-row")
      .filter({ hasText: "As chaves do começo" })
      .getByRole("button", { name: "Resgatar", exact: true }),
  );
  state = await (await page.request.get("/api/game")).json();
  expect(state.career.credits).toBe(2);
  await page.screenshot({
    path: `test-results/career-${test.info().project.name}.png`,
    fullPage: true,
  });
  await nav(page, "Coleção");
  await expect(
    page.getByText("1 de 100 modelos adquiridos.", { exact: false }),
  ).toBeVisible();
  await expect(page.locator(".collection-card.discovered")).toHaveCount(1);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
test("eventos acompanham contatos reais e recompensa não credita moeda financeira", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  for (const carId of ["v0", "v1"]) {
    const state = await (await page.request.get("/api/game")).json();
    const r = await page.request.post("/api/game", {
      headers: { Origin: origin },
      data: {
        type: "chat-open",
        carId,
        key: crypto.randomUUID(),
        revision: state.revision,
      },
    });
    expect(r.status()).toBe(200);
  }
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await nav(page, "Eventos");
  const objective = page
    .locator(".objective-card")
    .filter({ hasText: "Converse com dois vendedores" });
  await clickAction(
    page,
    objective.getByRole("button", { name: "Resgatar objetivo", exact: true }),
  );
  await expect(
    objective.getByRole("button", { name: "Resgatado", exact: true }),
  ).toBeDisabled();
  const g = await (await page.request.get("/api/game")).json();
  expect(g.cash).toBe(3000000);
  expect(g.career.credits).toBe(1);
  await page.screenshot({
    path: `test-results/events-${test.info().project.name}.png`,
    fullPage: true,
  });
});
test("expansões futuras estão no mapa sem compra nem renda artificial", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  await nav(page, "Expansões");
  await expect(
    page.getByRole("heading", {
      name: "Imóveis e leilões de casas",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Náutica e embarcações", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", {
      name: "Empresas e participações",
      exact: true,
    }),
  ).toBeVisible();
  await expect(
    page.getByText("EXPANSÃO PLANEJADA", { exact: false }),
  ).toHaveCount(4);
  await expect(
    page.getByRole("button", {
      name: /Comprar casa|Comprar barco|Comprar empresa/,
    }),
  ).toHaveCount(0);
  await page.screenshot({
    path: `test-results/expansions-${test.info().project.name}.png`,
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});
