import "server-only";
import { configuracao, medidas, produtos as produtosLocais, categorias as categoriasLocais } from "@/lib/data/fallback";
import { createPublicClient } from "@/lib/supabase/public";
import type { Categoria, Configuracao, FiltroCatalogo, Produto, ProdutoImagem, TabelaMedidas, TipoItem } from "@/lib/types";

type LinhaCategoria = {
  id: string;
  categoria_pai_id: string | null;
  nome: string;
  slug: string;
  ordem: number;
};

type LinhaImagem = {
  id: string;
  caminho: string;
  legenda: string | null;
  ordem: number;
};

type LinhaProduto = {
  id: string;
  slug: string;
  categoria_id: string;
  tipo: TipoItem;
  nome: string;
  descricao: string;
  preco: number | string | null;
  tamanhos: string[] | null;
  cores: string[] | null;
  sob_encomenda: boolean;
  prazo_texto: string | null;
  publicado: boolean;
  destaque: boolean;
  quantidade: number | null;
  tabela_medida_id?: string | null;
  categorias: { nome: string; slug: string } | { nome: string; slug: string }[] | null;
  produto_imagens: LinhaImagem[] | null;
};

function urlDaFoto(caminho: string) {
  if (!caminho || caminho.startsWith("/") || caminho.startsWith("http")) return caminho;
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return caminho;
  return `${base}/storage/v1/object/public/produtos/${caminho}`;
}

function mapearImagem(linha: LinhaImagem): ProdutoImagem {
  return {
    id: linha.id,
    caminho: urlDaFoto(linha.caminho),
    legenda: linha.legenda ?? "",
    ordem: linha.ordem,
  };
}

function mapearProduto(linha: LinhaProduto): Produto {
  const categoria = Array.isArray(linha.categorias) ? linha.categorias[0] : linha.categorias;
  return {
    id: linha.id,
    slug: linha.slug,
    categoriaId: linha.categoria_id,
    categoriaSlug: categoria?.slug ?? "",
    categoriaNome: categoria?.nome ?? "",
    tipo: linha.tipo,
    nome: linha.nome,
    descricao: linha.descricao,
    preco: linha.preco == null ? null : Number(linha.preco),
    tamanhos: linha.tamanhos ?? [],
    cores: linha.cores ?? [],
    sobEncomenda: linha.sob_encomenda,
    prazoTexto: linha.prazo_texto,
    publicado: linha.publicado,
    destaque: linha.destaque,
    quantidade: Number(linha.quantidade) || 0,
    tabelaMedidaId: linha.tabela_medida_id ? String(linha.tabela_medida_id) : null,
    imagens: (linha.produto_imagens ?? []).map(mapearImagem).sort((a, b) => a.ordem - b.ordem),
  };
}

function naCategoria(item: Produto, slug: string, categorias: Categoria[]) {
  const categoria = categorias.find((c) => c.slug === slug);
  if (item.categoriaSlug === slug || item.categoriaId === categoria?.id) return true;
  const filha = categorias.find((c) => c.id === item.categoriaId);
  return Boolean(categoria && filha?.categoriaPaiId === categoria.id);
}

function filtrar(lista: Produto[], filtro: FiltroCatalogo = {}, categorias: Categoria[] = categoriasLocais) {
  return lista.filter((item) => {
    if (!filtro.incluirOcultos && !item.publicado) return false;
    if (filtro.apenasDestaque && !item.destaque) return false;
    if (filtro.categoriaSlug && !naCategoria(item, filtro.categoriaSlug, categorias)) return false;
    if (filtro.busca) {
      const texto = `${item.nome} ${item.descricao} ${item.categoriaNome}`.toLocaleLowerCase("pt-BR");
      if (!texto.includes(filtro.busca.toLocaleLowerCase("pt-BR"))) return false;
    }
    return true;
  });
}

export async function getCategorias(): Promise<Categoria[]> {
  const supabase = createPublicClient();
  if (!supabase) return categoriasLocais;
  const { data, error } = await supabase
    .from("categorias")
    .select("id, categoria_pai_id, nome, slug, ordem")
    .order("ordem");
  if (error || !data) return categoriasLocais;
  return (data as LinhaCategoria[]).map((linha) => ({
    id: linha.id,
    categoriaPaiId: linha.categoria_pai_id,
    nome: linha.nome,
    slug: linha.slug,
    ordem: linha.ordem,
  }));
}

export async function getProdutos(filtro: FiltroCatalogo = {}): Promise<Produto[]> {
  const supabase = createPublicClient();
  if (!supabase) return filtrar(produtosLocais, filtro);

  let consulta = supabase
    .from("produtos")
    .select("id, slug, categoria_id, tipo, nome, descricao, preco, tamanhos, cores, sob_encomenda, prazo_texto, publicado, destaque, quantidade, tabela_medida_id, categorias(nome, slug), produto_imagens(id, caminho, legenda, ordem)")
    .order("criado_em", { ascending: false });

  if (!filtro.incluirOcultos) consulta = consulta.eq("publicado", true);
  if (filtro.apenasDestaque) consulta = consulta.eq("destaque", true);

  const { data, error } = await consulta;
  if (error || !data) return filtrar(produtosLocais, filtro);

  const lista = (data as LinhaProduto[]).map(mapearProduto);
  const categorias =
    filtro.categoriaSlug || filtro.apenasDestaque ? await getCategorias() : await getCategorias();
  return filtrar(lista, filtro, categorias.length ? categorias : categoriasLocais);
}

export async function getProduto(slug: string): Promise<Produto | null> {
  const lista = await getProdutos();
  return lista.find((item) => item.slug === slug) ?? null;
}

export async function getMedidas(categoriaId: string): Promise<TabelaMedidas | null> {
  const supabase = createPublicClient();
  if (!supabase) return medidas.find((item) => item.categoriaId === categoriaId) ?? null;
  const { data, error } = await supabase
    .from("tabelas_medidas")
    .select("id, nome, categoria_id, conteudo")
    .eq("categoria_id", categoriaId)
    .order("id", { ascending: true })
    .limit(1);
  const linha = data?.[0];
  if (error || !linha) return null;
  return {
    id: linha.id,
    nome: String(linha.nome ?? "Tabela de medidas"),
    categoriaId: linha.categoria_id,
    conteudo: linha.conteudo,
  };
}

export async function getMedidasPorId(id: string): Promise<TabelaMedidas | null> {
  if (!id) return null;
  const supabase = createPublicClient();
  if (!supabase) return medidas.find((item) => item.id === id) ?? null;
  const { data, error } = await supabase
    .from("tabelas_medidas")
    .select("id, nome, categoria_id, conteudo")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return {
    id: data.id,
    nome: String(data.nome ?? "Tabela de medidas"),
    categoriaId: data.categoria_id,
    conteudo: data.conteudo,
  };
}

export async function getConfiguracao(): Promise<Configuracao> {
  const supabase = createPublicClient();
  const emailEnv = process.env.CONTACT_EMAIL?.trim() ?? "";
  if (!supabase) return { ...configuracao, email: configuracao.email || emailEnv };

  let { data, error } = await supabase
    .from("configuracoes")
    .select("whatsapp, instagram, facebook, email, endereco, horario_atendimento, texto_sobre")
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    const retry = await supabase
      .from("configuracoes")
      .select("whatsapp, instagram, facebook, endereco, horario_atendimento, texto_sobre")
      .eq("id", 1)
      .maybeSingle();
    data = retry.data ? { ...retry.data, email: "" } : null;
    error = retry.error;
  }

  if (error || !data) {
    return { ...configuracao, email: configuracao.email || emailEnv };
  }
  return {
    whatsapp: data.whatsapp ?? "",
    instagram: data.instagram ?? "",
    facebook: data.facebook ?? "",
    email: String(data.email ?? "").trim() || emailEnv,
    endereco: data.endereco ?? "",
    horarioAtendimento: data.horario_atendimento ?? "",
    textoSobre: data.texto_sobre ?? "",
  };
}
