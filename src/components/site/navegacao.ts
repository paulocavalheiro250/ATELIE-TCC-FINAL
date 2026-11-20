export const linksNavegacao = [
  { href: "/", rotulo: "Home" },
  { href: "/sobre", rotulo: "Sobre" },
  { href: "/produtos", rotulo: "Produtos" },
  { href: "/servico", rotulo: "Prestação de Serviço" },
  { href: "/contato", rotulo: "Contato" },
  { href: "/admin/login", rotulo: "Painel Administrativo" },
] as const;

export const linksRodape = [
  { href: "/", rotulo: "Home" },
  { href: "/sobre", rotulo: "Sobre" },
  { href: "/produtos", rotulo: "Produtos" },
  { href: "/contato", rotulo: "Contato" },
] as const;

export function linkAtual(href: string, pathname: string) {
  if (href === "/") return pathname === "/";
  if (href === "/produtos") {
    return pathname === "/produtos" || pathname.startsWith("/produtos/") || pathname.startsWith("/categoria/");
  }
  if (href === "/admin/login") return pathname.startsWith("/admin");
  if (href.startsWith("#")) return false;
  return pathname === href;
}
