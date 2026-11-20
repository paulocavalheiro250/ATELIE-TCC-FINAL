import "server-only";
import { connection } from "next/server";
import { lerSessaoLocal } from "@/lib/sessao-local";
import { configurado } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";

export async function exigirAdministradora(): Promise<{ userId: string } | null> {
  await connection();

  if (!configurado()) return lerSessaoLocal();

  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (error || !userId) return null;

  const { data: admin } = await supabase
    .from("administradores")
    .select("user_id")
    .eq("user_id", userId)
    .maybeSingle();

  if (!admin) return null;
  return { userId: String(userId) };
}
