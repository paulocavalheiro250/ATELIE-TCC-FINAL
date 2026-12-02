export const CHAVE_ABA = "atelie_admin_aba";
export const CHAVE_INICIO = "atelie_admin_inicio";

export const OCIOSIDADE_MS = 30 * 60 * 1000;
export const DURACAO_MAXIMA_MS = 8 * 60 * 60 * 1000;

export function marcarAba() {
  sessionStorage.setItem(CHAVE_ABA, "1");
  sessionStorage.setItem(CHAVE_INICIO, String(Date.now()));
}

export function limparAba() {
  sessionStorage.removeItem(CHAVE_ABA);
  sessionStorage.removeItem(CHAVE_INICIO);
}

export function abaDestaJanela() {
  return sessionStorage.getItem(CHAVE_ABA) === "1";
}

export function abaEstourada(agora = Date.now()) {
  const inicio = Number(sessionStorage.getItem(CHAVE_INICIO));
  if (!Number.isFinite(inicio)) return false;
  return agora - inicio >= DURACAO_MAXIMA_MS;
}
