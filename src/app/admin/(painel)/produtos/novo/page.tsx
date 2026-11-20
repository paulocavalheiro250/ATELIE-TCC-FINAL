import { Suspense } from "react";
import Link from "next/link";
import { FormularioItem } from "@/components/admin/FormularioItem";
import { guardarEntrada, lerCategorias, lerMedidasCategorias } from "@/components/admin/consultas";
import styles from "@/components/admin/admin.module.css";

export default function Page() {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <Novo />
    </Suspense>
  );
}

async function Novo() {
  await guardarEntrada();
  const [categorias, medidas] = await Promise.all([lerCategorias(), lerMedidasCategorias()]);

  return (
    <section className={styles.blocoEditar}>
      <header className={styles.cabecalhoEditar}>
        <h1 className={styles.titulo}>Cadastrar Novo Produto</h1>
        <p className={styles.intro}>Preencha as informações do produto</p>
      </header>
      {categorias.erro ? <p className={styles.erro}>{categorias.erro}</p> : null}
      {categorias.lista.length === 0 ? (
        <p className={styles.intro}>
          Crie uma <Link href="/admin/categorias">categoria</Link> antes.
        </p>
      ) : null}
      <FormularioItem categorias={categorias.lista} medidas={medidas} />
    </section>
  );
}
