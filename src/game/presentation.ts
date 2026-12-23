import type { Game } from "./engine";
// One-time copy migration preserves saves and financial values.
export function migratePresentation(g: Game) {
  if (g.copyVersion === 1) return;
  const text = (s: string) =>
    s
      .replace(/ • NPC/g, "")
      .replace(/\bNPCs?\b/g, "personagens do jogo")
      .replace(/demonstração|\bdemo\b/gi, "Motor Empire");
  for (const c of [...g.cars, g.auction.car]) c.history = c.history.map(text);
  g.messages = g.messages.map(text);
  g.ledger = g.ledger.map((e) => ({ ...e, description: text(e.description) }));
  for (const conversation of Object.values(g.conversations))
    for (const message of conversation.messages)
      message.text = text(message.text);
  g.auction.history = g.auction.history.map(text);
  g.copyVersion = 1;
}
