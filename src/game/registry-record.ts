import type { Car } from "./catalog";
import { random } from "./v2/random";
export type VehicleRegistry = {
  plate: string;
  checked: boolean;
  checkedAt?: number;
  taxes: number;
  licensing: number;
  fines: { id: string; description: string; amount: number; paid: boolean }[];
  financing: number;
  bankSearch: boolean;
  releaseFee: number;
  settledAt?: number;
  bankHistory?: string;
};
export const REGISTRY_QUERY_COST = 4000;
export function normalizePlate(value: string) {
  return value.toUpperCase().replace(/[\s-]/g, "");
}
export function validPlate(value: string) {
  return /^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(normalizePlate(value));
}
export function plateFor(id: string, seed = 0) {
  let serial = Math.abs(seed) % 175760000;
  for (const ch of id) serial = (serial * 31 + ch.charCodeAt(0)) % 175760000;
  const digits = String(serial % 1000).padStart(3, "0");
  return (
    [26 ** 2, 26, 1]
      .map((v) =>
        String.fromCharCode(65 + (Math.floor(serial / 1000 / v) % 26)),
      )
      .join("") +
    digits[0] +
    String.fromCharCode(65 + (Math.floor(serial / 676000) % 26)) +
    digits.slice(1)
  );
}
export function createRegistry(
  c: Car,
  seed: number,
  clean = false,
): VehicleRegistry {
  const rng = random(seed + 4913),
    risk = !clean && rng() < 0.38;
  return {
    plate: plateFor(c.id, seed),
    checked: false,
    taxes: risk ? Math.floor(15000 + rng() * 90000) : 0,
    licensing: risk ? 16000 : 0,
    fines: risk
      ? [
          {
            id: `fine-${c.id}`,
            description: "Infração de trânsito registrada no jogo",
            amount: Math.floor(8000 + rng() * 40000),
            paid: false,
          },
        ]
      : [],
    financing:
      risk && rng() < 0.35 ? Math.floor(c.market * (0.08 + rng() * 0.15)) : 0,
    bankSearch: risk && rng() < 0.2,
    releaseFee: 20000,
  };
}
export function registryDebt(c: Pick<Car, "registry">) {
  const r = c.registry;
  return r
    ? (r.taxes ?? 0) +
        (r.licensing ?? 0) +
        (r.financing ?? 0) +
        (r.fines ?? [])
          .filter((f) => !f.paid)
          .reduce((s, f) => s + f.amount, 0) +
        (r.bankSearch ? r.releaseFee : 0)
    : 0;
}
export function registryDiscount(c: Car, base: number) {
  return (
    registryDebt(c) + (c.registry?.bankSearch ? Math.ceil(base * 0.12) : 0)
  );
}
export function registryBlocked(c: Car) {
  return registryDebt(c) > 0 || !!c.registry?.bankSearch;
}
export function publicRegistry(c: Car): VehicleRegistry | undefined {
  const r = c.registry;
  if (!r) return undefined;
  return r.checked
    ? r
    : ({ plate: r.plate, checked: false } as VehicleRegistry);
}
