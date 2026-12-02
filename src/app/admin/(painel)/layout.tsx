import { redirect } from "next/navigation";
import { MenuLinks } from "@/components/admin/MenuLinks";
import { VigiaSessao } from "@/components/admin/VigiaSessao";
import styles from "@/components/admin/admin.module.css";
import { exigirAdministradora } from "@/lib/auth";

export default async function PainelLayout({ children }: { children: React.ReactNode }) {
  const sessao = await exigirAdministradora();
  if (!sessao.ok) {
    if (sessao.motivo === "expirada") redirect("/admin/login?aviso=sessao");
    if (sessao.motivo === "sem-acesso") redirect("/admin/login?aviso=sem-acesso");
    redirect("/admin/login");
  }

  return (
    <VigiaSessao>
      <div className={`painel-admin ${styles.painel}`}>
        <MenuLinks />
        <main className={styles.miolo}>{children}</main>
      </div>
    </VigiaSessao>
  );
}
