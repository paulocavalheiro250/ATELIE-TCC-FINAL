import Image from "next/image";

type LogoMolduraProps = {
  className?: string;
  tamanho?: "md" | "lg" | "xl";
};

export function LogoMoldura({ className = "", tamanho = "lg" }: LogoMolduraProps) {
  const medidas =
    tamanho === "xl"
      ? "max-w-[min(100%,380px)] tablet:max-w-[460px] notebook:max-w-[520px]"
      : tamanho === "lg"
        ? "max-w-[min(100%,280px)] tablet:max-w-[340px] notebook:max-w-[420px]"
        : "max-w-[min(100%,220px)] tablet:max-w-[280px]";

  return (
    <div
      className={`mx-auto aspect-square w-full ${medidas} overflow-hidden rounded-[18px] border border-[#c4b2a4] bg-[#f3ebe3] p-1.5 ${className}`}
    >
      <div className="h-full w-full overflow-hidden rounded-[12px] border border-[#d9cdc2] bg-[#f3ebe3]">
        <Image
          className="block h-full w-full object-contain object-center p-1"
          src="/images/logo-historia.png"
          width={640}
          height={640}
          alt="Logo Dayane Ateliê"
        />
      </div>
    </div>
  );
}
