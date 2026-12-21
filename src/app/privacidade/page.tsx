import { Brand } from "@/components/Brand";
export default function Privacy() {
  return (
    <main className="legal">
      <Brand />
      <h1>Privacidade da demonstração</h1>
      <p>Versão 0.1 · Documento provisório para homologação.</p>
      <h2>Dados tratados</h2>
      <p>
        A demonstração usa um cookie essencial, HttpOnly e SameSite Strict, para
        identificar uma partida temporária no servidor. São mantidos saldo
        virtual, veículos e operações desta partida por até 24 horas. Reinícios
        podem apagar os dados antes desse prazo.
      </p>
      <h2>Sem cadastro ou publicidade</h2>
      <p>
        Esta versão não solicita e-mail, senha, dados de cartão ou permissões de
        notificação. Não há analytics ou publicidade integrados. A
        infraestrutura de hospedagem pode tratar registros técnicos conforme sua
        própria política.
      </p>
      <h2>Controle e retenção</h2>
      <p>
        Remover os cookies encerra seu acesso à partida. O servidor remove
        sessões expiradas durante acessos posteriores e limita a memória de
        sessões. O operador deve definir identificação do controlador, canal de
        direitos LGPD e prazos de logs da hospedagem antes da publicação
        comercial.
      </p>
    </main>
  );
}
