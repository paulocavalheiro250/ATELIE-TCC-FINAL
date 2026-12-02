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
import { createServiceClient } from "@/lib/supabase/servico";
import type { Configuracao, TipoItem } from "@/lib/types";
import { uuidValido } from "./formatar";
import type {
  AcessoAdministradora,
  CategoriaOpcao,
  EstoqueTamanho,
  FotoItem,
  ItemFormulario,
  TabelaMedidaOpcao,
} from "./tipos";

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
  tabela_medida_id: string | null;
  produto_imagens: LinhaFoto[] | LinhaFoto | null;
};

export async function guardarEntrada() {
  const sessao = await exigirAdministradora();
  if (sessao.ok) return;
  if (sessao.motivo === "expirada") redirect("/admin/login?aviso=sessao");
  if (sessao.motivo === "sem-acesso") redirect("/admin/login?aviso=sem-acesso");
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
    for (const item of medidasLocais) {
      if (item.categoriaId) mapa[item.categoriaId] = item.conteudo;
    }
    return mapa;
  }

  const supabase = await createClient();
  const { data, error } = await supabase.from("tabelas_medidas").select("categoria_id, conteudo");
  if (error || !data) return {};

  const mapa: Record<string, string> = {};
  for (const linha of data) {
    if (!linha.categoria_id) continue;
    mapa[String(linha.categoria_id)] = String(linha.conteudo ?? "");
  }
  return mapa;
}

export async function lerTabelasMedidas(): Promise<{ lista: TabelaMedidaOpcao[]; erro?: string }> {
  if (!configurado()) {
    return {
      lista: medidasLocais.map((item) => ({
        id: item.id,
        nome: item.nome,
        conteudo: item.conteudo,
      })),
    };
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tabelas_medidas")
    .select("id, nome, conteudo")
    .order("nome", { ascending: true });

  if (error) return { lista: [], erro: "Erro ao carregar tabelas de medidas." };

  return {
    lista: (data ?? []).map((linha) => ({
      id: String(linha.id),
      nome: String(linha.nome ?? "Tabela de medidas"),
      conteudo: String(linha.conteudo ?? ""),
    })),
  };
}

export async function lerEstoquesProdutos(): Promise<Record<string, EstoqueTamanho[]>> {
  if (!configurado()) return {};

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("produto_estoques")
    .select("produto_id, tamanho, quantidade")
    .order("tamanho", { ascending: true });

  if (error || !data) return {};

  const mapa: Record<string, EstoqueTamanho[]> = {};
  for (const linha of data) {
    const id = String(linha.produto_id);
    if (!mapa[id]) mapa[id] = [];
    mapa[id].push({
      tamanho: String(linha.tamanho),
      quantidade: Number(linha.quantidade) || 0,
    });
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
        tabelaMedidaId: item.tabelaMedidaId,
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
      "id, categoria_id, tipo, nome, descricao, preco, tamanhos, cores, sob_encomenda, prazo_texto, publicado, destaque, quantidade, tabela_medida_id, produto_imagens(id, caminho, ordem)",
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
      tabelaMedidaId: linha.tabela_medida_id ? String(linha.tabela_medida_id) : null,
      imagens,
    },
  };
}

export async function lerAdministradores(): Promise<{ lista: AcessoAdministradora[]; erro?: string }> {
  const sessao = await exigirAdministradora();
  if (!sessao.ok) {
    if (sessao.motivo === "expirada") redirect("/admin/login?aviso=sessao");
    if (sessao.motivo === "sem-acesso") redirect("/admin/login?aviso=sem-acesso");
    redirect("/admin/login");
  }

  const servico = createServiceClient();
  if (!servico) {
    return { lista: [], erro: "O cadastro de acessos precisa do Supabase configurado." };
  }

  const { data: linhas, error } = await servico.from("administradores").select("user_id");
  if (error || !linhas) return { lista: [], erro: "Erro ao carregar os acessos." };

  const ids = linhas.map((linha) => String(linha.user_id));
  const emails = new Map<string, string>();
  const porPagina = 200;

  for (let pagina = 1; pagina <= 20 && emails.size < ids.length; pagina += 1) {
    const { data, error: erroAuth } = await servico.auth.admin.listUsers({ page: pagina, perPage: porPagina });
    if (erroAuth) return { lista: [], erro: "Erro ao carregar os acessos." };
    for (const usuario of data.users) {
      if (ids.includes(usuario.id)) emails.set(usuario.id, usuario.email ?? "");
    }
    if (data.users.length < porPagina) break;
  }

  const lista = ids
    .map((id) => ({
      id,
      email: emails.get(id) || "E-mail indisponível",
      propria: id === sessao.userId,
    }))
    .sort((a, b) => a.email.localeCompare(b.email, "pt-BR"));

  return { lista };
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
