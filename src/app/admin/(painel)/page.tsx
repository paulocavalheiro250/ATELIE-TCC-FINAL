import { Suspense } from "react";
import Link from "next/link";
import { CartoesEstoque } from "@/components/admin/CartoesEstoque";
import { guardarEntrada } from "@/components/admin/consultas";
import { resumoEstoque, statusEstoque, textoUnidades } from "@/components/admin/estoque";
import { listarItensAdmin } from "@/lib/data/admin";
import styles from "@/components/admin/admin.module.css";

export default function Page() {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <Visao />
    </Suspense>
  );
}

async function Visao() {
  await guardarEntrada();
  const itens = await listarItensAdmin();
  const resumo = resumoEstoque(itens);

  return (
    <>
      <h1 className={styles.titulo}>Visão Geral</h1>
      <p className={styles.intro}>Bem-vindo ao painel administrativo, Dayane!</p>
      <CartoesEstoque
        cadastrados={resumo.cadastrados}
        unidades={resumo.unidades}
        baixos={resumo.baixos}
        zerados={resumo.zerados}
      />
      <section className={styles.listaPainel}>
        <h2>Atenção ao estoque</h2>
        {resumo.atencao.length === 0 ? (
          <p className={styles.vazio}>Nenhum produto com estoque baixo.</p>
        ) : (
          <ul className={styles.linhas}>
            {resumo.atencao.map((item) => {
              const status = statusEstoque(item.quantidade);
              return (
                <li key={item.id} className={styles.linhaAtencaoSimples}>
                  <Link href={`/admin/produtos/${item.id}`}>{item.nome}</Link>
                  <span className={status === "zerado" ? styles.seloRosa : styles.seloAmarelo}>
                    {textoUnidades(item.quantidade)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </>
  );
}
