import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw } from 'lucide-react';
import { ESQUEMA, REGRAS_PADRAO, validarRegras, type AjustesRegras } from '../regras';
import type { No } from '../regras/esquema';

interface RegrasPanelProps {
  ajustes: AjustesRegras | undefined;
  /** Recebe o novo conjunto de ajustes (undefined = tudo no padrão). */
  onMudar: (novos: AjustesRegras | undefined) => void;
}

type Obj = Record<string, unknown>;

const NOMES: Record<string, string> = {
  economia: 'Economia',
  familias: 'Famílias',
  autonomos: 'Autônomos',
  atacado: 'Atacado',
  varejo: 'Varejo',
  empresas: 'Empresas',
  saude: 'Saúde',
  crime: 'Crime',
  casais: 'Casais',
  social: 'Dinâmica social',
  vida: 'Vida e população',
  mundo: 'Mundo',
  iniciais: 'Valores iniciais',
  setores: 'Setores',
  capital: 'Capital',
  investimento: 'Investimento',
  moradia: 'Moradia',
  lazer: 'Lazer',
  banco: 'Banco',
  governo: 'Governo',
  populacao: 'População',
  comercioExterior: 'Comércio exterior',
  transporte: 'Transporte',
  energia: 'Energia',
};
const rotulo = (k: string) => NOMES[k] ?? k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

const pegar = (obj: unknown, caminho: string[]): unknown => caminho.reduce<unknown>((o, k) => (o && typeof o === 'object' ? (o as Obj)[k] : undefined), obj);

function definir(ajustes: Obj | undefined, caminho: string[], valor: unknown | undefined): Obj | undefined {
  const raiz: Obj = JSON.parse(JSON.stringify(ajustes ?? {}));
  const pilha: Obj[] = [raiz];
  let atual = raiz;
  for (const k of caminho.slice(0, -1)) {
    if (!atual[k] || typeof atual[k] !== 'object') atual[k] = {};
    atual = atual[k] as Obj;
    pilha.push(atual);
  }
  const ultimo = caminho[caminho.length - 1];
  if (valor === undefined) delete atual[ultimo];
  else atual[ultimo] = valor;
  // limpa grupos que ficaram vazios
  for (let i = pilha.length - 1; i > 0; i--) if (Object.keys(pilha[i]).length === 0) delete pilha[i - 1][caminho[i - 1]];
  return Object.keys(raiz).length ? raiz : undefined;
}

function contar(obj: unknown): number {
  if (obj === undefined || obj === null) return 0;
  if (typeof obj !== 'object' || Array.isArray(obj)) return 1;
  return Object.values(obj as Obj).reduce<number>((s, v) => s + contar(v), 0) || 0;
}

const Entrada: React.FC<{ valor: number; campo: { min: number; max: number; inteiro?: boolean }; mudou: boolean; onChange: (v: number) => void }> = ({ valor, campo, mudou, onChange }) => {
  const [texto, setTexto] = useState<string | null>(null);
  const passo = campo.inteiro ? 1 : campo.max - campo.min <= 5 ? 0.01 : 'any';
  return (
    <input
      type="number"
      min={campo.min}
      max={campo.max}
      step={passo}
      value={texto ?? String(valor)}
      onChange={(e) => {
        setTexto(e.target.value);
        const v = Number(e.target.value);
        if (e.target.value !== '' && Number.isFinite(v) && v >= campo.min && v <= campo.max && (!campo.inteiro || Number.isInteger(v))) onChange(v);
      }}
      onBlur={() => setTexto(null)}
      title={`Aceita de ${campo.min} a ${campo.max}`}
      className={`w-24 rounded border px-1.5 py-0.5 text-right text-xs tabular-nums bg-slate-900 ${mudou ? 'border-amber-400 text-amber-200' : 'border-slate-600 text-slate-200'}`}
    />
  );
};

function combina(no: No, caminho: string[], chave: string, filtro: string): boolean {
  if (no.tipo === 'texto') return false;
  if (no.tipo === 'numero' || no.tipo === 'faixa' || no.tipo === 'booleano') return `${chave} ${no.desc}`.toLowerCase().includes(filtro) || caminho.join('.').toLowerCase().includes(filtro);
  const chaves = no.tipo === 'grupo' ? Object.keys(no.campos) : Object.keys((pegar(REGRAS_PADRAO, caminho) as Obj) ?? {});
  return chaves.some((k) => combina(no.tipo === 'grupo' ? no.campos[k] : no.item, [...caminho, k], k, filtro));
}

interface NoProps {
  no: No;
  caminho: string[];
  chave: string;
  ajustes: Obj | undefined;
  onSet: (caminho: string[], valor: unknown | undefined) => void;
  filtro: string;
  nivel: number;
}

const NoRegra: React.FC<NoProps> = ({ no, caminho, chave, ajustes, onSet, filtro, nivel }) => {
  const [aberto, setAberto] = useState(false);
  const padrao = pegar(REGRAS_PADRAO, caminho);
  const ajustado = pegar(ajustes, caminho);

  if (no.tipo === 'texto') return null;
  if (filtro && !combina(no, caminho, chave, filtro)) return null;

  if (no.tipo === 'grupo' || no.tipo === 'mapa') {
    const chaves = no.tipo === 'grupo' ? Object.keys(no.campos) : Object.keys((padrao as Obj) ?? {});
    const alterados = contar(ajustado);
    const abrir = aberto || filtro.length > 0;
    return (
      <div className={nivel > 0 ? 'ml-3 border-l border-slate-700/60 pl-2' : ''}>
        <button type="button" onClick={() => setAberto(!aberto)} className="flex w-full items-center gap-1 py-1 text-left text-sm text-slate-200 hover:text-white" title={no.desc}>
          {abrir ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
          <span className="font-medium">{rotulo(chave)}</span>
          {alterados > 0 && <span className="rounded bg-amber-500/20 px-1.5 text-[10px] text-amber-300">{alterados} alterado{alterados > 1 ? 's' : ''}</span>}
        </button>
        {abrir && (
          <div className="pb-1">
            <p className="mb-1 text-[11px] text-slate-400">{no.desc}</p>
            {chaves.map((k) => (
              <NoRegra key={k} no={no.tipo === 'grupo' ? no.campos[k] : no.item} caminho={[...caminho, k]} chave={k} ajustes={ajustes} onSet={onSet} filtro={filtro} nivel={nivel + 1} />
            ))}
          </div>
        )}
      </div>
    );
  }

  const atual = ajustado !== undefined ? ajustado : padrao;
  const mudou = ajustado !== undefined;
  const texto = `${chave} ${no.desc}`.toLowerCase();
  if (filtro && !texto.includes(filtro) && !caminho.join('.').toLowerCase().includes(filtro)) return null;
  const faixaTxt = no.tipo === 'booleano' ? `padrão ${padrao ? 'sim' : 'não'}` : `faixa ${no.min} a ${no.max}${no.tipo === 'numero' && no.unidade ? ' ' + no.unidade : ''} · padrão ${no.tipo === 'faixa' ? (padrao as number[]).join(' a ') : String(padrao)}`;

  return (
    <div className="flex items-start justify-between gap-2 py-1 pl-4 text-xs">
      <div className="min-w-0 flex-1">
        <div className={mudou ? 'text-amber-200' : 'text-slate-200'}>{rotulo(chave)}</div>
        <div className="text-[11px] leading-snug text-slate-400">{no.desc}</div>
        <div className="text-[10px] text-slate-500">
          {faixaTxt}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        {no.tipo === 'booleano' ? (
          <input type="checkbox" checked={atual as boolean} onChange={(e) => onSet(caminho, e.target.checked === padrao ? undefined : e.target.checked)} className="h-4 w-4 accent-amber-400" />
        ) : no.tipo === 'numero' ? (
          <Entrada valor={atual as number} campo={no} mudou={mudou} onChange={(v) => onSet(caminho, v === padrao ? undefined : v)} />
        ) : (
          <>
            <Entrada valor={(atual as number[])[0]} campo={no} mudou={mudou} onChange={(v) => onSet(caminho, [v, (atual as number[])[1]])} />
            <Entrada valor={(atual as number[])[1]} campo={no} mudou={mudou} onChange={(v) => onSet(caminho, [(atual as number[])[0], v])} />
          </>
        )}
        <button type="button" disabled={!mudou} onClick={() => onSet(caminho, undefined)} title="Voltar ao padrão" className="rounded p-1 text-slate-400 hover:text-white disabled:opacity-20">
          <RotateCcw className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
};

/** Editor das regras do mundo: mostra cada número com a descrição, a faixa e o padrão, e guarda só o que mudou. */
export const RegrasPanel: React.FC<RegrasPanelProps> = ({ ajustes, onMudar }) => {
  const [filtro, setFiltro] = useState('');
  const [grupo, setGrupo] = useState<string>(Object.keys(ESQUEMA.campos)[0]);
  const [io, setIo] = useState<string | null>(null);
  const [erroIo, setErroIo] = useState<string | null>(null);
  const f = filtro.trim().toLowerCase();
  const total = useMemo(() => contar(ajustes), [ajustes]);

  const onSet = (caminho: string[], valor: unknown | undefined) => onMudar(definir(ajustes as Obj | undefined, caminho, valor) as AjustesRegras | undefined);

  const importar = () => {
    try {
      const novo = io && io.trim() ? (JSON.parse(io) as AjustesRegras) : undefined;
      if (novo) {
        // confere montando as regras completas (padrão + ajustes) contra o esquema
        const junto = JSON.parse(JSON.stringify(REGRAS_PADRAO)) as Obj;
        const mesclar = (d: Obj, a: Obj) => {
          for (const [k, v] of Object.entries(a)) {
            if (v && typeof v === 'object' && !Array.isArray(v) && d[k] && typeof d[k] === 'object') mesclar(d[k] as Obj, v as Obj);
            else d[k] = v;
          }
        };
        mesclar(junto, novo as Obj);
        const erros = validarRegras(junto);
        if (erros.length) {
          setErroIo(erros.slice(0, 5).join('\n'));
          return;
        }
      }
      setErroIo(null);
      setIo(null);
      onMudar(novo && Object.keys(novo).length ? novo : undefined);
    } catch {
      setErroIo('Texto inválido: precisa ser o JSON exportado.');
    }
  };

  const chaves = Object.keys(ESQUEMA.campos);
  const grupos = f ? chaves : [grupo];

  return (
    <div className="space-y-2 text-slate-200">
      <p className="text-xs text-slate-400">
        Cada número que governa a economia deste mundo. Só o que você muda fica salvo no mundo; o resto segue o padrão do jogo. As mudanças valem a partir do próximo dia.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input value={filtro} onChange={(e) => setFiltro(e.target.value)} placeholder="Buscar (ex.: salário, juros, fome)" className="w-64 rounded border border-slate-600 bg-slate-900 px-2 py-1 text-xs" />
        <span className="text-xs text-slate-400">{total} alterado{total === 1 ? '' : 's'}</span>
        <button type="button" disabled={!total} onClick={() => onMudar(undefined)} className="rounded border border-slate-600 px-2 py-1 text-xs hover:bg-slate-800 disabled:opacity-30">
          Voltar tudo ao padrão
        </button>
        <button type="button" onClick={() => { setErroIo(null); setIo(io === null ? JSON.stringify(ajustes ?? {}, null, 2) : null); }} className="rounded border border-slate-600 px-2 py-1 text-xs hover:bg-slate-800">
          Exportar / importar
        </button>
      </div>
      {io !== null && (
        <div className="space-y-1">
          <textarea value={io} onChange={(e) => setIo(e.target.value)} rows={6} className="w-full rounded border border-slate-600 bg-slate-900 p-2 font-mono text-[11px]" />
          {erroIo && <pre className="whitespace-pre-wrap text-[11px] text-red-300">{erroIo}</pre>}
          <button type="button" onClick={importar} className="rounded bg-emerald-600 px-2 py-1 text-xs text-white hover:bg-emerald-500">
            Aplicar este texto
          </button>
        </div>
      )}
      {!f && (
        <div className="flex flex-wrap gap-1">
          {chaves.map((k) => {
            const alt = contar((ajustes as Obj | undefined)?.[k]);
            return (
              <button key={k} type="button" onClick={() => setGrupo(k)} className={`rounded px-2 py-0.5 text-xs ${grupo === k ? 'bg-sky-600 text-white' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'}`}>
                {rotulo(k)}
                {alt > 0 && <span className="ml-1 text-amber-300">•{alt}</span>}
              </button>
            );
          })}
        </div>
      )}
      <div className="max-h-[28rem] overflow-y-auto pr-1">
        {grupos.map((k) => (
          <NoRegra key={k} no={ESQUEMA.campos[k]} caminho={[k]} chave={k} ajustes={ajustes as Obj | undefined} onSet={onSet} filtro={f} nivel={0} />
        ))}
      </div>
    </div>
  );
};
