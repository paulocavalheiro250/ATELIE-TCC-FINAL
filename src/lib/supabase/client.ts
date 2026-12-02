import { parse, serialize } from "cookie";
import { createBrowserClient } from "@supabase/ssr";
import { comoCookieDeSessao } from "@/lib/cookie-sessao";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          const parsed = parse(document.cookie);
          return Object.keys(parsed).map((name) => ({ name, value: parsed[name] ?? "" }));
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            document.cookie = serialize(name, value, comoCookieDeSessao(options));
          });
        },
      },
    },
  );
}
