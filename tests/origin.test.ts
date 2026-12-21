import { describe, it, expect } from "vitest";
import { isTrustedOrigin } from "../src/security/origin";
const internal = "http://localhost:3000/api/game";
const config = {
  previewHost: "preview.motor-empire.test",
  siteUrl: "https://motor.example",
};
describe("origem da API atrás do proxy", () => {
  it("reproduz o Host interno diferente do Origin público sem abrir CORS", () => {
    expect(
      isTrustedOrigin("https://preview.motor-empire.test", internal, config),
    ).toBe(true);
    expect(isTrustedOrigin("https://preview.motor-empire.test", internal)).toBe(
      false,
    );
  });
  it("aceita origem direta e domínio próprio configurado", () => {
    expect(isTrustedOrigin("http://localhost:3000", internal)).toBe(true);
    expect(isTrustedOrigin("https://motor.example", internal, config)).toBe(
      true,
    );
  });
  it.each([
    null,
    "null",
    "https://attacker.test",
    "https://preview.motor-empire.test.attacker.test",
    "http://preview.motor-empire.test",
    "https://preview.motor-empire.test:8443",
    "https://preview.motor-empire.test/path",
    "https://user@preview.motor-empire.test",
    "file:///tmp",
  ])("rejeita %s", (origin) => {
    expect(isTrustedOrigin(origin, internal, config)).toBe(false);
  });
  it("não aceita configuração de preview com caminho, usuário ou wildcard", () => {
    for (const previewHost of [
      "*.motor-empire.test",
      "preview.motor-empire.test/path",
      "user@preview.motor-empire.test",
    ])
      expect(
        isTrustedOrigin("https://preview.motor-empire.test", internal, {
          previewHost,
        }),
      ).toBe(false);
  });
});

it("valida Host direto quando Next usa endereço de bind interno", () => {
  expect(
    isTrustedOrigin("http://127.0.0.1:3000", "http://0.0.0.0:3000/api/game", {
      directHost: "127.0.0.1:3000",
    }),
  ).toBe(true);
  expect(
    isTrustedOrigin("https://attacker.test", "http://0.0.0.0:3000/api/game", {
      directHost: "127.0.0.1:3000",
    }),
  ).toBe(false);
});
