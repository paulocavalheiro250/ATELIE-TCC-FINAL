import { IconeWhatsapp } from "@/components/site/icones";

export function BotaoWhatsappFlutuante({ href }: { href: string | null }) {
  if (!href) return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Conversar no WhatsApp"
      className="fixed right-4 bottom-4 z-50 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-[28px] text-white shadow-[0_8px_24px_rgba(37,99,54,0.35)] transition hover:scale-105 hover:opacity-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#25D366] tablet:right-6 tablet:bottom-6"
    >
      <IconeWhatsapp />
    </a>
  );
}
