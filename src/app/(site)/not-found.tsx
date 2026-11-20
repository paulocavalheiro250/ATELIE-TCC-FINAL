import Link from "next/link";

export default function NaoEncontrado() {
  return (
    <main className="bg-paper px-6 py-16 text-center">
      <h2 className="m-0 font-display text-4xl font-semibold text-brand">Página não encontrada</h2>
      <p className="mt-4 font-sans text-taupe">
        <Link className="underline" href="/">
          Voltar para o início
        </Link>
      </p>
    </main>
  );
}
