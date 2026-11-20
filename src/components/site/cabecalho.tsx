import { cache, Suspense } from "react";
import Link from "next/link";
import { getConfiguracao } from "@/lib/data/read";
import { redesDe, redesVazias } from "@/lib/redes";
import { NavPrincipal } from "@/components/site/nav-principal";
import { RedesTopo } from "@/components/site/redes";

const lerConfiguracao = cache(getConfiguracao);

async function SociaisTopo() {
  const config = await lerConfiguracao();
  return <RedesTopo redes={redesDe(config)} />;
}

export function Cabecalho() {
  return (
    <header className="relative z-10 shrink-0 bg-paper">
      <div className="flex h-11 items-center justify-end bg-topbar px-3 tablet:h-12 tablet:px-5 notebook:px-8 [.is-tela_&]:h-9">
        <Suspense fallback={<RedesTopo redes={redesVazias} />}>
          <SociaisTopo />
        </Suspense>
      </div>
      <div className="px-4 py-4 text-center tablet:px-6 tablet:py-5 notebook:py-6 [.is-tela_&]:px-4 [.is-tela_&]:py-2.5">
        <h1 className="m-0 font-display text-[clamp(1.75rem,6vw,2.625rem)] font-semibold leading-none text-brand [.is-tela_&]:text-[clamp(1.5rem,5vw,2.125rem)]">
          <Link href="/">Dayane Ateliê</Link>
        </h1>
        <p className="mt-2 font-sans text-[10px] tracking-[0.18em] text-brand/80 tablet:text-[11px] tablet:tracking-[0.22em] [.is-tela_&]:mt-1 [.is-tela_&]:text-[10px]">
          MODA • CONFORTO • QUALIDADE
        </p>
      </div>
      <Suspense fallback={<nav aria-label="Principal" className="border-y border-[#eadfd4] bg-paper py-2" />}>
        <NavPrincipal />
      </Suspense>
    </header>
  );
}
