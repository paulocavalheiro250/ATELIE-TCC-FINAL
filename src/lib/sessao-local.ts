import "server-only";
import { cookies } from "next/headers";
import { COOKIE_PRAZO, criarPrazo, opcoesPrazo } from "@/lib/sessao-prazo";
import {
  acessoLocalConfigurado,
  COOKIE_LOCAL,
  cookieLocalConfere,
  credencialLocalConfere,
  tokenLocal,
} from "@/lib/sessao-local-valor";

export function acessoLocalDisponivel() {
  return acessoLocalConfigurado();
}

function opcoesLocal() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

export async function abrirSessaoLocal(email: string, senha: string) {
  if (!credencialLocalConfere(email, senha)) return false;

  const esperado = process.env.ADMIN_EMAIL!.trim().toLowerCase();
  const store = await cookies();
  store.set(COOKIE_LOCAL, tokenLocal(esperado), opcoesLocal());
  store.set(COOKIE_PRAZO, criarPrazo("local"), opcoesPrazo());
  return true;
}

export async function lerSessaoLocal(): Promise<{ userId: string } | null> {
  const store = await cookies();
  const valor = store.get(COOKIE_LOCAL)?.value;
  if (!cookieLocalConfere(valor)) return null;
  return { userId: "local-admin" };
}

export async function encerrarSessaoLocal() {
  const store = await cookies();
  store.delete(COOKIE_LOCAL);
  store.delete(COOKIE_PRAZO);
}
