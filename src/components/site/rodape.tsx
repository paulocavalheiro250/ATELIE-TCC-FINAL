"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { linksRodape } from "@/components/site/navegacao";

const TELAS_COMPACTAS = new Set(["/", "/sobre", "/contato", "/servico", "/produtos", "/admin/login"]);

function telaCompacta(pathname: string) {
  return TELAS_COMPACTAS.has(pathname) || pathname.startsWith("/produtos/");
}

export function Rodape({
  children,
  endereco,
  horario,
}: {
  children: React.ReactNode;
  endereco?: string;
  horario?: string;
}) {
  const pathname = usePathname();
  const compacto = telaCompacta(pathname);

  return (
    <footer
      className={`relative z-0 mt-auto shrink-0 bg-footer text-footer-ink ${
        compacto
          ? "px-3 py-2.5 tablet:px-6 tablet:py-3 notebook:px-8"
          : "px-4 py-6 tablet:px-8 tablet:py-8 notebook:px-12 notebook:py-10"
      }`}
    >
      <div
        className={`mx-auto grid w-full max-w-[1200px] grid-cols-1 items-start tablet:grid-cols-3 ${
          compacto ? "gap-2.5 tablet:gap-4 notebook:gap-6" : "gap-6 tablet:gap-8"
        }`}
      >
        <div className="text-center tablet:text-left">
          <h2 className={`m-0 font-display font-semibold ${compacto ? "text-base tablet:text-lg" : "text-[20px] tablet:text-[26px]"}`}>
            Dayane Ateliê
          </h2>
          <p
            className={`mx-auto max-w-[260px] font-sans leading-snug tablet:mx-0 ${
              compacto ? "mt-0.5 text-[11px]" : "mt-2 text-sm"
            }`}
          >
            Moda, conforto e qualidade em cada detalhe.
          </p>
          {(endereco || horario) && (
            <div className={`font-sans text-footer-ink/95 ${compacto ? "mt-1 text-[10px] leading-snug" : "mt-2 text-sm"}`}>
              {endereco ? <p className="m-0">{endereco}</p> : null}
              {horario ? <p className="m-0 mt-0.5">{horario}</p> : null}
            </div>
          )}
        </div>
        <nav aria-label="Navegação" className="flex flex-col items-center text-center">
          <h2 className={`m-0 font-display font-semibold ${compacto ? "text-base tablet:text-lg" : "text-[20px] tablet:text-[26px]"}`}>
            Navegação
          </h2>
          <ul
            className={`m-0 list-none p-0 font-sans ${
              compacto ? "mt-1 space-y-0.5 text-[11px]" : "mt-3 space-y-1.5 text-sm"
            }`}
          >
            {linksRodape.map((item) => (
              <li key={item.href}>
                <Link
                  className={`inline-flex items-center ${compacto ? "min-h-7" : "min-h-9"}`}
                  href={item.href}
                >
                  {item.rotulo}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col items-center text-center tablet:items-end tablet:text-right tablet:justify-self-end">
          <h2 className={`m-0 font-display font-semibold ${compacto ? "text-base tablet:text-lg" : "text-[20px] tablet:text-[26px]"}`}>
            Fale Conosco
          </h2>
          <div
            className={
              compacto
                ? "mt-1 text-[13px] [&_li]:text-[11px] [&_ul]:space-y-1 [&_a]:min-h-8"
                : "mt-3 text-[17px] [&_ul]:space-y-1.5"
            }
          >
            {children}
          </div>
        </div>
      </div>
    </footer>
  );
}
