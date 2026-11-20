import { mensagemAviso } from "./formatar";
import styles from "./admin.module.css";

export function CaixaAviso({ aviso }: { aviso?: string }) {
  const mensagem = mensagemAviso(aviso);
  if (!mensagem) return null;

  return (
    <p className={mensagem.erro ? styles.erro : styles.ok} role="status">
      {mensagem.texto}
    </p>
  );
}
