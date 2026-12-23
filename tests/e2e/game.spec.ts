import { advanceContract } from "./clock-fixture";
import { test, expect, Page, Locator } from "@playwright/test";
import { readFileSync } from "node:fs";
const models: { id: string; brand: string; name: string }[] = JSON.parse(
  readFileSync("src/game/real-models.json", "utf8"),
);
import { money } from "../../src/game/config";
const origin = `http://127.0.0.1:${process.env.E2E_PORT || "3001"}`;
test.beforeEach(async ({ page }) => {
  const state = await (await page.request.get("/api/game")).json();
  const r = await page.request.post("/api/game", {
    headers: { Origin: origin },
    data: {
      type: "guide-complete",
      key: crypto.randomUUID(),
      revision: state.revision,
    },
  });
  expect(r.status()).toBe(200);
});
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
  await expect(log.getByText(/Pelo histórico que tenho/)).toBeVisible();
  let state = await (await page.request.get("/api/game")).json();
  await modal
    .getByRole("button", { name: "Fazer proposta", exact: true })
    .click();
  await expect(
    modal.getByRole("slider", { name: "Ajustar valor da proposta" }),
  ).toBeVisible();
  await expect(modal.getByRole("textbox")).toHaveCount(0);
  await clickAction(
    page,
    modal.getByRole("button", { name: "Enviar proposta", exact: true }),
  );
  await expect(log.getByText(/Minha proposta é/)).toBeVisible();
  await modal
    .getByRole("checkbox", { name: /Aceito comprar sem consulta/ })
    .check();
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
  await advanceContract(page, "jobs");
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
  await advanceContract(page, "jobs");
  await expect(modal.getByLabel("Preço do anúncio (R$)")).toBeVisible({
    timeout: 15000,
  });
  state = await (await page.request.get("/api/game")).json();
  await modal
    .getByLabel("Preço do anúncio (R$)")
    .fill(money(state.cars[0].market));
  await clickAction(
    page,
    modal.getByRole("button", { name: "Anunciar veículo", exact: true }),
  );
  state = await (await page.request.get("/api/game")).json();
  expect(state.cars[0].offer).toBeUndefined();
  await expect(
    modal.getByText("Os interessados chegam com o tempo.", { exact: false }),
  ).toBeVisible();
  for (let attempt = 0; attempt < 12; attempt++) {
    await advanceContract(page, "buyer");
    await clickAction(
      page,
      modal.getByRole("button", {
        name: "Conferir pagamento no banco",
        exact: true,
      }),
    );
    state = await (await page.request.get("/api/game")).json();
    if (state.cars[0].sale.active.checkResult === "cleared") break;
    await clickAction(
      page,
      modal.getByRole("button", {
        name: "Recusar proposta e aguardar outro interessado",
        exact: true,
      }),
    );
  }
  expect(state.cars[0].sale.active.checkResult).toBe("cleared");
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
      name: "Venda para o cliente (líquida de taxa)",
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
test("filtros e leilão exigem edital e caução e reservam custos", async ({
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
  const bidButtons = page.getByRole("button", { name: /^Dar lance de/ });
  await expect(bidButtons).toHaveCount(3);
  await expect(page.getByText(/\bNPCs?\b/)).toHaveCount(0);
  await clickAction(page, bidButtons.nth(1));
  const g = await (await page.request.get("/api/game")).json();
  expect(g.auction.ends - g.auction.opened).toBe(20000);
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
test("repasse preserva conversa e slider limita propostas em centavos", async ({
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
  await expect(
    log.getByText(
      /Pode levar pra diagnosticar|Não quero prometer revisão|Não fiz revisão|Pra mim tá normal/,
    ),
  ).toBeVisible();
  await modal
    .getByLabel("Escolha uma resposta", { exact: true })
    .selectOption("owners");
  await clickAction(
    page,
    modal.getByRole("button", { name: "Enviar resposta", exact: true }),
  );
  await expect(log.getByText(/Pelo histórico que tenho/)).toBeVisible();
  await modal.getByRole("button", { name: "Voltar aos detalhes" }).click();
  await clickAction(
    page,
    modal.getByRole("button", { name: "Negociar repasse", exact: true }),
  );
  await expect(
    log.getByText(
      /Pode levar pra diagnosticar|Não quero prometer revisão|Não fiz revisão|Pra mim tá normal/,
    ),
  ).toHaveCount(1);
  await modal
    .getByRole("button", { name: "Fazer proposta", exact: true })
    .click();
  const slider = modal.getByRole("slider", {
    name: "Ajustar valor da proposta",
  });
  await expect(modal.getByRole("textbox")).toHaveCount(0);
  const g = await (await page.request.get("/api/game")).json();
  const minimum = Math.ceil(g.cars[1].price * 0.7);
  await slider.focus();
  await slider.press("End");
  expect(Number(await slider.inputValue())).toBe(g.cars[1].price);
  await slider.press("Home");
  expect(Number(await slider.inputValue())).toBe(minimum);
  await slider.press("ArrowRight");
  const cents = minimum + 1;
  expect(Number(await slider.inputValue())).toBe(cents);
  await expect(
    modal.getByLabel("Valor da proposta", { exact: true }),
  ).toHaveText(money(cents));
  await expect(slider).toHaveAttribute("aria-valuetext", money(cents));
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
    await expect
      .poll(
        async () => {
          ra = await (await a.get("/api/auction-room")).json();
          return !ra.closed && ra.ends - Date.now() > 10000;
        },
        { timeout: 60000, intervals: [500, 1000, 2000] },
      )
      .toBe(true);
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
  await expect(page.getByRole("log")).toContainText(
    "Oi! Vi o anúncio do Uno. Ainda tá com ele?",
  );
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
    page.getByRole("heading", { name: "Carreira", exact: true }),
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

test("ME Check consulta placa e preserva o relatório sem cobrança repetida", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  const before = await (await page.request.get("/api/game")).json();
  const vehicle = before.cars.find((c: { id: string }) => c.id === "v3");
  expect(vehicle.documents).toBe("Documentação não consultada");
  expect(vehicle).toBeTruthy();
  await nav(page, "ME Check");
  await page.getByLabel("Placa do veículo").fill("???");
  await expect(
    page.getByRole("button", { name: "Consultar placa", exact: true }),
  ).toBeDisabled();
  await page
    .getByLabel("Placa do veículo")
    .fill(vehicle.registry.plate.toLowerCase());
  await clickAction(
    page,
    page.getByRole("button", { name: "Consultar placa", exact: true }),
  );
  const report = page.getByRole("region", { name: "Relatório ME Check" });
  await expect(
    report.getByText("Débitos + serviço do despachante"),
  ).toBeVisible();
  const after = await (await page.request.get("/api/game")).json();
  expect(after.cash).toBe(before.cash - 4000);
  expect(
    after.cars.find((c: { id: string }) => c.id === vehicle.id).registry
      .checked,
  ).toBe(true);
  await clickAction(
    page,
    page.getByRole("button", { name: "Consultar placa", exact: true }),
  );
  expect((await (await page.request.get("/api/game")).json()).cash).toBe(
    after.cash,
  );
  await page.screenshot({
    path: `test-results/registry-${test.info().project.name}.png`,
    fullPage: true,
  });
});

test("trajetória resolve um acontecimento e integra diário e caixa", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  let g = await (await page.request.get("/api/game")).json();
  const bought = await page.request.post("/api/game", {
    headers: { origin },
    data: {
      type: "buy",
      carId: "v0",
      key: crypto.randomUUID(),
      revision: g.revision,
    },
  });
  expect(bought.status()).toBe(200);
  g = await bought.json();
  expect(g.life.pending).toBeUndefined();
  await advanceContract(page, "life");
  g = await (await page.request.get("/api/game")).json();
  const event = g.life.pending;
  expect(event.roll).toBeUndefined();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  const decision = page.getByRole("dialog", { name: "Decisão da trajetória" });
  await expect(decision).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(decision).toBeVisible();
  await page.locator(".modal-backdrop").click({ position: { x: 2, y: 2 } });
  await expect(decision).toBeVisible();
  const choice = event.choices[0];
  await clickAction(
    page,
    decision.getByRole("button", { name: new RegExp(choice.label) }),
  );
  const after = await (await page.request.get("/api/game")).json();
  expect(after.life.decisions).toBe(1);
  expect(after.life.pending).toBeUndefined();
  expect(after.cash).toBe(g.cash + after.life.history[0].cash);
  await expect(decision).toHaveCount(0);
  await nav(page, "Minha trajetória");
  await expect(page.getByText("Seu diário", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("heading", { name: event.title, exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: `test-results/life-${test.info().project.name}.png`,
    fullPage: true,
  });
});

test("documentação irregular exige consentimento na conversa e permite regularização na garagem", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  const initial = await (await page.request.get("/api/game")).json();
  const c = initial.cars.find((c: { id: string }) => c.id === "v3");
  expect(c).toBeTruthy();
  const m = models.find((m) => m.id === c.modelId)!;
  await nav(page, c.origin === "Repasse" ? "Repasses" : "Marketplace");
  await page.getByLabel("Buscar marca ou modelo").fill(`${m.brand} ${m.name}`);
  await page
    .getByRole("button", { name: `Detalhes ${m.brand} ${m.name}`, exact: true })
    .click();
  const modal = page.getByRole("dialog");
  await clickAction(
    page,
    modal.getByRole("button", { name: /Consultar cadastro/ }),
  );
  await clickAction(
    page,
    modal.getByRole("button", {
      name:
        c.origin === "Repasse" ? "Negociar repasse" : "Conversar com vendedor",
      exact: true,
    }),
  );
  await expect(
    modal.getByRole("button", { name: "Comprar veículo", exact: true }),
  ).toBeDisabled();
  await modal
    .getByRole("checkbox", { name: /Aceito assumir os débitos/ })
    .check();
  await clickAction(
    page,
    modal.getByRole("button", { name: "Comprar veículo", exact: true }),
  );
  await modal
    .getByRole("button", { name: "Voltar aos detalhes", exact: true })
    .click();
  await modal
    .getByRole("checkbox", { name: /Autorizo contratar o despachante/ })
    .check();
  const before = await (await page.request.get("/api/game")).json();
  await clickAction(
    page,
    modal.getByRole("button", { name: /Contratar despachante/ }),
  );
  const pending = await (await page.request.get("/api/game")).json();
  expect(
    pending.cars.find((x: { id: string }) => x.id === c.id).documentationJob,
  ).toBeTruthy();
  await advanceContract(page, "documentation");
  const after = await (await page.request.get("/api/game")).json();
  const car = after.cars.find((x: { id: string }) => x.id === c.id);
  expect(car.registry.taxes).toBe(0);
  expect(car.registry.financing).toBe(0);
  expect(car.registry.bankSearch).toBe(false);
  expect(car.market).toBeGreaterThan(
    before.cars.find((x: { id: string }) => x.id === c.id).market,
  );
  expect(after.cash).toBeLessThan(before.cash);
  await page.screenshot({
    path: `test-results/registry-settle-${test.info().project.name}.png`,
  });
});

test("busca rápida, atalhos e navegação preservada não movimentam dinheiro", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  const before = await (await page.request.get("/api/game")).json();
  await page.keyboard.press("Control+k");
  const search = page.getByRole("dialog", { name: "Busca rápida" });
  const input = search.getByLabel("Buscar telas, veículos e atalhos");
  await expect(input).toBeFocused();
  await input.fill("banco");
  await search.getByRole("button", { name: /^ME Bank/ }).click();
  await expect(page).toHaveURL(/#banco$/);
  await expect(
    page.getByRole("heading", { name: "ME Bank", exact: true }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "ME Bank", exact: true }),
  ).toBeVisible();
  await nav(page, "Marketplace");
  await page.goBack();
  await expect(
    page.getByRole("heading", { name: "ME Bank", exact: true }),
  ).toBeVisible();
  const after = await (await page.request.get("/api/game")).json();
  expect(after.cash).toBe(before.cash);
  expect(after.ledger.length).toBe(before.ledger.length);
});

test("busca encontra placa, mantém foco e abre os detalhes corretos", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  const g = await (await page.request.get("/api/game")).json();
  const c = g.cars[0];
  await page.getByRole("button", { name: "Abrir busca rápida" }).click();
  let search = page.getByRole("dialog", { name: "Busca rápida" });
  await search
    .getByLabel("Buscar telas, veículos e atalhos")
    .fill("sem-resultados-123");
  await expect(search.getByText("Nenhum resultado por aqui.")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Abrir busca rápida" }),
  ).toBeFocused();
  await page.getByRole("button", { name: "Abrir busca rápida" }).click();
  search = page.getByRole("dialog", { name: "Busca rápida" });
  await search
    .getByLabel("Buscar telas, veículos e atalhos")
    .fill(c.registry.plate);
  await search.getByRole("button", { name: /^Fiat Uno/ }).click();
  await expect(
    page.getByRole("dialog", { name: "Detalhes do veículo" }),
  ).toBeVisible();
  await expect(page.locator("#vehicle-title")).toHaveText("Fiat Uno");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("saúde do serviço é verificável sem criar sessão ou expor dados", async ({
  request,
}) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(response.headers()["cache-control"]).toBe("no-store");
  expect(response.headers()["set-cookie"]).toBeUndefined();
  expect(await response.json()).toEqual({
    status: "ok",
    version: "0.8.0",
    storage: "single-server",
    database: "reachable",
  });
});

test("todas as áreas mantêm navegação e largura em ambos os temas", async ({
  page,
}) => {
  await page.goto("/jogar");
  await expect(
    page.getByRole("heading", { name: "Seu império começa aqui." }),
  ).toBeVisible();
  for (const theme of ["dark", "light"]) {
    if (theme === "light")
      await page.getByRole("button", { name: "Ativar tema claro" }).click();
    for (const label of [
      "Marketplace",
      "Minha garagem",
      "Oficina",
      "ME Check",
      "Minha loja",
      "ME Bank",
      "Mensagens",
      "Minha trajetória",
      "Carreira",
      "Eventos",
      "Coleção",
      "Missões",
      "Conquistas",
      "Expansões",
      "Clube VIP",
      "Leilões",
    ]) {
      await nav(page, label);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        label + " " + theme,
      ).toBe(true);
      await expect(page.locator(".game-shell")).toHaveAttribute(
        "data-theme",
        theme,
      );
    }
  }
});
