import { describe, it, expect } from "vitest";
import { createGame, act } from "../src/game/engine";
import { readyBuyer, saleAct } from "./helpers";
import { conversationKey } from "../src/game/negotiation";
const buy = (g = createGame(0)) => act(g, { type: "buy", carId: "v0" }, 1);
const list = () => {
  const g = buy();
  return act(g, { type: "list", carId: "v0", amount: g.cars[0].market }, 2);
};
describe("negociação NPC em conversa", () => {
  it("abre uma única conversa por veículo sem movimentar dinheiro ou XP", () => {
    const g = createGame(0);
    let n = act(g, { type: "chat-open", carId: "v0" }, 100);
    const key = conversationKey(n.cars[0], "buy");
    expect(n.conversations[key].messages).toHaveLength(2);
    n = act(n, { type: "chat-open", carId: "v0" }, 101);
    expect(n.conversations[key].messages).toHaveLength(2);
    expect(n.cash).toBe(g.cash);
    expect(n.xp).toBe(g.xp);
    expect(g.conversations).toEqual({});
  });
  it("respostas consultam estado real da instância e horário do servidor", () => {
    let g = createGame(0);
    g = act(g, { type: "chat-reply", carId: "v0", choice: "owners" }, 100);
    const messages = g.conversations["v0:buy:0"].messages;
    expect(messages.at(-2)?.text).toBe("Quantos donos teve?");
    expect(messages.at(-1)?.text).toContain(`${g.cars[0].owners}`);
    expect(messages.at(-1)?.at).toBe(100);
    expect(g.cash).toBe(3000000);
  });
  it.each(["unknown", "toString", "__proto__"])(
    "rejeita resposta não suportada: %s",
    (choice) => {
      const g = createGame(0);
      expect(() =>
        act(g, { type: "chat-reply", carId: "v0", choice }, 1),
      ).toThrow("inválida");
      expect(g.conversations).toEqual({});
    },
  );
  it("registra recusa, aceitação e compra sem aceitar valores do diálogo como saldo", () => {
    let g = createGame(0);
    g = act(
      g,
      {
        type: "negotiate",
        carId: "v0",
        amount: Math.ceil(g.cars[0].price * 0.8),
      },
      1,
    );
    expect(g.cars[0].price).toBe(createGame(0).cars[0].price);
    g = act(
      g,
      { type: "negotiate", carId: "v0", amount: g.cars[0].negotiationFloor },
      2,
    );
    const before = g.cash;
    g = buy(g);
    expect(g.conversations["v0:buy:0"].messages.at(-1)?.speaker).toBe("system");
    expect(g.cash).toBeLessThan(before);
    expect(() => act(g, { type: "buy", carId: "v0" }, 3)).toThrow();
    expect(() =>
      act(g, { type: "chat-reply", carId: "v0", choice: "owners" }, 3),
    ).toThrow("encerrada");
  });
  it("contraproposta respeita orçamento e venda credita uma vez", () => {
    let g = readyBuyer(list());
    const before = g.cash;
    expect(() =>
      saleAct(g, { type: "counter", carId: "v0", amount: 1e10 }, 3),
    ).toThrow("Proposta permitida");
    g = saleAct(
      g,
      { type: "counter", carId: "v0", amount: g.cars[0].asking },
      3,
    );
    expect(g.cash).toBe(before);
    expect(g.cars[0].offer).toBeLessThanOrEqual(
      g.cars[0].sale!.active!.ceiling,
    );
    expect(
      g.conversations[conversationKey(g.cars[0], "sell")].messages.at(-1)
        ?.speaker,
    ).toBe("npc");
    g = saleAct(g, { type: "sell", carId: "v0" }, 4);
    expect(g.cash).toBeGreaterThan(before);
    expect(
      g.conversations[conversationKey(g.cars[0], "sell")].messages.at(-1)?.text,
    ).toContain("creditados");
    expect(() => saleAct(g, { type: "sell", carId: "v0" }, 5)).toThrow();
  });
  it("anúncio republicado tem uma nova conversa, preservando o histórico anterior", () => {
    let g = list();
    const oldKey = conversationKey(g.cars[0], "sell");
    g = act(g, { type: "unlist", carId: "v0" }, 3);
    g = act(g, { type: "list", carId: "v0", amount: g.cars[0].market }, 4);
    expect(g.conversations[oldKey].messages.at(-1)?.text).toContain(
      "encerrada",
    );
    expect(
      g.conversations[conversationKey(g.cars[0], "sell")].messages,
    ).toHaveLength(1);
  });
  it("limita histórico em memória sem perder a ordenação de mensagens", () => {
    let g = createGame(0);
    for (let i = 0; i < 65; i++)
      g = act(g, { type: "chat-reply", carId: "v0", choice: "cash" }, i);
    const messages = g.conversations["v0:buy:0"].messages;
    expect(messages).toHaveLength(120);
    expect(new Set(messages.map((m) => m.id)).size).toBe(120);
    expect(g.cash).toBe(3000000);
  });
});
