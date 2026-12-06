import React from 'react';
import { Gauge } from 'lucide-react';
import {
  anualizarMes,
  EstadoSimulacao,
  inflacaoDoCopom,
  ModoCopom,
  RitmoMonetario,
} from '../engine/simulation';
import { InfoTip } from './InfoTip';
import { R } from '../regras';

interface BancoCentralPanelProps {
  estado: EstadoSimulacao;
  onChange: (campos: {
    modoCopom?: ModoCopom;
    selicAnualPct?: number;
    metaInflacaoPct?: number;
    ritmoMonetario?: RitmoMonetario;
    resgateBancario?: boolean;
  }) => void;
}

const MODOS: { valor: ModoCopom; label: string }[] = [
  { valor: 'automatico', label: 'Copom (meta)' },
  { valor: 'manual', label: 'Presidente' },
  { valor: 'livre', label: 'Juro livre' },
];

const RITMOS: { valor: RitmoMonetario; label: string }[] = [
  { valor: 'jogo', label: 'Rápido (jogo)' },
  { valor: 'realista', label: 'Realista' },
];

const pct = (v: number, casas = 1) => `${v.toFixed(casas).replace('.', ',')}%`;

/**
 * Régua da Selic não linear: os primeiros 60% do curso vão de 0 a 40% (faixa de país normal, passo 0,25);
 * o resto sobe exponencialmente até 1000% (faixa de hiperinflação).
 */
const CURSO = 1000;
const JOELHO = 600;
const SELIC_JOELHO = 40;
function selicDaPosicao(pos: number): number {
  if (pos <= JOELHO) return Math.round(((pos / JOELHO) * SELIC_JOELHO) * 4) / 4;
  const v = SELIC_JOELHO * Math.pow(R.banco.selicMaxPct / SELIC_JOELHO, (pos - JOELHO) / (CURSO - JOELHO));
  return Math.min(R.banco.selicMaxPct, v < 100 ? Math.round(v) : Math.round(v / 5) * 5);
}
function posicaoDaSelic(selic: number): number {
  if (selic <= SELIC_JOELHO) return (selic / SELIC_JOELHO) * JOELHO;
  return (
    JOELHO +
    ((CURSO - JOELHO) * Math.log(selic / SELIC_JOELHO)) / Math.log(R.banco.selicMaxPct / SELIC_JOELHO)
  );
}

/** Banco Central: taxa Selic e meta de inflação. */
export const BancoCentralPanel: React.FC<BancoCentralPanelProps> = ({ estado, onChange }) => {
  const modo = estado.modoCopom ?? 'livre';
  const selic = estado.selicAnualPct ?? 7.5;
  const meta = estado.metaInflacaoPct ?? 3;
  const ritmo = estado.ritmoMonetario ?? 'jogo';
  const ref = inflacaoDoCopom(estado);
  const inflacao = ref.valor;
  const temMedida = ref.medida;
  const intervaloCopom = ritmo === 'realista' ? 45 : 15;
  const faltaMedir =
    ritmo === 'realista'
      ? `${estado.precosMensais?.length ?? 0}/8 meses de dados`
      : `começa no dia 120`;
  const acimaDaMeta = temMedida && inflacao > meta + 1.5;
  const abaixoDaMeta = temMedida && inflacao < meta - 1.5;
  const juroReal = selic - inflacao;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Gauge className="w-4 h-4 text-sky-400 shrink-0" />
          <h3 className="text-sm font-medium text-slate-100">
            <InfoTip ajuda="bancoCentral">Banco Central & Selic</InfoTip>
          </h3>
        </div>
        <span className="font-mono-tabular text-xs text-slate-300">
          {modo === 'automatico'
            ? `próxima reunião em ${Math.max(0, intervaloCopom - (estado.dia - (estado.ultimoDiaCopom || 0)))}d`
            : modo === 'livre'
              ? 'juro livre (mercado)'
              : 'Selic fixada por você'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-[#0B0F17] border border-slate-700/80 px-3 py-2">
          <div className="text-[11px] text-slate-400">Selic</div>
          <div className="font-mono-tabular text-sm font-semibold text-sky-300">{pct(selic, 2)} a.a.</div>
          <div className="font-mono-tabular text-[11px] text-slate-500">
            juro real {temMedida ? pct(juroReal) : '—'}
          </div>
        </div>
        <div className="rounded-lg bg-[#0B0F17] border border-slate-700/80 px-3 py-2">
          <div className="text-[11px] text-slate-400">{ref.rotulo}</div>
          <div
            className={`font-mono-tabular text-sm font-semibold ${
              acimaDaMeta ? 'text-rose-400' : abaixoDaMeta ? 'text-amber-300' : 'text-emerald-300'
            }`}
          >
            {temMedida ? pct(inflacao) : 'medindo…'}
          </div>
          <div className="font-mono-tabular text-[11px] text-slate-500">
            {temMedida ? `meta ${pct(meta)}` : faltaMedir}
          </div>
        </div>
      </div>

      <div className="text-xs text-slate-300">
        <InfoTip ajuda="copom">Quem define a Selic</InfoTip>
      </div>
      <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
        {MODOS.map((m) => (
          <button
            key={m.valor}
            type="button"
            onClick={() => onChange({ modoCopom: m.valor })}
            className={`py-1.5 px-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              modo === m.valor ? 'bg-sky-400 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-slate-800/70'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Juro de mercado contra juro natural: a régua da teoria austríaca do ciclo */}
      {estado.juroNaturalMes !== undefined && (
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-slate-800 bg-[#0B0F17] p-2 text-xs">
          <div>
            <div className="text-[11px] text-slate-400">Juro do banco</div>
            <div className="font-mono-tabular font-semibold text-amber-300">
              {pct(anualizarMes(estado.jurosEmprestimoMes))}
            </div>
          </div>
          <div>
            <div className="text-[11px] text-slate-400">Juro natural (poupança)</div>
            <div className="font-mono-tabular font-semibold text-violet-300">{pct(anualizarMes(estado.juroNaturalMes))}</div>
          </div>
          <div className="col-span-2 text-[11px] text-slate-400">
            {estado.jurosEmprestimoMes < estado.juroNaturalMes - 0.002
              ? 'Crédito mais barato do que a poupança real justifica: obras longas parecem lucrativas e o boom é artificial.'
              : estado.jurosEmprestimoMes > estado.juroNaturalMes + 0.004
                ? 'Crédito mais caro do que o natural: menos investimento, a economia freia.'
                : 'Juro do banco perto do natural: o investimento cabe na poupança que existe.'}
          </div>
        </div>
      )}

      {modo === 'livre' ? (
        <div className="text-[11px] text-slate-400">
          Sem Banco Central fixando o preço do dinheiro: a Selic acompanha o juro natural, que nasce de quanto as pessoas
          poupam e de quanto as empresas querem emprestar. Agora: {pct(selic, 2)} a.a.
        </div>
      ) : modo === 'manual' ? (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <InfoTip ajuda="selic" className="text-slate-300">
              Taxa Selic (ao ano)
            </InfoTip>
            <span className="font-mono-tabular text-sky-300 font-semibold">{pct(selic, 2)}</span>
          </div>
          <input
            id="selic-slider"
            type="range"
            min={0}
            max={CURSO}
            step={1}
            value={Math.round(posicaoDaSelic(selic))}
            onChange={(e) => onChange({ selicAnualPct: selicDaPosicao(Number(e.target.value)) })}
            className="econ-slider"
          />
          <div className="relative h-4 text-[11px] text-slate-500 font-mono-tabular">
            <span className="absolute left-0">{R.banco.selicMinPct}%</span>
            <span className="absolute -translate-x-1/2" style={{ left: `${(JOELHO / CURSO) * 100}%` }}>
              {SELIC_JOELHO}%
            </span>
            <span className="absolute right-0">{R.banco.selicMaxPct}%</span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between text-xs">
            <InfoTip ajuda="metaInflacao" className="text-slate-300">
              Meta de inflação (ao ano)
            </InfoTip>
            <span className="font-mono-tabular text-emerald-300 font-semibold">{pct(meta)}</span>
          </div>
          <input
            id="meta-inflacao-slider"
            type="range"
            min={0}
            max={15}
            step={0.5}
            value={meta}
            onChange={(e) => onChange({ metaInflacaoPct: Number(e.target.value) })}
            className="econ-slider"
          />
          <div className="text-[11px] text-slate-400">
            {!temMedida
              ? ritmo === 'realista'
                ? 'O Copom começa a decidir quando tiver 8 meses de preços medidos.'
                : 'O Copom começa a decidir no dia 120, quando a economia já se acomodou.'
              : acimaDaMeta
                ? 'Inflação acima da meta: o Copom tende a subir a Selic.'
                : abaixoDaMeta
                  ? 'Inflação abaixo da meta: o Copom tende a cortar a Selic.'
                  : 'Inflação perto da meta: o Copom tende a manter a Selic.'}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-1.5 pt-1 border-t border-slate-800/80">
        <div className="text-xs text-slate-300">
          <InfoTip ajuda="ritmoMonetario">Velocidade dos efeitos</InfoTip>
        </div>
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
          {RITMOS.map((r) => (
            <button
              key={r.valor}
              type="button"
              onClick={() => onChange({ ritmoMonetario: r.valor })}
              className={`py-1.5 px-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                ritmo === r.valor ? 'bg-slate-200 text-slate-950 font-semibold' : 'text-slate-300 hover:bg-slate-800/70'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
        <div className="text-[11px] text-slate-500">
          {ritmo === 'realista'
            ? 'Copom a cada 45 dias, inflação de 12 meses e passos de até 1,5 ponto: a Selic leva meses para agir.'
            : 'Copom a cada 30 dias, inflação de curto prazo e passos de até 3 pontos: dá para ver o efeito em poucas semanas.'}
        </div>
      </div>

      <div className="flex flex-col gap-1.5 pt-1 border-t border-slate-800/80">
        <div className="text-xs text-slate-300">Se o banco quebrar</div>
        <div className="grid grid-cols-2 gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
          {[
            { v: false, l: 'Deixar quebrar' },
            { v: true, l: 'Resgatar (imprimir)' },
          ].map((o) => (
            <button
              key={o.l}
              type="button"
              onClick={() => onChange({ resgateBancario: o.v })}
              className={`py-1.5 px-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                (estado.resgateBancario ?? false) === o.v
                  ? o.v
                    ? 'bg-rose-400 text-slate-950 font-semibold'
                    : 'bg-slate-200 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-slate-800/70'
              }`}
            >
              {o.l}
            </button>
          ))}
        </div>
        <div className="text-[11px] text-slate-500">
          {estado.resgateBancario
            ? `O Banco Central cobre o rombo imprimindo dinheiro: ninguém perde a poupança, mas a base monetária cresce e as empresas ruins continuam recebendo crédito.${estado.totalResgatesBanco ? ` Já impresso em resgates: $${Math.round(estado.totalResgatesBanco)}.` : ''}`
            : `Banco quebrado é liquidado: os depositantes absorvem a perda e o crédito volta saneado.${estado.totalPerdasDepositantes ? ` Perdas dos depositantes até agora: $${Math.round(estado.totalPerdasDepositantes)}.` : ''}`}
        </div>
      </div>
    </section>
  );
};
