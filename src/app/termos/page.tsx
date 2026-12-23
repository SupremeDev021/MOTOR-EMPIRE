import { Brand } from "@/components/Brand";
export default function Terms() {
  return (
    <main className="legal">
      <Brand />
      <h1>Termos do jogo</h1>
      <p>
        Versão 0.7.1 · Documento provisório para homologação, sujeito a revisão
        jurídica antes do lançamento comercial.
      </p>
      <h2>Universo virtual</h2>
      <p>
        Motor Empire é um simulador. Todo dinheiro, veículo e negócio é
        fictício, sem saque, investimento real ou conversão em dinheiro real.
        Não há cobranças ativas.
      </p>
      <h2>Conta e progresso</h2>
      <p>
        A partida é gratuita e exige uma conta no site publicado. O progresso
        fica armazenado no Supabase, associado à conta autenticada. Entrar com o
        mesmo e-mail permite continuar em outro dispositivo. Encerrar a sessão
        ou limpar os dados do navegador não apaga esse progresso. A
        disponibilidade depende dos serviços de hospedagem e armazenamento;
        backup e restauração dependem da operação do serviço.
      </p>
      <h2>Uso adequado</h2>
      <p>
        Não tente interferir em outras sessões, automatizar abuso, explorar
        falhas ou apresentar ativos virtuais como bens reais. Os nomes de marcas
        e modelos identificam veículos reais, sem indicar afiliação ou endosso.
        As ilustrações temporárias são genéricas; fotografias têm créditos
        próprios.
      </p>
      <h2>Antes da publicação comercial</h2>
      <p>
        Identificação jurídica da Supreme Tech, canal de suporte, política de
        moderação e termos das assinaturas devem ser definidos pelo operador
        antes da comercialização de assinaturas e serviços pagos.
      </p>
    </main>
  );
}
