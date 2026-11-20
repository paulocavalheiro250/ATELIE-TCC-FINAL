"use client";

import { useSyncExternalStore } from "react";
import { IconeWhatsapp } from "@/components/site/icones";
import { linkWhatsapp, mensagemItem } from "@/lib/whatsapp";

function urlAbsoluta(origem: string, caminho?: string) {
  const valor = caminho?.trim();
  if (!valor) return undefined;
  if (/^https?:\/\//i.test(valor)) return valor;
  const base = origem || "";
  return `${base}${valor.startsWith("/") ? "" : "/"}${valor}`;
}

function subscribeVazio() {
  return () => {};
}

function useOrigem() {
  return useSyncExternalStore(
    subscribeVazio,
    () => window.location.origin,
    () => "",
  );
}

export function PedidoWhatsapp({
  nome,
  slug,
  foto,
  tamanhos,
  cores,
  whatsapp,
}: {
  nome: string;
  slug: string;
  foto?: string;
  tamanhos: string[];
  cores: string[];
  whatsapp: string;
}) {
  const origem = useOrigem();
  const caminhoProduto = `/produtos/${encodeURIComponent(slug)}`;
  const href = linkWhatsapp(
    whatsapp,
    mensagemItem({
      nome,
      tamanho: tamanhos[0],
      cor: cores[0],
      link: origem ? `${origem}${caminhoProduto}` : caminhoProduto,
      foto: urlAbsoluta(origem, foto),
    }),
  );

  if (!href) {
    return (
      <button
        className="mt-4 inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center gap-2 rounded-xl bg-taupe px-6 font-sans font-semibold text-paper opacity-70"
        type="button"
        disabled
      >
        WhatsApp do ateliê ainda não configurado
      </button>
    );
  }

  return (
    <a
      className="mt-4 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 font-sans font-semibold text-white transition hover:opacity-90"
      href={href}
      target="_blank"
      rel="noopener noreferrer"
    >
      <span className="text-[1.25em]" aria-hidden="true">
        <IconeWhatsapp />
      </span>
      Tenho Interesse
    </a>
  );
}
