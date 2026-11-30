import { CaixaAviso } from "./CaixaAviso";
import { ListaMedidas } from "./ListaMedidas";
import { guardarEntrada, lerTabelasMedidas } from "./consultas";
import { primeiro } from "./formatar";
import styles from "./admin.module.css";

export async function PainelMedidas({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await guardarEntrada();
  const params = await searchParams;
  const leitura = await lerTabelasMedidas();

  return (
    <>
      <CaixaAviso aviso={primeiro(params.aviso)} />
      {leitura.erro ? <p className={styles.erro}>{leitura.erro}</p> : null}
      <ListaMedidas tabelas={leitura.lista} />
    </>
  );
}
