"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState, type ReactNode } from "react";
import { sair } from "@/app/admin/actions";
import { limparAba } from "@/lib/sessao-constantes";
import { BotaoEnviar } from "./BotaoEnviar";
import styles from "./admin.module.css";

const PRINCIPAIS = [
  { href: "/admin", rotulo: "Visão Geral", icone: "grade" },
  { href: "/admin/produtos", rotulo: "Produtos", icone: "caixa" },
  { href: "/admin/produtos/novo", rotulo: "Adicionar produto", icone: "mais" },
  { href: "/admin/categorias", rotulo: "Categorias", icone: "etiqueta" },
  { href: "/admin/medidas", rotulo: "Medidas", icone: "etiqueta" },
  { href: "/admin/estoque", rotulo: "Estoque", icone: "estoque" },
  { href: "/admin/configuracoes", rotulo: "Configurações", icone: "engrenagem" },
  { href: "/admin/usuarios", rotulo: "Cadastrar usuários", icone: "usuarios" },
] as const;

function atual(caminho: string, href: string) {
  if (href === "/admin") return caminho === "/admin";
  if (href === "/admin/produtos") return caminho === "/admin/produtos";
  return caminho === href || caminho.startsWith(`${href}/`);
}

function Icone({ nome }: { nome: string }) {
  const comum = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.7,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
  };

  const tracos: Record<string, ReactNode> = {
    grade: (
      <>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </>
    ),
    caixa: (
      <>
        <path d="M3 7.5 12 3l9 4.5-9 4.5L3 7.5Z" />
        <path d="M3 7.5V16.5L12 21l9-4.5V7.5" />
        <path d="M12 12v9" />
      </>
    ),
    mais: (
      <>
        <circle cx="12" cy="12" r="8" />
        <path d="M12 8.5v7M8.5 12h7" />
      </>
    ),
    etiqueta: (
      <>
        <path d="M4 12.5 12.5 4H20v7.5L11.5 20 4 12.5Z" />
        <circle cx="15.5" cy="8.5" r="1" fill="currentColor" stroke="none" />
      </>
    ),
    estoque: (
      <>
        <path d="M10 15v4a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2" />
        <path d="M16 5v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2" />
        <path d="M22 15v4a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2" />
        <path d="M6 16v-3M12 9V3M18 16v-3" />
      </>
    ),
    usuarios: (
      <>
        <circle cx="12" cy="8" r="3.2" />
        <path d="M5.2 19.2c1.2-2.8 3.4-4.2 6.8-4.2s5.6 1.4 6.8 4.2" />
      </>
    ),
    engrenagem: (
      <>
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
      </>
    ),
    vitrine: (
      <>
        <path d="M4 10.5 12 4l8 6.5" />
        <path d="M6 10v9h12v-9" />
      </>
    ),
    sair: (
      <>
        <path d="M10 6H6v12h4" />
        <path d="M10 12h9M16 8.5 19.5 12 16 15.5" />
      </>
    ),
    menu: (
      <>
        <path d="M4 7h16M4 12h16M4 17h16" />
      </>
    ),
    fechar: (
      <>
        <path d="M6 6l12 12M18 6 6 18" />
      </>
    ),
  };

  return <svg {...comum}>{tracos[nome]}</svg>;
}

export function MenuLinks() {
  const caminho = usePathname();
  const [aberto, setAberto] = useState(false);
  const [caminhoMenu, setCaminhoMenu] = useState(caminho);
  const menuId = useId();

  if (caminhoMenu !== caminho) {
    setCaminhoMenu(caminho);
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
    <>
      <div className={styles.barraMobile}>
        <Link className={styles.marcaMobile} href="/admin">
          Dayane Ateliê
        </Link>
        <button
          type="button"
          className={styles.botaoMenuMobile}
          aria-expanded={aberto}
          aria-controls={menuId}
          aria-label={aberto ? "Fechar menu" : "Abrir menu"}
          onClick={() => setAberto((valor) => !valor)}
        >
          <Icone nome={aberto ? "fechar" : "menu"} />
        </button>
      </div>

      {aberto ? (
        <button
          type="button"
          className={styles.fundoMenu}
          aria-label="Fechar menu"
          onClick={() => setAberto(false)}
        />
      ) : null}

      <aside id={menuId} className={`${styles.lado} ${aberto ? styles.ladoAberto : ""}`}>
        <Link className={styles.marcaPainel} href="/admin" onClick={() => setAberto(false)}>
          Dayane Ateliê
        </Link>
        <p className={styles.olhoPainel}>PAINEL ADMINISTRATIVO</p>
        <nav className={styles.menuLateral} aria-label="Menu">
          {PRINCIPAIS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={atual(caminho, item.href) ? "page" : undefined}
              onClick={() => setAberto(false)}
            >
              <Icone nome={item.icone} />
              {item.rotulo}
            </Link>
          ))}
        </nav>
        <div className={styles.rodapeMenu}>
          <Link href="/" onClick={() => setAberto(false)}>
            <Icone nome="vitrine" />
            Ver Vitrine
          </Link>
          <form
            action={sair}
            onSubmit={() => {
              limparAba();
            }}
          >
            <BotaoEnviar className={styles.sair} pendenteTexto="Saindo...">
              <Icone nome="sair" />
              Sair
            </BotaoEnviar>
          </form>
        </div>
      </aside>
    </>
  );
}
