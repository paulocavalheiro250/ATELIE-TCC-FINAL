import { Suspense } from "react";
import { FormularioConfig } from "@/components/admin/FormularioConfig";
import { guardarEntrada, lerConfiguracao } from "@/components/admin/consultas";
import styles from "@/components/admin/admin.module.css";

export default function Page() {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <Configuracoes />
    </Suspense>
  );
}

async function Configuracoes() {
  await guardarEntrada();
  const leitura = await lerConfiguracao();

  return (
    <>
      <h1 className={styles.titulo}>Configurações</h1>
      <p className={styles.intro}>WhatsApp, redes, endereço, horário e texto Sobre.</p>
      {leitura.config ? (
        <FormularioConfig config={leitura.config} />
      ) : (
        <p className={styles.erro}>{leitura.erro}</p>
      )}
    </>
  );
}
