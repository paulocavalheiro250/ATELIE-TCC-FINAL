"use client";

import { useEffect, useState, type ReactNode } from "react";
import { expirarSessao, renovarSessao } from "@/app/admin/actions";
import { abaDestaJanela, abaEstourada, limparAba, OCIOSIDADE_MS } from "@/lib/sessao-constantes";
import styles from "./admin.module.css";

const PULSO_MS = 2 * 60 * 1000;

export function VigiaSessao({ children }: { children: ReactNode }) {
  const [pronta, setPronta] = useState(false);

  useEffect(() => {
    let encerrado = false;

    async function encerrarNaHora() {
      if (encerrado) return;
      encerrado = true;
      limparAba();
      try {
        await expirarSessao();
      } catch {
        // O cookie já foi limpo quando a action conclui. A navegação abaixo cobre falha de rede.
      }
      window.location.assign("/admin/login?aviso=sessao");
    }

    if (!abaDestaJanela() || abaEstourada()) {
      void encerrarNaHora();
      return;
    }

    setPronta(true);
    let ultimo = Date.now();
    const mexeu = () => {
      ultimo = Date.now();
    };
    const eventos = ["pointerdown", "keydown", "scroll"] as const;
    eventos.forEach((evento) => window.addEventListener(evento, mexeu, { passive: true }));

    const relogio = window.setInterval(() => {
      if (abaEstourada() || Date.now() - ultimo >= OCIOSIDADE_MS) void encerrarNaHora();
    }, 15_000);

    const pulso = window.setInterval(() => {
      if (Date.now() - ultimo >= PULSO_MS) return;
      void renovarSessao()
        .then((resposta) => {
          if (!resposta.ok) void encerrarNaHora();
        })
        .catch(() => {
          // Falha de rede não encerra a sessão. O prazo no servidor continua valendo.
        });
    }, PULSO_MS);

    return () => {
      eventos.forEach((evento) => window.removeEventListener(evento, mexeu));
      window.clearInterval(relogio);
      window.clearInterval(pulso);
    };
  }, []);

  if (!pronta) return <p className={styles.carregando}>Verificando sessão...</p>;
  return children;
}
