import "server-only";
import { exigirAdministradora } from "@/lib/auth";
import { produtos as produtosLocais } from "@/lib/data/fallback";
import { configurado } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { Produto, TipoItem } from "@/lib/types";

type Linha = {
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
  categorias: { nome: string; slug: string } | { nome: string; slug: string }[] | null;
  produto_imagens:
    | { id: string; caminho: string; legenda: string | null; ordem: number }
    | { id: string; caminho: string; legenda: string | null; ordem: number }[]
    | null;
};

export async function listarItensAdmin(): Promise<Produto[]> {
  if (!configurado()) return produtosLocais;
  const administradora = await exigirAdministradora();
  if (!administradora.ok) return [];

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("produtos")
    .select("id, slug, categoria_id, tipo, nome, descricao, preco, tamanhos, cores, sob_encomenda, prazo_texto, publicado, destaque, quantidade, categorias(nome, slug), produto_imagens(id, caminho, legenda, ordem)")
    .order("criado_em", { ascending: false });

  if (error || !data) return [];

  return (data as Linha[]).map((linha) => {
    const categoria = Array.isArray(linha.categorias) ? linha.categorias[0] : linha.categorias;
    const fotos = Array.isArray(linha.produto_imagens)
      ? linha.produto_imagens
      : linha.produto_imagens
        ? [linha.produto_imagens]
        : [];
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
      tabelaMedidaId: null,
      imagens: fotos
        .map((foto) => ({
          id: String(foto.id),
          caminho: String(foto.caminho),
          legenda: foto.legenda ?? "",
          ordem: Number(foto.ordem) || 0,
        }))
        .sort((a, b) => a.ordem - b.ordem),
    };
  });
}
