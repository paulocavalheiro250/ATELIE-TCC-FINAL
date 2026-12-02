import { cache, Suspense } from "react";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/LoginForm";
import { primeiro } from "@/components/admin/formatar";
import styles from "@/components/admin/admin.module.css";
import { exigirAdministradora } from "@/lib/auth";
import { getConfiguracao } from "@/lib/data/read";
import { redesDe, redesVazias } from "@/lib/redes";
import { acessoLocalDisponivel } from "@/lib/sessao-local";
import { Cabecalho } from "@/components/site/cabecalho";
import { LogoMoldura } from "@/components/site/logo-moldura";
import { Moldura } from "@/components/site/moldura";
import { Rodape } from "@/components/site/rodape";
import { RedesRodape } from "@/components/site/redes";

const lerConfiguracao = cache(getConfiguracao);

async function SociaisContato() {
  const config = await lerConfiguracao();
  return <RedesRodape redes={redesDe(config)} />;
}

export default function Page(props: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<p className={styles.carregando}>Carregando...</p>}>
      <Entrada searchParams={props.searchParams} />
    </Suspense>
  );
}

async function Entrada({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const administradora = await exigirAdministradora();
  if (administradora.ok) redirect("/admin");

  const params = await searchParams;
  return (
    <Moldura>
      <Cabecalho />
      <main className="flex min-h-0 flex-1 items-center justify-center overflow-x-clip overflow-y-auto bg-topbar px-4 py-4 tablet:px-8 tablet:py-5">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-6 tablet:gap-8 notebook:grid-cols-2 notebook:gap-10 desktop:gap-14">
          <LogoMoldura className="mx-auto hidden max-w-full tablet:block" tamanho="xl" />
          <LoginForm aviso={primeiro(params.aviso)} entradaLocal={acessoLocalDisponivel()} />
        </div>
      </main>
      <Rodape>
        <Suspense fallback={<RedesRodape redes={redesVazias} />}>
          <SociaisContato />
        </Suspense>
      </Rodape>
    </Moldura>
  );
}
