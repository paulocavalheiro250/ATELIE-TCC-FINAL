import "server-only";
import { redirect } from "next/navigation";
import { exigirAdministradora } from "@/lib/auth";
import {
  categorias as categoriasLocais,
  configuracao as configuracaoLocal,
  medidas as medidasLocais,
  produtos as produtosLocais,
} from "@/lib/data/fallback";
import { configurado } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import type { Configuracao, TipoItem } from "@/lib/types";
import { uuidValido } from "./formatar";
import type { CategoriaOpcao, FotoItem, ItemFormulario } from "./tipos";

type LinhaFoto = {
  id: string;
  caminho: string;
  ordem: number;
};

type LinhaItem = {
  id: string;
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
  produto_imagens: LinhaFoto[] | LinhaFoto | null;
};

export async function guardarEntrada() {
  const administradora = await exigirAdministradora();
  if (administradora) return;
  if (!configurado()) redirect("/admin/login");

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims?.sub) redirect("/admin/login?aviso=sem-acesso");
  redirect("/admin/login");
}

function comoLista<T>(valor: T[] | T | null | undefined): T[] {
  if (!valor) return [];
  return Array.isArray(valor) ? valor : [valor];
}

export async function lerCategorias(): Promise<{ lista: CategoriaOpcao[]; erro?: string }> {
  if (!configurado()) {
    return {
      lista: categoriasLocais.map((categoria) => ({
        id: categoria.id,
        categoriaPaiId: categoria.categoriaPaiId,
        nome: categoria.nome,
        slug: categoria.slug,
        ordem: categoria.ordem,
      })),
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("categorias")
    .select("id, categoria_pai_id, nome, slug, ordem")
    .order("ordem");

  if (error || !data) return { lista: [], erro: "Erro ao carregar categorias." };

  const lista = data.map((linha) => ({
    id: String(linha.id),
    categoriaPaiId: linha.categoria_pai_id ? String(linha.categoria_pai_id) : null,
    nome: String(linha.nome),
    slug: String(linha.slug),
    ordem: Number(linha.ordem),
  }));

  return { lista };
}

export async function lerMedidasCategorias(): Promise<Record<string, string>> {
  if (!configurado()) {
    const mapa: Record<string, string> = {};
    for (const item of medidasLocais) mapa[item.categoriaId] = item.conteudo;
    return mapa;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("tabelas_medidas").select("categoria_id, conteudo");
  if (error || !data) return {};

  const mapa: Record<string, string> = {};
  for (const linha of data) {
    mapa[String(linha.categoria_id)] = String(linha.conteudo ?? "");
  }
  return mapa;
}

export async function lerItem(id: string): Promise<{ item: ItemFormulario | null; erro?: string }> {
  if (!uuidValido(id)) return { item: null };

  if (!configurado()) {
    const item = produtosLocais.find((produto) => produto.id === id);
    if (!item) return { item: null };
    return {
      item: {
        id: item.id,
        nome: item.nome,
        descricao: item.descricao,
        preco: item.preco,
        tamanhos: item.tamanhos,
        cores: item.cores,
        categoriaId: item.categoriaId,
        tipo: item.tipo,
        sobEncomenda: item.sobEncomenda,
        prazoTexto: item.prazoTexto,
        publicado: item.publicado,
        destaque: item.destaque,
        quantidade: item.quantidade,
        imagens: item.imagens.map((foto, ordem) => ({
          id: `${item.id}-foto-${ordem}`,
          caminho: foto.caminho,
          ordem,
        })),
      },
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("produtos")
    .select(
      "id, categoria_id, tipo, nome, descricao, preco, tamanhos, cores, sob_encomenda, prazo_texto, publicado, destaque, quantidade, produto_imagens(id, caminho, ordem)",
    )
    .eq("id", id)
    .maybeSingle();

  if (error) return { item: null, erro: "Erro ao abrir produto." };
  if (!data) return { item: null };

  const linha = data as LinhaItem;
  const imagens: FotoItem[] = comoLista(linha.produto_imagens)
    .map((foto) => ({
      id: String(foto.id),
      caminho: String(foto.caminho),
      ordem: Number(foto.ordem) || 0,
    }))
    .sort((a, b) => a.ordem - b.ordem);

  return {
    item: {
      id: String(linha.id),
      nome: linha.nome,
      descricao: linha.descricao ?? "",
      preco: linha.preco == null ? null : Number(linha.preco),
      tamanhos: linha.tamanhos ?? [],
      cores: linha.cores ?? [],
      categoriaId: String(linha.categoria_id),
      tipo: linha.tipo,
      sobEncomenda: linha.sob_encomenda,
      prazoTexto: linha.prazo_texto,
      publicado: linha.publicado,
      destaque: linha.destaque,
      quantidade: Number(linha.quantidade) || 0,
      imagens,
    },
  };
}

export async function lerConfiguracao(): Promise<{ config: Configuracao | null; erro?: string }> {
  if (!configurado()) return { config: configuracaoLocal };

  const supabase = await createClient();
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

  if (error) return { config: null, erro: "Erro ao carregar configurações." };
  if (!data) {
    return {
      config: null,
      erro: "Configuração não encontrada. Aplique o schema.",
    };
  }

  return {
    config: {
      whatsapp: data.whatsapp ?? "",
      instagram: data.instagram ?? "",
      facebook: data.facebook ?? "",
      email: String(data.email ?? "").trim() || process.env.CONTACT_EMAIL?.trim() || "",
      endereco: data.endereco ?? "",
      horarioAtendimento: data.horario_atendimento ?? "",
      textoSobre: data.texto_sobre ?? "",
    },
  };
}
