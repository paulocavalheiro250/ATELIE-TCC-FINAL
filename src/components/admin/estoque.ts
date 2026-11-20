import type { Produto } from "@/lib/types";

export const LIMITE_ESTOQUE_BAIXO = 3;

export type StatusEstoque = "disponivel" | "baixo" | "zerado";

export function statusEstoque(quantidade: number): StatusEstoque {
  if (quantidade <= 0) return "zerado";
  if (quantidade <= LIMITE_ESTOQUE_BAIXO) return "baixo";
  return "disponivel";
}

export function rotuloStatus(status: StatusEstoque) {
  if (status === "zerado") return "Sem Estoque";
  if (status === "baixo") return "Estoque baixo";
  return "Disponível";
}

export function resumoEstoque(itens: Produto[]) {
  const unidades = itens.reduce((total, item) => total + Math.max(0, item.quantidade), 0);
  const baixos = itens.filter((item) => statusEstoque(item.quantidade) === "baixo");
  const zerados = itens.filter((item) => statusEstoque(item.quantidade) === "zerado");
  const atencao = [...zerados, ...baixos].sort((a, b) => a.quantidade - b.quantidade || a.nome.localeCompare(b.nome, "pt-BR"));

  return {
    cadastrados: itens.length,
    unidades,
    baixos: baixos.length,
    zerados: zerados.length,
    atencao,
  };
}

export function textoUnidades(quantidade: number) {
  const n = Math.max(0, quantidade);
  return `${n} ${n === 1 ? "unidade" : "unidades"}`;
}

export function textoQuantidadeCurta(quantidade: number) {
  return `${Math.max(0, quantidade)}un`;
}
