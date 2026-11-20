import { CaixaAviso } from "./CaixaAviso";
import { ListaCategorias } from "./ListaCategorias";
import { guardarEntrada, lerCategorias } from "./consultas";
import { primeiro } from "./formatar";
import styles from "./admin.module.css";

export async function PainelCategorias({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await guardarEntrada();
  const params = await searchParams;
  const leitura = await lerCategorias();

  return (
    <>
      <CaixaAviso aviso={primeiro(params.aviso)} />
      {leitura.erro ? <p className={styles.erro}>{leitura.erro}</p> : null}
      <ListaCategorias categorias={leitura.lista} />
    </>
  );
}
