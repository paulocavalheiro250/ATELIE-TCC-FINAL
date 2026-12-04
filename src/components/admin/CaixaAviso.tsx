"use client";

import { useEffect, useState } from "react";
import { mensagemAviso } from "./formatar";
import styles from "./admin.module.css";

export function CaixaAviso({ aviso }: { aviso?: string }) {
  const mensagem = mensagemAviso(aviso);
  const [visivel, setVisivel] = useState(true);

  useEffect(() => {
    setVisivel(true);
    if (!mensagem) return;
    const timer = window.setTimeout(() => setVisivel(false), 7000);
    return () => window.clearTimeout(timer);
  }, [aviso]);

  if (!mensagem || !visivel) return null;

  return (
    <p className={`${mensagem.erro ? styles.erro : styles.ok} ${styles.avisoCaixa}`} role="status">
      <span>{mensagem.texto}</span>
      <button type="button" className={styles.avisoFechar} aria-label="Fechar aviso" onClick={() => setVisivel(false)}>
        ×
      </button>
    </p>
  );
}
