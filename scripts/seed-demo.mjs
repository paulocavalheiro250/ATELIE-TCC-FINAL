import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function loadEnv() {
  const arquivo = path.join(root, ".env.local");
  if (!fs.existsSync(arquivo)) return;
  for (const linha of fs.readFileSync(arquivo, "utf8").split(/\r?\n/)) {
    const t = linha.trim();
    if (!t || t.startsWith("#")) continue;
    const i = t.indexOf("=");
    if (i < 0) continue;
    const k = t.slice(0, i).trim();
    let v = t.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (!(k in process.env)) process.env[k] = v;
  }
}
loadEnv();

const PREFIXO = "[TESTE]";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
const limpar = process.argv.includes("--limpar");

if (!url || !key) {
  console.error("Faltam NEXT_PUBLIC_SUPABASE_URL ou SUPABASE_SERVICE_ROLE_KEY no .env.local");
  process.exit(1);
}

const supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const SLUG_ALIASES = {
  "roupas-de-eventos": ["roupas-de-eventos", "roupas-tematicas"],
  necessaires: ["necessaires", "acessorios"],
  estojos: ["estojos", "acessorios"],
  "roupas-casuais": ["roupas-casuais"],
  pijamas: ["pijamas", "homewear"],
  consertos: ["consertos"],
  servicos: ["servicos"],
  vestuario: ["vestuario"],
  "costura-criativa": ["costura-criativa"],
};

async function mapaCategorias() {
  const { data, error } = await supabase.from("categorias").select("id, slug, nome");
  if (error) throw error;
  const porSlug = Object.fromEntries((data ?? []).map((c) => [c.slug, c.id]));
  const ids = {};
  for (const [logico, aliases] of Object.entries(SLUG_ALIASES)) {
    const hit = aliases.find((s) => porSlug[s]);
    if (hit) ids[logico] = porSlug[hit];
  }
  return { ids, porSlug };
}

async function limparDemo() {
  const { data: produtos } = await supabase.from("produtos").select("id, slug").ilike("nome", `${PREFIXO}%`);
  const ids = (produtos ?? []).map((p) => p.id);
  if (ids.length) {
    await supabase.from("produto_imagens").delete().in("produto_id", ids);
    await supabase.from("produtos").delete().in("id", ids);
  }
  console.log(`Removidos ${ids.length} produtos ${PREFIXO}`);
}

async function upsertProduto(p, fotos) {
  const { data: existente } = await supabase.from("produtos").select("id").eq("slug", p.slug).maybeSingle();
  let id = existente?.id;
  if (id) {
    const { error } = await supabase.from("produtos").update(p).eq("id", id);
    if (error) throw error;
    await supabase.from("produto_imagens").delete().eq("produto_id", id);
  } else {
    const { data, error } = await supabase.from("produtos").insert(p).select("id").single();
    if (error) throw error;
    id = data.id;
  }
  if (fotos.length) {
    const { error } = await supabase.from("produto_imagens").insert(
      fotos.map((caminho, ordem) => ({ produto_id: id, caminho, ordem, legenda: "" })),
    );
    if (error) throw error;
  }
  return id;
}

async function seed() {
  const { ids } = await mapaCategorias();
  const need = ["roupas-casuais", "pijamas", "roupas-de-eventos", "necessaires", "consertos"];
  const missing = need.filter((k) => !ids[k]);
  if (missing.length) {
    throw new Error(`Categorias ausentes no banco (por slug/alias): ${missing.join(", ")}`);
  }

  await supabase.from("configuracoes").upsert({
    id: 1,
    whatsapp: "5542999990000",
    instagram: "atelie.demo.uv",
    facebook: "ateliedemouv",
    email: "contato.demo@exemplo.com",
    endereco: "Rua das Costuras, 100 — União da Vitória/PR (demo)",
    horario_atendimento: "Seg–Sex 9h–17h (demonstração)",
    texto_sobre:
      "Texto de demonstração do Dayane Ateliê para o TCC. Dados fictícios — não representam a proprietária.",
  });

  for (const slugKey of ["roupas-casuais", "pijamas", "roupas-de-eventos"]) {
    const categoria_id = ids[slugKey];
    await supabase.from("tabelas_medidas").delete().eq("categoria_id", categoria_id);
    await supabase.from("tabelas_medidas").insert({
      categoria_id,
      conteudo: "Tamanho|Busto|Cintura|Quadril\nP|86|68|92\nM|92|74|98\nG|98|80|104",
    });
  }

  const criativa = [
    {
      p: {
        categoria_id: ids.necessaires,
        tipo: "produto",
        nome: `${PREFIXO} Necessaire Rosa`,
        slug: "teste-necessaire-rosa",
        descricao: "Necessaire de demonstração em tom rosa.",
        preco: 45,
        tamanhos: ["20cm"],
        cores: ["Rosa"],
        sob_encomenda: false,
        prazo_texto: null,
        publicado: true,
        destaque: true,
        quantidade: 5,
      },
      fotos: ["/images/produtos/estojo-lilas-1.jpg", "/images/produtos/estojo-lilas-2.jpg"],
    },
    {
      p: {
        categoria_id: ids.estojos ?? ids.necessaires,
        tipo: "produto",
        nome: `${PREFIXO} Estojo Lilás`,
        slug: "teste-estojo-lilas",
        descricao: "Estojo estruturado de demonstração.",
        preco: 35,
        tamanhos: ["30cm"],
        cores: ["Lilás"],
        sob_encomenda: false,
        prazo_texto: null,
        publicado: true,
        destaque: false,
        quantidade: 8,
      },
      fotos: ["/images/produtos/estojo-lilas-3.jpg", "/images/produtos/estojo-lilas-4.jpg"],
    },
    {
      p: {
        categoria_id: ids.necessaires,
        tipo: "produto",
        nome: `${PREFIXO} Porta-maquiagem`,
        slug: "teste-porta-maquiagem",
        descricao: "Acessório de costura criativa (demo).",
        preco: 52,
        tamanhos: ["Único"],
        cores: ["Bege", "Creme"],
        sob_encomenda: false,
        prazo_texto: null,
        publicado: true,
        destaque: false,
        quantidade: 3,
      },
      fotos: ["/images/produtos/estojo-lilas-1.jpg", "/images/produtos/estojo-lilas-3.jpg"],
    },
  ];

  const vestuario = [
    {
      p: {
        categoria_id: ids["roupas-casuais"],
        tipo: "produto",
        nome: `${PREFIXO} Vestido Casual`,
        slug: "teste-vestido-casual",
        descricao: "Vestido casual de demonstração com várias fotos.",
        preco: 180,
        tamanhos: ["P", "M", "G"],
        cores: ["Off-white", "Rosé"],
        sob_encomenda: false,
        prazo_texto: null,
        publicado: true,
        destaque: true,
        quantidade: 4,
      },
      fotos: ["/images/hero-vestido.png", "/images/hero-sala.png", "/images/logo-historia.png"],
    },
    {
      p: {
        categoria_id: ids.pijamas,
        tipo: "produto",
        nome: `${PREFIXO} Pijama Soft`,
        slug: "teste-soft-dormir",
        descricao: "Conjunto pijama de demonstração.",
        preco: 120,
        tamanhos: ["P", "M"],
        cores: ["Azul claro"],
        sob_encomenda: false,
        prazo_texto: null,
        publicado: true,
        destaque: false,
        quantidade: 6,
      },
      fotos: ["/images/hero-sala.png", "/images/produtos/estojo-lilas-2.jpg"],
    },
    {
      p: {
        categoria_id: ids["roupas-de-eventos"],
        tipo: "produto",
        nome: `${PREFIXO} Vestido de Evento`,
        slug: "teste-vestido-evento",
        descricao: "Peça temática sob encomenda (demo).",
        preco: 320,
        tamanhos: ["M", "G"],
        cores: ["Bordô"],
        sob_encomenda: true,
        prazo_texto: "Prazo de 7 a 14 dias",
        publicado: true,
        destaque: false,
        quantidade: 0,
      },
      fotos: ["/images/hero-vestido.png", "/images/logo-historia.png"],
    },
  ];

  const servico = {
    p: {
      categoria_id: ids.consertos,
      tipo: "servico",
      nome: `${PREFIXO} Conserto e ajuste`,
      slug: "teste-conserto-ajuste",
      descricao: "Serviço de conserto — preço sob consulta.",
      preco: null,
      tamanhos: [],
      cores: [],
      sob_encomenda: false,
      prazo_texto: null,
      publicado: true,
      destaque: false,
      quantidade: 1,
    },
    fotos: ["/images/hero-sala.png"],
  };

  for (const item of [...criativa, ...vestuario, servico]) {
    await upsertProduto(item.p, item.fotos);
    console.log("ok", item.p.slug);
  }
  console.log("Seed [TESTE] concluído.");
}

if (limpar) await limparDemo();
else {
  await limparDemo();
  await seed();
}
