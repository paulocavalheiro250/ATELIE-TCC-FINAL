import type { Metadata } from "next";
import { Suspense } from "react";
import { getConfiguracao } from "@/lib/data/read";
import { IconeCarinho, IconeDedicacao, IconeQualidade } from "@/components/site/icones";
import { LogoMoldura } from "@/components/site/logo-moldura";

export const metadata: Metadata = {
  title: "Sobre — Dayane Ateliê",
};

async function Historia() {
  const config = await getConfiguracao();
  const paragrafos = config.textoSobre
    .split(/\n\s*\n/)
    .map((trecho) => trecho.trim())
    .filter(Boolean);

  return (
    <section className="grid items-start gap-4 notebook:min-h-0 notebook:flex-1 notebook:items-center notebook:grid-cols-[minmax(200px,320px)_minmax(0,1fr)] notebook:gap-8 desktop:gap-12">
      <LogoMoldura className="mx-auto max-w-[220px] tablet:max-w-[280px] notebook:mx-0 notebook:max-w-none" />
      <div className="min-w-0 notebook:min-h-0">
        <h2 className="m-0 font-sans text-2xl font-bold text-ink notebook:text-[30px]">Nossa História</h2>
        {paragrafos.map((trecho) => (
          <p
            key={trecho.slice(0, 48)}
            className="mt-2 font-sans text-[13px] leading-relaxed text-ink/80 tablet:mt-2.5 tablet:text-[14px] notebook:text-[15px]"
          >
            {trecho}
          </p>
        ))}
        <p className="mt-3 font-sans text-[13px] font-medium text-ink tablet:text-[14px]">
          Seja bem-vindo(a) ao nosso ateliê!
        </p>
      </div>
    </section>
  );
}

export default function SobrePage() {
  return (
    <main className="relative flex flex-1 flex-col overflow-x-clip bg-topbar px-3 py-4 pb-8 tablet:px-6 tablet:py-5 notebook:min-h-0 notebook:overflow-hidden notebook:px-10 notebook:pb-4">
      <div className="mx-auto flex w-full max-w-5xl flex-col notebook:min-h-0 notebook:flex-1">
        <Suspense
          fallback={
            <section>
              <h2 className="font-sans text-2xl font-bold text-ink">Nossa História</h2>
            </section>
          }
        >
          <Historia />
        </Suspense>

        <h2 className="mt-6 shrink-0 text-center font-sans text-xl font-bold text-ink tablet:mt-4 tablet:text-2xl notebook:mt-3">
          Nossos Diferenciais
        </h2>
        <ul className="mt-3 grid shrink-0 list-none grid-cols-3 gap-2 p-0 tablet:gap-4 notebook:mt-2">
          <li className="flex flex-col items-center gap-1.5 rounded-xl border border-[#d9cdc2] bg-[#f4efe8] px-1.5 py-3 text-center text-ink tablet:gap-2 tablet:px-4 tablet:py-5">
            <IconeCarinho />
            <span className="font-sans text-[11px] font-semibold tablet:text-sm">Carinho</span>
          </li>
          <li className="flex flex-col items-center gap-1.5 rounded-xl border border-[#d9cdc2] bg-[#f4efe8] px-1.5 py-3 text-center text-ink tablet:gap-2 tablet:px-4 tablet:py-5">
            <IconeQualidade />
            <span className="font-sans text-[11px] font-semibold tablet:text-sm">Qualidade</span>
          </li>
          <li className="flex flex-col items-center gap-1.5 rounded-xl border border-[#d9cdc2] bg-[#f4efe8] px-1.5 py-3 text-center text-ink tablet:gap-2 tablet:px-4 tablet:py-5">
            <IconeDedicacao />
            <span className="font-sans text-[11px] font-semibold tablet:text-sm">Dedicação</span>
          </li>
        </ul>
      </div>
    </main>
  );
}
