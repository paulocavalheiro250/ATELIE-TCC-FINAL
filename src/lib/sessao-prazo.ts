import { createHmac, timingSafeEqual } from "node:crypto";
import { DURACAO_MAXIMA_MS, OCIOSIDADE_MS } from "@/lib/sessao-constantes";

export const COOKIE_PRAZO = "atelie_admin_sessao";
const FOLGA_MS = 60 * 1000;

type PrazoAberto = {
  inicio: number;
  visto: number;
  sessao: string;
  expirada: boolean;
};

export type EstadoPrazo =
  | { estado: "valida"; valor: string; mudou: boolean; sessao: string }
  | { estado: "ausente" }
  | { estado: "expirada"; sessao: string | null };

function segredo() {
  return process.env.ADMIN_SESSION_SECRET || "atelie-admin-sessao";
}

function assinar(inicio: number, visto: number, sessao: string) {
  return createHmac("sha256", segredo()).update(`${inicio}.${visto}.${sessao}`).digest("base64url");
}

function confere(inicio: number, visto: number, sessao: string, assinatura: string) {
  const calculada = Buffer.from(assinar(inicio, visto, sessao));
  const recebida = Buffer.from(assinatura);
  if (calculada.length !== recebida.length) return false;
  return timingSafeEqual(calculada, recebida);
}

export function opcoesPrazo() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
  };
}

export function criarPrazo(sessao: string, agora = Date.now()) {
  return `${agora}.${agora}.${sessao}.${assinar(agora, agora, sessao)}`;
}

export function abrirPrazo(valor: string | undefined, agora = Date.now()): PrazoAberto | null {
  if (!valor) return null;
  const partes = valor.split(".");
  if (partes.length !== 4) return null;

  const inicio = Number(partes[0]);
  const visto = Number(partes[1]);
  const sessao = partes[2] ?? "";
  const assinatura = partes[3] ?? "";
  if (!sessao || !Number.isFinite(inicio) || !Number.isFinite(visto)) return null;
  if (!confere(inicio, visto, sessao, assinatura)) return null;
  if (inicio > agora + FOLGA_MS || visto > agora + FOLGA_MS || inicio > visto) return null;

  return {
    inicio,
    visto,
    sessao,
    expirada: agora - inicio >= DURACAO_MAXIMA_MS || agora - visto >= OCIOSIDADE_MS,
  };
}

export function renovarPrazo(valor: string | undefined, agora = Date.now()): EstadoPrazo {
  const prazo = abrirPrazo(valor, agora);
  if (!prazo) return valor ? { estado: "expirada", sessao: null } : { estado: "ausente" };
  if (prazo.expirada) return { estado: "expirada", sessao: prazo.sessao };

  const proximo = agora - prazo.visto >= FOLGA_MS ? agora : prazo.visto;
  return {
    estado: "valida",
    sessao: prazo.sessao,
    valor: `${prazo.inicio}.${proximo}.${prazo.sessao}.${assinar(prazo.inicio, proximo, prazo.sessao)}`,
    mudou: proximo !== prazo.visto,
  };
}
