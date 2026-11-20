export function TabelaMedidas({ conteudo }: { conteudo: string }) {
  const texto = conteudo.trim();
  if (!texto) return null;

  const linhas = texto
    .split(/\r?\n/)
    .map((linha) => linha.trim())
    .filter(Boolean)
    .map((linha) => linha.split("|").map((celula) => celula.trim()));

  if (linhas.length === 0) return null;

  const [cabecalho, ...corpo] = linhas;
  const temCabecalho = cabecalho.length > 1;

  return (
    <section className="mt-4 overflow-x-auto rounded-xl border border-sky/40 bg-sky/10 p-3 font-sans">
      <h4 className="m-0 text-sm font-semibold text-ink">Tabela de medidas</h4>
      <table className="mt-2 w-full min-w-[280px] border-collapse text-left text-xs text-ink/80 tablet:text-sm">
        {temCabecalho ? (
          <thead>
            <tr>
              {cabecalho.map((celula) => (
                <th key={celula} className="border-b border-[#e0d5ca] px-2 py-1.5 font-semibold text-ink">
                  {celula}
                </th>
              ))}
            </tr>
          </thead>
        ) : null}
        <tbody>
          {(temCabecalho ? corpo : linhas).map((linha, indice) => (
            <tr key={`${indice}-${linha.join("-")}`}>
              {linha.map((celula, i) => (
                <td key={`${indice}-${i}`} className="border-b border-[#eadfd4] px-2 py-1.5">
                  {celula}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
