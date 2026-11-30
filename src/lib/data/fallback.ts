import type { Categoria, Configuracao, Produto, TabelaMedidas } from "@/lib/types";

export const categorias: Categoria[] = [
  { id: "10000000-0000-4000-8000-000000000001", categoriaPaiId: null, nome: "Vestuário", slug: "vestuario", ordem: 1 },
  { id: "10000000-0000-4000-8000-000000000004", categoriaPaiId: null, nome: "Costura criativa", slug: "costura-criativa", ordem: 2 },
  { id: "10000000-0000-4000-8000-000000000006", categoriaPaiId: "10000000-0000-4000-8000-000000000004", nome: "Necessaires e outros acessórios", slug: "necessaires", ordem: 1 },
  { id: "10000000-0000-4000-8000-000000000007", categoriaPaiId: null, nome: "Serviços", slug: "servicos", ordem: 3 },
  { id: "10000000-0000-4000-8000-000000000008", categoriaPaiId: "10000000-0000-4000-8000-000000000007", nome: "Consertos", slug: "consertos", ordem: 1 },
];

export const produtos: Produto[] = [
  {
    id: "20000000-0000-4000-8000-000000000001",
    slug: "estojo-lilas",
    categoriaId: "10000000-0000-4000-8000-000000000006",
    categoriaSlug: "necessaires",
    categoriaNome: "Acessórios",
    tipo: "produto",
    nome: "Estojo Lilás",
    descricao:
      "Estojo estruturado em tom lilás, com textura cruzada e zíper com pingente de coração dourado. Ideal para organizar itens pessoais, maquiagem ou material no dia a dia.",
    preco: 35,
    tamanhos: ["30cm"],
    cores: ["Lilás"],
    sobEncomenda: false,
    prazoTexto: null,
    publicado: true,
    destaque: true,
    quantidade: 10,
    tabelaMedidaId: null,
    imagens: [
      {
        id: "foto-1",
        caminho: "/images/produtos/estojo-lilas-1.jpg",
        legenda: "Vista principal",
        ordem: 0,
      },
      {
        id: "foto-2",
        caminho: "/images/produtos/estojo-lilas-2.jpg",
        legenda: "Detalhe do zíper",
        ordem: 1,
      },
      {
        id: "foto-3",
        caminho: "/images/produtos/estojo-lilas-3.jpg",
        legenda: "Ângulo lateral",
        ordem: 2,
      },
      {
        id: "foto-4",
        caminho: "/images/produtos/estojo-lilas-4.jpg",
        legenda: "Detalhe da textura",
        ordem: 3,
      },
    ],
  },
];

export const medidas: TabelaMedidas[] = [];

export const configuracao: Configuracao = {
  whatsapp: "",
  instagram: "",
  facebook: "",
  email: "",
  endereco: "Colônia Rio Vermelho",
  horarioAtendimento: "Horário combinado pelo WhatsApp",
  textoSobre:
    "Tudo começou em 2018, quando transformei um sonho em realidade com a chegada da minha primeira máquina de costura. Desde o primeiro traço e pontadinha, mergulhei em um processo contínuo de aprendizado e dedicação: aperfeiçoei técnicas, construí meu portfólio e me especializei dividindo meus dias entre a delicadeza dos ajustes de costura e a criação autoral de peças de vestuário.\n\nTrabalhar nessa área exige estudo constante, pesquisa de tendências e muito carinho em cada detalhe. A cada curso concluído e a cada novo projeto concluído, o ateliê evoluiu junto comigo.\n\nEm 2026, demos mais um passo importante com o lançamento desta página. Este espaço nasceu para apresentar nossos serviços, aproximar você do nosso trabalho diário e oferecer vestuário e ajustes de altíssima qualidade, tudo feito sob medida para atender às suas necessidades com o cuidado e a dedicação que você merece.",
};
