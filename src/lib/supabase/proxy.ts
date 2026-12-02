import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { comoCookieDeSessao, ehCookieAuth } from "@/lib/cookie-sessao";
import { COOKIE_LOCAL, cookieLocalConfere } from "@/lib/sessao-local-valor";
import { COOKIE_PRAZO, opcoesPrazo, renovarPrazo } from "@/lib/sessao-prazo";
import { configurado } from "@/lib/supabase/public";

function telaDeLogin(caminho: string) {
  return caminho === "/admin/login" || caminho.startsWith("/admin/login/");
}

function areaAdmin(caminho: string) {
  return caminho === "/admin" || caminho.startsWith("/admin/");
}

function copiarCookies(origem: NextResponse, destino: NextResponse) {
  const gravados = origem.headers.getSetCookie();
  if (gravados.length > 0) {
    gravados.forEach((cookie) => destino.headers.append("set-cookie", cookie));
    return;
  }
  origem.cookies.getAll().forEach((cookie) => {
    destino.cookies.set(cookie);
  });
}

function redirecionarLogin(request: NextRequest, resposta: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = "/admin/login";
  url.searchParams.set("aviso", "sessao");
  const destino = NextResponse.redirect(url);
  copiarCookies(resposta, destino);
  return destino;
}

function converterCookiesPersistentes(request: NextRequest, resposta: NextResponse, escritos: Set<string>) {
  request.cookies.getAll().forEach((cookie) => {
    if (!ehCookieAuth(cookie.name) || escritos.has(cookie.name) || !cookie.value) return;
    resposta.cookies.set(cookie.name, cookie.value, {
      path: "/",
      sameSite: "lax",
      httpOnly: false,
    });
  });

  const local = request.cookies.get(COOKIE_LOCAL)?.value;
  if (local && !escritos.has(COOKIE_LOCAL)) {
    resposta.cookies.set(COOKIE_LOCAL, local, {
      path: "/",
      sameSite: "lax",
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });
  }
}

function encerrarPrazo(resposta: NextResponse) {
  resposta.cookies.set(COOKIE_PRAZO, "", { ...opcoesPrazo(), maxAge: 0 });
  resposta.cookies.set(COOKIE_LOCAL, "", {
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    maxAge: 0,
  });
}

export async function updateSession(request: NextRequest) {
  const caminho = request.nextUrl.pathname;
  const login = telaDeLogin(caminho);
  const admin = areaAdmin(caminho);
  const escritos = new Set<string>();
  let supabaseResponse = NextResponse.next({ request });
  let userId = "";

  if (configurado()) {
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet, headers) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) => {
              escritos.add(name);
              supabaseResponse.cookies.set(name, value, comoCookieDeSessao(options));
            });
            Object.entries(headers).forEach(([key, value]) => {
              supabaseResponse.headers.set(key, value);
            });
          },
        },
      },
    );

    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims as { sub?: string; session_id?: string } | undefined;
    userId = claims?.sub ? String(claims.sub) : "";
    const sessionId = claims?.session_id ? String(claims.session_id) : "";

    if (admin && !login && userId) {
      const prazo = renovarPrazo(request.cookies.get(COOKIE_PRAZO)?.value);
      if (prazo.estado !== "valida" || prazo.sessao !== sessionId) {
        await supabase.auth.signOut();
        encerrarPrazo(supabaseResponse);
        return redirecionarLogin(request, supabaseResponse);
      }
      if (prazo.mudou) {
        supabaseResponse.cookies.set(COOKIE_PRAZO, prazo.valor, opcoesPrazo());
      }
    }
  } else if (admin && !login && cookieLocalConfere(request.cookies.get(COOKIE_LOCAL)?.value)) {
    const prazo = renovarPrazo(request.cookies.get(COOKIE_PRAZO)?.value);
    if (prazo.estado !== "valida" || prazo.sessao !== "local") {
      encerrarPrazo(supabaseResponse);
      return redirecionarLogin(request, supabaseResponse);
    }
    if (prazo.mudou) {
      supabaseResponse.cookies.set(COOKIE_PRAZO, prazo.valor, opcoesPrazo());
    }
  }

  converterCookiesPersistentes(request, supabaseResponse, escritos);
  return supabaseResponse;
}
