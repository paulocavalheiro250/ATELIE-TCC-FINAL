"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { exigirAdministradora } from "@/lib/auth";
import { abrirSessaoLocal, encerrarSessaoLocal } from "@/lib/sessao-local";
import { COOKIE_PRAZO, abrirPrazo, criarPrazo, opcoesPrazo, renovarPrazo } from "@/lib/sessao-prazo";
import { configurado } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { createServiceClient } from "@/lib/supabase/servico";
import {
  caminhoApagavel,
  caminhoSeguro,
  erroDaFoto,
  extensaoDaImagem,
  lerPreco,
  listaTexto,
  MAXIMO_FOTOS,
  slugificar,
  uuidValido,
} from "@/components/admin/formatar";
import type { Resultado } from "@/components/admin/tipos";

type Cliente = Awaited<ReturnType<typeof createClient>>;
type FotoOrdem = { id?: string; caminho: string };
type FalhaBanco = { message?: string; code?: string } | null;

async function exigir() {
  const sessao = await exigirAdministradora();
  if (sessao.ok) return sessao.userId;
  if (sessao.motivo === "expirada") redirect("/admin/login?aviso=sessao");
  if (sessao.motivo === "sem-acesso") redirect("/admin/login?aviso=sem-acesso");
  redirect("/admin/login");
}

function texto(formData: FormData, campo: string) {
  return String(formData.get(campo) ?? "").trim();
}

function recarregar(id?: string) {
  revalidatePath("/", "layout");
  if (id) revalidatePath(`/admin/produtos/${id}`);
}

function erroBanco(error: FalhaBanco, duplicado: string) {
  if (!error) return "Erro ao salvar.";
  if (error.code === "23505") return duplicado;
  if (error.code === "23503") return "Categoria inválida.";
  if (/row-level security/i.test(error.message ?? "")) return "Sem permissão.";
  return "Erro ao salvar.";
}

async function slugLivre(supabase: Cliente, tabela: "produtos" | "categorias", base: string, ignorarId?: string) {
  let candidato = base;
  for (let numero = 2; numero < 50; numero += 1) {
    const { data, error } = await supabase.from(tabela).select("id").eq("slug", candidato).maybeSingle();
    if (error) return null;
    if (!data || data.id === ignorarId) return candidato;
    candidato = `${base}-${numero}`.slice(0, 80);
  }
  return null;
}

function lerFotosOrdem(formData: FormData): { fotos: FotoOrdem[] } | { erro: string } {
  const bruto = texto(formData, "fotosOrdem");
  if (!bruto) return { fotos: [] };
  if (bruto.length > 4000) return { erro: "Erro na ordem das fotos." };

  let lista: unknown;
  try {
    lista = JSON.parse(bruto);
  } catch {
    return { erro: "Erro na ordem das fotos." };
  }
  if (!Array.isArray(lista)) return { erro: "Erro na ordem das fotos." };
  if (lista.length > MAXIMO_FOTOS) return { erro: "Máximo 12 fotos." };

  const fotos: FotoOrdem[] = [];
  const caminhos = new Set<string>();
  for (const item of lista) {
    if (!item || typeof item !== "object") return { erro: "Erro na ordem das fotos." };
    const registro = item as { id?: unknown; caminho?: unknown };
    const caminho = String(registro.caminho ?? "");
    const id = registro.id == null || registro.id === "" ? undefined : String(registro.id);
    if (id && !uuidValido(id)) return { erro: "Foto inválida." };
    if (!id && !caminhoSeguro(caminho)) return { erro: "Caminho da foto inválido." };
    if (caminhos.has(caminho)) return { erro: "Foto repetida." };
    caminhos.add(caminho);
    fotos.push({ id, caminho });
  }
  return { fotos };
}

async function enviarArquivos(supabase: Cliente, formData: FormData): Promise<{ caminhos: string[] } | { erro: string }> {
  const caminhos: string[] = [];
  for (const entrada of formData.getAll("fotos")) {
    if (!(entrada instanceof File) || (entrada.size === 0 && entrada.name === "")) continue;
    const mensagem = erroDaFoto(entrada);
    if (mensagem) return { erro: mensagem };
    const extensao = extensaoDaImagem(entrada);
    if (!extensao) return { erro: "Só imagens." };
    const caminho = `${crypto.randomUUID()}.${extensao}`;
    const { error } = await supabase.storage.from("produtos").upload(caminho, entrada, {
      contentType: entrada.type,
      upsert: false,
    });
    if (error) {
      if (caminhos.length) await supabase.storage.from("produtos").remove(caminhos);
      if (/bucket/i.test(error.message)) {
        return { erro: "Bucket de fotos não encontrado." };
      }
      return { erro: "Erro ao enviar foto." };
    }
    caminhos.push(caminho);
  }
  return { caminhos };
}

async function fotoExiste(supabase: Cliente, caminho: string) {
  try {
    const { data, error } = await supabase.storage.from("produtos").exists(caminho);
    if (error) return false;
    return Boolean(data);
  } catch {
    return false;
  }
}

async function sincronizarFotos(supabase: Cliente, produtoId: string, fotos: FotoOrdem[]) {
  const { data: atuais, error: erroLeitura } = await supabase
    .from("produto_imagens")
    .select("id, caminho")
    .eq("produto_id", produtoId);

  if (erroLeitura) return "Erro ao ler fotos.";

  const linhas = (atuais ?? []) as { id: string; caminho: string }[];
  const porId = new Map(linhas.map((linha) => [linha.id, linha]));
  const idsMantidos = new Set<string>();

  for (let ordem = 0; ordem < fotos.length; ordem += 1) {
    const foto = fotos[ordem];
    if (!foto) continue;

    if (foto.id) {
      if (!porId.has(foto.id)) return "Foto inválida.";
      idsMantidos.add(foto.id);
      const { error } = await supabase
        .from("produto_imagens")
        .update({ ordem })
        .eq("id", foto.id)
        .eq("produto_id", produtoId);
      if (error) return "Erro ao ordenar fotos.";
      continue;
    }

    const existente = linhas.find((linha) => linha.caminho === foto.caminho);
    if (existente) {
      idsMantidos.add(existente.id);
      const { error } = await supabase
        .from("produto_imagens")
        .update({ ordem })
        .eq("id", existente.id)
        .eq("produto_id", produtoId);
      if (error) return "Erro ao ordenar fotos.";
      continue;
    }

    const { error } = await supabase.from("produto_imagens").insert({
      produto_id: produtoId,
      caminho: foto.caminho,
      legenda: "",
      ordem,
    });
    if (error) return "Erro ao salvar fotos.";
  }

  for (const linha of linhas) {
    if (idsMantidos.has(linha.id)) continue;
    const { error } = await supabase.from("produto_imagens").delete().eq("id", linha.id).eq("produto_id", produtoId);
    if (error) return "Erro ao remover foto.";
    if (caminhoApagavel(linha.caminho)) {
      await supabase.storage.from("produtos").remove([linha.caminho]);
    }
  }

  return null;
}

export async function salvarItem(_estado: Resultado, formData: FormData): Promise<Resultado> {
  await exigir();

  const idInformado = texto(formData, "id");
  const editando = Boolean(idInformado);
  if (editando && !uuidValido(idInformado)) return { erro: "Produto não encontrado." };

  const nome = texto(formData, "nome");
  if (!nome) return { erro: "Informe o nome." };
  if (nome.length > 120) return { erro: "Nome muito longo." };

  const descricao = texto(formData, "descricao");
  if (descricao.length > 4000) return { erro: "Descrição muito longa." };

  const tipo = texto(formData, "tipo");
  if (tipo !== "produto" && tipo !== "servico") return { erro: "Escolha produto ou serviço." };

  const categoriaId = texto(formData, "categoriaId");
  if (!uuidValido(categoriaId)) return { erro: "Escolha uma categoria." };

  const preco = lerPreco(texto(formData, "preco"));
  if (!preco.ok) return { erro: "Preço inválido. Deixe em branco se for sob consulta." };

  const tamanhos = listaTexto(texto(formData, "tamanhos"));
  const cores = listaTexto(texto(formData, "cores"));
  if (!tamanhos.ok || !cores.ok) return { erro: "Tamanhos e cores: separe por vírgula." };

  const prazoTexto = texto(formData, "prazoTexto");
  if (prazoTexto.length > 200) return { erro: "Prazo muito longo." };

  const quantidadeTexto = texto(formData, "quantidade").replace(/\D/g, "");
  const quantidade = quantidadeTexto ? Number(quantidadeTexto) : 0;
  if (!Number.isInteger(quantidade) || quantidade < 0) return { erro: "Quantidade inválida." };

  const fotosLidas = lerFotosOrdem(formData);
  if ("erro" in fotosLidas) return { erro: fotosLidas.erro };

  const supabase = await createClient();
  const enviados = await enviarArquivos(supabase, formData);
  if ("erro" in enviados) return enviados;
  const caminhosNovos = enviados.caminhos;

  const fotos = [...fotosLidas.fotos];
  const caminhos = new Set(fotos.map((foto) => foto.caminho));
  for (const caminho of caminhosNovos) {
    if (caminhos.has(caminho)) continue;
    caminhos.add(caminho);
    fotos.push({ caminho });
  }

  async function desistir(mensagem: string): Promise<Resultado> {
    if (caminhosNovos.length) await supabase.storage.from("produtos").remove(caminhosNovos);
    return { erro: mensagem };
  }

  if (fotos.length > MAXIMO_FOTOS) return desistir("Máximo 12 fotos.");

  const { data: categoria, error: erroCategoria } = await supabase
    .from("categorias")
    .select("id")
    .eq("id", categoriaId)
    .maybeSingle();
  if (erroCategoria || !categoria) return desistir("Escolha uma categoria.");

  if (editando) {
    const { data: atuais, error: erroAtuais } = await supabase
      .from("produto_imagens")
      .select("id")
      .eq("produto_id", idInformado);
    if (erroAtuais) return desistir("Erro ao ler fotos.");
    const ids = new Set((atuais ?? []).map((linha) => String(linha.id)));
    for (const foto of fotos) {
      if (foto.id && !ids.has(foto.id)) return desistir("Foto inválida.");
    }
  } else if (fotos.some((foto) => foto.id)) {
    return desistir("Foto inválida.");
  }

  for (const foto of fotos) {
    if (foto.id) continue;
    if (!caminhoSeguro(foto.caminho)) return desistir("Caminho da foto inválido.");
    if (!(await fotoExiste(supabase, foto.caminho))) {
      return desistir("Foto não encontrada. Envie de novo.");
    }
  }

  const tabelaMedidaId = texto(formData, "tabelaMedidaId");
  if (tabelaMedidaId && !uuidValido(tabelaMedidaId)) return desistir("Tabela de medidas inválida.");

  const campos = {
    categoria_id: categoriaId,
    tipo,
    nome,
    descricao,
    preco: preco.preco,
    tamanhos: tamanhos.itens,
    cores: cores.itens,
    sob_encomenda: formData.get("sobEncomenda") === "on",
    prazo_texto: prazoTexto || null,
    publicado: formData.get("publicado") === "on",
    destaque: formData.get("destaque") === "on",
    quantidade,
    tabela_medida_id: tabelaMedidaId || null,
  };

  let produtoId = idInformado;

  if (editando) {
    const { data: atual, error: erroAtual } = await supabase
      .from("produtos")
      .select("id")
      .eq("id", idInformado)
      .maybeSingle();
    if (erroAtual || !atual) return desistir("Produto não encontrado.");

    const { error } = await supabase.from("produtos").update(campos).eq("id", idInformado);
    if (error) return desistir(erroBanco(error, "Já existe um produto com esse nome."));
  } else {
    const base = slugificar(nome);
    if (!base) return desistir("Nome precisa ter letras ou números.");
    const slug = await slugLivre(supabase, "produtos", base);
    if (!slug) return desistir("Erro ao gerar slug.");

    const { data, error } = await supabase
      .from("produtos")
      .insert({ ...campos, slug })
      .select("id")
      .single();
    if (error || !data) return desistir(erroBanco(error, "Já existe um produto com esse nome."));
    produtoId = String(data.id);
  }

  if (tamanhos.itens.length > 0) {
    const { data: estoquesAtuais } = await supabase
      .from("produto_estoques")
      .select("tamanho, quantidade")
      .eq("produto_id", produtoId);
    const mapa = new Map(
      (estoquesAtuais ?? []).map((linha) => [String(linha.tamanho), Number(linha.quantidade) || 0]),
    );
    const linhas = tamanhos.itens.map((tamanho, indice) => ({
      produto_id: produtoId,
      tamanho,
      quantidade: mapa.has(tamanho)
        ? Number(mapa.get(tamanho))
        : indice === 0 && !mapa.size
          ? quantidade
          : 0,
    }));
    await supabase.from("produto_estoques").delete().eq("produto_id", produtoId);
    if (linhas.length) {
      const { error: erroEstoque } = await supabase.from("produto_estoques").insert(linhas);
      if (erroEstoque) return desistir("Erro ao sincronizar estoque por tamanho.");
    }
    const total = linhas.reduce((soma, linha) => soma + linha.quantidade, 0);
    await supabase.from("produtos").update({ quantidade: total }).eq("id", produtoId);
  }

  const erroFotos = await sincronizarFotos(supabase, produtoId, fotos);
  recarregar(produtoId);
  if (erroFotos) redirect(`/admin/produtos/${produtoId}?aviso=fotos`);
  redirect(`/admin/produtos/${produtoId}?aviso=salvo`);
}

export async function alternarPublicacao(formData: FormData) {
  await exigir();
  const id = texto(formData, "id");
  const valor = texto(formData, "valor");
  if (!uuidValido(id) || (valor !== "true" && valor !== "false")) redirect("/admin/produtos?aviso=erro");

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("produtos")
    .update({ publicado: valor === "true" })
    .eq("id", id)
    .select("id");
  if (error || !data?.length) redirect("/admin/produtos?aviso=erro");

  recarregar(id);
  redirect(valor === "true" ? "/admin/produtos?aviso=publicado" : "/admin/produtos?aviso=oculto");
}

export async function excluirItem(formData: FormData) {
  await exigir();
  const id = texto(formData, "id");
  if (!uuidValido(id)) redirect("/admin/produtos?aviso=erro");

  const supabase = await createClient();
  const { data: fotos, error: erroFotos } = await supabase
    .from("produto_imagens")
    .select("caminho")
    .eq("produto_id", id);
  if (erroFotos) redirect("/admin/produtos?aviso=erro");

  const { error } = await supabase.from("produtos").delete().eq("id", id);
  if (error) redirect("/admin/produtos?aviso=erro");

  const caminhos = (fotos ?? [])
    .map((foto) => String(foto.caminho))
    .filter((caminho) => caminhoApagavel(caminho));
  if (caminhos.length) await supabase.storage.from("produtos").remove(caminhos);

  recarregar();
  redirect("/admin/produtos?aviso=excluido");
}

export async function criarCategoria(_estado: Resultado, formData: FormData): Promise<Resultado> {
  await exigir();
  const nome = texto(formData, "nome");
  if (!nome) return { erro: "Informe o nome." };
  if (nome.length > 80) return { erro: "Nome muito longo." };

  const base = slugificar(nome);
  if (!base) return { erro: "Nome precisa ter letras ou números." };

  const supabase = await createClient();
  const { data: irmas, error: erroIrmas } = await supabase.from("categorias").select("ordem");
  if (erroIrmas) return { erro: "Erro ao criar categoria." };

  const ordem = (irmas ?? []).reduce((maior, linha) => Math.max(maior, Number(linha.ordem) || 0), 0) + 1;
  const slug = await slugLivre(supabase, "categorias", base);
  if (!slug) return { erro: "Erro ao criar categoria." };

  const { error } = await supabase.from("categorias").insert({
    nome,
    slug,
    categoria_pai_id: null,
    ordem,
  });
  if (error) return { erro: erroBanco(error, "Já existe uma categoria com esse nome.") };

  recarregar();
  redirect("/admin/categorias?aviso=criada");
}

export async function renomearCategoria(_estado: Resultado, formData: FormData): Promise<Resultado> {
  await exigir();
  const id = texto(formData, "id");
  const nome = texto(formData, "nome");
  if (!uuidValido(id)) return { erro: "Categoria não encontrada." };
  if (!nome) return { erro: "Informe o nome." };
  if (nome.length > 80) return { erro: "Nome muito longo." };

  const base = slugificar(nome);
  if (!base) return { erro: "Nome precisa ter letras ou números." };

  const supabase = await createClient();
  const slug = await slugLivre(supabase, "categorias", base, id);
  if (!slug) return { erro: "Erro ao renomear." };

  const { data, error } = await supabase.from("categorias").update({ nome, slug }).eq("id", id).select("id");
  if (error) return { erro: erroBanco(error, "Já existe uma categoria com esse nome.") };
  if (!data?.length) return { erro: "Categoria não encontrada." };

  recarregar();
  redirect("/admin/categorias?aviso=renomeada");
}

export async function criarTabelaMedidas(_estado: Resultado, formData: FormData): Promise<Resultado> {
  await exigir();
  const nome = texto(formData, "nome");
  const conteudo = String(formData.get("conteudo") ?? "");
  if (!nome) return { erro: "Informe o nome da tabela." };
  if (nome.length > 80) return { erro: "Nome muito longo." };
  if (conteudo.length > 8000) return { erro: "Tabela de medidas muito longa." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tabelas_medidas")
    .insert({ nome, conteudo, categoria_id: null })
    .select("id");
  if (error) return { erro: erroBanco(error, "Erro ao criar tabela de medidas.") };
  if (!data?.length) return { erro: "Erro ao criar tabela de medidas." };

  recarregar();
  redirect("/admin/medidas?aviso=tabela-criada");
}

export async function salvarTabelaMedidas(_estado: Resultado, formData: FormData): Promise<Resultado> {
  await exigir();
  const id = texto(formData, "id");
  const nome = texto(formData, "nome");
  const conteudo = String(formData.get("conteudo") ?? "");
  if (!uuidValido(id)) return { erro: "Tabela não encontrada." };
  if (!nome) return { erro: "Informe o nome da tabela." };
  if (nome.length > 80) return { erro: "Nome muito longo." };
  if (conteudo.length > 8000) return { erro: "Tabela de medidas muito longa." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tabelas_medidas")
    .update({ nome, conteudo })
    .eq("id", id)
    .select("id");
  if (error) return { erro: erroBanco(error, "Erro ao salvar tabela de medidas.") };
  if (!data?.length) return { erro: "Tabela não encontrada." };

  recarregar();
  redirect("/admin/medidas?aviso=tabela-salva");
}

export async function excluirTabelaMedidas(formData: FormData) {
  await exigir();
  const id = texto(formData, "id");
  if (!uuidValido(id)) redirect("/admin/medidas?aviso=erro");

  const supabase = await createClient();
  const { error } = await supabase.from("tabelas_medidas").delete().eq("id", id);
  if (error) redirect("/admin/medidas?aviso=erro");

  recarregar();
  redirect("/admin/medidas?aviso=tabela-excluida");
}

export async function atualizarEstoqueProduto(_estado: Resultado, formData: FormData): Promise<Resultado> {
  await exigir();
  const produtoId = texto(formData, "produtoId");
  if (!uuidValido(produtoId)) return { erro: "Produto inválido." };

  const supabase = await createClient();
  const { data: produto, error: erroProduto } = await supabase
    .from("produtos")
    .select("id, tamanhos, quantidade")
    .eq("id", produtoId)
    .maybeSingle();
  if (erroProduto || !produto) return { erro: "Produto não encontrado." };

  const tamanhos = Array.isArray(produto.tamanhos) ? produto.tamanhos.map(String) : [];
  if (tamanhos.length > 0) {
    const linhas = [];
    for (const tamanho of tamanhos) {
      const bruto = texto(formData, `qtd_${tamanho}`).replace(/\D/g, "");
      const quantidade = bruto ? Number(bruto) : 0;
      if (!Number.isInteger(quantidade) || quantidade < 0) {
        return { erro: `Quantidade inválida para o tamanho ${tamanho}.` };
      }
      linhas.push({ produto_id: produtoId, tamanho, quantidade });
    }
    await supabase.from("produto_estoques").delete().eq("produto_id", produtoId);
    const { error: erroEstoque } = await supabase.from("produto_estoques").insert(linhas);
    if (erroEstoque) return { erro: "Erro ao atualizar estoque." };
    const total = linhas.reduce((soma, linha) => soma + linha.quantidade, 0);
    const { error } = await supabase.from("produtos").update({ quantidade: total }).eq("id", produtoId);
    if (error) return { erro: "Erro ao atualizar estoque." };
  } else {
    const bruto = texto(formData, "quantidade").replace(/\D/g, "");
    const quantidade = bruto ? Number(bruto) : 0;
    if (!Number.isInteger(quantidade) || quantidade < 0) return { erro: "Quantidade inválida." };
    const { error } = await supabase.from("produtos").update({ quantidade }).eq("id", produtoId);
    if (error) return { erro: "Erro ao atualizar estoque." };
    await supabase.from("produto_estoques").delete().eq("produto_id", produtoId);
  }

  revalidatePath("/admin/estoque");
  revalidatePath("/", "layout");
  return { ok: "Estoque atualizado." };
}

export async function excluirCategoria(formData: FormData) {
  await exigir();
  const id = texto(formData, "id");
  if (!uuidValido(id)) redirect("/admin/categorias?aviso=erro");

  const supabase = await createClient();
  const { data: filhas, error: erroFilhas } = await supabase
    .from("categorias")
    .select("id")
    .eq("categoria_pai_id", id)
    .limit(1);
  if (erroFilhas) redirect("/admin/categorias?aviso=erro");
  if (filhas?.length) redirect("/admin/categorias?aviso=categoria-com-filhas");

  const { data: itens, error: erroItens } = await supabase
    .from("produtos")
    .select("id")
    .eq("categoria_id", id)
    .limit(1);
  if (erroItens) redirect("/admin/categorias?aviso=erro");
  if (itens?.length) redirect("/admin/categorias?aviso=categoria-com-produtos");

  const { error } = await supabase.from("categorias").delete().eq("id", id);
  if (error?.code === "23503") redirect("/admin/categorias?aviso=categoria-com-produtos");
  if (error) redirect("/admin/categorias?aviso=erro");

  recarregar();
  redirect("/admin/categorias?aviso=categoria-excluida");
}

export async function salvarConfiguracao(_estado: Resultado, formData: FormData): Promise<Resultado> {
  await exigir();

  const whatsappBruto = texto(formData, "whatsapp");
  if (whatsappBruto && !/\d/.test(whatsappBruto)) {
    return { erro: "WhatsApp: use números com DDD." };
  }
  const whatsapp = whatsappBruto.replace(/\D/g, "");
  if (whatsapp.length > 15) return { erro: "WhatsApp muito longo." };

  const instagram = texto(formData, "instagram");
  const facebook = texto(formData, "facebook");
  const email = texto(formData, "email");
  const endereco = texto(formData, "endereco");
  const horario = texto(formData, "horarioAtendimento");
  const textoSobre = texto(formData, "textoSobre");

  if (instagram.length > 200) return { erro: "Instagram muito longo." };
  if (facebook.length > 300) return { erro: "Facebook muito longo." };
  if (email.length > 200) return { erro: "E-mail muito longo." };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { erro: "E-mail inválido." };
  }
  if (endereco.length > 300) return { erro: "Endereço muito longo." };
  if (horario.length > 200) return { erro: "Horário muito longo." };
  if (textoSobre.length > 8000) return { erro: "Texto Sobre muito longo." };

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("configuracoes")
    .update({
      whatsapp,
      instagram,
      facebook,
      email,
      endereco,
      horario_atendimento: horario,
      texto_sobre: textoSobre,
    })
    .eq("id", 1)
    .select("id");

  if (error) return { erro: erroBanco(error, "Erro ao salvar.") };
  if (!data?.length) {
    return { erro: "Configuração não encontrada. Aplique o schema." };
  }

  recarregar();
  return { ok: "Salvo." };
}

export async function entrarLocal(email: string, senha: string): Promise<{ erro?: string }> {
  if (configurado()) return { erro: "Use a conta do Supabase." };
  if (!email.trim() || !senha) return { erro: "Informe usuário e senha." };

  const ok = await abrirSessaoLocal(email, senha);
  if (!ok) return { erro: "Usuário ou senha incorretos." };
  return {};
}

export async function registrarSessao() {
  if (!configurado()) return { ok: false as const };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const sessionId = data?.claims && "session_id" in data.claims ? String(data.claims.session_id ?? "") : "";
  if (error || !data?.claims?.sub || !sessionId) return { ok: false as const };

  const store = await cookies();
  const atual = abrirPrazo(store.get(COOKIE_PRAZO)?.value);
  if (atual?.sessao === sessionId) return { ok: !atual.expirada };
  store.set(COOKIE_PRAZO, criarPrazo(sessionId), opcoesPrazo());
  return { ok: true as const };
}

export async function renovarSessao() {
  const sessao = await exigirAdministradora();
  if (!sessao.ok) return { ok: false as const };

  const store = await cookies();
  const prazo = renovarPrazo(store.get(COOKIE_PRAZO)?.value);
  if (prazo.estado !== "valida") return { ok: false as const };
  if (prazo.mudou) store.set(COOKIE_PRAZO, prazo.valor, opcoesPrazo());
  return { ok: true as const };
}

export async function expirarSessao() {
  await encerrarSessaoLocal();
  if (configurado()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
}

export async function sair() {
  await expirarSessao();
  redirect("/admin/login");
}

function emailDeAcesso(valor: string) {
  const email = valor.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return null;
  return email;
}

function senhaDeAcesso(valor: string) {
  if (valor.length < 6) return "A senha precisa ter pelo menos 6 caracteres.";
  if (valor.length > 72) return "Senha muito longa.";
  return null;
}

function erroDeAcesso(mensagem: string, codigo?: string) {
  if (codigo === "email_exists" || /already been registered|already exists/i.test(mensagem)) {
    return "Este e-mail já está cadastrado.";
  }
  if (codigo === "weak_password" || /password/i.test(mensagem)) return "Escolha uma senha mais forte.";
  return "Não foi possível salvar o acesso.";
}

export async function criarAdministradora(_estado: Resultado, formData: FormData): Promise<Resultado> {
  await exigir();
  const email = emailDeAcesso(texto(formData, "email"));
  const senha = String(formData.get("senha") ?? "");
  const confirmacao = String(formData.get("confirmacao") ?? "");
  if (!email) return { erro: "Informe um e-mail válido." };
  const falhaSenha = senhaDeAcesso(senha);
  if (falhaSenha) return { erro: falhaSenha };
  if (senha !== confirmacao) return { erro: "A confirmação da senha não confere." };

  const servico = createServiceClient();
  if (!servico) return { erro: "O cadastro de acessos precisa do Supabase configurado." };

  const criado = await servico.auth.admin.createUser({ email, password: senha, email_confirm: true });
  if (criado.error || !criado.data.user) {
    return { erro: erroDeAcesso(criado.error?.message ?? "", criado.error?.code) };
  }

  const { error } = await servico.from("administradores").insert({ user_id: criado.data.user.id });
  if (error) {
    await servico.auth.admin.deleteUser(criado.data.user.id);
    return { erro: "Não foi possível liberar o acesso." };
  }

  recarregar();
  redirect("/admin/usuarios?aviso=usuario-criado");
}

export async function alterarSenhaAdministradora(_estado: Resultado, formData: FormData): Promise<Resultado> {
  await exigir();
  const id = texto(formData, "id");
  const senha = String(formData.get("senha") ?? "");
  const confirmacao = String(formData.get("confirmacao") ?? "");
  if (!uuidValido(id)) return { erro: "Acesso não encontrado." };
  const falhaSenha = senhaDeAcesso(senha);
  if (falhaSenha) return { erro: falhaSenha };
  if (senha !== confirmacao) return { erro: "A confirmação da senha não confere." };

  const servico = createServiceClient();
  if (!servico) return { erro: "O cadastro de acessos precisa do Supabase configurado." };

  const { data: registro } = await servico.from("administradores").select("user_id").eq("user_id", id).maybeSingle();
  if (!registro) return { erro: "Acesso não encontrado." };

  const alterado = await servico.auth.admin.updateUserById(id, { password: senha });
  if (alterado.error) return { erro: erroDeAcesso(alterado.error.message, alterado.error.code) };

  recarregar();
  redirect("/admin/usuarios?aviso=senha-alterada");
}

export async function excluirAdministradora(formData: FormData) {
  const eu = await exigir();
  const id = texto(formData, "id");
  if (!uuidValido(id)) redirect("/admin/usuarios?aviso=erro");
  if (id === eu) redirect("/admin/usuarios?aviso=proprio-acesso");

  const servico = createServiceClient();
  if (!servico) redirect("/admin/usuarios?aviso=erro");

  const { count, error: erroContagem } = await servico
    .from("administradores")
    .select("user_id", { count: "exact", head: true });
  if (erroContagem) redirect("/admin/usuarios?aviso=erro");
  if ((count ?? 0) <= 1) redirect("/admin/usuarios?aviso=ultimo-acesso");

  const removido = await servico.auth.admin.deleteUser(id);
  const ausente = /not found/i.test(removido.error?.message ?? "");
  if (removido.error && !ausente) redirect("/admin/usuarios?aviso=erro");

  const { error } = await servico.from("administradores").delete().eq("user_id", id);
  if (error) redirect("/admin/usuarios?aviso=erro");

  recarregar();
  redirect("/admin/usuarios?aviso=usuario-excluido");
}
