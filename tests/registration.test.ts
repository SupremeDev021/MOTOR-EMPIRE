import { it, expect } from "vitest";
import {
  normalizeUsername,
  registrationSchema,
  fieldErrors,
  authErrorMessage,
} from "../src/account/registration";
const valid = {
  username: "Wesley Rodrigues",
  company_name: "Auto São José",
  city: "Curitiba",
  email: " teste@example.invalid ",
  password: "uma-senha-longa-2026",
  accepted_terms: true,
};
it("converte maiúsculas, acentos e espaços em identificador aceito pelo banco", () => {
  const result = registrationSchema.parse(valid);
  expect(result.username).toBe("wesley_rodrigues");
  expect(result.email).toBe("teste@example.invalid");
  expect(result.company_name).toBe("Auto São José");
  expect(normalizeUsername(" @JOÃO DA SILVA ")).toBe("joao_da_silva");
  expect(normalizeUsername("loja__021")).toBe("loja__021");
});
it("recusa usuário inválido com erro no campo certo, sem truncar ou remover símbolos silenciosamente", () => {
  for (const username of [
    "a",
    "nome!invalido",
    "a".repeat(25),
    "nome\u200binvisivel",
  ]) {
    const result = registrationSchema.safeParse({ ...valid, username });
    expect(result.success).toBe(false);
    if (!result.success)
      expect(fieldErrors(result.error).username).toBeTruthy();
  }
});
it("senha curta e termos ausentes não fazem o usuário voltar ao campo de nome", () => {
  const result = registrationSchema.safeParse({
    ...valid,
    password: "curta",
    accepted_terms: false,
  });
  expect(result.success).toBe(false);
  if (!result.success) {
    const errors = fieldErrors(result.error);
    expect(errors.username).toBeUndefined();
    expect(errors.password).toContain("12");
    expect(errors.terms).toContain("Aceite");
  }
});
it("valida empresa Unicode pela contagem de caracteres e impede controles invisíveis", () => {
  for (const company_name of ["😀", "Auto\u200bSul", "Loja <Sul>"])
    expect(
      registrationSchema.safeParse({ ...valid, company_name }).success,
    ).toBe(false);
  expect(
    registrationSchema.parse({ ...valid, company_name: "Oficina São José" })
      .company_name,
  ).toBe("Oficina São José");
});
it("explica falhas de e-mail e limite sem culpar o campo de nome", () => {
  expect(authErrorMessage({ code: "email_address_not_authorized" })).toContain(
    "serviço de e-mail",
  );
  expect(authErrorMessage({ status: 429 })).toContain("limite");
  expect(authErrorMessage({ code: "email_not_confirmed" })).toContain(
    "Confirme seu e-mail",
  );
});
