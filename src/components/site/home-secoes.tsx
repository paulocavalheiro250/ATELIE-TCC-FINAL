import Image from "next/image";
import Link from "next/link";
import type { Produto } from "@/lib/types";
import { CartaoProduto } from "@/components/site/cartao-produto";

const ENTRADAS = [
  {
    slug: "consertos",
    titulo: "Consertos",
    frase: "Ajustes e reparos com cuidado sob medida.",
    imagem: "/images/entrada-consertos.jpg",
  },
  {
    slug: "acessorios",
    titulo: "Estojos e necessaires",
    frase: "Peças práticas da costura criativa.",
    imagem: "/images/entrada-estojos.jpg",
  },
  {
    slug: "homewear",
    titulo: "Pijamas",
    frase: "Conforto para noites e manhãs tranquilas.",
    imagem: "/images/entrada-pijama.jpg",
  },
  {
    slug: "roupas-tematicas",
    titulo: "Fantasias e eventos",
    frase: "Looks especiais para ocasiões marcantes.",
    imagem: "/images/entrada-fantasia.jpg",
  },
] as const;

export function HomeEntradas() {
  return (
    <section className="border-t border-[#eadfd4] bg-sky/15 px-5 py-8 tablet:px-10 notebook:px-[5vw]">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="m-0 font-display text-2xl font-semibold text-ink tablet:text-3xl">
          O que você procura?
        </h2>
        <p className="mt-1 max-w-xl font-sans text-sm text-ink/70">
          Escolha uma entrada e vá direto ao catálogo filtrado.
        </p>
        <div className="mt-5 grid grid-cols-1 gap-3 tablet:grid-cols-2 notebook:grid-cols-4">
          {ENTRADAS.map((item) => (
            <Link
              key={item.slug}
              href={`/produtos?categoria=${item.slug}`}
              className="group overflow-hidden rounded-2xl border border-[#e0d5ca] bg-paper shadow-sm transition hover:border-sky"
            >
              <div className="relative aspect-[5/3] bg-cream">
                <Image
                  src={item.imagem}
                  alt=""
                  fill
                  className="object-cover transition group-hover:scale-[1.02]"
                  sizes="(max-width: 1023px) 50vw, 25vw"
                />
              </div>
              <div className="px-3 py-3 font-sans">
                <h3 className="m-0 text-sm font-semibold text-ink">{item.titulo}</h3>
                <p className="mt-1 text-xs text-ink/70">{item.frase}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeDestaques({ produtos }: { produtos: Produto[] }) {
  if (produtos.length === 0) return null;
  return (
    <section className="border-t border-[#eadfd4] bg-cream px-5 py-8 tablet:px-10 notebook:px-[5vw]">
      <div className="mx-auto max-w-[1200px]">
        <h2 className="m-0 font-display text-2xl font-semibold text-ink tablet:text-3xl">Em destaque</h2>
        <p className="mt-1 font-sans text-sm text-ink/70">Seleção especial do ateliê.</p>
        <div className="mt-5 grid grid-cols-2 gap-3 tablet:grid-cols-3 tablet:gap-4 notebook:grid-cols-4">
          {produtos.slice(0, 8).map((item) => (
            <CartaoProduto key={item.id} item={item} />
          ))}
        </div>
      </div>
    </section>
  );
}
