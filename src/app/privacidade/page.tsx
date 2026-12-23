import { Brand } from "@/components/Brand";
export default function Privacy() {
  return (
    <main className="legal">
      <Brand />
      <h1>Privacidade do jogo</h1>
      <p>Versão 0.5 · Documento provisório para homologação.</p>
      <h2>Dados tratados</h2>
      <p>
        A partida usa um cookie essencial, HttpOnly e SameSite Strict, para
        identificar uma partida temporária no servidor. São mantidos saldo
        virtual, veículos, operações, objetivos, coleção e preferências de
        mensagens da partida em banco local, com prazo de 30 dias de inatividade
        renovado a cada acesso. O processamento em segundo plano não renova esse
        prazo. Exclusão do banco ou ambiente pode apagar os dados antes disso.
      </p>
      <h2>Sem cadastro ou publicidade</h2>
      <p>
        A partida dispensa cadastro. A área opcional de conta solicita e-mail e
        senha pelo Supabase, se configurado, e ainda não vincula o progresso.
        Não coletamos dados de cartão nem permissões de notificação. Não há
        analytics ou publicidade integrados. A infraestrutura de hospedagem pode
        tratar registros técnicos conforme sua própria política.
      </p>
      <h2>Controle e retenção</h2>
      <p>
        Remover os cookies encerra seu acesso à partida. O servidor remove
        sessões expiradas durante acessos posteriores e limita o número de
        sessões. Tema e visualização são preferências locais deste navegador. O
        operador deve definir identificação do controlador, canal de direitos
        LGPD e prazos de logs da hospedagem antes da publicação comercial.
      </p>
    </main>
  );
}
