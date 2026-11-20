import type { Metadata } from "next";
import { Suspense } from "react";
import { getConfiguracao } from "@/lib/data/read";
import { IconeWhatsapp } from "@/components/site/icones";
import { FormularioContato } from "@/components/site/formulario-contato";
import { LogoMoldura } from "@/components/site/logo-moldura";

export const metadata: Metadata = {
  title: "Contato — Dayane Ateliê",
};

async function Conteudo() {
  const config = await getConfiguracao();
  const whatsapp = config.whatsapp.trim();
  const endereco = config.endereco.trim() || "Colônia Rio Vermelho";
  const horario = config.horarioAtendimento.trim();
  const email = config.email.trim() || process.env.CONTACT_EMAIL?.trim() || "";

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-5">
      <div className="grid items-start gap-4 notebook:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] notebook:gap-6 desktop:gap-8">
        <div className="min-w-0">
          <h2 className="m-0 font-sans text-2xl font-bold text-ink tablet:text-3xl">Entre em contato</h2>
          <p className="mt-1 max-w-md font-sans text-sm text-ink/70">
            Estamos à disposição para tirar dúvidas, receber encomendas ou combinar uma visita ao
            ateliê.
          </p>
          <FormularioContato whatsapp={whatsapp} />
        </div>
        <LogoMoldura className="hidden notebook:block" />
      </div>

      <section className="rounded-2xl border border-sky bg-sky/20 px-4 py-4 font-sans">
        <h3 className="m-0 text-lg font-bold text-ink tablet:text-xl">Visite o ateliê</h3>
        <div className="mt-3 grid gap-3 notebook:grid-cols-2">
          <div>
            <strong className="block text-sm text-ink">Endereço</strong>
            <p className="mt-1 text-sm text-ink/80">{endereco}</p>
          </div>
          <div>
            <strong className="block text-sm text-ink">Horário de atendimento</strong>
            <p className="mt-1 text-sm text-ink/80">{horario || "Horário combinado pelo WhatsApp"}</p>
          </div>
        </div>
      </section>

      <div>
        <h3 className="m-0 font-sans text-lg font-bold text-ink tablet:text-xl">Fale conosco</h3>
        <ul className="mt-2 grid list-none gap-3 p-0 notebook:grid-cols-3 notebook:gap-3">
          <li className="rounded-xl bg-paper px-4 py-3 font-sans shadow-sm">
            <span className="mb-1 inline-flex text-[18px] text-brand" aria-hidden="true">
              <IconeWhatsapp />
            </span>
            <strong className="block text-sm text-ink">WhatsApp</strong>
            <p className="mt-0.5 text-xs text-ink/70">
              {whatsapp ? whatsapp : "Configure o WhatsApp no painel administrativo"}
            </p>
          </li>
          <li className="rounded-xl bg-paper px-4 py-3 font-sans shadow-sm">
            <span className="mb-1 inline-flex text-brand" aria-hidden="true">
              <IconePin />
            </span>
            <strong className="block text-sm text-ink">Endereço</strong>
            <p className="mt-0.5 text-xs text-ink/70">{endereco}</p>
          </li>
          <li className="rounded-xl bg-paper px-4 py-3 font-sans shadow-sm">
            <span className="mb-1 inline-flex text-brand" aria-hidden="true">
              <IconeEmail />
            </span>
            <strong className="block text-sm text-ink">E-mail</strong>
            <p className="mt-0.5 text-xs text-ink/70">
              {email ? <a href={`mailto:${email}`}>{email}</a> : "Configure o e-mail no painel administrativo"}
            </p>
          </li>
        </ul>
      </div>
    </div>
  );
}

function IconePin() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M12 21s6-5.2 6-10a6 6 0 1 0-12 0c0 4.8 6 10 6 10Z" />
      <circle cx="12" cy="11" r="2" />
    </svg>
  );
}

function IconeEmail() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="3.5" y="5.5" width="17" height="13" rx="2" />
      <path d="m5 7 7 6 7-6" />
    </svg>
  );
}

export default function ContatoPage() {
  return (
    <main className="relative flex flex-1 flex-col overflow-x-clip bg-topbar px-4 py-4 pb-8 tablet:px-6 tablet:py-5 notebook:min-h-0 notebook:overflow-y-auto notebook:px-10 notebook:pb-4">
      <Suspense fallback={<p className="font-sans text-sm text-taupe">Carregando o contato…</p>}>
        <Conteudo />
      </Suspense>
    </main>
  );
}
