import { Suspense } from "react";
import { CaixaAviso } from "@/components/admin/CaixaAviso";
import { FormularioItem } from "@/components/admin/FormularioItem";
import { guardarEntrada, lerCategorias, lerItem, lerTabelasMedidas } from "@/components/admin/consultas";
import { primeiro, uuidValido } from "@/components/admin/formatar";
import styles from "@/components/admin/admin.module.css";

export default function Page(props: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <Editor params={props.params} searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Editor({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await guardarEntrada();
  const { id } = await params;
  const consulta = await searchParams;

  if (!uuidValido(id)) {
    return <p className={styles.erro}>Produto não encontrado.</p>;
  }

  return <Item id={id} aviso={primeiro(consulta.aviso)} />;
}

async function Item({ id, aviso }: { id: string; aviso?: string }) {
  const [leitura, categorias, tabelas] = await Promise.all([
    lerItem(id),
    lerCategorias(),
    lerTabelasMedidas(),
  ]);

  if (leitura.erro) return <p className={styles.erro}>{leitura.erro}</p>;
  if (!leitura.item) return <p className={styles.erro}>Produto não encontrado.</p>;

  return (
    <section className={styles.blocoEditar}>
      <header className={styles.cabecalhoEditar}>
        <h1 className={styles.titulo}>Editar Produto</h1>
        <p className={styles.intro}>Atualize as informações do produto cadastrado</p>
      </header>
      <CaixaAviso aviso={aviso} />
      {categorias.erro ? <p className={styles.erro}>{categorias.erro}</p> : null}
      <FormularioItem
        categorias={categorias.lista}
        tabelasMedidas={tabelas.lista}
        item={leitura.item}
      />
    </section>
  );
}
