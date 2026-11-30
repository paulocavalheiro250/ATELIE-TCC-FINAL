export type LinhaMedida = {
  tamanho: string;
  valores: string[];
};

export type TabelaMedidaEditavel = {
  colunas: string[];
  linhas: LinhaMedida[];
};

export function lerTabelaMedida(conteudo: string): TabelaMedidaEditavel {
  const linhasTexto = conteudo
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter(Boolean);

  if (linhasTexto.length === 0) {
    return { colunas: ["Ombro", "Comprimento", "Tórax"], linhas: [] };
  }

  const celulas = linhasTexto.map((linha) =>
    linha.split("|").map((celula) => celula.trim()),
  );
  const cabecalho = celulas[0] ?? [];
  const colunas =
    cabecalho.length > 1
      ? cabecalho.slice(1).map((nome, indice) => nome || `Medida ${indice + 1}`)
      : ["Ombro", "Comprimento", "Tórax"];

  const linhas = celulas.slice(cabecalho.length > 1 ? 1 : 0).map((celulasLinha) => ({
    tamanho: celulasLinha[0] ?? "",
    valores: colunas.map((_, indice) => celulasLinha[indice + 1] ?? ""),
  }));

  return { colunas, linhas };
}

export function escreverTabelaMedida(tabela: TabelaMedidaEditavel): string {
  const colunas = tabela.colunas
    .map((coluna) => coluna.trim())
    .filter(Boolean)
    .slice(0, 12);
  const linhas = tabela.linhas
    .map((linha) => ({
      tamanho: linha.tamanho.trim(),
      valores: colunas.map((_, indice) => (linha.valores[indice] ?? "").trim()),
    }))
    .filter((linha) => linha.tamanho);

  if (!colunas.length && !linhas.length) return "";

  const cabecalho = ["Tamanho", ...(colunas.length ? colunas : ["Medida"])].join("|");
  const corpo = linhas.map((linha) => [linha.tamanho, ...linha.valores].join("|"));
  return [cabecalho, ...corpo].join("\n");
}
