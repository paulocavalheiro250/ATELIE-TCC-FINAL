"use client";

import { useMemo, useState } from "react";
import { PedidoWhatsapp } from "@/components/site/pedido-whatsapp";

export function SeletorVariantes({
  nome,
  slug,
  foto,
  tamanhos,
  cores,
  whatsapp,
  precoLabel,
}: {
  nome: string;
  slug: string;
  foto?: string;
  tamanhos: string[];
  cores: string[];
  whatsapp: string;
  precoLabel: string;
}) {
  const [tamanho, setTamanho] = useState(tamanhos[0] ?? "");
  const [cor, setCor] = useState(cores[0] ?? "");
  const [aviso, setAviso] = useState<string | null>(null);

  const pronto = useMemo(() => {
    if (tamanhos.length > 0 && !tamanho) return false;
    if (cores.length > 0 && !cor) return false;
    return true;
  }, [tamanhos.length, cores.length, tamanho, cor]);

  function tentarAbrir(event: React.MouseEvent) {
    if (pronto) {
      setAviso(null);
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const faltando = [
      tamanhos.length > 0 && !tamanho ? "tamanho" : "",
      cores.length > 0 && !cor ? "cor" : "",
    ].filter(Boolean);
    setAviso(`Escolha ${faltando.join(" e ")} antes de abrir o WhatsApp.`);
  }

  return (
    <div className="mt-3 border-t border-[#eadfd4] pt-3 font-sans text-sm text-ink/80">
      <div className="grid grid-cols-1 gap-3 tablet:grid-cols-3">
        <div>
          <p className="m-0 font-semibold text-ink">Tamanhos</p>
          {tamanhos.length === 0 ? (
            <p className="mt-1 text-ink/60">—</p>
          ) : tamanhos.length === 1 ? (
            <p className="mt-1">{tamanhos[0]}</p>
          ) : (
            <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Escolher tamanho">
              {tamanhos.map((opcao) => (
                <button
                  key={opcao}
                  type="button"
                  aria-pressed={tamanho === opcao}
                  onClick={() => {
                    setTamanho(opcao);
                    setAviso(null);
                  }}
                  className={`min-h-9 rounded-lg border px-3 text-xs transition ${
                    tamanho === opcao
                      ? "border-sky bg-sky/30 text-ink"
                      : "border-[#e0d5ca] bg-paper hover:bg-cream"
                  }`}
                >
                  {opcao}
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="m-0 font-semibold text-ink">Cores</p>
          {cores.length === 0 ? (
            <p className="mt-1 text-ink/60">—</p>
          ) : cores.length === 1 ? (
            <p className="mt-1">{cores[0]}</p>
          ) : (
            <div className="mt-1.5 flex flex-wrap gap-1.5" role="group" aria-label="Escolher cor">
              {cores.map((opcao) => (
                <button
                  key={opcao}
                  type="button"
                  aria-pressed={cor === opcao}
                  onClick={() => {
                    setCor(opcao);
                    setAviso(null);
                  }}
                  className={`min-h-9 rounded-lg border px-3 text-xs transition ${
                    cor === opcao
                      ? "border-sky bg-sky/30 text-ink"
                      : "border-[#e0d5ca] bg-paper hover:bg-cream"
                  }`}
                >
                  {opcao}
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <p className="m-0 font-semibold text-ink">Preço</p>
          <p className="mt-1">{precoLabel}</p>
        </div>
      </div>

      {aviso ? (
        <p className="mt-2 rounded-lg bg-[#f3dede] px-3 py-2 text-xs text-[#7a3d3d]" role="status">
          {aviso}
        </p>
      ) : null}

      <div onClickCapture={tentarAbrir}>
        <PedidoWhatsapp
          key={`${tamanho}|${cor}`}
          nome={nome}
          slug={slug}
          foto={foto}
          tamanhos={tamanho ? [tamanho] : []}
          cores={cor ? [cor] : []}
          whatsapp={whatsapp}
        />
      </div>
    </div>
  );
}
