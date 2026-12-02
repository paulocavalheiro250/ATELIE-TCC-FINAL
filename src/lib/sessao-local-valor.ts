import { createHmac, timingSafeEqual } from "node:crypto";

export const COOKIE_LOCAL = "atelie_painel";

export function acessoLocalConfigurado() {
  if (process.env.NODE_ENV === "production") return false;
  return Boolean(process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && process.env.ADMIN_SESSION_SECRET);
}

function mac(valor: string) {
  return createHmac("sha256", process.env.ADMIN_SESSION_SECRET ?? "atelie").update(valor).digest();
}

function igual(a: string, b: string) {
  return timingSafeEqual(mac(a), mac(b));
}

export function tokenLocal(email: string) {
  return `${email}.${mac(email).toString("hex")}`;
}

export function cookieLocalConfere(valor: string | undefined) {
  if (!acessoLocalConfigurado() || !valor) return false;
  const esperado = process.env.ADMIN_EMAIL!.trim().toLowerCase();
  return igual(valor, tokenLocal(esperado));
}

export function credencialLocalConfere(email: string, senha: string) {
  if (!acessoLocalConfigurado()) return false;
  const esperado = process.env.ADMIN_EMAIL!.trim().toLowerCase();
  const informado = email.trim().toLowerCase();
  return igual(informado, esperado) && igual(senha, process.env.ADMIN_PASSWORD!);
}
