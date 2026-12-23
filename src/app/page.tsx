/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import {
  ArrowUpRight,
  ShieldCheck,
  MoveUpRight,
  CarFront,
  Gavel,
  TrendingUp,
} from "lucide-react";
import { Brand } from "@/components/Brand";
export default function Home() {
  return (
    <main className="landing">
      <header className="landing-nav">
        <Brand />
        <nav>
          <Link href="/conta">Entrar / Criar conta</Link>
          <a href="#universo">O universo</a>
          <a href="#como-jogar">Como jogar</a>
          <Link href="/planos">Clube VIP</Link>
        </nav>
        <Link className="button subtle" href="/jogar">
          Experimentar <ArrowUpRight size={16} />
        </Link>
      </header>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">
            <i /> O SEU PRÓXIMO GRANDE NEGÓCIO
          </span>
          <h1>
            Todo império
            <br />
            começa com
            <br />
            <em>uma chave.</em>
          </h1>
          <p>
            Compre barato. Negocie. Venda caro.
            <br />
            Transforme seu primeiro carro em um império automotivo.
          </p>
          <div className="hero-actions">
            <Link href="/jogar" className="button primary">
              Jogar agora <ArrowUpRight size={20} />
            </Link>
            <a href="#como-jogar" className="button subtle">
              Conheça o jogo
            </a>
          </div>
          <span className="hero-foot">
            <ShieldCheck size={15} /> Grátis para jogar · Sem dinheiro real nas
            negociações
          </span>
        </div>
        <div className="hero-visual">
          <div className="orbit" />
          <span className="vertical-label">ME / ORIGINS COLLECTION — 001</span>
          <img
            src="/cars/hero.svg"
            alt="Conceito original de cupê esportivo esmeralda"
          />
          <div className="floating-card">
            <small>SEU FUTURO ESTÁ NA GARAGEM</small>
            <strong>Conceito Motor Empire</strong>
            <span>Edição de conceito · Motor Empire</span>
          </div>
          <span className="visual-index">
            01 <span>/ 100 MODELOS REAIS</span>
          </span>
        </div>
      </section>
      <div className="ticker">
        <span>100 MODELOS REAIS</span>
        <i>✦</i>
        <span>NEGOCIAÇÃO. GESTÃO. EVOLUÇÃO.</span>
        <i>✦</i>
        <span>ESTRATÉGIA EM CADA ESCOLHA</span>
        <i>✦</i>
        <span>SEU NOME. SEU IMPÉRIO.</span>
      </div>
      <section className="landing-section" id="universo">
        <span className="eyebrow">MUITO ALÉM DE COMPRAR E VENDER</span>
        <h2>
          A rua é o começo.
          <br />O topo é uma escolha.
        </h2>
        <div className="feature-grid">
          {[
            [
              CarFront,
              "Encontre a oportunidade",
              "Analise a Tabela ME, compare condições e encontre margem onde outros veem apenas um carro.",
            ],
            [
              Gavel,
              "Sinta o último lance",
              "Entre em leilões do jogo com relógio do servidor e saldo reservado.",
            ],
            [
              TrendingUp,
              "Construa seu nome",
              "Repare, negocie e venda. Veja sua experiência e seu patrimônio crescerem a cada decisão.",
            ],
          ].map(([Icon, name, text]) => (
            <article key={String(name)}>
              <Icon size={30} />
              <h3>{String(name)}</h3>
              <p>{String(text)}</p>
              <Link href="/jogar">
                Explorar <MoveUpRight size={16} />
              </Link>
            </article>
          ))}
        </div>
      </section>
      <section className="landing-section journey" id="como-jogar">
        <div>
          <span className="eyebrow">DO PRIMEIRO REPASSE AO PRÓXIMO NÍVEL</span>
          <h2>
            R$ 30 mil.
            <br />E a sua visão de negócio.
          </h2>
          <p>
            Uma garagem de duas vagas e um mercado cheio de possibilidades. A
            partida dispensa cadastro para começar.
          </p>
          <Link href="/jogar" className="button primary">
            Começar minha jornada <ArrowUpRight size={18} />
          </Link>
        </div>
        <ol>
          <li>
            <b>01</b>
            <span>
              Encontre e negocie
              <small>Preço, condição e liquidez. Faça suas contas.</small>
            </span>
          </li>
          <li>
            <b>02</b>
            <span>
              Compre e valorize
              <small>Cuide do veículo sem perder de vista a margem.</small>
            </span>
          </li>
          <li>
            <b>03</b>
            <span>
              Venda e evolua
              <small>
                Aceite propostas, conquiste experiência e amplie seu pátio.
              </small>
            </span>
          </li>
        </ol>
      </section>
      <section className="landing-section faq">
        <span className="eyebrow">ANTES DE LIGAR O MOTOR</span>
        <h2>Perguntas frequentes</h2>
        <details>
          <summary>Preciso pagar para jogar?</summary>
          <p>
            Não. A partida é gratuita. Os planos VIP estão em apresentação, sem
            checkout ou cobrança ativa.
          </p>
        </details>
        <details>
          <summary>Posso sacar meu saldo?</summary>
          <p>
            Não. Todo saldo e todo veículo são virtuais, sem saque ou conversão
            para dinheiro real.
          </p>
        </details>
        <details>
          <summary>Meu progresso é salvo?</summary>
          <p>
            Sim. Seu saldo, veículos e trajetória ficam salvos no Supabase,
            vinculados à sua conta. Entre com o mesmo e-mail em outro navegador
            ou dispositivo para continuar. Limpar os dados do navegador pode
            pedir um novo login, mas não apaga o progresso da conta.
          </p>
        </details>
        <details>
          <summary>Como criar uma conta?</summary>
          <p>
            Acesse Entrar / Criar conta, escolha um nome de usuário e informe
            seu e-mail e senha. Confirme o e-mail recebido e entre para começar.
            Maiúsculas, acentos e espaços no nome de usuário são ajustados
            automaticamente.
          </p>
        </details>
      </section>
      <footer>
        <Brand />
        <span>
          © {new Date().getFullYear()} Supreme Tech · Um universo original.
        </span>
        <Link href="/creditos">Créditos das imagens</Link>
        <Link href="/termos">Termos</Link>
        <Link href="/privacidade">Privacidade</Link>
      </footer>
    </main>
  );
}
