import { Brand } from "@/components/Brand";
export default function Privacy() {
  return (
    <main className="legal">
      <Brand />
      <h1>Privacidade do jogo</h1>
      <p>Versão 0.7.1 · Documento provisório para homologação.</p>
      <h2>Dados tratados</h2>
      <p>
        O site publicado usa Supabase Auth para autenticação por e-mail e senha.
        Nome de usuário, empresa, cidade virtual e aceite dos termos compõem o
        cadastro. Saldo virtual, veículos, operações, objetivos, coleção,
        mensagens e trajetória ficam armazenados no Supabase, vinculados à
        conta. A aplicação não guarda a senha em texto simples.
      </p>
      <h2>Dados neste navegador</h2>
      <p>
        O navegador mantém a sessão de acesso e preferências como tema e modo de
        visualização. Esses dados locais não substituem o progresso salvo no
        Supabase. Ao limpar os dados locais, pode ser necessário entrar de novo.
        Não coletamos cartões para negociações virtuais. Não há publicidade ou
        analytics integrados; os provedores de infraestrutura podem manter
        registros técnicos conforme suas políticas.
      </p>
      <h2>Controle e retenção</h2>
      <p>
        Encerrar a sessão não exclui a conta nem seu progresso. A conta não usa
        o prazo de 30 dias das antigas partidas locais de teste. Solicitações de
        acesso, correção e exclusão precisam seguir o canal de atendimento do
        operador; a exclusão da conta ainda não tem atendimento automático no
        aplicativo. Identificação do controlador, canal de direitos LGPD e
        prazos dos registros técnicos devem ser formalizados antes da
        comercialização.
      </p>
    </main>
  );
}
