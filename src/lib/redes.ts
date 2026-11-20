import type { Configuracao } from "@/lib/types";
import { linkWhatsapp } from "@/lib/whatsapp";

export type RedesAtelie = {
  whatsapp: string | null;
  instagram: string | null;
  facebook: string | null;
};

export const MENSAGEM_WHATSAPP_PADRAO =
  "Olá! Gostaria de obter mais informações sobre os produtos do Dayane Ateliê.";

export const redesVazias: RedesAtelie = {
  whatsapp: null,
  instagram: null,
  facebook: null,
};

function limparUrl(valor: string): string {
  return valor.trim().replace(/^\/+/, "");
}

export function linkInstagram(valor: string): string | null {
  const limpo = limparUrl(valor);
  if (!limpo) return null;
  if (/^https?:\/\//i.test(limpo)) return limpo;

  const semDominio = limpo
    .replace(/^(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/+$/, "");

  if (!semDominio || /[^\w.]/.test(semDominio)) {
    if (/instagram\.com/i.test(limpo)) return `https://${limpo.replace(/^\/\//, "")}`;
    return null;
  }

  return `https://www.instagram.com/${semDominio}/`;
}

export function linkFacebook(valor: string): string | null {
  const limpo = limparUrl(valor);
  if (!limpo) return null;
  if (/^https?:\/\//i.test(limpo)) return limpo;

  if (/facebook\.com/i.test(limpo)) {
    return `https://${limpo.replace(/^\/\//, "")}`;
  }

  const pagina = limpo.replace(/^@/, "").replace(/\/+$/, "");
  if (!pagina) return null;
  return `https://www.facebook.com/${pagina}`;
}

export function redesDe(
  config: Pick<Configuracao, "whatsapp" | "instagram" | "facebook">,
  mensagemWhatsapp: string = MENSAGEM_WHATSAPP_PADRAO,
): RedesAtelie {
  return {
    whatsapp: linkWhatsapp(config.whatsapp, mensagemWhatsapp),
    instagram: linkInstagram(config.instagram),
    facebook: linkFacebook(config.facebook),
  };
}
