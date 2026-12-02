const EXTENSOES: Record<string, string> = {
  jpeg: "jpg",
  jpg: "jpg",
  png: "png",
  webp: "webp",
  gif: "gif",
  avif: "avif",
  heic: "heic",
  heif: "heif",
  bmp: "bmp",
};

const EXTENSAO = "jpg|png|webp|gif|avif|heic|heif|bmp";

export const LIMITE_FOTO = 5 * 1024 * 1024;
export const MAXIMO_FOTOS = 12;

const AVISOS: Record<string, string> = {
  salvo: "Produto salvo.",
  oculto: "Produto ocultado.",
  publicado: "Produto publicado.",
  excluido: "Produto excluído.",
  criada: "Categoria criada.",
  renomeada: "Categoria renomeada.",
  "categoria-excluida": "Categoria excluída.",
  "categoria-com-produtos": "Remova os produtos dessa categoria antes.",
  "categoria-com-filhas": "Remova as subcategorias antes.",
  "tabela-criada": "Tabela de medidas criada.",
  "tabela-salva": "Tabela de medidas salva.",
  "tabela-excluida": "Tabela de medidas excluída.",
  "usuario-criado": "Acesso cadastrado.",
  "usuario-excluido": "Acesso removido.",
  "senha-alterada": "Senha alterada.",
  "proprio-acesso": "Você não pode remover o próprio acesso.",
  "ultimo-acesso": "Mantenha pelo menos um acesso de administradora.",
};

export function painelConfigurado() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  );
}

export function primeiro(valor: string | string[] | undefined) {
  return Array.isArray(valor) ? valor[0] : valor;
}

export function mensagemAviso(aviso: string | undefined): { texto: string; erro: boolean } | null {
  if (!aviso) return null;
  if (aviso === "fotos") {
    return { erro: true, texto: "Produto salvo, mas deu erro nas fotos." };
  }
  if (aviso === "erro") {
    return { erro: true, texto: "Erro. Tente de novo." };
  }
  const texto = AVISOS[aviso];
  if (!texto) return null;
  const erro =
    aviso === "categoria-com-produtos" ||
    aviso === "categoria-com-filhas" ||
    aviso === "proprio-acesso" ||
    aviso === "ultimo-acesso";
  return { texto, erro };
}

export function uuidValido(valor: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(valor);
}

export function slugificar(nome: string) {
  return nome
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

export function extensaoDaImagem(arquivo: { type: string; name: string }) {
  if (!arquivo.type.startsWith("image/")) return null;
  const bruto = arquivo.type.slice("image/".length).split(";")[0]?.trim().toLowerCase() ?? "";
  const subtipo = bruto.split("+")[0] ?? "";
  const peloTipo = EXTENSOES[subtipo];
  if (peloTipo) return peloTipo;
  const doNome = arquivo.name.toLowerCase().match(/\.([a-z0-9]{2,5})$/)?.[1];
  if (!doNome) return null;
  return EXTENSOES[doNome] ?? null;
}

export function erroDaFoto(arquivo: { size: number; type: string; name: string }) {
  if (!arquivo.type.startsWith("image/")) return "Só imagens.";
  if (!extensaoDaImagem(arquivo)) return "Use JPG, PNG, WEBP ou GIF.";
  if (arquivo.size > LIMITE_FOTO) return "Máximo 5 MB por foto.";
  if (arquivo.size <= 0) return "Arquivo vazio.";
  return null;
}

export function caminhoSeguro(caminho: string) {
  return new RegExp(
    `^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\\.(${EXTENSAO})$`,
    "i",
  ).test(caminho);
}

export function caminhoApagavel(caminho: string) {
  if (!caminho || caminho.length > 240) return false;
  if (caminho.includes("..") || caminho.startsWith("/") || caminho.includes("\\")) return false;
  if (caminho.includes("://")) return false;
  return /^[a-zA-Z0-9][a-zA-Z0-9/_.-]*$/.test(caminho);
}

export function urlPublica(caminho: string) {
  if (!caminho) return "";
  if (caminho.startsWith("http://") || caminho.startsWith("https://") || caminho.startsWith("/")) {
    return caminho;
  }
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
  if (!base) return "";
  const seguro = caminho.split("/").map((parte) => encodeURIComponent(parte)).join("/");
  return `${base}/storage/v1/object/public/produtos/${seguro}`;
}

export function lerPreco(valor: string): { ok: true; preco: number | null } | { ok: false } {
  const texto = valor.trim().replace(/\s/g, "").replace(/^R\$/i, "");
  if (!texto) return { ok: true, preco: null };

  let normalizado = texto;
  if (texto.includes(",") && texto.includes(".")) {
    if (texto.lastIndexOf(",") > texto.lastIndexOf(".")) {
      normalizado = texto.replace(/\./g, "").replace(",", ".");
    } else {
      normalizado = texto.replace(/,/g, "");
    }
  } else if (texto.includes(",")) {
    normalizado = texto.replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(texto)) {
    normalizado = texto.replace(/\./g, "");
  }

  if (!/^\d+(\.\d{1,2})?$/.test(normalizado)) return { ok: false };
  const numero = Math.round(Number(normalizado) * 100) / 100;
  if (!Number.isFinite(numero) || numero < 0 || numero > 99_999_999.99) return { ok: false };
  return { ok: true, preco: numero };
}

export function precoParaCampo(preco: number | null) {
  if (preco == null) return "";
  return preco.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function listaTexto(valor: string): { ok: true; itens: string[] } | { ok: false } {
  const vistos = new Set<string>();
  const itens: string[] = [];
  for (const parte of valor.split(/[,;\n]/)) {
    const item = parte.trim();
    if (!item) continue;
    if (item.length > 40) return { ok: false };
    const chave = item.toLocaleLowerCase("pt-BR");
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    itens.push(item);
    if (itens.length > 20) return { ok: false };
  }
  return { ok: true, itens };
}

export function juntarLista(itens: string[]) {
  return itens.join(", ");
}
