import type { Produto } from "@/lib/types";

export function textoPreco(item: Pick<Produto, "preco" | "tipo">) {
  if (item.preco == null || item.tipo === "servico") return "sob consulta";
  return item.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
