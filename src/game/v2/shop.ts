import type { Game, Action } from "../engine";
import { postLedger } from "../accounting";
import { EMPLOYEES, PREMISES, V2_RULES, staffLevel } from "./rules";
export function dailyCost(g: Game) {
  const s = g.simulation,
    c = s.company;
  return (
    Math.ceil(
      (PREMISES.find((p) => p.id === c.premise)?.daily ?? V2_RULES.baseDaily) *
        (1 -
          Math.min(
            0.1,
            staffLevel(c.employees, "manager")
              ? 0.04 + staffLevel(c.employees, "manager") * 0.01
              : 0,
          )),
    ) +
    g.cars.filter((c) =>
      ["garage", "listed", "repair", "transit"].includes(c.status),
    ).length *
      V2_RULES.stockDaily +
    c.employees.reduce((sum, e) => sum + e.salary, 0) +
    c.marketing
  );
}
export function shopAction(g: Game, a: Action, now: number) {
  const s = g.simulation;
  switch (a.type) {
    case "shop-settings": {
      const settings = a.settings;
      if (!settings) throw Error("Configurações ausentes.");
      if (settings.name !== undefined) {
        const name = settings.name.normalize("NFC").trim().replace(/ +/g, " ");
        if (
          Array.from(name).length < 2 ||
          Array.from(name).length > 40 ||
          /[\p{Cc}\p{Cf}<>]/u.test(name)
        )
          throw Error("Nome da empresa deve ter 2–40 caracteres.");
        s.company.name = name;
      }
      if (settings.city !== undefined) {
        if (
          !["Curitiba", "São Paulo", "Belo Horizonte"].includes(settings.city)
        )
          throw Error("Cidade inválida.");
        s.company.city = settings.city;
      }
      if (settings.specialty !== undefined) {
        if (
          !["Populares", "SUVs", "Recuperação", "Colecionáveis"].includes(
            settings.specialty,
          )
        )
          throw Error("Especialização inválida.");
        s.company.specialty = settings.specialty;
      }
      for (const [key, min, max] of [
        ["targetMargin", 3, 35],
        ["discountLimit", 0, 15],
        ["marketing", 0, 15000],
      ] as const) {
        const value = settings[key];
        if (value !== undefined) {
          if (!Number.isInteger(value) || value < min || value > max)
            throw Error("Política comercial fora dos limites.");
          s.company[key] = value;
        }
      }
      if (settings.accent !== undefined) {
        if (!["emerald", "gold", "blue"].includes(settings.accent))
          throw Error("Identidade inválida.");
        s.company.accent = settings.accent;
      }
      postLedger(
        g,
        0,
        "Minha Loja • configurações comerciais atualizadas",
        now,
        "settings",
      );
      break;
    }
    case "lease-premise": {
      const p = PREMISES.find((p) => p.id === a.choice);
      const current = PREMISES.findIndex((p) => p.id === s.company.premise),
        next = PREMISES.findIndex((p) => p.id === a.choice);
      if (!p || next !== current + 1)
        throw Error("Imóvel deve seguir a evolução empresarial.");
      postLedger(
        g,
        -p.cost,
        `Minha Loja • aquisição/entrada ${p.name}`,
        now,
        "property",
      );
      s.company.premise = p.id;
      g.capacity = Math.max(g.capacity, p.capacity);
      g.xp += 50;
      break;
    }
    case "hire": {
      const role = a.choice as keyof typeof EMPLOYEES;
      const e = EMPLOYEES[role];
      if (
        !e ||
        !Object.hasOwn(EMPLOYEES, role) ||
        s.company.employees.length >= 5
      )
        throw Error("Contratação indisponível (máximo 5 funcionários).");
      postLedger(
        g,
        -e.salary,
        `Minha Loja • admissão ${e.name}`,
        now,
        "operating",
      );
      s.operatingPaid += e.salary;
      s.company.employees.push({
        id: `emp-${++s.jobSequence}`,
        role,
        name: e.name,
        salary: e.salary,
        level: 1,
        trained: false,
      });
      break;
    }
    case "fire": {
      const e = s.company.employees.find((e) => e.id === a.choice);
      if (!e) throw Error("Funcionário indisponível.");
      postLedger(
        g,
        -e.salary,
        `Minha Loja • rescisão ${e.name}`,
        now,
        "operating",
      );
      s.operatingPaid += e.salary;
      s.company.employees = s.company.employees.filter((x) => x.id !== e.id);
      break;
    }
    case "train": {
      const e = s.company.employees.find((e) => e.id === a.choice);
      if (!e || e.trained) throw Error("Treinamento indisponível.");
      postLedger(
        g,
        -15_000,
        `Minha Loja • treinamento ${e.name}`,
        now,
        "operating",
      );
      s.operatingPaid += 15_000;
      e.level++;
      e.trained = true;
      e.salary = Math.ceil(e.salary * 1.1);
      break;
    }
    default:
      return false;
  }
  return true;
}
export function calendarTick(g: Game, now: number) {
  const s = g.simulation;
  const elapsed = Math.floor((now - s.lastDay) / V2_RULES.dayMs);
  if (elapsed <= 0) return;
  const days = Math.max(
    0,
    Math.min(elapsed, V2_RULES.offlineDayCap - (s.absenceDaysCharged ?? 0)),
  );
  s.absenceDaysCharged = (s.absenceDaysCharged ?? 0) + days;
  for (let i = 0; i < days; i++) {
    s.day++;
    const amount = dailyCost(g);
    s.bills.push({
      id: `bill-${s.day}`,
      description: `Despesas empresariais • dia econômico ${s.day}`,
      amount,
      due: s.day,
      paid: false,
    });
  }
  s.lastDay = now;
  if (elapsed > days)
    g.messages.unshift(
      "Proteção de ausência: despesas limitadas a 7 dias econômicos neste retorno.",
    );
}
