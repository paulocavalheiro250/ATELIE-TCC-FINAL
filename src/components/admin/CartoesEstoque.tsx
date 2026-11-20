import {
  IconeEstoqueBaixo,
  IconeProdutosCadastrados,
  IconeSemEstoque,
  IconeUnidadesEstoque,
} from "./icones-painel";
import styles from "./admin.module.css";

export function CartoesEstoque({
  cadastrados,
  unidades,
  baixos,
  zerados,
}: {
  cadastrados: number;
  unidades: number;
  baixos: number;
  zerados: number;
}) {
  return (
    <div className={styles.gradeCards}>
      <article className={styles.cartaoNumero}>
        <span className={styles.iconeCartao}>
          <IconeProdutosCadastrados />
        </span>
        <strong>{String(cadastrados).padStart(2, "0")}</strong>
        <span>Produtos cadastrados</span>
      </article>
      <article className={styles.cartaoNumero}>
        <span className={styles.iconeCartao}>
          <IconeUnidadesEstoque />
        </span>
        <strong>{String(unidades).padStart(2, "0")}</strong>
        <span>Unidades em estoque</span>
      </article>
      <article className={`${styles.cartaoNumero} ${baixos ? styles.alerta : ""}`}>
        <span className={styles.iconeCartao}>
          <IconeEstoqueBaixo />
        </span>
        <strong>{String(baixos).padStart(2, "0")}</strong>
        <span>Estoque Baixo</span>
      </article>
      <article className={`${styles.cartaoNumero} ${zerados ? styles.alerta : ""}`}>
        <span className={styles.iconeCartao}>
          <IconeSemEstoque />
        </span>
        <strong>{String(zerados).padStart(2, "0")}</strong>
        <span>Sem Estoque</span>
      </article>
    </div>
  );
}
