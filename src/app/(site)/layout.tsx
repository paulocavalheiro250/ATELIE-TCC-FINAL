import { cache, Suspense } from "react";
import { getConfiguracao } from "@/lib/data/read";
import { redesDe, redesVazias } from "@/lib/redes";
import { BotaoWhatsappFlutuante } from "@/components/site/botao-whatsapp";
import { Cabecalho } from "@/components/site/cabecalho";
import { Moldura } from "@/components/site/moldura";
import { Rodape } from "@/components/site/rodape";
import { RedesRodape } from "@/components/site/redes";

export const instant = false;

const lerConfiguracao = cache(getConfiguracao);

async function RodapeCompleto() {
  const config = await lerConfiguracao();
  return (
    <Rodape endereco={config.endereco} horario={config.horarioAtendimento}>
      <RedesRodape redes={redesDe(config)} />
    </Rodape>
  );
}

async function WhatsappFlutuante() {
  const config = await lerConfiguracao();
  return <BotaoWhatsappFlutuante href={redesDe(config).whatsapp} />;
}

function ShellEstatico({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh w-full flex-col bg-paper">
      <header className="shrink-0 bg-paper px-4 py-4 text-center">
        <p className="m-0 font-display text-2xl font-semibold text-brand">Dayane Ateliê</p>
      </header>
      {children}
      <footer className="mt-auto border-t border-[#eadfd4] bg-cream px-4 py-3 text-sm text-ink/70">
        Carregando…
      </footer>
    </div>
  );
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<ShellEstatico>{children}</ShellEstatico>}>
      <Moldura>
        <Cabecalho />
        {children}
        <Suspense
          fallback={
            <Rodape>
              <RedesRodape redes={redesVazias} />
            </Rodape>
          }
        >
          <RodapeCompleto />
        </Suspense>
        <Suspense fallback={null}>
          <WhatsappFlutuante />
        </Suspense>
      </Moldura>
    </Suspense>
  );
}
