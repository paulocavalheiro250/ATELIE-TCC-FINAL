import Image from "next/image";
import { Suspense } from "react";
import { CartoesEstoque } from "@/components/admin/CartoesEstoque";
import { guardarEntrada } from "@/components/admin/consultas";
import { resumoEstoque, rotuloStatus, statusEstoque, textoQuantidadeCurta } from "@/components/admin/estoque";
import { urlPublica } from "@/components/admin/formatar";
import { listarItensAdmin } from "@/lib/data/admin";
import styles from "@/components/admin/admin.module.css";

export default function Page() {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <Estoque />
    </Suspense>
  );
}

async function Estoque() {
  await guardarEntrada();
  const itens = await listarItensAdmin();
  const resumo = resumoEstoque(itens);

  return (
    <>
      <CartoesEstoque
        cadastrados={resumo.cadastrados}
        unidades={resumo.unidades}
        baixos={resumo.baixos}
        zerados={resumo.zerados}
      />
      <section className={styles.listaPainel}>
        <h2>Relatório de Estoque</h2>
        {itens.length === 0 ? <p className={styles.vazio}>Nenhum produto.</p> : null}
        <ul className={styles.linhas}>
          {itens.map((item) => {
            const foto = item.imagens[0]?.caminho;
            const status = statusEstoque(item.quantidade);
            const selo =
              status === "disponivel"
                ? styles.seloVerde
                : status === "baixo"
                  ? styles.seloAmarelo
                  : styles.seloVermelho;
            return (
              <li key={item.id} className={styles.linhaEstoque}>
                {foto ? (
                  <Image
                    className={styles.miniFoto}
                    src={urlPublica(foto)}
                    alt=""
                    width={56}
                    height={56}
                    unoptimized
                  />
                ) : (
                  <span className={styles.miniFoto} aria-hidden="true" />
                )}
                <div className={styles.dadosEstoque}>
                  <strong>{item.nome}</strong>
                  <span>{item.categoriaNome || "Sem categoria"}</span>
                </div>
                <span className={styles.qtdEstoque}>{textoQuantidadeCurta(item.quantidade)}</span>
                <span className={selo}>{rotuloStatus(status)}</span>
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
