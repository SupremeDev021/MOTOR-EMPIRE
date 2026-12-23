import { test, expect } from "@playwright/test";
async function openSignup(page: import("@playwright/test").Page) {
  await page.goto("/conta");
  await page
    .getByRole("button", { name: "Criar uma conta", exact: true })
    .click();
}
async function fill(
  page: import("@playwright/test").Page,
  password = "Senha-de-teste-longa-2026",
) {
  await page
    .getByLabel("Nome de usuário", { exact: true })
    .fill("Wesley Rodrigues");
  await page
    .getByLabel("Nome da empresa", { exact: true })
    .fill("Auto São José");
  await page.getByLabel("E-mail", { exact: true }).fill("novo@example.invalid");
  await page.getByLabel("Senha", { exact: true }).fill(password);
  await page
    .getByRole("checkbox", {
      name: "Li e aceito os termos e a política de privacidade",
      exact: true,
    })
    .check();
}
test("cadastro aceita nome com maiúsculas e espaços e avança para confirmação", async ({
  page,
}) => {
  let metadata: Record<string, unknown> | undefined;
  await page.route("**/auth/v1/signup**", async (route) => {
    const payload = route.request().postDataJSON();
    metadata = payload.data;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: "00000000-0000-4000-8000-000000000099",
        email: payload.email,
        user_metadata: payload.data,
        identities: [{ provider: "email" }],
      }),
    });
  });
  await openSignup(page);
  await fill(page);
  await expect(page.getByLabel("Nome de usuário", { exact: true })).toHaveValue(
    "wesley_rodrigues",
  );
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "Confirme seu e-mail.", exact: true }),
  ).toBeVisible();
  expect(metadata?.username).toBe("wesley_rodrigues");
  expect(metadata?.company_name).toBe("Auto São José");
  expect(metadata?.accepted_terms).toBe(true);
  await expect(page.getByLabel("Nome de usuário", { exact: true })).toHaveCount(
    0,
  );
});
test("validação destaca a senha inválida e preserva o nome preenchido", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/auth/v1/signup**", (route) => {
    calls++;
    return route.abort();
  });
  await openSignup(page);
  await fill(page, "curta");
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "pelo menos 12 caracteres",
  );
  await expect(page.getByLabel("Senha", { exact: true })).toBeFocused();
  await expect(page.getByLabel("Senha", { exact: true })).toHaveAttribute(
    "aria-invalid",
    "true",
  );
  await expect(page.getByLabel("Nome de usuário", { exact: true })).toHaveValue(
    "wesley_rodrigues",
  );
  await expect(
    page.getByLabel("Nome de usuário", { exact: true }),
  ).not.toHaveAttribute("aria-invalid", "true");
  expect(calls).toBe(0);
});
test("erro do serviço de e-mail aparece sem apagar o cadastro ou retornar ao nome", async ({
  page,
}) => {
  await page.route("**/auth/v1/signup**", (route) =>
    route.fulfill({
      status: 422,
      headers: {
        "x-supabase-api-version": "2024-01-01",
        "access-control-expose-headers": "X-Supabase-Api-Version",
      },
      contentType: "application/json",
      body: JSON.stringify({
        code: "email_address_not_authorized",
        msg: "Email address not authorized",
      }),
    }),
  );
  await openSignup(page);
  await fill(page);
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "serviço de e-mail",
  );
  await expect(page.getByLabel("Nome de usuário", { exact: true })).toHaveValue(
    "wesley_rodrigues",
  );
  await expect(
    page.getByRole("heading", { name: "Confirme seu e-mail.", exact: true }),
  ).toHaveCount(0);
});
test("páginas públicas explicam o progresso vinculado à conta no Supabase", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByText("Meu progresso é salvo?", { exact: true }).click();
  await expect(
    page.getByText(/Seu saldo, veículos e trajetória ficam salvos no Supabase/),
  ).toBeVisible();
  await page.goto("/privacidade");
  await expect(
    page.getByRole("heading", { name: "Dados neste navegador" }),
  ).toBeVisible();
  await expect(page.locator("body")).not.toContainText(
    "ainda não vincula o progresso",
  );
  await page.goto("/termos");
  await expect(
    page.getByRole("heading", { name: "Conta e progresso" }),
  ).toBeVisible();
});

test("e-mail inválido tem mensagem e foco no próprio campo", async ({
  page,
}) => {
  let calls = 0;
  await page.route("**/auth/v1/signup**", (route) => {
    calls++;
    return route.abort();
  });
  await openSignup(page);
  await fill(page);
  await page.getByLabel("E-mail", { exact: true }).fill("email-invalido");
  await page.getByRole("button", { name: "Criar conta", exact: true }).click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText(
    "e-mail válido",
  );
  await expect(page.getByLabel("E-mail", { exact: true })).toBeFocused();
  expect(calls).toBe(0);
});
