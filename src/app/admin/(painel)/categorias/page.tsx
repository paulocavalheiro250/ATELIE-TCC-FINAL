import { Suspense } from "react";
import { PainelCategorias } from "@/components/admin/PainelCategorias";
import styles from "@/components/admin/admin.module.css";

export default function Page(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <PainelCategorias searchParams={props.searchParams} />
    </Suspense>
  );
}
