"use client";

import { usePathname } from "next/navigation";

const TELAS_VIEWPORT = new Set(["/", "/produtos", "/admin/login"]);
const TELAS_VIEWPORT_DESKTOP = new Set(["/sobre", "/contato", "/servico"]);
const TELAS_FLUXO_MOBILE = new Set(["/", "/produtos", "/sobre", "/contato", "/servico"]);

function tipoTela(pathname: string): "viewport" | "viewport-desktop" | "fluxo" {
  if (TELAS_VIEWPORT.has(pathname) || pathname.startsWith("/produtos/")) return "viewport";
  if (TELAS_VIEWPORT_DESKTOP.has(pathname)) return "viewport-desktop";
  return "fluxo";
}

function usaFluxoMobile(pathname: string) {
  return TELAS_FLUXO_MOBILE.has(pathname) || pathname.startsWith("/produtos/");
}

function shellFluxoMobile() {
  return "is-tela relative flex min-h-dvh w-full flex-col overflow-x-clip bg-paper notebook:h-dvh notebook:max-h-dvh notebook:overflow-hidden";
}

export function Moldura({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const tipo = tipoTela(pathname);

  if (tipo === "viewport") {
    if (usaFluxoMobile(pathname)) {
      return <div className={shellFluxoMobile()}>{children}</div>;
    }
    return (
      <div className="is-tela relative flex h-dvh max-h-dvh w-full flex-col overflow-hidden bg-paper max-tablet:h-auto max-tablet:max-h-none max-tablet:overflow-visible">
        {children}
      </div>
    );
  }

  if (tipo === "viewport-desktop") {
    return <div className={shellFluxoMobile()}>{children}</div>;
  }

  return <div className="relative w-full bg-topbar">{children}</div>;
}
