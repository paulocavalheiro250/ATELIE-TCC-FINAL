import Image from "next/image";
import Link from "next/link";
import { alternarPublicacao, excluirItem } from "@/app/admin/actions";
import { listarItensAdmin } from "@/lib/data/admin";
import type { Produto } from "@/lib/types";
import { CaixaAviso } from "./CaixaAviso";
import { Confirmar } from "./Confirmar";
import { guardarEntrada, lerCategorias } from "./consultas";
import { primeiro, urlPublica } from "./formatar";
import {
  IconeDisponivel,
  IconeEtiqueta,
  IconeOculto,
  IconeProdutosCadastrados,
} from "./icones-painel";
import styles from "./admin.module.css";

function Foto({ item }: { item: Produto }) {
  const caminho = item.imagens[0]?.caminho;
  if (!caminho) return <span className={styles.miniFoto} aria-hidden="true" />;
  return (
    <Image className={styles.miniFoto} src={urlPublica(caminho)} alt="" width={56} height={56} unoptimized />
  );
}

function Linha({ item }: { item: Produto }) {
  return (
    <li className={styles.linhaProduto}>
      <Foto item={item} />
      <strong>{item.nome}</strong>
      <div className={styles.botoesLinha}>
        <Confirmar
          mensagem={item.publicado ? "Ocultar este produto?" : "Publicar este produto?"}
          rotulo={item.publicado ? "Ocultar" : "Publicar"}
          className={styles.botaoMarrom}
          acao={alternarPublicacao}
          campos={
            <>
              <input type="hidden" name="id" value={item.id} />
              <input type="hidden" name="valor" value={item.publicado ? "false" : "true"} />
            </>
          }
        />
        <Link className={styles.botaoVerde} href={`/admin/produtos/${item.id}`}>
          Editar
        </Link>
        <Confirmar
          mensagem="Excluir este produto?"
          rotulo="Excluir"
          className={styles.botaoVermelho}
          acao={excluirItem}
          campos={<input type="hidden" name="id" value={item.id} />}
        />
      </div>
    </li>
  );
}

export async function PainelItens({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await guardarEntrada();
  const params = await searchParams;
  const [itens, categorias] = await Promise.all([listarItensAdmin(), lerCategorias()]);
  const disponiveis = itens.filter((item) => item.publicado).length;
  const ocultos = itens.length - disponiveis;

  return (
    <>
      <h1 className={styles.titulo}>Produtos</h1>
      {categorias.erro ? <p className={styles.erro}>{categorias.erro}</p> : null}
      <CaixaAviso aviso={primeiro(params.aviso)} />
      <div className={styles.gradeCards}>
        <article className={styles.cartaoNumero}>
          <span className={styles.iconeCartao}>
            <IconeProdutosCadastrados />
          </span>
          <strong>{String(itens.length).padStart(2, "0")}</strong>
          <span>Produtos cadastrados</span>
        </article>
        <article className={styles.cartaoNumero}>
          <span className={styles.iconeCartao}>
            <IconeDisponivel />
          </span>
          <strong>{String(disponiveis).padStart(2, "0")}</strong>
          <span>Disponíveis</span>
        </article>
        <article className={styles.cartaoNumero}>
          <span className={styles.iconeCartao}>
            <IconeEtiqueta />
          </span>
          <strong>{String(categorias.lista.length).padStart(2, "0")}</strong>
          <span>Categorias</span>
        </article>
        <article className={`${styles.cartaoNumero} ${ocultos ? styles.alerta : ""}`}>
          <span className={styles.iconeCartao}>
            <IconeOculto />
          </span>
          <strong>{String(ocultos).padStart(2, "0")}</strong>
          <span>Ocultos</span>
        </article>
      </div>
      <section className={styles.listaPainel}>
        <h2>Cadastrados</h2>
        {itens.length === 0 ? <p className={styles.vazio}>Nenhum produto.</p> : null}
        <ul className={styles.linhas}>
          {itens.map((item) => (
            <Linha key={item.id} item={item} />
          ))}
        </ul>
      </section>
    </>
  );
}
