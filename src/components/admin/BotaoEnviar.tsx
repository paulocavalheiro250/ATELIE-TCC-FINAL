"use client";

import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";

export function BotaoEnviar({
  children,
  pendenteTexto,
  className,
}: {
  children: ReactNode;
  pendenteTexto: string;
  className?: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button className={className} type="submit" disabled={pending}>
      {pending ? pendenteTexto : children}
    </button>
  );
}
