import type { Metadata } from "next";
import { Suspense } from "react";
import { getConfiguracao } from "@/lib/data/read";
import { FormularioServico } from "@/components/site/formulario-servico";

export const metadata: Metadata = {
  title: "Prestação de Serviço — Dayane Ateliê",
};

async function Pedido() {
  const config = await getConfiguracao();
  return <FormularioServico whatsapp={config.whatsapp} />;
}

export default function ServicoPage() {
  return (
    <main className="relative flex flex-1 flex-col overflow-x-clip bg-topbar px-3 py-4 pb-8 tablet:px-6 tablet:py-5 notebook:min-h-0 notebook:overflow-y-auto notebook:px-10 notebook:pb-4">
      <h2 className="m-0 shrink-0 text-center font-display text-2xl font-semibold text-ink tablet:text-[34px]">
        Prestação de Serviço
      </h2>
      <p className="mx-auto mt-1 max-w-2xl shrink-0 text-center font-sans text-sm text-ink/70">
        Conte para nós o que você precisa. Será um prazer ajudar!
      </p>
      <Suspense fallback={<p className="mt-4 text-center font-sans text-sm text-taupe">Carregando formulário…</p>}>
        <Pedido />
      </Suspense>
    </main>
  );
}
