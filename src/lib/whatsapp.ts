export function linkWhatsapp(numero: string, texto: string): string | null {
  const digits = numero.replace(/\D/g, "");
  if (!digits) return null;
  const withCountry = digits.startsWith("55") ? digits : `55${digits}`;
  return `https://wa.me/${withCountry}?text=${encodeURIComponent(texto)}`;
}

export function mensagemItem(item: {
  nome: string;
  tamanho?: string;
  cor?: string;
  observacao?: string;
  link?: string;
  foto?: string;
}): string {
  const linhas = [
    `Olá! Gostaria de obter mais informações sobre a peça "${item.nome}" do Dayane Ateliê.`,
  ];

  if (item.tamanho) linhas.push(`Tamanho: ${item.tamanho}`);
  if (item.cor) linhas.push(`Cor: ${item.cor}`);

  if (item.link) {
    linhas.push("");
    linhas.push("Para ver o produto, abra este link:");
    linhas.push(item.link);
  }

  if (item.foto) {
    linhas.push("");
    linhas.push("Foto do produto:");
    linhas.push(item.foto);
  }

  if (item.observacao) {
    linhas.push("");
    linhas.push(item.observacao);
  }

  return linhas.join("\n");
}
