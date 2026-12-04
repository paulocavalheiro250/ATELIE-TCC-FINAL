"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef, useState, type ChangeEvent } from "react";
import { flushSync } from "react-dom";
import { salvarItem } from "@/app/admin/actions";
import { createClient } from "@/lib/supabase/client";
import {
  erroDaFoto,
  extensaoDaImagem,
  MAXIMO_FOTOS,
  painelConfigurado,
  precoParaCampo,
  urlPublica,
} from "./formatar";
import { BotaoEnviar } from "./BotaoEnviar";
import { CampoTags } from "./CampoTags";
import type { CategoriaOpcao, ItemFormulario, Resultado, TabelaMedidaOpcao } from "./tipos";
import styles from "./admin.module.css";

type FotoEstado = {
  chave: string;
  id?: string;
  caminho?: string;
  arquivo?: File;
  previa: string;
};

const inicial: Resultado = {};

function ordenarCategorias(categorias: CategoriaOpcao[]) {
  return categorias
    .slice()
    .sort((a, b) => a.ordem - b.ordem || a.nome.localeCompare(b.nome, "pt-BR"))
    .map((categoria) => ({ categoria, filha: false as const }));
}

async function enviarFoto(arquivo: File) {
  const mensagem = erroDaFoto(arquivo);
  if (mensagem) throw new Error(mensagem);
  const extensao = extensaoDaImagem(arquivo);
  if (!extensao) throw new Error("Só imagens.");
  if (!painelConfigurado()) throw new Error("Configure as variáveis do Supabase.");

  const caminho = `${crypto.randomUUID()}.${extensao}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from("produtos").upload(caminho, arquivo, {
    contentType: arquivo.type,
    upsert: false,
  });
  if (error) {
    if (/bucket/i.test(error.message)) {
      throw new Error("Bucket de fotos não encontrado.");
    }
    throw new Error("Erro ao enviar foto.");
  }
  return caminho;
}

async function removerFotos(caminhos: string[]) {
  if (!caminhos.length || !painelConfigurado()) return;
  const supabase = createClient();
  await supabase.storage.from("produtos").remove(caminhos);
}

function fotosSalvas(origem?: ItemFormulario): FotoEstado[] {
  return (origem?.imagens ?? []).map((foto) => ({
    chave: foto.id,
    id: foto.id,
    caminho: foto.caminho,
    previa: urlPublica(foto.caminho),
  }));
}

function IconeFoto() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="8.5" cy="10" r="1.5" />
      <path d="m21 15-4.5-4.5L9 18" />
    </svg>
  );
}

export function FormularioItem({
  categorias,
  tabelasMedidas = [],
  item,
}: {
  categorias: CategoriaOpcao[];
  tabelasMedidas?: TabelaMedidaOpcao[];
  item?: ItemFormulario;
}) {
  const editando = Boolean(item);
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const fotosRef = useRef<FotoEstado[]>([]);
  const [versao, setVersao] = useState(0);
  const [fotos, setFotos] = useState<FotoEstado[]>(() => fotosSalvas(item));
  const [erroArquivo, setErroArquivo] = useState<string | null>(null);
  const [sobEncomenda, setSobEncomenda] = useState(item?.sobEncomenda ?? false);
  const [prazo, setPrazo] = useState(item?.prazoTexto ?? "");
  const [categoriaId, setCategoriaId] = useState(item?.categoriaId ?? "");
  const [tabelaMedidaId, setTabelaMedidaId] = useState(item?.tabelaMedidaId ?? "");

  useEffect(() => {
    fotosRef.current = fotos;
  }, [fotos]);

  function restaurar() {
    setFotos((lista) => {
      for (const foto of lista) {
        if (foto.arquivo) URL.revokeObjectURL(foto.previa);
      }
      return fotosSalvas(item);
    });
    setErroArquivo(null);
    setSobEncomenda(item?.sobEncomenda ?? false);
    setPrazo(item?.prazoTexto ?? "");
    setCategoriaId(item?.categoriaId ?? "");
    setTabelaMedidaId(item?.tabelaMedidaId ?? "");
    setVersao((valor) => valor + 1);
    formRef.current?.reset();
  }

  function cancelar() {
    flushSync(() => {
      restaurar();
    });
    router.push("/admin/produtos");
  }

  useEffect(() => {
    const atuais = fotosRef;
    return () => {
      for (const foto of atuais.current) {
        if (foto.arquivo) URL.revokeObjectURL(foto.previa);
      }
    };
  }, []);

  const [estado, acao] = useActionState(async (estadoAtual: Resultado, formData: FormData) => {
    const novos: string[] = [];
    let ordem: { id?: string; caminho: string }[];
    try {
      ordem = [];
      for (const foto of fotosRef.current) {
        if (foto.arquivo) {
          const caminho = await enviarFoto(foto.arquivo);
          novos.push(caminho);
          ordem.push({ caminho });
        } else if (foto.caminho) {
          ordem.push({ id: foto.id, caminho: foto.caminho });
        }
      }
    } catch (erro) {
      await removerFotos(novos);
      return { erro: erro instanceof Error ? erro.message : "Erro ao enviar foto." };
    }

    formData.set("fotosOrdem", JSON.stringify(ordem));
    formData.delete("fotos");
    if (!formData.get("tipo")) formData.set("tipo", item?.tipo ?? "produto");
    const resultado = await salvarItem(estadoAtual, formData);
    if (resultado?.erro) await removerFotos(novos);
    return resultado;
  }, inicial);

  function escolherFotos(event: ChangeEvent<HTMLInputElement>) {
    const escolhidas = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (!escolhidas.length) return;

    const proximas = [...fotosRef.current];
    let aviso: string | null = null;
    for (const arquivo of escolhidas) {
      if (proximas.length >= MAXIMO_FOTOS) {
        aviso = "Máximo 12 fotos.";
        break;
      }
      const mensagem = erroDaFoto(arquivo);
      if (mensagem) {
        aviso = mensagem;
        continue;
      }
      proximas.push({
        chave: crypto.randomUUID(),
        arquivo,
        previa: URL.createObjectURL(arquivo),
      });
    }
    setErroArquivo(aviso);
    setFotos(proximas);
  }

  function tirar(chave: string) {
    setFotos((lista) => {
      const foto = lista.find((itemFoto) => itemFoto.chave === chave);
      if (foto?.arquivo) URL.revokeObjectURL(foto.previa);
      return lista.filter((itemFoto) => itemFoto.chave !== chave);
    });
  }

  function moverFoto(chave: string, sentido: -1 | 1) {
    setFotos((lista) => {
      const indice = lista.findIndex((itemFoto) => itemFoto.chave === chave);
      if (indice < 0) return lista;
      const destino = indice + sentido;
      if (destino < 0 || destino >= lista.length) return lista;
      const proximas = [...lista];
      [proximas[indice], proximas[destino]] = [proximas[destino], proximas[indice]];
      return proximas;
    });
  }

  function aoMudarSobEncomenda(event: ChangeEvent<HTMLInputElement>) {
    const marcado = event.target.checked;
    setSobEncomenda(marcado);
    if (marcado && !prazo.trim()) setPrazo("7 a 14 dias");
  }

  const listaFotos =
    fotos.length > 0 ? (
      <div className={styles.fotos}>
        {fotos.map((foto, indice) => (
          <div className={styles.foto} key={foto.chave}>
            {foto.previa ? <img src={foto.previa} alt="" /> : <span>Foto</span>}
            <div className={styles.fotoAcoes}>
              {fotos.length > 1 ? (
                <>
                  <button
                    className={styles.botaoSecundario}
                    type="button"
                    disabled={indice === 0}
                    onClick={() => moverFoto(foto.chave, -1)}
                  >
                    Subir
                  </button>
                  <button
                    className={styles.botaoSecundario}
                    type="button"
                    disabled={indice === fotos.length - 1}
                    onClick={() => moverFoto(foto.chave, 1)}
                  >
                    Descer
                  </button>
                </>
              ) : null}
              <button className={styles.botaoPerigo} type="button" onClick={() => tirar(foto.chave)}>
                Remover
              </button>
            </div>
          </div>
        ))}
      </div>
    ) : null;

  const opcoes = ordenarCategorias(categorias);
  const erro = erroArquivo || estado.erro;
  const capa = fotos[0];

  const campoMedidas = (
    <label className={styles.campo}>
      <span>Tabela de medidas</span>
      <p className={styles.ajudaRedes}>
        Opcional. Cadastre tabelas em Medidas e vincule aqui quando o produto tiver tamanhos.
      </p>
      <select
        name="tabelaMedidaId"
        value={tabelaMedidaId}
        onChange={(event) => setTabelaMedidaId(event.target.value)}
      >
        <option value="">Sem tabela de medidas</option>
        {tabelasMedidas.map((tabela) => (
          <option key={tabela.id} value={tabela.id}>
            {tabela.nome}
          </option>
        ))}
      </select>
    </label>
  );

  const selectCategoria = (
    <label className={styles.campo}>
      <span>{editando ? "Categoria" : "Categoria do produto"}</span>
      <select
        name="categoriaId"
        required
        value={categoriaId}
        onChange={(event) => setCategoriaId(event.target.value)}
      >
        <option value="">{editando ? "Selecione" : "Selecione uma categoria"}</option>
        {opcoes.map(({ categoria }) => (
          <option key={categoria.id} value={categoria.id}>
            {categoria.nome}
          </option>
        ))}
      </select>
    </label>
  );

  if (editando) {
    return (
      <form ref={formRef} className={`${styles.cartao} ${styles.formEditar}`} action={acao}>
        <input type="hidden" name="id" value={item!.id} />
        <input type="hidden" name="tipo" value={item!.tipo} />

        <div className={styles.editarGrade}>
          <div className={styles.editarMidia}>
            <div className={styles.editarCapa}>
              {capa?.previa ? <img src={capa.previa} alt="" /> : <span className={styles.semFoto}>Sem foto</span>}
            </div>
            <button
              className={styles.botaoAlterarFoto}
              type="button"
              onClick={() => inputRef.current?.click()}
            >
              <IconeFoto />
              Alterar fotografia
            </button>
            <input
              ref={inputRef}
              className={styles.inputOculto}
              type="file"
              name="fotos"
              accept="image/*"
              multiple
              aria-label="Alterar fotografia"
              onChange={escolherFotos}
            />
            {listaFotos}
          </div>

          <div className={styles.editarCampos}>
            <label className={styles.campo}>
              <span>Nome do produto</span>
              <input name="nome" required maxLength={120} defaultValue={item?.nome ?? ""} />
            </label>
            {selectCategoria}
            <div className={styles.linhaDois}>
              <label className={styles.campo}>
                <span>Preço</span>
                <input
                  name="preco"
                  inputMode="decimal"
                  placeholder="R$ 0,00"
                  defaultValue={precoParaCampo(item?.preco ?? null)}
                />
              </label>
              <label className={styles.campo}>
                <span>Quantidade</span>
                <input
                  name="quantidade"
                  inputMode="numeric"
                  min={0}
                  defaultValue={item?.quantidade ?? 0}
                />
              </label>
            </div>
            <div className={styles.linhaDois}>
              <CampoTags key={`cores-${versao}`} nome="cores" rotulo="Cor" iniciais={item?.cores ?? []} placeholder="Ex.: Bege" />
              <CampoTags
                key={`tamanhos-${versao}`}
                nome="tamanhos"
                rotulo="Tamanho"
                iniciais={item?.tamanhos ?? []}
                placeholder="Ex.: P"
              />
            </div>
          </div>
        </div>

        <label className={styles.campo}>
          <span>Descrição</span>
          <textarea name="descricao" rows={4} maxLength={4000} defaultValue={item?.descricao ?? ""} />
        </label>

        {campoMedidas}

        <fieldset className={styles.opcoes}>
          <label>
            <input type="checkbox" name="publicado" defaultChecked={item?.publicado ?? true} />
            <span>Publicado na vitrine</span>
          </label>
          <label>
            <input type="checkbox" name="destaque" defaultChecked={item?.destaque ?? false} />
            <span>Destaque</span>
          </label>
          <label>
            <input
              type="checkbox"
              name="sobEncomenda"
              checked={sobEncomenda}
              onChange={aoMudarSobEncomenda}
            />
            <span>Sob encomenda</span>
          </label>
        </fieldset>
        <label className={styles.campo}>
          <span>Prazo (sob encomenda)</span>
          <input name="prazoTexto" maxLength={200} value={prazo} onChange={(event) => setPrazo(event.target.value)} />
        </label>

        {erro ? (
          <p className={styles.erro} role="status">
            {erro}
          </p>
        ) : null}
        {estado.ok ? (
          <p className={styles.ok} role="status">
            {estado.ok}
          </p>
        ) : null}

        <div className={styles.acoesEditar}>
          <button className={styles.botaoCancelar} type="button" onClick={cancelar}>
            Cancelar
          </button>
          <BotaoEnviar className={styles.botaoSalvar} pendenteTexto="Salvando...">
            Salvar Alterações
          </BotaoEnviar>
        </div>
      </form>
    );
  }

  return (
    <form ref={formRef} className={`${styles.cartao} ${styles.formEditar}`} action={acao}>
      <input type="hidden" name="tipo" value="produto" />
      <input type="hidden" name="publicado" value="on" />

      <div className={styles.editarGrade}>
        <div className={styles.editarMidia}>
          <div className={styles.editarCapa}>
            {capa?.previa ? <img src={capa.previa} alt="" /> : <span className={styles.semFoto}>Sem foto</span>}
          </div>
          <button
            className={styles.botaoAlterarFoto}
            type="button"
            onClick={() => inputRef.current?.click()}
          >
            <IconeFoto />
            {capa ? "Alterar fotografia" : "Adicionar fotografia"}
          </button>
          <input
            ref={inputRef}
            className={styles.inputOculto}
            type="file"
            name="fotos"
            accept="image/*"
            multiple
            aria-label="Escolher fotos"
            onChange={escolherFotos}
          />
          {listaFotos}
        </div>

        <div className={styles.editarCampos}>
          <label className={styles.campo}>
            <span>Nome do produto</span>
            <input name="nome" required maxLength={120} placeholder="Insira o nome do produto..." />
          </label>
          {selectCategoria}
          <div className={styles.linhaDois}>
            <label className={styles.campo}>
              <span>Preço</span>
              <input name="preco" inputMode="decimal" placeholder="R$ 0,00" />
            </label>
            <label className={styles.campo}>
              <span>Quantidade</span>
              <input name="quantidade" inputMode="numeric" min={0} defaultValue={0} />
            </label>
          </div>
          <div className={styles.linhaDois}>
            <CampoTags key={`cores-${versao}`} nome="cores" rotulo="Cor" placeholder="Ex.: Lilás" />
            <CampoTags key={`tamanhos-${versao}`} nome="tamanhos" rotulo="Tamanho" placeholder="Ex.: P" />
          </div>
        </div>
      </div>

      <label className={styles.campo}>
        <span>Descrição</span>
        <textarea
          name="descricao"
          rows={4}
          maxLength={4000}
          placeholder="Descreva as características do produto..."
        />
      </label>

      {campoMedidas}

      <fieldset className={styles.opcoes}>
        <label>
          <input type="checkbox" name="destaque" />
          <span>Destaque</span>
        </label>
        <label>
          <input type="checkbox" name="sobEncomenda" checked={sobEncomenda} onChange={aoMudarSobEncomenda} />
          <span>Sob encomenda</span>
        </label>
      </fieldset>
      <label className={styles.campo}>
        <span>Prazo (sob encomenda)</span>
        <input
          name="prazoTexto"
          maxLength={200}
          placeholder="Ex.: 7 a 14 dias"
          value={prazo}
          onChange={(event) => setPrazo(event.target.value)}
        />
      </label>

      {erro ? (
        <p className={styles.erro} role="status">
          {erro}
        </p>
      ) : null}
      {estado.ok ? (
        <p className={styles.ok} role="status">
          {estado.ok}
        </p>
      ) : null}

      <div className={styles.acoesEditar}>
        <button className={styles.botaoCancelar} type="button" onClick={cancelar}>
          Cancelar
        </button>
        <BotaoEnviar className={styles.botaoSalvar} pendenteTexto="Salvando...">
          Adicionar Produto
        </BotaoEnviar>
      </div>
    </form>
  );
}
