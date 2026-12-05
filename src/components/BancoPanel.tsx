import React from 'react';
import { Landmark, X } from 'lucide-react';
import { capacidadeEmprestimo, creditoCarros, EstadoSimulacao } from '../engine/simulation';

/**
 * Ficha da agência do banco (clicada no mapa ou na tabela de empresas): onde está o dinheiro.
 * O cofre guarda as reservas; o que foi emprestado está no caixa das empresas e com quem financiou carro.
 */
const moeda = (v: number) => `${v < 0 ? '-' : ''}$${Math.abs(Math.round(v)).toLocaleString('pt-BR')}`;
const pct = (v: number) => `${(v * 100).toFixed(2).replace('.', ',')}%`;

export const BancoPanel: React.FC<{ estado: EstadoSimulacao; onFechar: () => void }> = ({ estado, onFechar }) => {
  const cofre = estado.reservaBanco;
  const depositos = estado.depositosBanco || 0;
  const creditoEmpresas = estado.empresas.reduce((s, e) => s + (e.ativa ? e.dividaBanco : 0), 0);
  const creditoAuto = creditoCarros(estado);
  const credito = creditoEmpresas + creditoAuto;
  const patrimonio = cofre + credito - depositos;
  const livre = capacidadeEmprestimo(estado);
  const vivos = estado.cidadaos.filter((c) => c.vivo);
  const poupadores = vivos.filter((c) => (c.poupanca || 0) > 1).length;
  const devedoras = estado.empresas.filter((e) => e.ativa && e.dividaBanco > 1).length;
  const lastro = depositos > 0 ? cofre / depositos : 1;

  const Linha: React.FC<{ rotulo: string; valor: string; cor?: string; dica?: string }> = ({ rotulo, valor, cor, dica }) => (
    <div className="flex items-baseline justify-between gap-3" title={dica}>
      <span className="text-slate-400">{rotulo}</span>
      <span className={`tabular-nums ${cor ?? 'text-slate-100'}`}>{valor}</span>
    </div>
  );

  return (
    <div className="pointer-events-auto w-80 rounded-xl border border-slate-700 bg-slate-950/95 p-4 text-xs shadow-2xl backdrop-blur">
      <div className="mb-3 flex items-start gap-2">
        <Landmark className="mt-0.5 h-4 w-4 text-emerald-300" />
        <div className="flex-1">
          <div className="text-sm font-semibold text-slate-100">Banco da Ilha</div>
          <div className="text-[11px] text-slate-400">Agência e cofre · depósitos, poupança e crédito</div>
        </div>
        <button type="button" onClick={onFechar} className="text-slate-400 hover:text-slate-100" aria-label="Fechar">
          <X className="h-4 w-4" />
        </button>
      </div>

      {estado.bancoInsolvente && (
        <div className="mb-3 rounded-md border border-rose-700/60 bg-rose-950/50 px-2 py-1.5 text-rose-200">
          Banco quebrado: deve mais do que tem e não empresta até se recompor.
        </div>
      )}

      <div className="mb-1 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Onde está o dinheiro</div>
      <div className="space-y-1">
        <Linha rotulo="No cofre (dinheiro vivo)" valor={moeda(cofre)} cor="text-emerald-300" dica="Reservas: o dinheiro que está fisicamente no banco" />
        <Linha rotulo="Emprestado a empresas" valor={moeda(creditoEmpresas)} dica="Está no caixa das empresas; volta com juros nas parcelas" />
        <Linha rotulo="Emprestado para carros" valor={moeda(creditoAuto)} />
        <Linha rotulo="Devido aos depositantes" valor={moeda(depositos)} cor="text-amber-300" dica="Poupança das pessoas: o banco deve devolver quando sacarem" />
        <Linha
          rotulo="Patrimônio do banco"
          valor={moeda(patrimonio)}
          cor={patrimonio < 0 ? 'text-rose-300' : 'text-slate-100'}
          dica="Cofre + o que tem a receber − o que deve aos depositantes"
        />
      </div>

      <div className="mb-1 mt-3 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Operação</div>
      <div className="space-y-1">
        <Linha rotulo="Pode emprestar agora" valor={moeda(livre)} />
        <Linha
          rotulo="Cofre / depósitos"
          valor={pct(lastro).replace(/,\d+%$/, '%')}
          cor={lastro < 0.1 ? 'text-rose-300' : 'text-slate-100'}
          dica="Quanto dos depósitos o banco teria em dinheiro vivo se todos sacassem juntos"
        />
        <Linha rotulo="Selic" valor={`${estado.selicAnualPct.toFixed(2).replace('.', ',')}% ao ano`} />
        <Linha rotulo="Juro do empréstimo" valor={`${pct(estado.jurosEmprestimoMes)} ao mês`} />
        <Linha rotulo="Juro da poupança" valor={`${pct(estado.jurosPoupancaMes)} ao mês`} />
        <Linha rotulo="Clientes com poupança" valor={`${poupadores}`} />
        <Linha rotulo="Empresas devendo" valor={`${devedoras}`} />
      </div>

      <p className="mt-3 text-[11px] leading-snug text-slate-500">
        A poupança de cada pessoa é guardada aqui. Parte fica no cofre; o resto vira empréstimo para empresas e
        carros. Se todos sacarem juntos e o cofre não tiver o bastante, há corrida bancária.
      </p>
    </div>
  );
};
