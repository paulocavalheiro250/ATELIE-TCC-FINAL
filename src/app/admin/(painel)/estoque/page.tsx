import { Suspense } from "react";
import { guardarEntrada, lerEstoquesProdutos } from "@/components/admin/consultas";
import { PainelEstoque } from "@/components/admin/PainelEstoque";
import { listarItensAdmin } from "@/lib/data/admin";
import styles from "@/components/admin/admin.module.css";

export default function Page() {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <Estoque />
    </Suspense>
  );
}

async function Estoque() {
  await guardarEntrada();
  const [itens, estoques] = await Promise.all([listarItensAdmin(), lerEstoquesProdutos()]);
  return <PainelEstoque itens={itens} estoques={estoques} />;
}
