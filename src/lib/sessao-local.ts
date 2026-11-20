import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "atelie_painel";

export function acessoLocalDisponivel() {
  if (process.env.NODE_ENV === "production") return false;
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET);
}

function mac(valor: string) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET ?? "atelie").update(valor).digest();
}

function igual(a: string, b: string) {
  return timingSafeEqual(mac(a), mac(b));
}

function token(email: string) {
  return `${email}.${mac(email).toString("hex")}`;
}

export async function abrirSessaoLocal(email: string, senha: string) {
  if (!acessoLocalDisponivel()) return false;

  const esperado = process.env.ADMIN_EMAIL!.trim().toLowerCase();
  const informado = email.trim().toLowerCase();
  if (!igual(informado, esperado) || !igual(senha, process.env.ADMIN_PASSWORD!)) return false;

  const store = await cookies();
  store.set(COOKIE, token(esperado), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
  return true;
}

export async function lerSessaoLocal(): Promise<{ userId: string } | null> {
  if (!acessoLocalDisponivel()) return null;

  const esperado = process.env.ADMIN_EMAIL!.trim().toLowerCase();
  const store = await cookies();
  const valor = store.get(COOKIE)?.value;
  if (!valor || !igual(valor, token(esperado))) return null;
  return { userId: "local-admin" };
}

export async function encerrarSessaoLocal() {
  const store = await cookies();
  store.delete(COOKIE);
}
