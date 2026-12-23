import Link from "next/link";
import { Brand } from "@/components/Brand";
import { PLANS } from "@/game/config";
export default function Plans() {
  return (
    <main className="legal">
      <Brand />
      <span className="eyebrow">CLUBE VIP / APRESENTAÇÃO</span>
      <h1>Seu estilo. Seu império.</h1>
      <p>
        Benefícios cosméticos planejados, sem vantagens financeiras ou
        prioridade em leilões. Valores serão definidos após a validação final.
        Assinaturas, checkout e cobranças ainda não estão habilitados.
      </p>
      <div className="plans">
        {PLANS.map((p) => (
          <section className="panel" key={p.name}>
            <h2>{p.name}</h2>
            <strong className="plan-price">Em preparação</strong>
            <ul>
              {p.benefits.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Link className="button primary" href="/jogar">
        Jogar Motor Empire ↗
      </Link>
    </main>
  );
}
