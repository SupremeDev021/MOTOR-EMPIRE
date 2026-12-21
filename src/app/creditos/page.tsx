import { Brand } from "@/components/Brand";
import { catalog } from "@/game/catalog";
export default function Credits() {
  const models = catalog.filter((m) => m.photo);
  return (
    <main className="legal">
      <Brand />
      <h1>Créditos das imagens</h1>
      <p>
        Marcas e nomes identificam os veículos e não indicam afiliação com seus
        fabricantes. Preços e atributos são simulados. Fotografias ilustram
        modelos, sem corresponder necessariamente à instância virtual.
      </p>
      {models.length ? (
        models.map((m) => (
          <section className="panel" key={m.id}>
            <h2>
              {m.brand} {m.name}
            </h2>
            <p>
              {m.photo!.author} ·{" "}
              <a href={m.photo!.licenseUrl}>{m.photo!.license}</a>
            </p>
            <a className="text-button" href={m.photo!.source}>
              Página original e condições de uso ↗
            </a>
          </section>
        ))
      ) : (
        <section className="panel">
          <h2>Importação de fotos pendente</h2>
          <p>
            As imagens atuais são ilustrações vetoriais genéricas criadas para o
            protótipo. As fotos reais serão incluídas após acesso à fonte e
            verificação dos créditos de cada arquivo.
          </p>
        </section>
      )}
    </main>
  );
}
