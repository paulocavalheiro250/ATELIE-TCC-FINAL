"use client";

import Link from "next/link";
import { Fragment, useEffect, useId, useState } from "react";
import { usePathname } from "next/navigation";
import { linkAtual, linksNavegacao } from "@/components/site/navegacao";

const TELAS_COMPACTAS = new Set(["/", "/sobre", "/contato", "/servico", "/produtos", "/admin/login"]);

function telaCompacta(pathname: string) {
  return TELAS_COMPACTAS.has(pathname) || pathname.startsWith("/produtos/");
}

function IconeMenu({ aberto }: { aberto: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      {aberto ? (
        <path d="M6 6l12 12M18 6 6 18" strokeLinecap="round" />
      ) : (
        <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function NavPrincipal() {
  const pathname = usePathname();
  const compacto = telaCompacta(pathname);
  const [aberto, setAberto] = useState(false);
  const [caminhoMenu, setCaminhoMenu] = useState(pathname);
  const menuId = useId();

  if (caminhoMenu !== pathname) {
    setCaminhoMenu(pathname);
    setAberto(false);
  }

  useEffect(() => {
    if (!aberto) return;
    function fecharTecla(event: KeyboardEvent) {
      if (event.key === "Escape") setAberto(false);
    }
    window.addEventListener("keydown", fecharTecla);
    return () => window.removeEventListener("keydown", fecharTecla);
  }, [aberto]);

  return (
    <nav
      className={`border-y border-[#e8ddd3] bg-paper font-display text-brand ${
        compacto ? "text-[13px] tablet:text-[14px]" : "text-[15px]"
      }`}
      aria-label="Principal"
    >
      <div className="flex items-center justify-between px-3 py-2 tablet:hidden">
        <span className="font-sans text-xs tracking-wide text-brand/70">Menu</span>
        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-[#e8ddd3] bg-paper text-brand"
          aria-expanded={aberto}
          aria-controls={menuId}
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          onClick={() => setAberto((valor) => !valor)}
        >
          <IconeMenu aberto={aberto} />
        </button>
      </div>

      <div
        id={menuId}
        className={`${
          aberto ? "flex" : "hidden"
        } flex-col items-stretch gap-1 px-3 pb-3 tablet:flex tablet:flex-row tablet:flex-wrap tablet:items-center tablet:justify-center tablet:gap-x-2 tablet:gap-y-1 tablet:px-4 tablet:pb-0 ${
          compacto ? "tablet:py-1.5" : "tablet:py-3"
        }`}
      >
        {linksNavegacao.map((item, index) => {
          const ativo = linkAtual(item.href, pathname);
          return (
            <Fragment key={item.href}>
              {index > 0 ? (
                <span className="hidden text-[#d2c4b8] tablet:inline" aria-hidden="true">
                  |
                </span>
              ) : null}
              <Link
                href={item.href}
                aria-current={ativo ? "page" : undefined}
                className={`min-h-11 rounded-lg px-3 py-2 transition tablet:min-h-0 tablet:rounded-none tablet:px-1 tablet:py-0.5 ${
                  ativo ? "bg-cream font-semibold text-rose tablet:bg-transparent" : "hover:text-rose"
                }`}
                onClick={() => setAberto(false)}
              >
                {item.rotulo}
              </Link>
            </Fragment>
          );
        })}
      </div>
    </nav>
  );
}
