"use client";

import { useState, type KeyboardEvent } from "react";
import styles from "./admin.module.css";

export function CampoTags({
  nome,
  rotulo,
  iniciais = [],
  placeholder,
}: {
  nome: string;
  rotulo: string;
  iniciais?: string[];
  placeholder: string;
}) {
  const [itens, setItens] = useState(() => iniciais);
  const [texto, setTexto] = useState("");

  function adicionar(bruto: string) {
    const item = bruto.trim();
    if (!item || item.length > 40) return;
    const chave = item.toLocaleLowerCase("pt-BR");
    setItens((atuais) => {
      if (atuais.some((atual) => atual.toLocaleLowerCase("pt-BR") === chave)) return atuais;
      if (atuais.length >= 20) return atuais;
      return [...atuais, item];
    });
    setTexto("");
  }

  function aoTecla(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key !== "Enter") return;
    event.preventDefault();
    adicionar(texto);
  }

  return (
    <label className={styles.campo}>
      <span>{rotulo}</span>
      <input type="hidden" name={nome} value={itens.join(", ")} />
      <div className={styles.campoTags}>
        {itens.map((item) => (
          <span key={item} className={styles.tagItem}>
            {item}
            <button
              type="button"
              className={styles.tagRemover}
              aria-label={`Remover ${item}`}
              onClick={() => setItens((atuais) => atuais.filter((atual) => atual !== item))}
            >
              ×
            </button>
          </span>
        ))}
        <input
          value={texto}
          onChange={(event) => setTexto(event.target.value)}
          onKeyDown={aoTecla}
          placeholder={placeholder}
          maxLength={40}
          aria-label={rotulo}
        />
      </div>
      <p className={styles.ajudaRedes}>Digite e pressione Enter para adicionar.</p>
    </label>
  );
}
