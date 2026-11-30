import { Suspense } from "react";
import { PainelMedidas } from "@/components/admin/PainelMedidas";
import styles from "@/components/admin/admin.module.css";

export default function Page(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <PainelMedidas searchParams={props.searchParams} />
    </Suspense>
  );
}
