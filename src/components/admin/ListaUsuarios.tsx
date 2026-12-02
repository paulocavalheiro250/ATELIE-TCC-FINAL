"use client";

import { useMemo, useState } from "react";
import { useActionState } from "react";
import { alterarSenhaAdministradora, criarAdministradora, excluirAdministradora } from "@/app/admin/actions";
import { BotaoEnviar } from "./BotaoEnviar";
import { Confirmar } from "./Confirmar";
import { IconeEtiqueta } from "./icones-painel";
import type { AcessoAdministradora, Resultado } from "./tipos";
import styles from "./admin.module.css";

const inicial: Resultado = {};

function ModalAcesso({
  titulo,
  id,
  aoFechar,
}: {
  titulo: string;
  id?: string;
  aoFechar: () => void;
}) {
  const [estado, acao] = useActionState(id ? alterarSenhaAdministradora : criarAdministradora, inicial);

  return (
    <div className={styles.modalFundo} role="presentation" onClick={aoFechar}>
      <form
        className={styles.modal}
        action={acao}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-acesso"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.modalTopo}>
          <h2 id="titulo-acesso">{titulo}</h2>
          <button className={styles.fechar} type="button" onClick={aoFechar} aria-label="Fechar">
            ×
          </button>
        </div>
        {id ? <input type="hidden" name="id" value={id} /> : null}
        {id ? null : (
          <label className={styles.campo}>
            <span>E-mail</span>
            <input name="email" type="email" required maxLength={254} autoComplete="off" placeholder="email@atelie.com" />
          </label>
        )}
        <label className={styles.campo}>
          <span>Senha</span>
          <input name="senha" type="password" required minLength={6} maxLength={72} autoComplete="new-password" />
          <small>Mínimo de 6 caracteres.</small>
        </label>
        <label className={styles.campo}>
          <span>Confirmar senha</span>
          <input name="confirmacao" type="password" required minLength={6} maxLength={72} autoComplete="new-password" />
        </label>
        {estado.erro ? (
          <p className={styles.erro} role="status">
            {estado.erro}
          </p>
        ) : null}
        <div className={styles.modalAcoes}>
          <button className={styles.botaoRosa} type="button" onClick={aoFechar}>
            Cancelar
          </button>
          <BotaoEnviar className={styles.botao} pendenteTexto="Salvando...">
            Salvar
          </BotaoEnviar>
        </div>
      </form>
    </div>
  );
}

export function ListaUsuarios({ acessos }: { acessos: AcessoAdministradora[] }) {
  const [busca, setBusca] = useState("");
  const [modal, setModal] = useState<null | { id?: string; titulo: string }>(null);
  const termo = busca.trim().toLocaleLowerCase("pt-BR");
  const visiveis = useMemo(
    () => acessos.filter((acesso) => acesso.email.toLocaleLowerCase("pt-BR").includes(termo)),
    [acessos, termo],
  );

  return (
    <>
      <section className={styles.cartaoNumero}>
        <span className={styles.iconeCartao}>
          <IconeEtiqueta />
        </span>
        <strong>{String(acessos.length).padStart(2, "0")}</strong>
        <span>Acessos cadastrados</span>
      </section>
      <div className={styles.busca}>
        <input
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Buscar..."
          aria-label="Buscar usuário"
        />
        <button className={styles.botao} type="button" onClick={() => setModal({ titulo: "Novo acesso" })}>
          + Novo
        </button>
      </div>
      <section className={styles.listaPainel}>
        <h2>Usuários</h2>
        {visiveis.length === 0 ? (
          <p className={styles.vazio}>{acessos.length === 0 ? "Nenhum acesso cadastrado." : "Nada encontrado."}</p>
        ) : null}
        <ul className={styles.linhas}>
          {visiveis.map((acesso) => (
            <li key={acesso.id} className={styles.linhaCategoria}>
              <div className={styles.dadosEstoque}>
                <strong>{acesso.email}</strong>
                {acesso.propria ? <span>Seu acesso</span> : null}
              </div>
              <div className={styles.botoesLinha}>
                <button
                  className={styles.botaoVerde}
                  type="button"
                  onClick={() => setModal({ id: acesso.id, titulo: "Alterar senha" })}
                >
                  Alterar senha
                </button>
                {acesso.propria ? null : (
                  <Confirmar
                    mensagem={`Remover o acesso de ${acesso.email}?`}
                    rotulo="Remover"
                    className={styles.botaoVermelho}
                    acao={excluirAdministradora}
                    campos={<input type="hidden" name="id" value={acesso.id} />}
                  />
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
      {modal ? <ModalAcesso titulo={modal.titulo} id={modal.id} aoFechar={() => setModal(null)} /> : null}
    </>
  );
}
