import React from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  EstadoSimulacao,
  criarEstatSeguradoraVazia,
  seguradoraAtivaDe,
} from '../engine/simulation';

interface SeguradoraPanelProps {
  estado: EstadoSimulacao;
}

const moeda = (v: number) => `$${Math.round(v).toLocaleString('pt-BR')}`;

/** Painel da Seguradora privada: reserva técnica, apólices, empresas salvas, risco e sinistralidade. */
export const SeguradoraPanel: React.FC<SeguradoraPanelProps> = ({ estado }) => {
  const seg = seguradoraAtivaDe(estado);
  const st = estado.seguradora ?? criarEstatSeguradoraVazia();
  const ativa = !!seg;
  const falida = !ativa && st.falida;
  const caixa = seg ? seg.caixa : 0;
  const fatorRisco = st.fatorRisco || 1;
  const apolicesEmp = ativa ? estado.empresas.filter((e) => e.ativa && e.seguroAtivo).length : 0;
  const apolicesCid = ativa ? estado.cidadaos.filter((c) => c.vivo && c.seguroAtivo).length : 0;
  const emSeguroDesemp = ativa
    ? estado.cidadaos.filter((c) => c.vivo && (c.seguroDesempregoDias ?? 0) > 0).length
    : 0;
  const iofPct = estado.fiscal?.avancado ? (estado.fiscal.iofSegurosPct ?? 0) : 0;

  const corRisco =
    fatorRisco >= 1.8
      ? 'text-rose-400'
      : fatorRisco >= 1.25
        ? 'text-amber-300'
        : 'text-emerald-300';

  const corSinistralidade =
    st.sinistralidadePct >= 100
      ? 'text-rose-400'
      : st.sinistralidadePct >= 70
        ? 'text-amber-300'
        : 'text-slate-200';

  const linhas: [string, string, string?][] = [
    ['Apólices ativas (total)', `${apolicesEmp + apolicesCid}`],
    ['· Empresas (insolvência)', `${apolicesEmp}`, apolicesEmp > 0 ? 'text-sky-300' : 'text-slate-400'],
    ['· Cidadãos (pessoal)', `${apolicesCid}`, apolicesCid > 0 ? 'text-teal-300' : 'text-slate-400'],
    ['Empresas salvas da falência', `${st.empresasSalvas}`, st.empresasSalvas > 0 ? 'text-emerald-300' : undefined],
    ['Sinistros · desemprego', `${st.sinistrosDesemprego}${emSeguroDesemp > 0 ? ` (${emSeguroDesemp} ativos)` : ''}`],
    ['Sinistros · saúde (Clínica)', `${st.sinistrosSaude ?? 0}`],
    ['Sinistros · residencial', `${st.sinistrosResidenciais}`],
    ['Sinistros · auxílio-família', `${st.sinistrosVida}`],
    ['Prêmios (último mês / total)', `${moeda(st.premiosMes)} / ${moeda(st.premiosTotal)}`],
    ['Indenizações (último mês / total)', `${moeda(st.indenizacoesMes)} / ${moeda(st.indenizacoesTotal)}`],
    ['Sinistralidade (mês)', `${st.sinistralidadePct.toFixed(0)}%`, corSinistralidade],
  ];

  if (iofPct > 0 || st.impostoSegurosMes > 0) {
    linhas.push([
      `IOF / Seguros (${iofPct.toFixed(1).replace('.', ',')}%)`,
      `${moeda(st.impostoSegurosMes)}/mês`,
      'text-amber-300',
    ]);
  }
  if (st.falenciasSeguradora > 0) {
    linhas.push(['Colapsos históricos', `${st.falenciasSeguradora}`, 'text-rose-400']);
  }

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {falida ? (
            <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <ShieldCheck className="w-4 h-4 text-teal-400 shrink-0" />
          )}
          <h3 className="text-sm font-medium text-slate-100">Seguradora</h3>
        </div>
        <span
          className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${
            ativa
              ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30'
              : falida
                ? 'bg-rose-500/15 text-rose-300 border border-rose-500/30'
                : 'bg-slate-800 text-slate-400 border border-slate-700'
          }`}
        >
          {ativa ? (seg?.estatal ? 'Estatal' : 'Ativa') : falida ? 'Falida' : 'Inexistente'}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-[#0B0F17] border border-slate-700/80 px-3 py-2">
          <div className="text-[11px] text-slate-400">Caixa (reserva)</div>
          <div className={`font-mono-tabular text-sm font-semibold ${ativa ? 'text-teal-300' : 'text-slate-500'}`}>
            {moeda(caixa)}
          </div>
          <div className="text-[11px] text-slate-500">
            {ativa ? `${seg!.funcionariosIds.length} func.` : 'sem operação'}
          </div>
        </div>
        <div className="rounded-lg bg-[#0B0F17] border border-slate-700/80 px-3 py-2">
          <div className="text-[11px] text-slate-400">Fator de risco</div>
          <div className={`font-mono-tabular text-sm font-semibold ${corRisco}`}>
            {fatorRisco.toFixed(2).replace('.', ',')}×
          </div>
          <div className="text-[11px] text-slate-500">
            {fatorRisco <= 1.05 ? 'período calmo' : fatorRisco >= 1.8 ? 'crise / caro' : 'prêmios ajustados'}
          </div>
        </div>
      </div>

      <dl className="flex flex-col gap-1 text-xs">
        {linhas.map(([rotulo, valor, cor]) => (
          <div key={rotulo} className="flex items-center justify-between gap-3">
            <dt className="text-slate-400">{rotulo}</dt>
            <dd className={`font-mono-tabular ${cor ?? 'text-slate-200'}`}>{valor}</dd>
          </div>
        ))}
      </dl>

      {falida ? (
        <p className="rounded-md border border-rose-800/60 bg-rose-950/40 px-2.5 py-1.5 text-[11px] text-rose-300">
          Colapso sistêmico: a seguradora faliu e cancelou todas as apólices. O prédio ficará fechado com tábuas até um novo empreendedor reabrir o setor.
        </p>
      ) : !ativa ? (
        <p className="text-[11px] text-slate-500">
          Surge organicamente quando a ilha já tem banco e um empreendedor reúne capital para a reserva inicial.
        </p>
      ) : (
        <p className="text-[11px] text-slate-500">
          Resgate empresarial de ~20 dias de custos (1× a cada 365 dias). Cobre saúde na Clínica Médica, desemprego, danos residenciais e auxílio-família; não cobre aposentadoria.
        </p>
      )}
    </section>
  );
};
