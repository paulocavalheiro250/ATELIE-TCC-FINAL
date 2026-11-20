"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { linkWhatsapp } from "@/lib/whatsapp";
import { IconeArquivoFotos } from "@/components/site/icones";

const campo =
  "mt-1.5 w-full rounded-lg border border-[#ddd3c9] bg-paper px-3 py-2.5 font-sans text-sm text-ink outline-none placeholder:text-ink/40 focus:border-brand";

export function FormularioServico({ whatsapp }: { whatsapp: string }) {
  const [servico, setServico] = useState("");
  const [peca, setPeca] = useState("");
  const [descricao, setDescricao] = useState("");
  const [nome, setNome] = useState("");
  const [previa, setPrevia] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previa) URL.revokeObjectURL(previa);
    };
  }, [previa]);

  const texto = [
    "Oi! Quero pedir um serviço no Dayane Ateliê.",
    nome.trim() ? `Meu nome é ${nome.trim()}.` : "",
    servico.trim() ? `Serviço: ${servico.trim()}.` : "",
    peca.trim() ? `Tipo de peça: ${peca.trim()}.` : "",
    descricao.trim(),
  ]
    .filter(Boolean)
    .join(" ");

  const href = linkWhatsapp(whatsapp, texto);

  function escolherFoto(event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0];
    if (previa) URL.revokeObjectURL(previa);
    if (!arquivo) {
      setPrevia(null);
      return;
    }
    setPrevia(URL.createObjectURL(arquivo));
  }

  function abrir(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!href) return;
    window.location.assign(href);
  }

  return (
    <form
      className="mx-auto mt-3 w-full max-w-4xl rounded-2xl bg-paper p-4 shadow-sm tablet:mt-4 tablet:p-6"
      onSubmit={abrir}
    >
      <div className="grid gap-4 font-sans notebook:grid-cols-2 notebook:gap-4">
        <label className="block min-w-0 text-sm font-semibold text-ink">
          1. Qual serviço você precisa?
          <input
            className={campo}
            name="servico"
            type="text"
            value={servico}
            placeholder="Informe o serviço que deseja..."
            required
            onChange={(event) => setServico(event.target.value)}
          />
        </label>
        <label className="block min-w-0 text-sm font-semibold text-ink">
          2. Sobre a peça
          <input
            className={campo}
            name="peca"
            type="text"
            value={peca}
            placeholder="Tipo de peça. Ex: Calça jeans..."
            required
            onChange={(event) => setPeca(event.target.value)}
          />
        </label>
        <label className="block min-w-0 text-sm font-semibold text-ink notebook:col-span-2">
          3. Descreva o que precisa ser feito
          <textarea
            className={`${campo} min-h-[96px] resize-y`}
            name="descricao"
            value={descricao}
            placeholder="Ex.: Preciso fazer a barra de uma calça jeans, pois ficou muito comprida..."
            required
            onChange={(event) => setDescricao(event.target.value)}
          />
        </label>
        <div className="min-w-0 text-sm font-semibold text-ink">
          4. Envie uma foto da peça (opcional)
          <label className="mt-1.5 flex min-h-[120px] cursor-pointer flex-col items-center justify-center gap-1 overflow-hidden rounded-xl border border-dashed border-[#d2c4b8] bg-[#fbf8f4] px-3 py-4 text-center font-normal text-ink/60">
            {previa ? (
              <img src={previa} alt="Prévia da peça selecionada" className="max-h-36 w-auto max-w-full rounded-lg object-contain" />
            ) : (
              <>
                <span className="text-taupe" aria-hidden="true">
                  <IconeArquivoFotos />
                </span>
                <strong className="text-sm text-ink">Adicionar fotografia</strong>
                <span className="text-xs">Envie uma imagem para facilitar a avaliação</span>
              </>
            )}
            <input
              className="sr-only"
              name="foto"
              type="file"
              accept="image/*"
              onChange={escolherFoto}
            />
            {previa ? <span className="mt-1 text-xs text-ink/70">Trocar imagem</span> : null}
          </label>
        </div>
        <div className="min-w-0 space-y-2 text-sm font-semibold text-ink">
          5. Seus dados para contato
          <input
            className={campo}
            name="nome"
            type="text"
            value={nome}
            placeholder="Nome Completo..."
            required
            onChange={(event) => setNome(event.target.value)}
          />
          <input className={campo} name="contato" type="tel" placeholder="WhatsApp / Telefone..." required />
        </div>
      </div>
      <div className="mt-4 flex justify-end">
        <button
          className="inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-[#a6968a] px-6 font-sans text-sm text-paper transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 tablet:w-auto tablet:min-w-[200px]"
          type="submit"
          disabled={!href}
        >
          Enviar Solicitação
        </button>
      </div>
    </form>
  );
}
