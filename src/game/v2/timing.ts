import type { Component } from "./types";
const partTimes: Record<string, number> = {
  motor: 180000,
  cambio: 240000,
  suspensao: 120000,
  eletrica: 90000,
  seguranca: 120000,
  carroceria: 180000,
  estrutura: 300000,
};
export function diagnosisDuration(all: boolean) {
  return all ? 120000 : 60000;
}
export function repairDuration(
  parts: Pick<Component, "group">[],
  mechanic = 0,
) {
  const base =
    Math.max(60000, ...parts.map((p) => partTimes[p.group] ?? 120000)) +
    Math.max(0, parts.length - 1) * 10000;
  const discount = mechanic ? Math.min(0.4, 0.15 + mechanic * 0.05) : 0;
  return Math.max(60000, Math.min(300000, Math.ceil(base * (1 - discount))));
}
export function durationLabel(ms: number) {
  const seconds = Math.ceil(ms / 1000);
  return seconds % 60 === 0
    ? `${seconds / 60} min`
    : `${Math.floor(seconds / 60)} min ${seconds % 60}s`;
}
