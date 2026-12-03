import React from 'react';
import { ModoProgramaSocial, OrcamentoMensal } from '../engine/simulation';

interface PublicFinancePanelProps {
  orcamento: OrcamentoMensal;
  dividaPublica: number;
  caixaGoverno: number;
  arrecadacaoUltimoMes: number;
  dinheiroCirculacao: number;
  aliquotaImposto: number;
  politicosVivos: number;
  servidoresVivos: number;
  beneficiariosAtivos: number;
  aposentadosVivos: number;
  modoProgramaSocial: ModoProgramaSocial;
}

const fmtMoney = (val: number) =>
  `$${val.toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;

export const PublicFinancePanel: React.FC<PublicFinancePanelProps> = ({
  orcamento,
  dividaPublica,
  caixaGoverno,
  arrecadacaoUltimoMes,
  dinheiroCirculacao,
  aliquotaImposto,
  politicosVivos,
  servidoresVivos,
  beneficiariosAtivos,
  aposentadosVivos,
  modoProgramaSocial,
}) => {
  const tetoDivida =
    arrecadacaoUltimoMes > 0
      ? Math.max(1500, arrecadacaoUltimoMes * 10)
      : Math.max(3000, dinheiroCirculacao * 0.5);

  const totalBasePct = Math.max(1, orcamento.totalGastos);
  const usoTetoPct = Math.min(100, Math.round((dividaPublica / Math.max(1, tetoDivida)) * 100));

  const rubricas = [
    {
      ordem: '1º',
      titulo: 'Classe Política (Representação)',
      detalhe: `${orcamento.numPoliticos} eleito(s) · ${fmtMoney(orcamento.salarioPoliticoMes)}/mês`,
      valor: orcamento.gastoPoliticos,
      cor: 'bg-rose-400',
    },
    {
      ordem: '1º',
      titulo: 'Folha de Servidores Públicos',
      detalhe: `${orcamento.numServidores} servidor(es) · ${fmtMoney(orcamento.salarioServidorMes)}/mês`,
      valor: orcamento.gastoServidores,
      cor: 'bg-sky-400',
    },
    {
      ordem: '2º',
      titulo:
        modoProgramaSocial === 'rbu'
          ? 'Renda Básica Universal'
          : modoProgramaSocial === 'focalizado'
            ? 'Programa Focalizado (Base)'
            : 'Programas Sociais',
      detalhe: `${orcamento.beneficiariosSociais} beneficiário(s) · ${fmtMoney(orcamento.valorBeneficioMes)}/mês`,
      valor: orcamento.gastoProgramasSociais,
      cor: 'bg-amber-400',
    },
    {
      ordem: '2º',
      titulo: 'Previdência (+65 anos)',
      detalhe: `${orcamento.beneficiariosPrevidencia} aposentado(s) no ciclo`,
      valor: orcamento.gastoPrevidencia,
      cor: 'bg-violet-400',
    },
    {
      ordem: '3º',
      titulo: 'Saúde Pública',
      detalhe: 'Expectativa de vida e redução de mortalidade',
      valor: orcamento.gastoSaude,
      cor: 'bg-emerald-400',
    },
    {
      ordem: '3º',
      titulo: 'Educação Pública',
      detalhe: 'Habilidade de jovens (<16a) e mobilidade social',
      valor: orcamento.gastoEducacao,
      cor: 'bg-cyan-400',
    },
    {
      ordem: '3º',
      titulo: 'Infraestrutura',
      detalhe: 'Produtividade das empresas e pavimentação',
      valor: orcamento.gastoInfraestrutura,
      cor: 'bg-indigo-400',
    },
    {
      ordem: 'Juros',
      titulo: 'Rolagem de Juros da Dívida (6%/mês)',
      detalhe:
        orcamento.moedaImpressaJurosMes > 0
          ? `Monetizado acima do teto 10x: +${fmtMoney(orcamento.moedaImpressaJurosMes)}`
          : 'Coberto por receita ou emissão dentro do teto 10x',
      valor: orcamento.jurosDivida,
      cor: 'bg-orange-400',
    },
  ];

  return (
    <section
      id="financas-publicas"
      aria-label="Painel de Finanças Públicas"
      className="bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden"
    >
      <div className="px-5 py-3.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-100">
            Finanças Públicas & Orçamento do Estado
          </h2>
          <p className="text-xs text-slate-400">
            Destinação prioritária dos impostos: 1º Políticos & Servidores · 2º Sociais & Previdência · 3º Saúde, Educação & Infraestrutura
          </p>
        </div>
        <div className="text-xs text-slate-300 font-mono-tabular">
          {orcamento.diaReferencia > 0
            ? `Último fechamento: Dia ${orcamento.diaReferencia} · Alíquota: ${aliquotaImposto}% · Caixa: ${fmtMoney(caixaGoverno)}`
            : `Estado de Natureza (sem ciclo fiscal fechado) · Caixa: ${fmtMoney(caixaGoverno)}`}
        </div>
      </div>

      {/* 6-Column Fiscal KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-6 border-b border-slate-800/80 divide-y lg:divide-y-0 lg:divide-x divide-slate-800/80">
        <div className="px-5 py-3.5">
          <div className="text-xs text-slate-400">Arrecadação (Mês)</div>
          <div className="mt-1 text-xl font-semibold font-mono-tabular text-sky-400">
            {fmtMoney(orcamento.arrecadacao)}
          </div>
          <div className="text-[11px] text-slate-400 font-mono-tabular">
            Caixa Tesouro: {fmtMoney(caixaGoverno)}
          </div>
        </div>

        <div className="px-5 py-3.5">
          <div className="text-xs text-slate-400">Gastos Totais (Mês)</div>
          <div className="mt-1 text-xl font-semibold font-mono-tabular text-slate-100">
            {fmtMoney(orcamento.totalGastos)}
          </div>
          <div className="text-[11px] text-slate-400 font-mono-tabular">
            Folha + Sociais + Serviços + Juros
          </div>
        </div>

        <div className="px-5 py-3.5">
          <div className="text-xs text-slate-400">Resultado Mensal</div>
          <div
            className={`mt-1 text-xl font-semibold font-mono-tabular ${
              orcamento.saldo > 0
                ? 'text-emerald-400'
                : orcamento.saldo < 0
                  ? 'text-rose-400'
                  : 'text-slate-300'
            }`}
          >
            {orcamento.saldo > 0
              ? `+${fmtMoney(orcamento.saldo)}`
              : orcamento.saldo < 0
                ? `-${fmtMoney(Math.abs(orcamento.saldo))}`
                : '$0'}
          </div>
          <div className="text-[11px] text-slate-400 font-mono-tabular">
            {orcamento.saldo > 0
              ? 'Superávit primário/nominal'
              : orcamento.saldo < 0
                ? `Déficit · +${fmtMoney(orcamento.dividaEmitidaMes)} títulos`
                : 'Orçamento equilibrado'}
          </div>
        </div>

        <div className="px-5 py-3.5">
          <div className="text-xs text-slate-400">Dívida & Juros (6%)</div>
          <div className="mt-1 text-xl font-semibold font-mono-tabular text-rose-400">
            {fmtMoney(dividaPublica)}
          </div>
          <div className="text-[11px] text-slate-400 font-mono-tabular">
            Juros: {fmtMoney(orcamento.jurosDivida)} · Teto 10x: {usoTetoPct}%
          </div>
        </div>

        <div className="px-5 py-3.5">
          <div className="text-xs text-slate-400">Quadro Público Atual</div>
          <div className="mt-1 text-xl font-semibold font-mono-tabular text-amber-300">
            {politicosVivos + servidoresVivos}{' '}
            <span className="text-xs font-normal text-slate-400">agentes</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono-tabular">
            {politicosVivos} Político(s) · {servidoresVivos} Servidor(es)
          </div>
        </div>

        <div className="px-5 py-3.5">
          <div className="text-xs text-slate-400">Benefícios Pagos</div>
          <div className="mt-1 text-xl font-semibold font-mono-tabular text-emerald-400">
            {beneficiariosAtivos + aposentadosVivos}{' '}
            <span className="text-xs font-normal text-slate-400">cidadãos</span>
          </div>
          <div className="text-[11px] text-slate-400 font-mono-tabular">
            {beneficiariosAtivos} Sociais · {aposentadosVivos} Aposentados
          </div>
        </div>
      </div>

      {/* Itemized Priority Budget Breakdown */}
      <div className="p-5 flex flex-col gap-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {rubricas.map((item) => {
            const pct =
              orcamento.totalGastos > 0
                ? Math.min(100, Math.round((item.valor / totalBasePct) * 100))
                : 0;
            return (
              <div
                key={item.titulo}
                className="px-3.5 py-3 rounded-lg bg-[#0B0F17] border border-slate-800/80 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono-tabular text-slate-400">
                    {item.ordem}
                  </span>
                  <span className="text-xs font-semibold font-mono-tabular text-slate-100">
                    {fmtMoney(item.valor)}
                  </span>
                </div>
                <div className="text-xs font-medium text-slate-200 truncate" title={item.titulo}>
                  {item.titulo}
                </div>
                <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${item.cor} transition-all`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-400 font-mono-tabular">
                  <span className="truncate" title={item.detalhe}>
                    {item.detalhe}
                  </span>
                  <span className="shrink-0">{pct}%</span>
                </div>
              </div>
            );
          })}
        </div>

        {orcamento.moedaImpressaJurosMes > 0 && (
          <div className="px-4 py-2.5 rounded-lg bg-rose-950/30 border border-rose-500/30 text-xs text-rose-200 flex flex-wrap items-center justify-between gap-2">
            <span>
              Teto de dívida pública (10x arrecadação: {fmtMoney(tetoDivida)}) atingido no último ciclo. O Tesouro monetizou o déficit/juros automaticamente, gerando pressão inflacionária.
            </span>
            <span className="font-mono-tabular font-semibold text-amber-300">
              +{fmtMoney(orcamento.moedaImpressaJurosMes)} emitidos
            </span>
          </div>
        )}
      </div>
    </section>
  );
};
