"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { entrarLocal, registrarSessao, sair } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import { marcarAba } from "@/lib/sessao-constantes";
import { painelConfigurado } from "./formatar";
import { BotaoEnviar } from "./BotaoEnviar";
import styles from "./admin.module.css";

export function LoginForm({ aviso, entradaLocal = false }: { aviso?: string; entradaLocal?: boolean }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [mostrar, setMostrar] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [avisoReset, setAvisoReset] = useState<string | null>(null);
  const [pendente, setPendente] = useState(false);
  const configurado = painelConfigurado();
  const bloqueado = (!configurado && !entradaLocal) || pendente;

  async function entrar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!email.trim() || !senha) {
      setErro("Informe usuário e senha.");
      return;
    }

    setErro(null);
    setPendente(true);

    if (!configurado) {
      const resposta = await entrarLocal(email, senha);
      setPendente(false);
      if (resposta.erro) {
        setErro(resposta.erro);
        return;
      }
      marcarAba();
      router.push("/admin");
      router.refresh();
      return;
    }

    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
    if (error) {
      setPendente(false);
      setErro("Usuário ou senha incorretos.");
      return;
    }

    const registrada = await registrarSessao();
    setPendente(false);
    if (!registrada.ok) {
      setErro("Não foi possível abrir a sessão. Tente novamente.");
      return;
    }

    marcarAba();
    router.push("/admin");
    router.refresh();
  }

  async function esqueci(event: FormEvent<HTMLButtonElement>) {
    event.preventDefault();
    if (!configurado) return;
    if (!email.trim()) {
      setErro("Informe o e-mail.");
      return;
    }
    setErro(null);
    setPendente(true);
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/admin/login`,
    });
    setPendente(false);
    setAvisoReset(
      error
        ? "Erro ao enviar e-mail."
        : "Se o usuário existir, o link foi enviado.",
    );
  }

  return (
    <div className="mx-auto w-full max-w-[520px]">
      {aviso === "sem-acesso" ? (
        <div className={`${styles.erro} mb-4`} role="status">
          <p>Sem acesso ao painel.</p>
          <form action={sair}>
            <BotaoEnviar className={styles.botaoSecundario} pendenteTexto="Saindo...">
              Sair
            </BotaoEnviar>
          </form>
        </div>
      ) : null}
      {aviso === "sessao" ? (
        <div className={`${styles.erro} mb-4`} role="status">
          <p>Sua sessão expirou. Entre novamente.</p>
        </div>
      ) : null}

      {!configurado && !entradaLocal ? (
        <p className={`${styles.erro} mb-4`} role="status">
          Configure as variáveis públicas do Supabase no ambiente da aplicação.
        </p>
      ) : null}

      <form
        className="rounded-2xl border border-[#eadfd4] bg-paper px-7 py-8 shadow-[0_10px_28px_rgba(90,70,58,0.08)] sm:px-10 sm:py-10"
        onSubmit={entrar}
      >
        <h1 className="m-0 font-display text-[30px] font-semibold leading-tight text-brand sm:text-[34px]">
          Bem-vinda de volta!
        </h1>
        <p className="mt-2 font-sans text-sm text-[#6e625a] sm:text-base">
          Entre com suas credenciais para acessar o painel.
        </p>

        <label className="mt-6 block font-sans">
          <span className="mb-1.5 block text-sm text-brand/90">Usuário</span>
          <span className="relative block">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#a8988c]">
              <Usuario />
            </span>
            <input
              name="email"
              type="email"
              autoComplete="username"
              required
              value={email}
              disabled={bloqueado}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border border-[#eadfd4] bg-paper py-3 pr-3 pl-11 font-sans text-[15px] text-ink outline-none transition focus:border-brand disabled:opacity-60"
            />
          </span>
        </label>

        <label className="mt-4 block font-sans">
          <span className="mb-1.5 block text-sm text-brand/90">Senha</span>
          <span className="relative block">
            <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#a8988c]">
              <Cadeado />
            </span>
            <input
              name="senha"
              type={mostrar ? "text" : "password"}
              autoComplete="current-password"
              required
              value={senha}
              disabled={bloqueado}
              onChange={(event) => setSenha(event.target.value)}
              className="w-full rounded-xl border border-[#eadfd4] bg-paper py-3 pr-12 pl-11 font-sans text-[15px] text-ink outline-none transition focus:border-brand disabled:opacity-60"
            />
            <button
              className="absolute top-1/2 right-2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-lg border-0 bg-transparent text-[#a8988c]"
              type="button"
              aria-label={mostrar ? "Ocultar senha" : "Mostrar senha"}
              disabled={bloqueado}
              onClick={() => setMostrar((valor) => !valor)}
            >
              <Olho aberto={mostrar} />
            </button>
          </span>
        </label>

        <button
          className="mt-2 ml-auto block border-0 bg-transparent p-0 font-sans text-sm text-[#8a7568] underline-offset-2 hover:underline disabled:opacity-50"
          type="button"
          onClick={esqueci}
          disabled={!configurado || pendente}
        >
          Esqueceu a senha?
        </button>

        {erro ? (
          <p className="mt-3 font-sans text-sm text-[#7a3d3d]" role="status">
            {erro}
          </p>
        ) : null}
        {avisoReset ? (
          <p className="mt-3 font-sans text-sm text-brand" role="status">
            {avisoReset}
          </p>
        ) : null}

        {configurado || entradaLocal ? (
          <button
            className="mx-auto mt-6 block min-h-11 min-w-[140px] rounded-xl border-0 bg-[#796052] px-8 font-sans text-base font-medium text-white transition hover:bg-[#6a5447] disabled:opacity-60"
            type="submit"
            disabled={pendente}
          >
            {pendente ? "Entrando..." : "Entrar"}
          </button>
        ) : null}
      </form>
    </div>
  );
}

function Usuario() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <circle cx="12" cy="8" r="3" />
      <path d="M6 19c1.4-3 3.4-4.5 6-4.5S16.6 16 18 19" />
    </svg>
  );
}

function Cadeado() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <rect x="6" y="10" width="12" height="9" rx="2" />
      <path d="M8.5 10V8a3.5 3.5 0 0 1 7 0v2" />
    </svg>
  );
}

function Olho({ aberto }: { aberto: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <path d="M3 12s3.5-6 9-6 9 6 9 6-3.5 6-9 6-9-6-9-6Z" />
      <circle cx="12" cy="12" r="2.5" />
      {aberto ? null : <path d="M5 19 19 5" />}
    </svg>
  );
}
