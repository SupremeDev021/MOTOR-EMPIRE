"use client";
import { useState } from "react";
import { Search, ArrowUpRight, CarFront, X } from "lucide-react";
import Modal from "../Modal";
import { NAVIGATION } from "./navigation";
import type { Game } from "@/game/engine";
import { modelOf, type Car } from "@/game/catalog";
import { money } from "@/game/config";
const normalize = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().trim();
export default function CommandSearch({
  game,
  onNavigate,
  onCar,
  onClose,
}: {
  game: Game;
  onNavigate: (s: string) => void;
  onCar: (c: Car) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");
  const q = normalize(query);
  const pages = NAVIGATION.filter((n) =>
    normalize(`${n.label} ${n.slug} ${n.description}`).includes(q),
  );
  const cars =
    q.length >= 2
      ? game.cars
          .filter(
            (c) =>
              ["market", "garage", "repair", "listed", "transit"].includes(
                c.status,
              ) &&
              normalize(
                `${modelOf(c).brand} ${modelOf(c).name} ${c.year} ${c.registry?.plate ?? ""}`,
              ).includes(q),
          )
          .slice(0, 8)
      : [];
  return (
    <Modal label="Busca rápida" className="command-modal" onClose={onClose}>
      <header className="command-input">
        <Search size={21} />
        <label className="sr-only" htmlFor="command-query">
          Buscar telas, veículos e atalhos
        </label>
        <input
          id="command-query"
          data-autofocus
          autoComplete="off"
          placeholder="Aonde vamos? Busque uma tela ou veículo…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button
          className="icon-button"
          aria-label="Fechar busca"
          onClick={onClose}
        >
          <X size={20} />
        </button>
      </header>
      <div className="command-results">
        <p className="command-caption">
          {q ? `${pages.length + cars.length} resultados` : "Ir para uma área"}
        </p>
        {pages.map((n) => {
          const Icon = n.icon;
          return (
            <button
              key={n.slug}
              className="command-result"
              onClick={() => {
                onClose();
                onNavigate(n.label);
              }}
            >
              <span className="command-icon">
                <Icon size={19} />
              </span>
              <span>
                <strong>
                  {n.label === "Financeiro" ? "ME Bank" : n.label}
                </strong>
                <small>{n.description}</small>
              </span>
              <ArrowUpRight size={16} />
            </button>
          );
        })}
        {cars.length > 0 && (
          <p className="command-caption">Veículos da sua partida</p>
        )}
        {cars.map((c) => (
          <button
            key={c.id}
            className="command-result"
            onClick={() => onCar(c)}
          >
            <span className="command-icon">
              <CarFront size={19} />
            </span>
            <span>
              <strong>
                {modelOf(c).brand} {modelOf(c).name} · {c.year}
              </strong>
              <small>
                {c.status === "market"
                  ? `À venda • ${money(c.price)}`
                  : `Seu estoque • ${c.registry?.plate ?? c.id}`}
              </small>
            </span>
            <ArrowUpRight size={16} />
          </button>
        ))}
        {!pages.length && !cars.length && (
          <div className="empty">
            <Search size={28} />
            <h3>Nenhum resultado por aqui.</h3>
            <p>Tente uma marca, modelo, placa ou nome de tela.</p>
          </div>
        )}
      </div>
      <footer className="command-footer">
        <span>Use Tab para escolher e Enter para abrir</span>
        <kbd>Esc para fechar</kbd>
      </footer>
    </Modal>
  );
}
