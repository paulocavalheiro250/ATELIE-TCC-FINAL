import { redirect } from "next/navigation";
import { getCategorias } from "@/lib/data/read";

type Params = { slug: string };

export async function generateStaticParams() {
  const categorias = await getCategorias();
  const params = categorias.map((item) => ({ slug: item.slug }));
  return params.length > 0 ? params : [{ slug: "__placeholder__" }];
}

export default async function CategoriaPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  if (slug === "__placeholder__") redirect("/produtos");
  redirect(`/produtos?categoria=${encodeURIComponent(slug)}`);
}
