import type { Categoria, TipoItem } from "@/lib/types";

export type Resultado = {
  erro?: string;
  ok?: string;
};

export type CategoriaOpcao = Pick<Categoria, "id" | "categoriaPaiId" | "nome" | "slug" | "ordem">;

export type FotoItem = {
  id: string;
  caminho: string;
  ordem: number;
};

export type ItemFormulario = {
  id: string;
  nome: string;
  descricao: string;
  preco: number | null;
  tamanhos: string[];
  cores: string[];
  categoriaId: string;
  tipo: TipoItem;
  sobEncomenda: boolean;
  prazoTexto: string | null;
  publicado: boolean;
  destaque: boolean;
  quantidade: number;
  tabelaMedidaId: string | null;
  imagens: FotoItem[];
};

export type TabelaMedidaOpcao = {
  id: string;
  nome: string;
  conteudo: string;
};

export type EstoqueTamanho = {
  tamanho: string;
  quantidade: number;
};

export type AcessoAdministradora = {
  id: string;
  email: string;
  propria: boolean;
};
