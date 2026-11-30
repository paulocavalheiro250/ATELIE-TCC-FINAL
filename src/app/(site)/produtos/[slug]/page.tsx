import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  getCategorias,
  getConfiguracao,
  getMedidas,
  getMedidasPorId,
  getProduto,
  getProdutos,
} from "@/lib/data/read";
import { Galeria } from "@/components/site/galeria";
import { SeletorVariantes } from "@/components/site/seletor-variantes";
import { TabelaMedidas } from "@/components/site/tabela-medidas";
import { textoPreco } from "@/components/site/preco";

type Params = { slug: string };

function ehVestuario(categoriaSlug: string, categoriaNome: string, categoriasPaiSlug?: string | null) {
  const texto = `${categoriaSlug} ${categoriaNome} ${categoriasPaiSlug ?? ""}`.toLocaleLowerCase("pt-BR");
  return (
    texto.includes("vestuario") ||
    texto.includes("vestuário") ||
    texto.includes("roupa") ||
    texto.includes("pijama") ||
    texto.includes("evento") ||
    texto.includes("fantasia") ||
    texto.includes("temat")
  );
}

export async function generateStaticParams() {
  const produtos = await getProdutos();
  const params = produtos.map((item) => ({ slug: item.slug }));
  return params.length > 0 ? params : [{ slug: "__placeholder__" }];
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const produto = await getProduto(slug);
  return { title: produto ? `${produto.nome} — Dayane Ateliê` : "Produto — Dayane Ateliê" };
}

async function Ficha({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const produto = await getProduto(slug);
  if (!produto) notFound();

  const [config, categorias] = await Promise.all([getConfiguracao(), getCategorias()]);
  const disponivel = produto.publicado && (produto.quantidade > 0 || produto.sobEncomenda);
  const categoria = categorias.find((c) => c.id === produto.categoriaId);
  const pai = categorias.find((c) => c.id === categoria?.categoriaPaiId);
  let medidas = produto.tabelaMedidaId ? await getMedidasPorId(produto.tabelaMedidaId) : null;
  if (!medidas?.conteudo) medidas = await getMedidas(produto.categoriaId);
  if (!medidas?.conteudo && pai) medidas = await getMedidas(pai.id);
  const vestuario = ehVestuario(produto.categoriaSlug, produto.categoriaNome, pai?.slug);
  const avisoProva = vestuario || produto.sobEncomenda;

  return (
    <article className="mx-auto flex w-full max-w-5xl flex-col overflow-x-clip rounded-2xl border border-[#eadfd4] bg-paper p-3 shadow-sm tablet:p-4 notebook:h-auto notebook:shrink-0 notebook:p-5">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2">
        <h2 className="m-0 font-display text-xl font-semibold text-ink tablet:text-2xl">
          Detalhes do produto
        </h2>
        <Link
          href="/produtos"
          className="inline-flex min-h-10 items-center rounded-lg border border-[#e0d5ca] bg-cream px-3 font-sans text-sm text-ink transition hover:bg-paper"
        >
          ← Voltar aos produtos
        </Link>
      </div>
      <div className="mt-3 grid items-start gap-4 overflow-x-clip notebook:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] notebook:gap-6">
        <Galeria imagens={produto.imagens} nome={produto.nome} />
        <div className="min-w-0 overflow-x-clip font-sans">
          <h3 className="m-0 font-display text-[22px] font-semibold text-ink tablet:text-[28px]">{produto.nome}</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            <span
              className={`inline-flex rounded-md px-3 py-1 text-sm ${
                disponivel ? "bg-[#e8e4df] text-ink/80" : "bg-[#f3dede] text-[#7a3d3d]"
              }`}
            >
              {disponivel ? "Disponível" : "Indisponível"}
            </span>
            {produto.sobEncomenda ? (
              <span className="inline-flex rounded-md border border-sky bg-sky/40 px-3 py-1 text-sm text-ink">
                Sob encomenda
              </span>
            ) : null}
          </div>
          {produto.sobEncomenda && produto.prazoTexto ? (
            <p className="mt-2 text-sm text-ink/80">
              <span className="font-semibold text-ink">Prazo:</span> {produto.prazoTexto}
            </p>
          ) : null}
          {avisoProva && produto.sobEncomenda ? (
            <p className="mt-2 rounded-lg border border-[#eadfd4] bg-cream px-3 py-2 text-xs text-ink/80">
              Peças sob medida exigem prova presencial no ateliê.
            </p>
          ) : null}
          <p className="mt-2 text-sm text-ink/70">Categoria: {produto.categoriaNome}</p>
          {produto.descricao ? (
            <p className="mt-2 line-clamp-6 text-sm leading-relaxed text-ink/80 tablet:line-clamp-4 tablet:text-[15px]">
              {produto.descricao}
            </p>
          ) : null}
          <SeletorVariantes
            nome={produto.nome}
            slug={produto.slug}
            foto={produto.imagens[0]?.caminho}
            tamanhos={produto.tamanhos}
            cores={produto.cores}
            whatsapp={config.whatsapp}
            precoLabel={textoPreco(produto)}
          />
          {medidas?.conteudo ? <TabelaMedidas conteudo={medidas.conteudo} /> : null}
        </div>
      </div>
    </article>
  );
}

export default function ProdutoPage({ params }: { params: Promise<Params> }) {
  return (
    <main className="relative flex flex-col overflow-x-clip bg-topbar px-3 py-3 pb-8 tablet:px-6 tablet:py-4 notebook:min-h-0 notebook:flex-1 notebook:overflow-y-auto notebook:pb-4">
      <Suspense fallback={<p className="text-center font-sans text-taupe">Carregando produto…</p>}>
        <Ficha params={params} />
      </Suspense>
    </main>
  );
}
