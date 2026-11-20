import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { getCategorias, getProdutos } from "@/lib/data/read";
import { Catalogo } from "@/components/site/catalogo";

export const metadata: Metadata = {
  title: "Produtos — Dayane Ateliê",
};

async function Lista() {
  await connection();
  const [produtos, categorias] = await Promise.all([getProdutos(), getCategorias()]);
  return <Catalogo produtos={produtos} categorias={categorias} />;
}

export default function ProdutosPage() {
  return (
    <main className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col overflow-x-clip bg-topbar px-3 py-3 tablet:px-6 tablet:py-4 notebook:min-h-0 notebook:overflow-hidden notebook:px-8">
      <h2 className="m-0 shrink-0 text-center font-display text-2xl font-semibold text-ink tablet:text-[36px]">
        Nosso Catálogo
      </h2>
      <p className="mx-auto mt-1 max-w-2xl shrink-0 text-center font-sans text-sm text-ink/70 tablet:text-base">
        Encontre peças especiais para você!
      </p>
      <div className="mt-3 flex min-h-0 w-full flex-1 flex-col overflow-visible tablet:mt-4 notebook:overflow-hidden">
        <Suspense fallback={<p className="text-center font-sans text-taupe">Carregando catálogo…</p>}>
          <Lista />
        </Suspense>
      </div>
    </main>
  );
}
