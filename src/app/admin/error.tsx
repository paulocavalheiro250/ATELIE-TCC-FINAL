"use client";

import Link from "next/link";
import styles from "@/components/admin/admin.module.css";

export default function ErroPainel({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className={styles.cartao}>
      <h1 className={styles.titulo}>Erro ao abrir a página</h1>
      <p className={styles.intro}>Tente de novo.</p>
      <div className={styles.linhaBotoes}>
        <button className={styles.botao} type="button" onClick={reset}>
          Tentar de novo
        </button>
        <Link className={styles.botaoLink} href="/admin/produtos">
          Voltar
        </Link>
      </div>
    </div>
  );
}
