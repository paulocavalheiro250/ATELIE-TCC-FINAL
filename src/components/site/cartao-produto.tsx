import Image from "next/image";
import Link from "next/link";
import type { Produto } from "@/lib/types";
import { textoPreco } from "@/components/site/preco";

export function CartaoProduto({ item }: { item: Produto }) {
  const foto = item.imagens[0];
  const href = `/produtos/${item.slug}`;

  return (
    <article className="flex w-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#e7ddd4] bg-paper shadow-[0_1px_0_rgba(0,0,0,0.02)]">
      <Link href={href} className="relative block aspect-[6/5] w-full overflow-hidden bg-[#efe7de]" aria-label={`Ver ${item.nome}`}>
        {foto ? (
          <Image
            src={foto.caminho}
            alt={item.nome}
            fill
            className="object-cover transition hover:scale-[1.02]"
            sizes="(max-width: 480px) 50vw, (max-width: 1023px) 33vw, (max-width: 1439px) 25vw, 20vw"
          />
        ) : null}
      </Link>
      <div className="flex flex-1 flex-col px-2.5 pb-2.5 pt-2.5 font-sans tablet:px-3">
        <h3 className="m-0 text-[12px] font-bold text-ink tablet:text-[13px] notebook:text-sm">
          <Link href={href} className="hover:text-brand">
            {item.nome}
          </Link>
        </h3>
        <p className="mt-0.5 text-[10px] text-ink/70 tablet:text-[11px]">{item.categoriaNome}</p>
        {item.sobEncomenda ? (
          <p className="mt-0.5 inline-flex w-fit rounded bg-sky/50 px-1.5 py-0.5 text-[10px] text-ink tablet:text-[11px]">
            Sob encomenda
            {item.prazoTexto ? ` · ${item.prazoTexto}` : ""}
          </p>
        ) : null}
        {item.tamanhos.length > 0 ? (
          <p className="mt-0.5 text-[10px] text-ink/70 tablet:text-[11px]">Tamanho: {item.tamanhos.join(", ")}</p>
        ) : null}
        <p className="mt-0.5 text-[10px] text-ink/70 tablet:text-[11px]">Preço: {textoPreco(item)}</p>
        <Link
          className="mt-2 inline-flex min-h-10 w-full items-center justify-center rounded-lg border border-[#d9cdc2] bg-paper text-[11px] text-ink transition hover:bg-cream tablet:min-h-9 tablet:text-[12px]"
          href={href}
        >
          Ver Detalhes
        </Link>
      </div>
    </article>
  );
}
