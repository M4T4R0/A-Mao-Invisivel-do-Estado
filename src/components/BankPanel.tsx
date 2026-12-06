import React from 'react';
import { PiggyBank } from 'lucide-react';
import {
  EstadoSimulacao,
  capacidadeEmprestimo,
} from '../engine/simulation';
import { InfoTip } from './InfoTip';
import { R } from '../regras';

interface BankPanelProps {
  estado: EstadoSimulacao;
  onChangeAlavancagem: (alavancagem: number) => void;
}

const moeda = (v: number) => `$${v.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
const anual = (mes: number) => (Math.pow(1 + mes, 12) - 1) * 100;

/** Mercado bancário: alavancagem (controle do jogador) e juros de mercado (resultado da economia). */
export const BankPanel: React.FC<BankPanelProps> = ({ estado, onChangeAlavancagem }) => {
  const alav = estado.alavancagemBancos || 10;
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  const emMaos = vivos.reduce((s, c) => s + c.dinheiro, 0);
  const depositos = estado.depositosBanco || 0;
  const credito = estado.creditoBancarioTotal || 0;
  const livre = capacidadeEmprestimo(estado);
  const jurosEmp = estado.jurosEmprestimoMes || 0;
  const jurosPoup = estado.jurosPoupancaMes || 0;
  const corridaRecente = estado.dia - (estado.ultimoDiaCorridaBancaria ?? -999) < 30;

  const lucroOp = estado.lucroOperacionalBancoMes ?? 0;
  const jurosDep = estado.jurosDepositantesBancoMes ?? 0;
  const repassePct = Math.round(R.banco.poupanca.repasseLucroOperacional * 100);

  const linhas: [string, string, string?][] = [
    ['Depósitos (total)', moeda(depositos)],
    ['· Tesouro aplicado', moeda(estado.depositoTesouro || 0)],
    ['· Fundos de previdência privada', moeda(vivos.reduce((s, c) => s + (c.fundoPrevidencia || 0), 0))],
    ['Crédito às empresas', moeda(credito)],
    ['Dinheiro vivo no cofre', moeda(estado.reservaBanco), corridaRecente ? 'text-rose-400' : undefined],
    ['Fundo de reserva (0% a.m.)', moeda(estado.reservaExternaBanco ?? 0), 'text-sky-300'],
    ['Ainda pode emprestar', moeda(livre)],
    ['Lucro op. banco (mês)', `${lucroOp < 0 ? '-' : ''}${moeda(Math.abs(lucroOp))}`, lucroOp > 0 ? 'text-emerald-300' : lucroOp < 0 ? 'text-rose-300' : 'text-slate-400'],
    [`Repasse depositantes (${repassePct}%)`, moeda(jurosDep), jurosDep > 0 ? 'text-amber-300' : 'text-slate-400'],
    ['Dinheiro total (em mãos + banco)', moeda(emMaos + depositos)],
  ];

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center gap-2">
        <PiggyBank className="w-4 h-4 text-emerald-400 shrink-0" />
        <h3 className="text-sm font-medium text-slate-100">
          <InfoTip ajuda="bancos">Bancos & Juros</InfoTip>
        </h3>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-[#0B0F17] border border-slate-700/80 px-3 py-2">
          <div className="text-[11px] text-slate-400">Juro do empréstimo</div>
          <div className="font-mono-tabular text-sm font-semibold text-amber-300">
            {(jurosEmp * 100).toFixed(2)}% a.m.
          </div>
          <div className="font-mono-tabular text-[11px] text-slate-500">{anual(jurosEmp).toFixed(0)}% a.a.</div>
        </div>
        <div className="rounded-lg bg-[#0B0F17] border border-slate-700/80 px-3 py-2">
          <div className="text-[11px] text-slate-400">Juro da poupança</div>
          <div className="font-mono-tabular text-sm font-semibold text-emerald-300">
            {(jurosPoup * 100).toFixed(2)}% a.m.
          </div>
          <div className="font-mono-tabular text-[11px] text-slate-500">{anual(jurosPoup).toFixed(0)}% a.a.</div>
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <InfoTip ajuda="alavancagem" className="text-slate-300">
            Alavancagem máxima
          </InfoTip>
          <span className="font-mono-tabular text-slate-100">
            {alav}x <span className="text-slate-500">· reserva {(100 / alav).toFixed(alav >= 10 ? 0 : 1)}%</span>
          </span>
        </div>
        <input
          id="alavancagem-slider"
          type="range"
          min={R.banco.alavancagemMin}
          max={R.banco.alavancagemMax}
          step={1}
          value={alav}
          onChange={(e) => onChangeAlavancagem(Number(e.target.value))}
          className="econ-slider"
        />
        <div className="flex justify-between text-[11px] text-slate-500 font-mono-tabular">
          <span>1x (sem criar dinheiro)</span>
          <span>{R.banco.alavancagemMax}x</span>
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
      {corridaRecente && (
        <p className="text-[11px] text-rose-400">
          Corrida bancária: o cofre não tem dinheiro vivo para todos os saques.
        </p>
      )}
    </section>
  );
};
