"use client";

import { useState, type FormEvent } from "react";
import { linkWhatsapp } from "@/lib/whatsapp";

const campo =
  "w-full rounded-lg border border-[#ddd3c9] bg-paper px-3 py-2.5 font-sans text-sm text-ink outline-none placeholder:text-ink/40 focus:border-brand";

export function FormularioContato({ whatsapp }: { whatsapp: string }) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [assunto, setAssunto] = useState("");
  const [mensagem, setMensagem] = useState("");

  const texto = [
    "Oi! Mensagem pelo site do Dayane Ateliê.",
    nome.trim() ? `Nome: ${nome.trim()}` : "",
    telefone.trim() ? `WhatsApp: ${telefone.trim()}` : "",
    email.trim() ? `E-mail: ${email.trim()}` : "",
    assunto.trim() ? `Assunto: ${assunto.trim()}` : "",
    mensagem.trim(),
  ]
    .filter(Boolean)
    .join("\n");

  const href = linkWhatsapp(whatsapp, texto);

  function abrir(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!href) return;
    window.location.assign(href);
  }

  return (
    <form className="mt-3 font-sans" onSubmit={abrir}>
      <h3 className="m-0 text-base font-semibold text-ink">Envie uma mensagem</h3>
      <p className="mt-0.5 text-xs text-ink/60">Preencha os campos abaixo.</p>
      <div className="mt-2 grid gap-3 notebook:grid-cols-2">
        <input
          className={campo}
          name="nome"
          type="text"
          required
          placeholder="Nome completo"
          value={nome}
          onChange={(event) => setNome(event.target.value)}
        />
        <input
          className={campo}
          name="telefone"
          type="tel"
          required
          placeholder="WhatsApp / Telefone"
          value={telefone}
          onChange={(event) => setTelefone(event.target.value)}
        />
        <input
          className={campo}
          name="email"
          type="email"
          required
          placeholder="E-mail"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <input
          className={campo}
          name="assunto"
          type="text"
          required
          placeholder="Assunto"
          value={assunto}
          onChange={(event) => setAssunto(event.target.value)}
        />
      </div>
      <textarea
        className={`${campo} mt-2 min-h-[70px] resize-none`}
        name="mensagem"
        required
        placeholder="Escreva sua mensagem..."
        value={mensagem}
        onChange={(event) => setMensagem(event.target.value)}
      />
      <button
        className="mt-2 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#a6968a] px-5 text-sm text-paper transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 tablet:w-auto"
        type="submit"
        disabled={!href}
      >
        Enviar Mensagem
      </button>
      {href ? null : (
        <p className="mt-1 text-xs text-taupe">O WhatsApp do ateliê ainda não está configurado.</p>
      )}
    </form>
  );
}
