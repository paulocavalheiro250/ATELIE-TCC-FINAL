type OpcoesCookie = {
  maxAge?: number;
  expires?: Date;
  path?: string;
  domain?: string;
  sameSite?: boolean | "lax" | "strict" | "none";
  secure?: boolean;
  httpOnly?: boolean;
  partitioned?: boolean;
  priority?: "low" | "medium" | "high";
};

export function comoCookieDeSessao<T extends OpcoesCookie>(options: T): T {
  if (options.maxAge === 0) return options;
  const copia = { ...options };
  delete copia.maxAge;
  delete copia.expires;
  return copia;
}

export function ehCookieAuth(nome: string) {
  return nome.startsWith("sb-") && nome.includes("auth-token");
}
