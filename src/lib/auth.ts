import "server-only";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { lerSessaoLocal } from "@/lib/sessao-local";
import { COOKIE_PRAZO, renovarPrazo } from "@/lib/sessao-prazo";
import { configurado } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";

export type ResultadoSessao =
  | { ok: true; userId: string }
  | { ok: false; motivo: "anon" | "expirada" | "sem-acesso" };

export async function exigirAdministradora(): Promise<ResultadoSessao> {
  await connection();

  const store = await cookies();
  const prazo = renovarPrazo(store.get(COOKIE_PRAZO)?.value);

  if (!configurado()) {
    const local = await lerSessaoLocal();
    if (!local) return { ok: false, motivo: "anon" };
    if (prazo.estado !== "valida" || prazo.sessao !== "local") return { ok: false, motivo: "expirada" };
    return { ok: true, userId: local.userId };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims as { sub?: string; session_id?: string } | undefined;
  const userId = claims?.sub;
  if (error || !userId) return { ok: false, motivo: "anon" };
  if (prazo.estado !== "valida" || !claims?.session_id || prazo.sessao !== claims.session_id) {
    return { ok: false, motivo: "expirada" };
  }

  const { data: admin } = await supabase
    .from("administradores")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!admin) return { ok: false, motivo: "sem-acesso" };
  return { ok: true, userId: String(userId) };
}
