"use client";

import { useState, type ReactNode } from "react";
import { BotaoEnviar } from "./BotaoEnviar";
import styles from "./admin.module.css";

export function Confirmar({
  mensagem,
  rotulo,
  className,
  acao,
  campos,
}: {
  mensagem: string;
  rotulo: string;
  className: string;
  acao: (formData: FormData) => void | Promise<void>;
  campos: ReactNode;
}) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button className={className} type="button" onClick={() => setAberto(true)}>
        {rotulo}
      </button>
      {aberto ? (
        <div className={styles.modalFundo} role="presentation" onClick={() => setAberto(false)}>
          <form
            className={styles.confirma}
            action={acao}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirma-titulo"
            onClick={(event) => event.stopPropagation()}
          >
            <p id="confirma-titulo">{mensagem}</p>
            {campos}
            <div className={styles.confirmaAcoes}>
              <BotaoEnviar className={styles.botao} pendenteTexto="Salvando...">
                Sim
              </BotaoEnviar>
              <button className={styles.botaoRosa} type="button" onClick={() => setAberto(false)}>
                Não
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </>
  );
}
