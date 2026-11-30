"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState, useMemo, useState } from "react";
import { atualizarEstoqueProduto } from "@/app/admin/actions";
import { BotaoEnviar } from "./BotaoEnviar";
import { CartoesEstoque } from "./CartoesEstoque";
import { resumoEstoque, rotuloStatus, statusEstoque, textoQuantidadeCurta } from "./estoque";
import { urlPublica } from "./formatar";
import type { EstoqueTamanho, Resultado } from "./tipos";
import type { Produto } from "@/lib/types";
import styles from "./admin.module.css";

const inicial: Resultado = {};

function quantidadesIniciais(item: Produto, estoques: EstoqueTamanho[]) {
  const mapa = new Map(estoques.map((linha) => [linha.tamanho, linha.quantidade]));
  if (item.tamanhos.length > 0) {
    return item.tamanhos.map((tamanho, indice) => ({
      tamanho,
      quantidade: mapa.has(tamanho)
        ? Number(mapa.get(tamanho))
        : indice === 0 && !mapa.size
          ? item.quantidade
          : 0,
    }));
  }
  return [{ tamanho: "", quantidade: item.quantidade }];
}

function EditorEstoque({
  item,
  estoques,
  aoFechar,
}: {
  item: Produto;
  estoques: EstoqueTamanho[];
  aoFechar: () => void;
}) {
  const router = useRouter();
  const [valores, setValores] = useState(() => quantidadesIniciais(item, estoques));
  const [estado, acao] = useActionState(async (atual: Resultado, formData: FormData) => {
    const resultado = await atualizarEstoqueProduto(atual, formData);
    if (resultado.ok) {
      router.refresh();
      aoFechar();
    }
    return resultado;
  }, inicial);

  return (
    <form className={styles.editorEstoque} action={acao}>
      <input type="hidden" name="produtoId" value={item.id} />
      <strong>Editar estoque — {item.nome}</strong>
      {item.tamanhos.length > 0 ? (
        <div className={styles.gradeEstoqueTamanhos}>
          {valores.map((linha, indice) => (
            <label key={linha.tamanho} className={styles.campo}>
              <span>Tamanho {linha.tamanho}</span>
              <input
                name={`qtd_${linha.tamanho}`}
                inputMode="numeric"
                min={0}
                value={linha.quantidade}
                onChange={(event) => {
                  const quantidade = Number(event.target.value.replace(/\D/g, "") || "0");
                  setValores((atuais) =>
                    atuais.map((itemAtual, i) =>
                      i === indice ? { ...itemAtual, quantidade } : itemAtual,
                    ),
                  );
                }}
              />
            </label>
          ))}
        </div>
      ) : (
        <label className={styles.campo}>
          <span>Quantidade</span>
          <input
            name="quantidade"
            inputMode="numeric"
            min={0}
            value={valores[0]?.quantidade ?? 0}
            onChange={(event) => {
              const quantidade = Number(event.target.value.replace(/\D/g, "") || "0");
              setValores([{ tamanho: "", quantidade }]);
            }}
          />
        </label>
      )}
      {estado.erro ? (
        <p className={styles.erro} role="status">
          {estado.erro}
        </p>
      ) : null}
      {estado.ok ? (
        <p className={styles.ok} role="status">
          {estado.ok}
        </p>
      ) : null}
      <div className={styles.botoesLinha}>
        <button className={styles.botaoRosa} type="button" onClick={aoFechar}>
          Cancelar
        </button>
        <BotaoEnviar className={styles.botao} pendenteTexto="Salvando...">
          Salvar estoque
        </BotaoEnviar>
      </div>
    </form>
  );
}

export function PainelEstoque({
  itens,
  estoques,
}: {
  itens: Produto[];
  estoques: Record<string, EstoqueTamanho[]>;
}) {
  const [busca, setBusca] = useState("");
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const resumo = resumoEstoque(itens);
  const termo = busca.trim().toLocaleLowerCase("pt-BR");
  const visiveis = useMemo(
    () =>
      itens.filter((item) => {
        if (!termo) return true;
        const texto = `${item.nome} ${item.categoriaNome} ${item.tamanhos.join(" ")}`.toLocaleLowerCase(
          "pt-BR",
        );
        return texto.includes(termo);
      }),
    [itens, termo],
  );

  return (
    <>
      <CartoesEstoque
        cadastrados={resumo.cadastrados}
        unidades={resumo.unidades}
        baixos={resumo.baixos}
        zerados={resumo.zerados}
      />
      <div className={styles.busca}>
        <input
          value={busca}
          onChange={(event) => setBusca(event.target.value)}
          placeholder="Buscar produto pelo nome..."
          aria-label="Buscar produto no estoque"
        />
      </div>
      <section className={styles.listaPainel}>
        <h2>Relatório de Estoque</h2>
        {visiveis.length === 0 ? (
          <p className={styles.vazio}>
            {itens.length === 0 ? "Nenhum produto." : "Nada encontrado."}
          </p>
        ) : null}
        <ul className={styles.linhas}>
          {visiveis.map((item) => {
            const foto = item.imagens[0]?.caminho;
            const status = statusEstoque(item.quantidade);
            const selo =
              status === "disponivel"
                ? styles.seloVerde
                : status === "baixo"
                  ? styles.seloAmarelo
                  : styles.seloVermelho;
            const porTamanho = estoques[item.id] ?? [];
            const aberto = abertoId === item.id;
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
                  {item.tamanhos.length > 0 ? (
                    <span>
                      {item.tamanhos
                        .map((tamanho) => {
                          const linha = porTamanho.find((itemEstoque) => itemEstoque.tamanho === tamanho);
                          const qtd =
                            linha?.quantidade ??
                            (porTamanho.length === 0 && tamanho === item.tamanhos[0]
                              ? item.quantidade
                              : 0);
                          return `${tamanho}: ${qtd}`;
                        })
                        .join(" · ")}
                    </span>
                  ) : null}
                </div>
                <span className={styles.qtdEstoque}>{textoQuantidadeCurta(item.quantidade)}</span>
                <span className={selo}>{rotuloStatus(status)}</span>
                <button
                  className={styles.botaoVerde}
                  type="button"
                  onClick={() => setAbertoId(aberto ? null : item.id)}
                >
                  {aberto ? "Fechar" : "Editar"}
                </button>
                {aberto ? (
                  <div className={styles.estoqueExpandido}>
                    <EditorEstoque
                      item={item}
                      estoques={porTamanho}
                      aoFechar={() => setAbertoId(null)}
                    />
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}
