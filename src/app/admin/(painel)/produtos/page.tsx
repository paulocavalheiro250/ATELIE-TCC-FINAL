import { Suspense } from "react";
import { PainelItens } from "@/components/admin/PainelItens";
import styles from "@/components/admin/admin.module.css";

export default function Page(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <PainelItens searchParams={props.searchParams} />
    </Suspense>
  );
}
