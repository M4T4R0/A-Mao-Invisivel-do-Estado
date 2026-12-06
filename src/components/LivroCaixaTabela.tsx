import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Search } from 'lucide-react';
import type { LinhaLivroCaixa } from '../engine/simulation';
import { moedaCurta, pctCurto } from '../utils/formato';
import type { ModoTempo, PeriodoVelocidade } from './TimeControls';

/**
 * Aba "Livro Caixa" (somente leitura) dentro de "Mercado e comércio exterior".
 * Exibe uma linha por dia ou por pulso da simulação (dia, semana, mês ou ano),
 * com ordenação por coluna, filtro por dia, agrupamento opcional e linha de totais.
 */

type ModoAgrupamento = 'pulso' | '1' | '7' | '30' | '365';

interface LivroCaixaTabelaProps {
  registros: LinhaLivroCaixa[];
  periodo: PeriodoVelocidade;
  modoTempo: ModoTempo;
  diaAtual: number;
}

interface Coluna {
  id: string;
  rotulo: string;
  dica: string;
  /** Divisor vertical discreto para separar grupos lógicos de colunas. */
  divisoria?: boolean;
  /** Se o valor é fluxo (soma no rodapé) ou saldo/variação. */
  tipo: 'saldo' | 'pct' | 'fluxo';
  valor: (r: LinhaLivroCaixa) => number | null;
  cor?: (v: number | null) => string;
}

const OPCOES_AGRUPAMENTO: { valor: ModoAgrupamento; rotulo: string; dica: string }[] = [
  { valor: 'pulso', rotulo: 'Por pulso', dica: 'Mostra exatamente como cada pulso da simulação foi registrado' },
  { valor: '1', rotulo: 'Dia', dica: 'Visualização diária (pulsos maiores permanecem agrupados)' },
  { valor: '7', rotulo: 'Semana', dica: 'Agrupa registros em blocos de 7 dias' },
  { valor: '30', rotulo: 'Mês', dica: 'Agrupa registros em blocos de 30 dias' },
  { valor: '365', rotulo: 'Ano', dica: 'Agrupa registros em blocos de 365 dias' },
];

const moedaExata = (v: number) =>
  `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const formatarPct = (v: number | null) => {
  if (v === null || !Number.isFinite(v)) return '—';
  const sinal = v > 0.005 ? '+' : v < -0.005 ? '-' : '';
  return `${sinal}${pctCurto(Math.abs(v), 1)}`;
};

const corPct = (v: number | null) => {
  if (v === null || !Number.isFinite(v)) return 'text-slate-600';
  if (v > 0.05) return 'text-emerald-300';
  if (v < -0.05) return 'text-rose-300';
  return 'text-slate-400';
};

const corFluxo = (corAtiva: string) => (v: number | null) => {
  if (v === null || Math.abs(v) < 0.01) return 'text-slate-600';
  return v < 0 ? 'text-rose-300' : corAtiva;
};

const COLUNAS: Coluna[] = [
  // Bases monetárias
  {
    id: 'base',
    rotulo: 'Base',
    dica: 'Base monetária atual (dinheiroTotalEconomia) no fim do dia ou pulso',
    divisoria: true,
    tipo: 'saldo',
    valor: (r) => r.base,
    cor: () => 'text-sky-300',
  },
  {
    id: 'basePct',
    rotulo: 'Δ Base',
    dica: 'Variação percentual da base monetária atual no dia ou pulso',
    tipo: 'pct',
    valor: (r) => r.basePct,
    cor: corPct,
  },
  {
    id: 'baseCompleta',
    rotulo: 'Base compl.',
    dica: 'Base monetária completa (pessoas em mãos + poupança + caixa e saldoBanco das empresas + caixaGoverno + depositoTesouro)',
    tipo: 'saldo',
    valor: (r) => r.baseCompleta,
    cor: () => 'text-cyan-300',
  },
  {
    id: 'baseCompletaPct',
    rotulo: 'Δ Compl.',
    dica: 'Variação percentual da base monetária completa no dia ou pulso',
    tipo: 'pct',
    valor: (r) => r.baseCompletaPct,
    cor: corPct,
  },
  // Crédito e juros
  {
    id: 'creditoNovo',
    rotulo: 'Créd. novo',
    dica: 'Crédito novo liberado de reservaBanco (empresas, usina, carros, startups e obras, líquido de estornos imediatos)',
    divisoria: true,
    tipo: 'fluxo',
    valor: (r) => r.creditoNovo,
    cor: corFluxo('text-emerald-300'),
  },
  {
    id: 'amortizado',
    rotulo: 'Amortizado',
    dica: 'Principal efetivamente devolvido ao banco (parcelas, carros, liquidações, estatização e sobra de obra)',
    tipo: 'fluxo',
    valor: (r) => r.amortizado,
    cor: corFluxo('text-slate-200'),
  },
  {
    id: 'baixadoCalote',
    rotulo: 'Calote',
    dica: 'Dívida baixada por calote sem pagamento (falências, encerramentos e perda na retomada de carros)',
    tipo: 'fluxo',
    valor: (r) => r.baixadoCalote,
    cor: corFluxo('text-rose-300'),
  },
  {
    id: 'jurosCapitalizados',
    rotulo: 'Juros cap.',
    dica: 'Juros capitalizados nas dívidas bancárias das empresas (emp.dividaBanco += juros)',
    tipo: 'fluxo',
    valor: (r) => r.jurosCapitalizados,
    cor: corFluxo('text-amber-300'),
  },
  {
    id: 'jurosPagos',
    rotulo: 'Juros pagos',
    dica: 'Parcela dos juros capitalizados das empresas efetivamente paga no período',
    tipo: 'fluxo',
    valor: (r) => r.jurosPagos,
    cor: corFluxo('text-emerald-200'),
  },
  // Impressão de moeda
  {
    id: 'deficitMonetizado',
    rotulo: 'Déficit mon.',
    dica: 'Déficit público monetizado no orçamento mensal (moedaImpressaJurosMes)',
    divisoria: true,
    tipo: 'fluxo',
    valor: (r) => r.deficitMonetizado,
    cor: corFluxo('text-amber-300'),
  },
  {
    id: 'impressaManual',
    rotulo: 'Impr. manual',
    dica: 'Moeda impressa manualmente e distribuída nos canais do governo (exclui resgates bancários)',
    tipo: 'fluxo',
    valor: (r) => r.impressaManual,
    cor: corFluxo('text-orange-300'),
  },
  {
    id: 'resgateBanco',
    rotulo: 'Resgate BC',
    dica: 'Resgates bancários injetados no período (totalResgatesBanco)',
    tipo: 'fluxo',
    valor: (r) => r.resgateBanco,
    cor: corFluxo('text-rose-300'),
  },
  // Setor externo e demografia
  {
    id: 'exportacoes',
    rotulo: 'Exportações',
    dica: 'Total exportado no dia ou pulso',
    divisoria: true,
    tipo: 'fluxo',
    valor: (r) => r.exportacoes,
    cor: corFluxo('text-emerald-300'),
  },
  {
    id: 'importacoes',
    rotulo: 'Importações',
    dica: 'Total importado no dia ou pulso (líquido de tarifas e comissões locais)',
    tipo: 'fluxo',
    valor: (r) => r.importacoes,
    cor: corFluxo('text-rose-200'),
  },
  {
    id: 'jurosRecebidosBanco',
    rotulo: 'Juros rec.',
    dica: 'Total de juros de empréstimos (empresas + carros) recebidos em dinheiro pelo banco',
    divisoria: true,
    tipo: 'fluxo',
    valor: (r) => r.jurosRecebidosBanco ?? r.jurosPagos,
    cor: corFluxo('text-emerald-300'),
  },
  {
    id: 'lucroOperacionalBanco',
    rotulo: 'Lucro op.',
    dica: 'Lucro operacional mensal do banco (juros recebidos − baixas por calote); se <= 0, repasse aos depositantes é $0',
    tipo: 'fluxo',
    valor: (r) => r.lucroOperacionalBanco ?? (r.jurosRecebidosBanco ?? r.jurosPagos) - r.baixadoCalote,
    cor: corFluxo('text-teal-300'),
  },
  {
    id: 'jurosDepositantes',
    rotulo: 'Juros dep.',
    dica: 'Juros distribuídos aos depositantes (fração do lucro operacional debitada do caixa/patrimônio do banco, sem criar moeda)',
    tipo: 'fluxo',
    valor: (r) => r.jurosDepositantes ?? 0,
    cor: corFluxo('text-amber-300'),
  },
  {
    id: 'resgateReservaExterna',
    rotulo: 'Resg. ext.',
    dica: 'Valor transferido de reservaExternaBanco para reservaBanco (saques de poupança e empresas)',
    tipo: 'fluxo',
    valor: (r) => r.resgateReservaExterna,
    cor: corFluxo('text-violet-300'),
  },
  {
    id: 'imigrantes',
    rotulo: 'Imigrantes',
    dica: 'Dinheiro trazido por novos imigrantes (trava anti-extinção)',
    tipo: 'fluxo',
    valor: (r) => r.imigrantes,
    cor: corFluxo('text-sky-200'),
  },
  // Situação do banco no fim do período
  {
    id: 'patrimonioBanco',
    rotulo: 'Patr. banco',
    dica: 'Patrimônio do banco (patrimonioBancoDe) no fim do dia ou pulso',
    divisoria: true,
    tipo: 'saldo',
    valor: (r) => r.patrimonioBanco,
    cor: (v) => (v !== null && v < 0 ? 'text-rose-300' : 'text-slate-200'),
  },
  {
    id: 'capacidadeEmprestimo',
    rotulo: 'Cap. empr.',
    dica: 'Capacidade de empréstimo do banco (capacidadeEmprestimo) no fim do dia ou pulso',
    tipo: 'saldo',
    valor: (r) => r.capacidadeEmprestimo,
    cor: (v) => (v !== null && v <= 0 ? 'text-slate-500' : 'text-slate-200'),
  },
];

function descreverPulsoAtivo(periodo: PeriodoVelocidade, modoTempo: ModoTempo): string {
  if (periodo === 0) return 'Pausado (+1d registra 1 dia)';
  if (modoTempo === 'real') return 'Tempo real (1 dia/pulso)';
  if (periodo === 1) return 'Dia (1d/pulso)';
  if (periodo === 7) return 'Semana (7d/pulso)';
  if (periodo === 30) return 'Mês (30d/pulso)';
  return 'Ano (365d/pulso)';
}

function temMovimentacao(r: LinhaLivroCaixa): boolean {
  return (
    Math.abs(r.creditoNovo) >= 0.01 ||
    Math.abs(r.amortizado) >= 0.01 ||
    Math.abs(r.baixadoCalote) >= 0.01 ||
    Math.abs(r.jurosCapitalizados) >= 0.01 ||
    Math.abs(r.jurosPagos) >= 0.01 ||
    Math.abs(r.deficitMonetizado) >= 0.01 ||
    Math.abs(r.impressaManual) >= 0.01 ||
    Math.abs(r.resgateBanco) >= 0.01 ||
    Math.abs(r.exportacoes) >= 0.01 ||
    Math.abs(r.importacoes) >= 0.01 ||
    Math.abs(r.jurosRecebidosBanco ?? 0) >= 0.01 ||
    Math.abs(r.jurosDepositantes ?? 0) >= 0.01 ||
    Math.abs(r.resgateReservaExterna) >= 0.01 ||
    Math.abs(r.imigrantes) >= 0.01
  );
}

function agruparRegistros(
  registros: LinhaLivroCaixa[],
  modo: ModoAgrupamento
): { linhas: LinhaLivroCaixa[]; temPulsoMaior: boolean } {
  if (modo === 'pulso') return { linhas: registros, temPulsoMaior: false };
  const tamanho = Number(modo);
  let temPulsoMaior = false;

  if (tamanho === 1) {
    temPulsoMaior = registros.some((r) => r.dias > 1);
    return { linhas: registros, temPulsoMaior };
  }

  const ordenados = [...registros].sort((a, b) => a.diaInicio - b.diaInicio || a.diaFim - b.diaFim);
  const saida: LinhaLivroCaixa[] = [];
  let bucketAtual: number | null = null;
  let acumulado: LinhaLivroCaixa | null = null;

  const fechar = () => {
    if (!acumulado) return;
    acumulado.basePct =
      acumulado.baseAnt > 0 ? Number((((acumulado.base - acumulado.baseAnt) / acumulado.baseAnt) * 100).toFixed(2)) : null;
    acumulado.baseCompletaPct =
      acumulado.baseCompletaAnt > 0
        ? Number((((acumulado.baseCompleta - acumulado.baseCompletaAnt) / acumulado.baseCompletaAnt) * 100).toFixed(2))
        : null;
    saida.push(acumulado);
    acumulado = null;
    bucketAtual = null;
  };

  for (const r of ordenados) {
    if (r.dias > tamanho) {
      temPulsoMaior = true;
      fechar();
      saida.push(r);
      continue;
    }
    const bucket = Math.floor((r.diaFim - 1) / tamanho);
    if (acumulado && bucketAtual === bucket) {
      acumulado.diaFim = r.diaFim;
      acumulado.dias = acumulado.diaFim - acumulado.diaInicio + 1;
      acumulado.base = r.base;
      acumulado.baseCompleta = r.baseCompleta;
      acumulado.creditoNovo += r.creditoNovo;
      acumulado.amortizado += r.amortizado;
      acumulado.baixadoCalote += r.baixadoCalote;
      acumulado.jurosCapitalizados += r.jurosCapitalizados;
      acumulado.jurosPagos += r.jurosPagos;
      acumulado.deficitMonetizado += r.deficitMonetizado;
      acumulado.impressaManual += r.impressaManual;
      acumulado.resgateBanco += r.resgateBanco;
      acumulado.exportacoes += r.exportacoes;
      acumulado.importacoes += r.importacoes;
      acumulado.rendimentoExterno += r.rendimentoExterno;
      acumulado.jurosRecebidosBanco = (acumulado.jurosRecebidosBanco ?? 0) + (r.jurosRecebidosBanco ?? r.jurosPagos);
      acumulado.jurosDepositantes = (acumulado.jurosDepositantes ?? 0) + (r.jurosDepositantes ?? 0);
      acumulado.lucroOperacionalBanco = (acumulado.jurosRecebidosBanco ?? 0) - acumulado.baixadoCalote;
      acumulado.resgateReservaExterna += r.resgateReservaExterna;
      acumulado.imigrantes += r.imigrantes;
      acumulado.patrimonioBanco = r.patrimonioBanco;
      acumulado.capacidadeEmprestimo = r.capacidadeEmprestimo;
    } else {
      fechar();
      bucketAtual = bucket;
      const jRecInit = r.jurosRecebidosBanco ?? r.jurosPagos;
      acumulado = {
        ...r,
        jurosRecebidosBanco: jRecInit,
        jurosDepositantes: r.jurosDepositantes ?? 0,
        lucroOperacionalBanco: r.lucroOperacionalBanco ?? jRecInit - r.baixadoCalote,
      };
    }
  }
  fechar();

  return { linhas: saida, temPulsoMaior };
}

function rotuloPeriodo(r: LinhaLivroCaixa): string {
  return r.diaInicio === r.diaFim ? `Dia ${r.diaFim}` : `Dias ${r.diaInicio}–${r.diaFim}`;
}

function correspondeBusca(r: LinhaLivroCaixa, termo: string): boolean {
  const q = termo.trim().toLowerCase();
  if (!q) return true;
  // Permite buscar por um número de dia dentro do intervalo (ex.: "30") ou faixa (ex.: "1-7")
  const num = Number(q.replace(/^dia\s*/i, ''));
  if (Number.isInteger(num) && num > 0) {
    return num >= r.diaInicio && num <= r.diaFim;
  }
  const texto = `${rotuloPeriodo(r)} ${r.diaInicio}-${r.diaFim} ${r.dias}d`.toLowerCase();
  return texto.includes(q);
}

export const LivroCaixaTabela: React.FC<LivroCaixaTabelaProps> = ({
  registros,
  periodo,
  modoTempo,
  diaAtual,
}) => {
  const [agrupamento, setAgrupamento] = useState<ModoAgrupamento>('pulso');
  const [busca, setBusca] = useState('');
  const [soMovimentacao, setSoMovimentacao] = useState(false);
  const [ordem, setOrdem] = useState<{ col: string; desc: boolean }>({ col: 'periodo', desc: true });
  const [limite, setLimite] = useState<number>(100);

  const alternar = (id: string) =>
    setOrdem((o) => (o.col === id ? { col: id, desc: !o.desc } : { col: id, desc: true }));

  const { linhas: agrupadas, temPulsoMaior } = useMemo(
    () => agruparRegistros(registros, agrupamento),
    [registros, agrupamento]
  );

  const filtradas = useMemo(() => {
    return agrupadas.filter((r) => {
      if (soMovimentacao && !temMovimentacao(r)) return false;
      return correspondeBusca(r, busca);
    });
  }, [agrupadas, soMovimentacao, busca]);

  const ordenadas = useMemo(() => {
    const colObj = COLUNAS.find((c) => c.id === ordem.col);
    const dir = ordem.desc ? -1 : 1;
    return [...filtradas].sort((a, b) => {
      if (!colObj) {
        return (a.diaFim - b.diaFim || a.diaInicio - b.diaInicio) * dir;
      }
      const va = colObj.valor(a);
      const vb = colObj.valor(b);
      if (va === null && vb === null) return b.diaFim - a.diaFim;
      if (va === null) return 1;
      if (vb === null) return -1;
      if (va === vb) return b.diaFim - a.diaFim;
      return (va - vb) * dir;
    });
  }, [filtradas, ordem]);

  const visiveis = useMemo(
    () => (limite === 0 || ordenadas.length <= limite ? ordenadas : ordenadas.slice(0, limite)),
    [ordenadas, limite]
  );

  // Resumo (totais de fluxo e variação líquida das bases) sobre todas as linhas filtradas
  const totais = useMemo(() => {
    if (filtradas.length === 0) return null;
    let primeiro = filtradas[0];
    let ultimo = filtradas[0];
    let creditoNovo = 0;
    let amortizado = 0;
    let baixadoCalote = 0;
    let jurosCapitalizados = 0;
    let jurosPagos = 0;
    let deficitMonetizado = 0;
    let impressaManual = 0;
    let resgateBanco = 0;
    let exportacoes = 0;
    let importacoes = 0;
    let rendimentoExterno = 0;
    let jurosRecebidosBanco = 0;
    let jurosDepositantes = 0;
    let resgateReservaExterna = 0;
    let imigrantes = 0;
    let diasTotal = 0;

    for (const r of filtradas) {
      if (r.diaInicio < primeiro.diaInicio) primeiro = r;
      if (r.diaFim > ultimo.diaFim) ultimo = r;
      diasTotal += r.dias;
      creditoNovo += r.creditoNovo;
      amortizado += r.amortizado;
      baixadoCalote += r.baixadoCalote;
      jurosCapitalizados += r.jurosCapitalizados;
      jurosPagos += r.jurosPagos;
      deficitMonetizado += r.deficitMonetizado;
      impressaManual += r.impressaManual;
      resgateBanco += r.resgateBanco;
      exportacoes += r.exportacoes;
      importacoes += r.importacoes;
      rendimentoExterno += r.rendimentoExterno;
      jurosRecebidosBanco += r.jurosRecebidosBanco ?? r.jurosPagos;
      jurosDepositantes += r.jurosDepositantes ?? 0;
      resgateReservaExterna += r.resgateReservaExterna;
      imigrantes += r.imigrantes;
    }

    const basePct = primeiro.baseAnt > 0 ? ((ultimo.base - primeiro.baseAnt) / primeiro.baseAnt) * 100 : null;
    const baseCompletaPct =
      primeiro.baseCompletaAnt > 0
        ? ((ultimo.baseCompleta - primeiro.baseCompletaAnt) / primeiro.baseCompletaAnt) * 100
        : null;

    const resumo: LinhaLivroCaixa = {
      diaInicio: primeiro.diaInicio,
      diaFim: ultimo.diaFim,
      dias: diasTotal,
      baseAnt: primeiro.baseAnt,
      base: ultimo.base,
      basePct,
      baseCompletaAnt: primeiro.baseCompletaAnt,
      baseCompleta: ultimo.baseCompleta,
      baseCompletaPct,
      creditoNovo,
      amortizado,
      baixadoCalote,
      jurosCapitalizados,
      jurosPagos,
      deficitMonetizado,
      impressaManual,
      resgateBanco,
      exportacoes,
      importacoes,
      rendimentoExterno,
      jurosRecebidosBanco,
      jurosDepositantes,
      lucroOperacionalBanco: jurosRecebidosBanco - baixadoCalote,
      resgateReservaExterna,
      imigrantes,
      patrimonioBanco: ultimo.patrimonioBanco,
      capacidadeEmprestimo: ultimo.capacidadeEmprestimo,
    };
    return resumo;
  }, [filtradas]);

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-slate-800 bg-[#0d131f] p-3">
      {/* Barra de filtros e agrupamento */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 rounded-md border border-slate-800 bg-slate-900/90 px-2.5 py-1.5 text-slate-400">
            <Search className="h-3.5 w-3.5" />
            <input
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar dia (ex.: 30 ou 1-7)..."
              className="w-48 bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
            />
          </label>

          <div
            className="inline-flex overflow-hidden rounded-md border border-slate-800 bg-slate-900/80"
            role="group"
            aria-label="Agrupamento do livro caixa"
          >
            {OPCOES_AGRUPAMENTO.map((op) => {
              const ativo = agrupamento === op.valor;
              return (
                <button
                  key={op.valor}
                  type="button"
                  title={op.dica}
                  onClick={() => setAgrupamento(op.valor)}
                  className={`border-r border-slate-800 px-2.5 py-1.5 font-medium transition-colors last:border-r-0 ${
                    ativo
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'
                  }`}
                >
                  {op.rotulo}
                </button>
              );
            })}
          </div>

          <label className="flex cursor-pointer items-center gap-1.5 text-slate-300">
            <input
              type="checkbox"
              checked={soMovimentacao}
              onChange={(e) => setSoMovimentacao(e.target.checked)}
            />
            Só com movimentação
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
          <span>
            Pulso ativo: <strong className="font-medium text-cyan-300">{descreverPulsoAtivo(periodo, modoTempo)}</strong>
          </span>
          {ordenadas.length > 100 && (
            <label className="flex items-center gap-1">
              <span>Exibir:</span>
              <select
                value={limite}
                onChange={(e) => setLimite(Number(e.target.value))}
                className="rounded border border-slate-700 bg-slate-900 px-1.5 py-0.5 text-slate-200 outline-none"
              >
                <option value={100}>100</option>
                <option value={250}>250</option>
                <option value={0}>Todos ({ordenadas.length})</option>
              </select>
            </label>
          )}
        </div>
      </div>

      {/* Tabela rolável com cabeçalho, primeira coluna e totais fixos */}
      <div className="max-h-[65vh] overflow-auto rounded-lg border border-slate-800">
        <table className="w-full border-collapse text-xs">
          <thead className="text-slate-400">
            <tr>
              <th className="sticky left-0 top-0 z-[4] h-8 whitespace-nowrap border-b border-slate-800 bg-slate-900 px-2.5 py-0 text-left font-semibold">
                <button
                  type="button"
                  title="Dia ou intervalo de dias do pulso (clique para inverter a ordem)"
                  onClick={() => alternar('periodo')}
                  className={`inline-flex items-center gap-0.5 hover:text-slate-100 ${
                    ordem.col === 'periodo' ? 'text-slate-100' : ''
                  }`}
                >
                  Período
                  {ordem.col === 'periodo' &&
                    (ordem.desc ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />)}
                </button>
              </th>
              {COLUNAS.map((k) => {
                const ativo = ordem.col === k.id;
                return (
                  <th
                    key={k.id}
                    className={`sticky top-0 z-[2] h-8 whitespace-nowrap border-b border-slate-800 bg-slate-900 px-2 py-0 text-right font-semibold ${
                      k.divisoria ? 'border-l border-slate-800' : ''
                    }`}
                  >
                    <button
                      type="button"
                      title={k.dica}
                      onClick={() => alternar(k.id)}
                      className={`inline-flex items-center gap-0.5 hover:text-slate-100 ${ativo ? 'text-slate-100' : ''}`}
                    >
                      {k.rotulo}
                      {ativo && (ordem.desc ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />)}
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>

          <tbody>
            {visiveis.map((r, i) => {
              const ehFechamentoMensal = r.dias === 1 && r.diaFim % 30 === 0;
              return (
                <tr
                  key={`${r.diaInicio}-${r.diaFim}`}
                  className={`h-7 ${
                    ehFechamentoMensal
                      ? 'bg-cyan-950/30'
                      : i % 2 === 0
                        ? 'bg-[#0B0F17]'
                        : 'bg-[#111826]'
                  } hover:bg-[#1a2436]`}
                >
                  <td
                    className="sticky left-0 z-[1] whitespace-nowrap bg-inherit px-2.5 py-0 font-medium text-slate-200 tabular-nums"
                    title={
                      r.dias === 1
                        ? ehFechamentoMensal
                          ? `Dia ${r.diaFim} (fechamento mensal)`
                          : `Dia ${r.diaFim}`
                        : `Pulso de ${r.dias} dias (do dia ${r.diaInicio} ao dia ${r.diaFim})`
                    }
                  >
                    <span>{rotuloPeriodo(r)}</span>
                    {r.dias > 1 && <span className="ml-1.5 text-[10px] font-normal text-slate-500">{r.dias}d</span>}
                    {ehFechamentoMensal && (
                      <span className="ml-1.5 text-[10px] font-normal text-cyan-400">mês</span>
                    )}
                  </td>
                  {COLUNAS.map((k) => {
                    const v = k.valor(r);
                    const cor = k.cor ? k.cor(v) : 'text-slate-200';
                    let texto = '—';
                    let dica: string | undefined;
                    if (v !== null && Number.isFinite(v)) {
                      if (k.tipo === 'pct') {
                        texto = formatarPct(v);
                        dica = `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
                      } else if (k.tipo === 'fluxo') {
                        texto = Math.abs(v) < 0.01 ? '—' : moedaCurta(v, 0);
                        dica = moedaExata(v);
                      } else {
                        texto = moedaCurta(v, 0);
                        dica = moedaExata(v);
                      }
                    }
                    return (
                      <td
                        key={k.id}
                        title={dica}
                        className={`whitespace-nowrap px-2 py-0 text-right tabular-nums ${
                          k.divisoria ? 'border-l border-slate-800/70' : ''
                        } ${cor}`}
                      >
                        {texto}
                      </td>
                    );
                  })}
                </tr>
              );
            })}

            {visiveis.length === 0 && (
              <tr>
                <td colSpan={COLUNAS.length + 1} className="px-3 py-8 text-center text-slate-500">
                  {diaAtual === 0 || registros.length === 0
                    ? 'Avance a simulação para registrar o livro caixa a cada dia ou pulso.'
                    : 'Nenhum registro encontrado para o filtro atual.'}
                </td>
              </tr>
            )}
          </tbody>

          {totais && (
            <tfoot>
              <tr className="h-8 border-t border-slate-700 bg-slate-900 font-semibold text-slate-100">
                <td
                  className="sticky bottom-0 left-0 z-[4] whitespace-nowrap border-t border-slate-700 bg-slate-900 px-2.5 py-0 text-left tabular-nums"
                  title={`Soma dos fluxos e variação das bases de ${rotuloPeriodo(totais)} (${totais.dias} dias no total)`}
                >
                  Total ({totais.dias}d)
                </td>
                {COLUNAS.map((k) => {
                  const v = k.valor(totais);
                  const cor = k.cor ? k.cor(v) : 'text-slate-100';
                  let texto = '—';
                  let dica: string | undefined;
                  if (v !== null && Number.isFinite(v)) {
                    if (k.tipo === 'pct') {
                      texto = formatarPct(v);
                      dica = `Variação líquida no período filtrado: ${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
                    } else if (k.tipo === 'fluxo') {
                      texto = Math.abs(v) < 0.01 ? '—' : moedaCurta(v, 0);
                      dica = `Soma no período filtrado: ${moedaExata(v)}`;
                    } else {
                      texto = moedaCurta(v, 0);
                      dica = `Valor no fim do período filtrado (dia ${totais.diaFim}): ${moedaExata(v)}`;
                    }
                  }
                  return (
                    <td
                      key={k.id}
                      title={dica}
                      className={`sticky bottom-0 z-[2] whitespace-nowrap border-t border-slate-700 bg-slate-900 px-2 py-0 text-right tabular-nums ${
                        k.divisoria ? 'border-l border-slate-800' : ''
                      } ${cor}`}
                    >
                      {texto}
                    </td>
                  );
                })}
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      {/* Rodapé explicativo */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
        <span>
          {visiveis.length < ordenadas.length
            ? `Mostrando ${visiveis.length} de ${ordenadas.length} linhas`
            : `${ordenadas.length} ${ordenadas.length === 1 ? 'linha' : 'linhas'}`}{' '}
          ({registros.length} {registros.length === 1 ? 'pulso salvo' : 'pulsos salvos'}, máx. 500) · passe o mouse sobre
          cabeçalhos e valores para ver detalhes · somente leitura
        </span>
        {temPulsoMaior && (
          <span className="text-amber-400/90">
            Pulsos gravados com intervalo maior que o agrupamento escolhido permanecem no tamanho original.
          </span>
        )}
      </div>
    </div>
  );
};
