import { Suspense } from "react";
import { PainelUsuarios } from "@/components/admin/PainelUsuarios";
import styles from "@/components/admin/admin.module.css";

export default function Page(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <PainelUsuarios searchParams={props.searchParams} />
    </Suspense>
  );
}
