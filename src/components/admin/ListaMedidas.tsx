"use client";

import { useMemo, useState } from "react";
import { useActionState } from "react";
import { criarTabelaMedidas, excluirTabelaMedidas, salvarTabelaMedidas } from "@/app/admin/actions";
import { BotaoEnviar } from "./BotaoEnviar";
import { Confirmar } from "./Confirmar";
import { IconeEtiqueta } from "./icones-painel";
import { escreverTabelaMedida, lerTabelaMedida, type LinhaMedida } from "./medidas";
import type { Resultado, TabelaMedidaOpcao } from "./tipos";
import styles from "./admin.module.css";

const inicial: Resultado = {};

function ModalMedidas({
  titulo,
  tabela,
  aoFechar,
}: {
  titulo: string;
  tabela?: TabelaMedidaOpcao;
  aoFechar: () => void;
}) {
  const editando = Boolean(tabela?.id);
  const inicialTabela = lerTabelaMedida(tabela?.conteudo ?? "");
  const [nome, setNome] = useState(tabela?.nome ?? "");
  const [colunas, setColunas] = useState(inicialTabela.colunas);
  const [linhas, setLinhas] = useState<LinhaMedida[]>(
    inicialTabela.linhas.length
      ? inicialTabela.linhas
      : [{ tamanho: "", valores: inicialTabela.colunas.map(() => "") }],
  );
  const [estado, acao] = useActionState(editando ? salvarTabelaMedidas : criarTabelaMedidas, inicial);
  const conteudo = escreverTabelaMedida({ colunas, linhas });

  function atualizarColuna(indice: number, valor: string) {
    setColunas((atuais) => atuais.map((coluna, i) => (i === indice ? valor : coluna)));
  }

  function atualizarLinha(indice: number, patch: Partial<LinhaMedida>) {
    setLinhas((atuais) =>
      atuais.map((linha, i) => {
        if (i !== indice) return linha;
        return {
          tamanho: patch.tamanho ?? linha.tamanho,
          valores: patch.valores ?? linha.valores,
        };
      }),
    );
  }

  return (
    <div className={styles.modalFundo} role="presentation" onClick={aoFechar}>
      <form
        className={`${styles.modal} ${styles.modalLargo}`}
        action={acao}
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-medidas"
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.modalTopo}>
          <h2 id="titulo-medidas">{titulo}</h2>
          <button className={styles.fechar} type="button" onClick={aoFechar} aria-label="Fechar">
            ×
          </button>
        </div>
        {tabela?.id ? <input type="hidden" name="id" value={tabela.id} /> : null}
        <input type="hidden" name="conteudo" value={conteudo} />

        <label className={styles.campo}>
          <span>Nome da tabela</span>
          <input
            name="nome"
            required
            maxLength={80}
            value={nome}
            onChange={(event) => setNome(event.target.value)}
            placeholder="Ex.: Blusas femininas"
          />
        </label>

        <div className={styles.campo}>
          <span>Colunas de medida</span>
          <div className={styles.gradeMedidas}>
            {colunas.map((coluna, indice) => (
              <input
                key={`col-${indice}`}
                value={coluna}
                onChange={(event) => atualizarColuna(indice, event.target.value)}
                placeholder={`Medida ${indice + 1}`}
                maxLength={40}
              />
            ))}
          </div>
          <div className={styles.botoesLinha}>
            <button
              className={styles.botaoRosa}
              type="button"
              onClick={() => {
                setColunas((atuais) => [...atuais, `Medida ${atuais.length + 1}`].slice(0, 12));
                setLinhas((atuais) =>
                  atuais.map((linha) => ({ ...linha, valores: [...linha.valores, ""] })),
                );
              }}
            >
              + Coluna
            </button>
            {colunas.length > 1 ? (
              <button
                className={styles.botaoVermelho}
                type="button"
                onClick={() => {
                  setColunas((atuais) => atuais.slice(0, -1));
                  setLinhas((atuais) =>
                    atuais.map((linha) => ({ ...linha, valores: linha.valores.slice(0, -1) })),
                  );
                }}
              >
                Remover coluna
              </button>
            ) : null}
          </div>
        </div>

        <div className={styles.campo}>
          <span>Tamanhos e medidas</span>
          <div className={styles.listaMedidasLinhas}>
            {linhas.map((linha, indiceLinha) => (
              <div key={`linha-${indiceLinha}`} className={styles.linhaMedidaEdit}>
                <input
                  value={linha.tamanho}
                  onChange={(event) => atualizarLinha(indiceLinha, { tamanho: event.target.value })}
                  placeholder="Ex.: P"
                  maxLength={20}
                  aria-label="Tamanho"
                />
                {colunas.map((coluna, indiceColuna) => (
                  <input
                    key={`val-${indiceLinha}-${indiceColuna}`}
                    value={linha.valores[indiceColuna] ?? ""}
                    onChange={(event) => {
                      const valores = colunas.map((_, i) =>
                        i === indiceColuna ? event.target.value : (linha.valores[i] ?? ""),
                      );
                      atualizarLinha(indiceLinha, { valores });
                    }}
                    placeholder={coluna}
                    maxLength={40}
                    aria-label={coluna}
                  />
                ))}
                <button
                  className={styles.botaoVermelho}
                  type="button"
                  onClick={() => setLinhas((atuais) => atuais.filter((_, i) => i !== indiceLinha))}
                >
                  Excluir
                </button>
              </div>
            ))}
          </div>
          <button
            className={styles.botaoRosa}
            type="button"
            onClick={() =>
              setLinhas((atuais) => [...atuais, { tamanho: "", valores: colunas.map(() => "") }])
            }
          >
            + Tamanho
          </button>
        </div>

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

export function ListaMedidas({ tabelas }: { tabelas: TabelaMedidaOpcao[] }) {
  const [busca, setBusca] = useState("");
  const [modal, setModal] = useState<null | { titulo: string; tabela?: TabelaMedidaOpcao }>(null);
  const termo = busca.trim().toLocaleLowerCase("pt-BR");
  const visiveis = useMemo(
    () =>
      tabelas
        .slice()
        .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
        .filter((tabela) => tabela.nome.toLocaleLowerCase("pt-BR").includes(termo)),
    [tabelas, termo],
  );

  return (
    <>
      <section className={styles.cartaoNumero}>
        <span className={styles.iconeCartao}>
          <IconeEtiqueta />
        </span>
        <strong>{String(tabelas.length).padStart(2, "0")}</strong>
        <span>Tabelas de medidas</span>
      </section>
      <div className={styles.busca}>
        <input
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Buscar..."
          aria-label="Buscar tabela de medidas"
        />
        <button
          className={styles.botao}
          type="button"
          onClick={() => setModal({ titulo: "Nova tabela de medidas" })}
        >
          + Nova
        </button>
      </div>
      <section className={styles.listaPainel}>
        <h2>Tabelas de medidas</h2>
        {visiveis.length === 0 ? (
          <p className={styles.vazio}>
            {tabelas.length === 0 ? "Nenhuma tabela cadastrada." : "Nada encontrado."}
          </p>
        ) : null}
        <ul className={styles.linhas}>
          {visiveis.map((tabela) => {
            const resumo = lerTabelaMedida(tabela.conteudo);
            const tamanhos = resumo.linhas.map((linha) => linha.tamanho).filter(Boolean).join(", ");
            return (
              <li key={tabela.id} className={styles.linhaCategoria}>
                <div className={styles.categoria}>
                  <strong>{tabela.nome}</strong>
                  <span>{tamanhos || "Sem tamanhos"}</span>
                </div>
                <div className={styles.botoesLinha}>
                  <button
                    className={styles.botaoVerde}
                    type="button"
                    onClick={() => setModal({ titulo: "Editar tabela de medidas", tabela })}
                  >
                    Editar
                  </button>
                  <Confirmar
                    mensagem="Excluir esta tabela de medidas?"
                    rotulo="Excluir"
                    className={styles.botaoVermelho}
                    acao={excluirTabelaMedidas}
                    campos={<input type="hidden" name="id" value={tabela.id} />}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
      {modal ? (
        <ModalMedidas titulo={modal.titulo} tabela={modal.tabela} aoFechar={() => setModal(null)} />
      ) : null}
    </>
  );
}
