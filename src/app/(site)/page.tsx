import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { getProdutos } from "@/lib/data/read";
import { HomeDestaques, HomeEntradas } from "@/components/site/home-secoes";

async function Destaques() {
  await connection();
  const produtos = await getProdutos({ apenasDestaque: true });
  return <HomeDestaques produtos={produtos} />;
}

export default function HomePage() {
  return (
    <main className="relative w-full overflow-x-clip bg-cream notebook:min-h-0 notebook:flex-1 notebook:overflow-y-auto">
      <div className="mx-auto grid w-full max-w-[1440px] grid-cols-1 notebook:min-h-[min(70dvh,640px)] notebook:grid-cols-2">
        <div className="relative z-10 flex flex-col justify-center px-5 py-6 tablet:px-10 tablet:py-8 notebook:px-[5vw] notebook:pr-[16%] desktop:px-[6vw]">
          <h2 className="m-0 max-w-[460px] font-display text-[clamp(1.5rem,5.5vw,3rem)] font-bold leading-[1.05] tracking-tight text-ink">
            <span className="block">ROUPAS, ACESSÓRIOS,</span>
            <span className="block">PIJAMAS E MUITO MAIS.</span>
          </h2>
          <p className="mt-3 font-display text-[clamp(0.9rem,2.2vw,1.15rem)] text-ink/80">
            Confira nosso catálogo de produtos
          </p>
          <Link
            className="mt-5 inline-flex w-fit min-h-11 items-center justify-center rounded-full bg-rose px-7 font-sans text-sm text-paper transition hover:opacity-90 tablet:min-h-12 tablet:text-base"
            href="/produtos"
          >
            Ver Catálogo
          </Link>
        </div>

        <div className="relative mt-2 flex min-h-[240px] items-center justify-center px-4 pb-4 tablet:min-h-[300px] notebook:mt-0 notebook:h-full notebook:min-h-[min(70dvh,640px)] notebook:px-2 notebook:pb-0">
          <Image
            className="relative h-auto max-h-[min(40dvh,340px)] w-[min(88vw,360px)] max-w-full object-contain drop-shadow-md tablet:max-h-[min(44dvh,380px)] tablet:w-[min(70vw,420px)] notebook:max-h-[min(58dvh,460px)] notebook:w-full notebook:max-w-[min(100%,560px)]"
            src="/images/logo-historia.png"
            width={640}
            height={640}
            alt="Logo Dayane Ateliê"
            priority
          />
        </div>
      </div>

      <HomeEntradas />
      <Suspense fallback={null}>
        <Destaques />
      </Suspense>
    </main>
  );
}
