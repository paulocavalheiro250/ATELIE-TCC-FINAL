import { MenuLinks } from "@/components/admin/MenuLinks";
import styles from "@/components/admin/admin.module.css";

export default function PainelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`painel-admin ${styles.painel}`}>
      <MenuLinks />
      <main className={styles.miolo}>{children}</main>
    </div>
  );
}
