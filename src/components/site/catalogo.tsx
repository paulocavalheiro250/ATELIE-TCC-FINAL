"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import type { Categoria, Produto } from "@/lib/types";
import { CartaoProduto } from "@/components/site/cartao-produto";
import { IconeBusca } from "@/components/site/icones";

function naCategoria(item: Produto, slug: string, categorias: Categoria[]) {
  if (slug === "todos") return true;
  const categoria = categorias.find((c) => c.slug === slug);
  if (!categoria) return item.categoriaSlug === slug;
  return item.categoriaSlug === slug || item.categoriaId === categoria.id;
}

export function Catalogo({
  produtos,
  categorias,
}: {
  produtos: Produto[];
  categorias: Categoria[];
}) {
  const searchParams = useSearchParams();
  const categoriaUrl = searchParams.get("categoria")?.trim() || "todos";
  const [busca, setBusca] = useState("");
  const [filtroManual, setFiltroManual] = useState<string | null>(null);

  const filtros = useMemo(() => {
    const itens: { slug: string; nome: string }[] = [{ slug: "todos", nome: "Todos" }];
    const ordenadas = categorias
      .slice()
      .sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, "pt-BR"));
    for (const categoria of ordenadas) {
      itens.push({ slug: categoria.slug, nome: categoria.nome });
    }
    return itens;
  }, [categorias]);

  const filtroUrl = filtros.some((item) => item.slug === categoriaUrl) ? categoriaUrl : "todos";
  const filtro = filtroManual ?? filtroUrl;

  const visiveis = useMemo(() => {
    const texto = busca.trim().toLocaleLowerCase("pt-BR");
    return produtos.filter((item) => {
      if (!naCategoria(item, filtro, categorias)) return false;
      if (!texto) return true;
      const alvo = `${item.nome} ${item.descricao} ${item.categoriaNome}`.toLocaleLowerCase("pt-BR");
      return alvo.includes(texto);
    });
  }, [busca, filtro, produtos, categorias]);

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col">
      <form
        className="relative mb-3 w-full shrink-0"
        role="search"
        onSubmit={(event) => event.preventDefault()}
      >
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-taupe">
          <IconeBusca />
        </span>
        <input
          type="search"
          value={busca}
          placeholder="Pesquise um produto..."
          aria-label="Pesquise um produto"
          onChange={(event) => setBusca(event.target.value)}
          className="w-full rounded-xl border border-[#e4d8cc] bg-paper py-3 pr-4 pl-12 font-sans text-base text-ink outline-none focus:border-brand"
        />
      </form>

      <div
        className="mb-3 flex shrink-0 flex-wrap justify-center gap-2 tablet:mb-4"
        role="group"
        aria-label="Categorias"
      >
        {filtros.map((item) => {
          const ativo = filtro === item.slug;
          return (
            <button
              key={item.slug}
              type="button"
              aria-pressed={ativo}
              onClick={() => setFiltroManual(item.slug)}
              className={`min-h-10 rounded-lg px-3 py-2 font-sans text-sm transition tablet:min-h-0 tablet:px-4 ${
                ativo ? "bg-[#d9cdc2] text-ink" : "bg-[#ebe3da] text-ink/80 hover:bg-[#e0d5ca]"
              }`}
            >
              {item.nome}
            </button>
          );
        })}
      </div>

      <div className="h-[min(52dvh,26rem)] min-h-[18rem] shrink-0 overflow-x-hidden overflow-y-auto overscroll-y-contain rounded-2xl bg-[#efe8df] px-3 py-3 [-webkit-overflow-scrolling:touch] [scrollbar-gutter:stable] tablet:h-[min(56dvh,30rem)] tablet:min-h-[20rem] tablet:px-5 tablet:py-4 notebook:h-auto notebook:min-h-0 notebook:flex-1 notebook:basis-0 notebook:shrink notebook:px-6 notebook:py-5">
        {visiveis.length === 0 ? (
          <p className="w-full text-center font-sans text-taupe">Nenhum produto encontrado.</p>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-2 tablet:grid-cols-3 tablet:gap-4 notebook:grid-cols-4 notebook:gap-5 desktop:grid-cols-5">
            {visiveis.map((item) => (
              <CartaoProduto key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
