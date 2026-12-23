"use client";
/* eslint-disable @next/next/no-img-element */
import {
  Home,
  Ship,
  Building2,
  CarFront,
  LockKeyhole,
  Layers,
} from "lucide-react";
import type { Game } from "@/game/engine";
import { catalog } from "@/game/catalog";
import { collection } from "@/game/career/engine";
import { EXPANSIONS } from "@/game/career/expansions";
export function CollectionPanel({ g }: { g: Game }) {
  const unlocked = collection(g);
  return (
    <div>
      <section className="career-hero">
        <div>
          <span className="eyebrow">ÁLBUM / SUA TRAJETÓRIA</span>
          <h2>Cada modelo, uma história.</h2>
          <p>
            {unlocked.length} de {catalog.length} modelos adquiridos. Vender o
            carro preserva a descoberta; não exige manter todo o catálogo na
            garagem.
          </p>
        </div>
        <CarFront size={62} />
      </section>
      <div className="collection-grid">
        {catalog.map((m) => {
          const owned = unlocked.includes(m.id);
          return (
            <article
              key={m.id}
              className={`collection-card ${owned ? "discovered" : "locked"}`}
            >
              <span className="pill">
                {owned ? "DESCOBERTO" : "A DESCOBRIR"}
              </span>
              {owned ? (
                <img src={m.image} alt={`Ilustração de ${m.brand} ${m.name}`} />
              ) : (
                <LockKeyhole size={34} />
              )}
              <small>{m.brand}</small>
              <h3>{m.name}</h3>
              <p>{m.category}</p>
            </article>
          );
        })}
      </div>
      <p className="muted">
        Modelo real e imagem ilustrativa. Não há prêmio em dinheiro, sorteio ou
        obrigação de comprar todos os modelos.
      </p>
    </div>
  );
}
export function ExpansionsPanel({ g }: { g: Game }) {
  const icons = {
    vehicle: CarFront,
    property: Home,
    boat: Ship,
    business: Building2,
  };
  return (
    <div>
      <section className="career-hero">
        <div>
          <span className="eyebrow">VISÃO DE LONGO PRAZO</span>
          <h2>Seu império vai além da garagem.</h2>
          <p>
            Primeiro dominar a operação. Depois diversificar. As fases abaixo
            são planejamento; somente os veículos estão disponíveis para
            negociar.
          </p>
        </div>
        <Layers size={62} />
      </section>
      <div className="expansion-grid">
        {EXPANSIONS.map((s) => {
          const Icon = icons[s.kind];
          return (
            <article className="expansion-card" key={s.id}>
              <Icon size={38} />
              <div>
                <span className="eyebrow">
                  {s.phase} ·{" "}
                  {s.status === "live"
                    ? "DISPONÍVEL NO JOGO"
                    : "EXPANSÃO PLANEJADA"}
                </span>
                <h2>{s.name}</h2>
                <p>{s.description}</p>
                {s.status !== "live" && (
                  <small>
                    <LockKeyhole size={13} /> Ainda sem compra, rendimento ou
                    leilão nesta categoria.
                  </small>
                )}
              </div>
            </article>
          );
        })}
      </div>
      <section className="panel">
        <h3>Uma fase prepara a seguinte.</h3>
        <p>
          Seu ponto de partida hoje: {g.sales} vendas, reputação{" "}
          {g.simulation.reputation}/100 e {g.life?.decisions ?? 0} decisões de
          vida. A trajetória não será reiniciada ao mudar de mercado.
        </p>
        <ol className="phase-chain">
          <li>
            Carros: formar capital, aprender a diagnosticar e construir
            reputação.
          </li>
          <li>
            Imóveis: usar experiência e reserva da revenda para avaliar
            documentação, reformas e ocupação.
          </li>
          <li>
            Barcos: levar a reserva e o histórico anteriores para operações com
            custos e riscos náuticos.
          </li>
          <li>
            Empresas: consolidar contratos, imóveis, funcionários e passivos em
            aquisições.
          </li>
          <li>
            Holding: administrar o patrimônio e o legado das fases anteriores.
          </li>
        </ol>
        <h3>Crescimento com novas decisões.</h3>
        <p>
          Imóveis exigirão reforma e gestão de ocupação. Barcos terão custo de
          marina e vistoria própria. Empresas carregarão dívidas, equipe e
          capital de giro. Todas as categorias devem compartilhar carteira,
          contratos, gravames e histórico; nenhum rendimento garantido será
          criado por abrir uma tela.
        </p>
        <p>
          Entrada de novos mercados depende da persistência autenticada,
          balanceamento, segurança e testes de concorrência.
        </p>
      </section>
    </div>
  );
}
