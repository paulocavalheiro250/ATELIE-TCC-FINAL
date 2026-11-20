"use client";

import { useMemo, useState } from "react";
import { useActionState } from "react";
import { criarCategoria, excluirCategoria, renomearCategoria } from "@/app/admin/actions";
import { BotaoEnviar } from "./BotaoEnviar";
import { Confirmar } from "./Confirmar";
import { IconeEtiqueta } from "./icones-painel";
import type { CategoriaOpcao, Resultado } from "./tipos";
import styles from "./admin.module.css";

const inicial: Resultado = {};

function ModalCategoria({
  titulo,
  nomeInicial,
  id,
  aoFechar,
}: {
  titulo: string;
  nomeInicial: string;
  id?: string;
  aoFechar: () => void;
}) {
  const [estado, acao] = useActionState(id ? renomearCategoria : criarCategoria, inicial);

  return (
    <div className={styles.modalFundo} role="presentation" onClick={aoFechar}>
      <form
        className={styles.modal}
        action={acao}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-categoria"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.modalTopo}>
          <h2 id="titulo-categoria">{titulo}</h2>
          <button className={styles.fechar} type="button" onClick={aoFechar} aria-label="Fechar">
            ×
          </button>
        </div>
        {id ? <input type="hidden" name="id" value={id} /> : null}
        <label className={styles.campo}>
          <span>Nome</span>
          <input
            name="nome"
            required
            maxLength={80}
            defaultValue={nomeInicial}
            placeholder="Nome da categoria"
          />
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

function ordenarCategorias(categorias: CategoriaOpcao[]) {
  return categorias
    .slice()
    .sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, "pt-BR"));
}

export function ListaCategorias({ categorias }: { categorias: CategoriaOpcao[] }) {
  const [busca, setBusca] = useState("");
  const [modal, setModal] = useState<null | { id?: string; nome: string; titulo: string }>(null);
  const ordenadas = useMemo(() => ordenarCategorias(categorias), [categorias]);
  const termo = busca.trim().toLocaleLowerCase("pt-BR");
  const visiveis = ordenadas.filter((categoria) =>
    categoria.nome.toLocaleLowerCase("pt-BR").includes(termo),
  );

  return (
    <>
      <section className={styles.cartaoNumero}>
        <span className={styles.iconeCartao}>
          <IconeEtiqueta />
        </span>
        <strong>{String(categorias.length).padStart(2, "0")}</strong>
        <span>Categorias cadastradas</span>
      </section>
      <div className={styles.busca}>
        <input
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Buscar..."
          aria-label="Buscar categoria"
        />
        <button
          className={styles.botao}
          type="button"
          onClick={() => setModal({ titulo: "Nova categoria", nome: "" })}
        >
          + Nova
        </button>
      </div>
      <section className={styles.listaPainel}>
        <h2>Categorias</h2>
        {visiveis.length === 0 ? (
          <p className={styles.vazio}>
            {categorias.length === 0 ? "Nenhuma categoria." : "Nada encontrado."}
          </p>
        ) : null}
        <ul className={styles.linhas}>
          {visiveis.map((categoria) => (
            <li key={categoria.id} className={styles.linhaCategoria}>
              <div className={styles.categoria}>
                <span>{categoria.nome}</span>
              </div>
              <div className={styles.botoesLinha}>
                <button
                  className={styles.botaoVerde}
                  type="button"
                  onClick={() => setModal({ id: categoria.id, nome: categoria.nome, titulo: "Editar categoria" })}
                >
                  Editar
                </button>
                <Confirmar
                  mensagem="Excluir esta categoria?"
                  rotulo="Excluir"
                  className={styles.botaoVermelho}
                  acao={excluirCategoria}
                  campos={<input type="hidden" name="id" value={categoria.id} />}
                />
              </div>
            </li>
          ))}
        </ul>
      </section>
      {modal ? (
        <ModalCategoria
          titulo={modal.titulo}
          nomeInicial={modal.nome}
          id={modal.id}
          aoFechar={() => setModal(null)}
        />
      ) : null}
    </>
  );
}