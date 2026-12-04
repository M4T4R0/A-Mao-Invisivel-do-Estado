import React from 'react';
import { Dices, FolderOpen, Library, Play } from 'lucide-react';
import {
  PARAMS_PADRAO,
  ParamsMapa,
  PRESETS_MAPA,
  PresetMapa,
  RelatorioMapa,
  TAMANHOS_MUNDO,
  TamanhoMundo,
} from '../engine/geradorMapa';
import { ModoJogo, POPULACAO_INICIAL_MAX, POPULACAO_INICIAL_MIN } from '../engine/simulation';

interface NovoMundoDialogProps {
  modo: ModoJogo;
  onChangeModo: (m: ModoJogo) => void;
  populacao: number;
  mapaSeed: number;
  onChangePopulacao: (n: number) => void;
  onSortearMapa: () => void;
  params: Omit<ParamsMapa, 'seed'>;
  onChangeParams: (parcial: Partial<Omit<ParamsMapa, 'seed'>>) => void;
  relatorio: RelatorioMapa | null;
  onComecar: () => void;
  onAbrirMundos: () => void;
  onAbrirBiblioteca: () => void;
}

/** Tela de preparação: o mapa aparece atrás, já com os mobs, antes de a simulação rodar. */
export const NovoMundoDialog: React.FC<NovoMundoDialogProps> = ({
  modo,
  onChangeModo,
  populacao,
  mapaSeed,
  onChangePopulacao,
  onSortearMapa,
  params,
  onChangeParams,
  relatorio,
  onComecar,
  onAbrirMundos,
  onAbrirBiblioteca,
}) => {
  return (
    <div className="absolute left-1/2 top-1/2 z-20 max-h-[92%] w-[min(92vw,380px)] -translate-x-1/2 overflow-y-auto -translate-y-1/2 rounded-2xl border border-slate-700/80 bg-[#0B0F17]/92 p-5 shadow-2xl backdrop-blur">
      <h2 className="text-lg font-semibold text-slate-100">Novo mundo</h2>
      <p className="mt-0.5 text-xs text-slate-400">
        Sorteie o mapa, escolha quantos mobs começam nele e dê o play. Você é o Estado.
      </p>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {(
          [
            { v: 'estabelecido', t: 'Sociedade pronta', d: 'Casas, empresas e classes já existem.' },
            { v: 'sobrevivencia', t: 'Sobrevivência', d: 'Todos iguais, sem casa nem empresa: catam comida e constroem tudo.' },
          ] as { v: ModoJogo; t: string; d: string }[]
        ).map((o) => (
          <button
            key={o.v}
            type="button"
            onClick={() => onChangeModo(o.v)}
            className={`rounded-lg border p-2 text-left transition-colors ${
              modo === o.v ? 'border-sky-500/70 bg-sky-500/10' : 'border-slate-700/80 bg-[#121824] hover:border-slate-500'
            }`}
          >
            <div className={`text-xs font-semibold ${modo === o.v ? 'text-sky-300' : 'text-slate-200'}`}>{o.t}</div>
            <div className="mt-0.5 text-[10.5px] leading-snug text-slate-400">{o.d}</div>
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-between text-xs">
        <label htmlFor="pop-inicial" className="text-slate-300">
          Mobs iniciais
        </label>
        <span className="font-mono-tabular text-base font-semibold text-emerald-400">{populacao}</span>
      </div>
      <input
        id="pop-inicial"
        type="range"
        min={POPULACAO_INICIAL_MIN}
        max={POPULACAO_INICIAL_MAX}
        step={5}
        value={populacao}
        onChange={(e) => onChangePopulacao(Number(e.target.value))}
        className="econ-slider mt-1.5"
      />
      <div className="mt-1 flex justify-between text-[11px] text-slate-500 font-mono-tabular">
        <span>{POPULACAO_INICIAL_MIN}</span>
        <span>{POPULACAO_INICIAL_MAX}</span>
      </div>


      <details className="mt-4 rounded-lg border border-slate-700/80 bg-[#121824] p-2.5" open>
        <summary className="cursor-pointer text-xs font-semibold text-slate-200">Mapa e tamanho do mundo</summary>
        <div className="mt-2 grid grid-cols-2 gap-1.5">
          {(Object.keys(PRESETS_MAPA) as PresetMapa[]).map((k) => (
            <button
              key={k}
              type="button"
              title={PRESETS_MAPA[k].desc}
              onClick={() => onChangeParams({ preset: k })}
              className={`rounded-md border px-2 py-1.5 text-[11px] transition-colors ${
                params.preset === k ? 'border-sky-500/70 bg-sky-500/10 text-sky-300' : 'border-slate-700/80 text-slate-300 hover:border-slate-500'
              }`}
            >
              {PRESETS_MAPA[k].nome}
            </button>
          ))}
        </div>
        <p className="mt-1 text-[10.5px] text-slate-500">{PRESETS_MAPA[params.preset].desc}</p>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {(Object.keys(TAMANHOS_MUNDO) as TamanhoMundo[]).map((k) => (
            <button
              key={k}
              type="button"
              title={`${TAMANHOS_MUNDO[k].cols} x ${TAMANHOS_MUNDO[k].rows} células`}
              onClick={() => onChangeParams({ tamanho: k })}
              className={`rounded-md border px-1 py-1.5 text-[11px] transition-colors ${
                params.tamanho === k ? 'border-sky-500/70 bg-sky-500/10 text-sky-300' : 'border-slate-700/80 text-slate-300 hover:border-slate-500'
              }`}
            >
              {TAMANHOS_MUNDO[k].nome}
            </button>
          ))}
        </div>
        {(
          [
            { k: 'agua', t: 'Água' },
            { k: 'montanhas', t: 'Montanhas' },
            { k: 'florestas', t: 'Florestas' },
            { k: 'rios', t: 'Rios' },
          ] as { k: 'agua' | 'montanhas' | 'florestas' | 'rios'; t: string }[]
        ).map((c) => (
          <div key={c.k} className="mt-2">
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>{c.t}</span>
              <span className="font-mono-tabular">{Math.round(params[c.k] * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={params[c.k]}
              onChange={(e) => onChangeParams({ [c.k]: Number(e.target.value) })}
              className="econ-slider mt-1"
            />
          </div>
        ))}
        <label className="mt-2 flex items-center gap-2 text-[11px] text-slate-300">
          <input type="checkbox" checked={params.picos} onChange={(e) => onChangeParams({ picos: e.target.checked })} />
          Picos intransponíveis nas montanhas
        </label>
        <button
          type="button"
          onClick={() => onChangeParams({ ...PARAMS_PADRAO })}
          className="mt-2 text-[10.5px] text-slate-500 underline hover:text-slate-300"
        >
          Restaurar padrão
        </button>
        {relatorio && relatorio.avisos.length > 0 && (
          <ul className="mt-2 space-y-1 text-[10.5px] leading-snug text-amber-300/90">
            {relatorio.avisos.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        )}
        {relatorio && (
          <div className="mt-1 text-[10px] text-slate-500">
            {relatorio.cols}×{relatorio.rows} · {Math.round(relatorio.fracaoTerra * 100)}% terra · {relatorio.grama} células de grama
          </div>
        )}
      </details>

      <button
        type="button"
        onClick={onSortearMapa}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-slate-700/80 bg-[#121824] py-2 text-xs font-medium text-slate-200 transition-colors hover:border-sky-500/50"
      >
        <Dices className="h-4 w-4 text-sky-400" />
        <span>Sortear outro mapa</span>
        <span className="font-mono-tabular text-slate-500">#{mapaSeed}</span>
      </button>

      <button
        type="button"
        onClick={onComecar}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-sky-500 py-2.5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-400"
      >
        <Play className="h-4 w-4" />
        <span>Começar simulação</span>
      </button>

      <button
        type="button"
        onClick={onAbrirBiblioteca}
        className="mt-1 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-slate-400 transition-colors hover:text-slate-100"
      >
        <Library className="h-3.5 w-3.5" />
        <span>Biblioteca de mapas</span>
      </button>

      <button
        type="button"
        onClick={onAbrirMundos}
        className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg py-2 text-xs text-slate-400 transition-colors hover:text-slate-100"
      >
        <FolderOpen className="h-3.5 w-3.5" />
        <span>Abrir mundo salvo</span>
      </button>
    </div>
  );
};
