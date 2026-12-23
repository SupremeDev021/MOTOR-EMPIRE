"use client";
import { Globe, MessageCircle, ArrowUpRight } from "lucide-react";
import type { Game, Action } from "@/game/engine";
import { modelOf } from "@/game/catalog";
import { money } from "@/game/config";
export default function MarketChannels({
  g,
  now,
  channel,
  setChannel,
  run,
  onCar,
  onNavigate,
}: {
  g: Game;
  now: number;
  channel: string;
  setChannel: (s: string) => void;
  run: (a: Action) => Promise<boolean>;
  onCar: (id: string) => void;
  onNavigate: (s: string) => void;
}) {
  const offers = g.cars.filter(
    (c) =>
      c.status === "listed" && c.offer && (c.offerExpires ?? Infinity) > now,
  );
  return (
    <>
      <div className="fusion-segments market-channels">
        <button
          className={channel === "sale" ? "selected" : ""}
          onClick={() => setChannel("sale")}
        >
          À venda
        </button>
        <button
          className={channel === "offers" ? "selected" : ""}
          onClick={() => setChannel("offers")}
        >
          Propostas recebidas <span>{offers.length}</span>
        </button>
        <button
          className={channel === "online" ? "selected" : ""}
          onClick={() => setChannel("online")}
        >
          <Globe size={15} /> Mercado online
        </button>
      </div>
      {channel === "offers" && (
        <section className="panel">
          <span className="eyebrow">PROPOSTAS DE COMPRA / SEU ESTOQUE</span>
          <h2>Quem quer negociar com você.</h2>
          <p>
            Propostas reais da sua partida, com prazo e orçamento. Anunciar não
            garante venda.
          </p>
          {offers.map((c) => (
            <article className="buyer-offer" key={c.id}>
              <MessageCircle size={22} />
              <div>
                <strong>
                  Rafael · {modelOf(c).brand} {modelOf(c).name}
                </strong>
                <p>
                  Oferta {money(c.offer!)} · seu pedido {money(c.asking!)}.
                </p>
              </div>
              <button
                className="button primary"
                onClick={async () => {
                  if (await run({ type: "chat-open", carId: c.id }))
                    onCar(c.id);
                }}
              >
                Negociar <ArrowUpRight size={16} />
              </button>
            </article>
          ))}
          {!offers.length && (
            <div className="empty">
              <MessageCircle />
              <h3>Ainda sem propostas ativas.</h3>
              <p>
                Anuncie um veículo da garagem para receber contato de um
                comprador.
              </p>
              <button
                className="button subtle"
                onClick={() => onNavigate("Minha garagem")}
              >
                Ver meu estoque
              </button>
            </div>
          )}
        </section>
      )}
      {channel === "online" && (
        <section className="online-market-card">
          <Globe size={42} />
          <span className="pill">EM DESENVOLVIMENTO</span>
          <h2>Seu próximo negócio pode vir de outro jogador.</h2>
          <p>
            Compra, venda e troca entre jogadores ainda não estão disponíveis.
            Hoje você já pode disputar um lote com outras sessões na sala de
            leilões online.
          </p>
          <button
            className="button primary"
            onClick={() => onNavigate("Leilões")}
          >
            Ir para os leilões <ArrowUpRight size={16} />
          </button>
          <small>
            Sem cobrança ou promessa de ranking. A sala atual funciona entre
            sessões deste servidor.
          </small>
        </section>
      )}
    </>
  );
}
