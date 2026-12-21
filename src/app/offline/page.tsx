import Link from "next/link";
import { Brand } from "@/components/Brand";
export default function Offline() {
  return (
    <main className="legal">
      <Brand />
      <h1>Uma parada no caminho.</h1>
      <p>
        Você está sem conexão. Negociações e saldos precisam do servidor para
        permanecerem consistentes. Reconecte-se para continuar.
      </p>
      <Link className="button primary" href="/jogar">
        Tentar reconectar ↗
      </Link>
    </main>
  );
}
