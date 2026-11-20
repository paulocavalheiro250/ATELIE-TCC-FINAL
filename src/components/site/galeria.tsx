"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { ProdutoImagem } from "@/lib/types";

function altFoto(imagem: ProdutoImagem, nome: string, indice: number) {
  const legenda = imagem.legenda.trim();
  return legenda || `Foto ${indice + 1} de ${nome}`;
}

export function Galeria({ imagens, nome }: { imagens: ProdutoImagem[]; nome: string }) {
  const [ativa, setAtiva] = useState(0);
  const faixaRef = useRef<HTMLDivElement>(null);
  const total = imagens.length;
  const foto = imagens[ativa] ?? imagens[0];

  useEffect(() => {
    const faixa = faixaRef.current;
    if (!faixa) return;
    const mini = faixa.children[ativa] as HTMLElement | undefined;
    mini?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [ativa]);

  function ir(direcao: -1 | 1) {
    setAtiva((atual) => Math.min(total - 1, Math.max(0, atual + direcao)));
  }

  if (!foto) {
    return (
      <div
        className="aspect-square w-full max-w-[min(100%,360px)] rounded-xl bg-cream [.is-tela_&]:max-h-[min(360px,48dvh)]"
        role="img"
        aria-label={`Sem foto de ${nome}`}
      />
    );
  }

  return (
    <div className="mx-auto w-full max-w-[min(100%,360px)] notebook:mx-0">
      <div className="relative aspect-square max-h-[min(360px,48dvh)] overflow-hidden rounded-xl bg-cream">
        <Image
          className="object-cover"
          src={foto.caminho}
          alt={altFoto(foto, nome, ativa)}
          fill
          sizes="(max-width: 1023px) 90vw, 360px"
          priority
        />
      </div>

      {total > 0 ? (
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#e4d8cc] bg-paper text-sm text-brand disabled:opacity-40"
            aria-label="Foto anterior"
            onClick={() => ir(-1)}
            disabled={total <= 1 || ativa === 0}
          >
            ←
          </button>
          <div
            ref={faixaRef}
            className="flex min-w-0 flex-1 gap-2 overflow-x-auto scroll-smooth pb-1"
            aria-label="Mini carrossel de fotos"
          >
            {imagens.map((imagem, indice) => {
              const selecionada = indice === ativa;
              return (
                <button
                  key={imagem.id}
                  type="button"
                  aria-pressed={selecionada}
                  aria-label={altFoto(imagem, nome, indice)}
                  onClick={() => setAtiva(indice)}
                  className={`relative h-[56px] w-[56px] shrink-0 overflow-hidden rounded-lg border-2 bg-cream transition ${
                    selecionada ? "border-brand" : "border-transparent opacity-85 hover:opacity-100"
                  }`}
                >
                  <Image src={imagem.caminho} alt="" fill className="object-cover" sizes="56px" />
                </button>
              );
            })}
          </div>
          <button
            type="button"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#e4d8cc] bg-paper text-sm text-brand disabled:opacity-40"
            aria-label="Próxima foto"
            onClick={() => ir(1)}
            disabled={total <= 1 || ativa >= total - 1}
          >
            →
          </button>
        </div>
      ) : null}
    </div>
  );
}
