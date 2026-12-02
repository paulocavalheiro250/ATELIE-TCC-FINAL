import { CaixaAviso } from "./CaixaAviso";
import { ListaUsuarios } from "./ListaUsuarios";
import { guardarEntrada, lerAdministradores } from "./consultas";
import { primeiro } from "./formatar";
import styles from "./admin.module.css";

export async function PainelUsuarios({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await guardarEntrada();
  const params = await searchParams;
  const leitura = await lerAdministradores();

  return (
    <>
      <CaixaAviso aviso={primeiro(params.aviso)} />
      {leitura.erro ? <p className={styles.erro}>{leitura.erro}</p> : null}
      <ListaUsuarios acessos={leitura.lista} />
    </>
  );
}
