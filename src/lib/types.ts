export type TipoItem = "produto" | "servico";

export type Categoria = {
  id: string;
  categoriaPaiId: string | null;
  nome: string;
  slug: string;
  ordem: number;
};

export type ProdutoImagem = {
  id: string;
  caminho: string;
  legenda: string;
  ordem: number;
};

export type Produto = {
  id: string;
  slug: string;
  categoriaId: string;
  categoriaSlug: string;
  categoriaNome: string;
  tipo: TipoItem;
  nome: string;
  descricao: string;
  preco: number | null;
  tamanhos: string[];
  cores: string[];
  sobEncomenda: boolean;
  prazoTexto: string | null;
  publicado: boolean;
  destaque: boolean;
  quantidade: number;
  tabelaMedidaId: string | null;
  imagens: ProdutoImagem[];
};

export type TabelaMedidas = {
  id: string;
  nome: string;
  categoriaId: string | null;
  conteudo: string;
};

export type Configuracao = {
  whatsapp: string;
  instagram: string;
  facebook: string;
  email: string;
  endereco: string;
  horarioAtendimento: string;
  textoSobre: string;
};

export type FiltroCatalogo = {
  categoriaSlug?: string;
  busca?: string;
  apenasDestaque?: boolean;
  incluirOcultos?: boolean;
};
