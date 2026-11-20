import type { ReactNode } from "react";
import { IconeFacebook, IconeInstagram, IconeWhatsapp } from "@/components/site/icones";
import type { RedesAtelie } from "@/lib/redes";

export type { RedesAtelie };

function ItemRede({ href, rotulo, children }: { href: string | null; rotulo: string; children: ReactNode }) {
  if (!href) {
    return (
      <span className="opacity-40" aria-label={`${rotulo} (não configurado)`} title="Configure nas Configurações do painel">
        {children}
      </span>
    );
  }

  return (
    <a
      href={href}
      aria-label={rotulo}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 min-w-11 items-center justify-center transition hover:opacity-80"
    >
      {children}
    </a>
  );
}

export function RedesTopo({ redes }: { redes: RedesAtelie }) {
  return (
    <div className="flex items-center gap-2 text-[18px] text-ink tablet:gap-4" aria-label="Redes sociais">
      <ItemRede href={redes.facebook} rotulo="Facebook">
        <IconeFacebook />
      </ItemRede>
      <ItemRede href={redes.whatsapp} rotulo="WhatsApp">
        <IconeWhatsapp />
      </ItemRede>
      <ItemRede href={redes.instagram} rotulo="Instagram">
        <IconeInstagram />
      </ItemRede>
    </div>
  );
}

export function RedesRodape({ redes }: { redes: RedesAtelie }) {
  const itens = [
    { href: redes.whatsapp, rotulo: "WhatsApp", icone: <IconeWhatsapp /> },
    { href: redes.instagram, rotulo: "Instagram", icone: <IconeInstagram /> },
    { href: redes.facebook, rotulo: "Facebook", icone: <IconeFacebook /> },
  ];

  return (
    <ul className="m-0 list-none space-y-2 p-0">
      {itens.map((item) => (
        <li key={item.rotulo}>
          {item.href ? (
            <a
              className="inline-flex min-h-10 items-center gap-2 text-[1em]"
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {item.icone}
              <span>{item.rotulo}</span>
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 text-[1em] opacity-60" title="Configure no painel administrativo">
              {item.icone}
              <span>{item.rotulo}</span>
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
