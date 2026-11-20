"use client";

import { useActionState } from "react";
import { salvarConfiguracao } from "@/app/admin/actions";
import type { Configuracao } from "@/lib/types";
import { BotaoEnviar } from "./BotaoEnviar";
import type { Resultado } from "./tipos";
import styles from "./admin.module.css";

const inicial: Resultado = {};

export function FormularioConfig({ config }: { config: Configuracao }) {
  const [estado, acao] = useActionState(salvarConfiguracao, inicial);

  return (
    <form className={`${styles.cartao} ${styles.formConfig}`} action={acao}>
      <div className={styles.campo}>
        <span>Redes sociais</span>
        <p className={styles.ajudaRedes}>
          Links usados no site inteiro (cabeçalho, rodapé e botão do WhatsApp). Não é necessário alterar
          outras páginas.
        </p>
      </div>

      <label className={styles.campo}>
        <span>WhatsApp</span>
        <input
          name="whatsapp"
          inputMode="numeric"
          autoComplete="tel"
          placeholder="42999999999"
          defaultValue={config.whatsapp}
        />
        <small>Só números com DDD (ex.: 42999999999). Gera o link wa.me automaticamente.</small>
      </label>

      <label className={styles.campo}>
        <span>Instagram</span>
        <input name="instagram" placeholder="@usuario ou link completo" defaultValue={config.instagram} />
        <small>Aceita @usuario ou URL completa do perfil.</small>
      </label>

      <label className={styles.campo}>
        <span>Facebook</span>
        <input name="facebook" placeholder="nomedapagina ou link completo" defaultValue={config.facebook} />
        <small>Aceita nome da página ou URL completa.</small>
      </label>

      <label className={styles.campo}>
        <span>E-mail de contato</span>
        <input name="email" type="email" autoComplete="email" defaultValue={config.email} />
        <small>Exibido na página Contato.</small>
      </label>

      <label className={styles.campo}>
        <span>Endereço</span>
        <input name="endereco" defaultValue={config.endereco} />
      </label>

      <label className={styles.campo}>
        <span>Horário</span>
        <input name="horarioAtendimento" defaultValue={config.horarioAtendimento} />
      </label>

      <label className={styles.campo}>
        <span>Texto Sobre</span>
        <textarea name="textoSobre" rows={8} defaultValue={config.textoSobre} />
      </label>

      {estado.erro ? (
        <p className={styles.erro} role="status">
          {estado.erro}
        </p>
      ) : null}
      {estado.ok ? (
        <p className={styles.ok} role="status">
          {estado.ok}
        </p>
      ) : null}

      <BotaoEnviar className={styles.botao} pendenteTexto="Salvando...">
        Salvar
      </BotaoEnviar>
    </form>
  );
}
