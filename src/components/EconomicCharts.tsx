import React, { useEffect, useRef } from 'react';
import Chart from 'chart.js/auto';
import { PontoHistorico } from '../engine/simulation';

interface EconomicChartsProps {
  historico: PontoHistorico[];
  congelamentoAtivo: boolean;
  precoTeto: number;
}

export const EconomicCharts: React.FC<EconomicChartsProps> = ({
  historico,
  congelamentoAtivo,
  precoTeto,
}) => {
  const inflationCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const socialCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const wealthCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const mobilityCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const monetaryCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const capitalCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const inflationChartRef = useRef<Chart | null>(null);
  const socialChartRef = useRef<Chart | null>(null);
  const wealthChartRef = useRef<Chart | null>(null);
  const mobilityChartRef = useRef<Chart | null>(null);
  const monetaryChartRef = useRef<Chart | null>(null);
  const capitalChartRef = useRef<Chart | null>(null);

  useEffect(() => {
    const infCanvas = inflationCanvasRef.current;
    const socCanvas = socialCanvasRef.current;
    const wltCanvas = wealthCanvasRef.current;
    const mobCanvas = mobilityCanvasRef.current;
    const monCanvas = monetaryCanvasRef.current;
    const capCanvas = capitalCanvasRef.current;
    if (!infCanvas || !socCanvas || !wltCanvas || !mobCanvas || !monCanvas || !capCanvas) return;

    Chart.defaults.color = '#94A3B8';
    Chart.defaults.font.family = '"Plus Jakarta Sans", sans-serif';

    const commonTooltip = {
      backgroundColor: '#0B0F17',
      borderColor: '#334155',
      borderWidth: 1,
    };

    inflationChartRef.current = new Chart(infCanvas, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Prateleira / Varejo (Elo 3)',
            data: [],
            borderColor: '#38BDF8',
            backgroundColor: 'rgba(56, 189, 248, 0.12)',
            borderWidth: 2,
            pointRadius: 0,
            fill: true,
            tension: 0.25,
          },
          {
            label: 'Atacado / Padaria (Elo 2)',
            data: [],
            borderColor: '#F59E0B',
            borderDash: [4, 3],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
            tension: 0.25,
          },
          {
            label: 'Grãos / Primário (Elo 1)',
            data: [],
            borderColor: '#10B981',
            borderDash: [2, 3],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
            tension: 0.25,
          },
          {
            label: 'Teto Legal (Congelamento)',
            data: [],
            borderColor: '#F43F5E',
            borderDash: [5, 5],
            borderWidth: 1.5,
            pointRadius: 0,
            fill: false,
            hidden: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { boxWidth: 12, usePointStyle: true, padding: 12 } },
          tooltip: commonTooltip,
        },
        scales: {
          x: { grid: { color: 'rgba(148, 163, 184, 0.08)' }, ticks: { maxTicksLimit: 8 } },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(148, 163, 184, 0.08)' },
            ticks: { callback: (v) => `$${Number(v).toFixed(0)}` },
          },
        },
      },
    });

    socialChartRef.current = new Chart(socCanvas, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'População Viva',
            data: [],
            borderColor: '#10B981',
            borderWidth: 2,
            pointRadius: 0,
            yAxisID: 'y',
            tension: 0.2,
          },
          {
            label: 'Mortes por Fome',
            data: [],
            borderColor: '#F43F5E',
            borderWidth: 2,
            pointRadius: 0,
            yAxisID: 'y',
            tension: 0.2,
          },
          {
            label: 'Dinheiro Circulação ($)',
            data: [],
            borderColor: '#F59E0B',
            borderWidth: 2,
            pointRadius: 0,
            yAxisID: 'y1',
            tension: 0.2,
          },
          {
            label: 'Dívida Pública ($)',
            data: [],
            borderColor: '#A78BFA',
            borderDash: [4, 4],
            borderWidth: 2,
            pointRadius: 0,
            yAxisID: 'y1',
            tension: 0.2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { boxWidth: 12, usePointStyle: true, padding: 10 } },
          tooltip: commonTooltip,
        },
        scales: {
          x: { grid: { color: 'rgba(148, 163, 184, 0.08)' }, ticks: { maxTicksLimit: 8 } },
          y: {
            type: 'linear',
            position: 'left',
            beginAtZero: true,
            title: { display: true, text: 'Cidadãos', color: '#94A3B8' },
            grid: { color: 'rgba(148, 163, 184, 0.08)' },
          },
          y1: {
            type: 'linear',
            position: 'right',
            beginAtZero: true,
            title: { display: true, text: 'Valor ($)', color: '#94A3B8' },
            grid: { drawOnChartArea: false },
          },
        },
      },
    });

    wealthChartRef.current = new Chart(wltCanvas, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Magnatas (Top 1%)',
            data: [],
            borderColor: '#FACC15',
            backgroundColor: 'rgba(250, 204, 21, 0.10)',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
          },
          {
            label: 'Elite (Top 10%)',
            data: [],
            borderColor: '#38BDF8',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
          },
          {
            label: 'Média Alta (10%)',
            data: [],
            borderColor: '#A78BFA',
            borderWidth: 1.5,
            pointRadius: 0,
            tension: 0.25,
          },
          {
            label: 'Trabalhadora (40%)',
            data: [],
            borderColor: '#10B981',
            borderWidth: 1.5,
            pointRadius: 0,
            tension: 0.25,
          },
          {
            label: 'Base da Pirâmide (40%)',
            data: [],
            borderColor: '#94A3B8',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { boxWidth: 10, usePointStyle: true, padding: 10 } },
          tooltip: commonTooltip,
        },
        scales: {
          x: { grid: { color: 'rgba(148, 163, 184, 0.08)' }, ticks: { maxTicksLimit: 8 } },
          y: {
            beginAtZero: true,
            max: 100,
            grid: { color: 'rgba(148, 163, 184, 0.08)' },
            ticks: { callback: (v) => `${v}%` },
          },
        },
      },
    });

    mobilityChartRef.current = new Chart(mobCanvas, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Subiram de Tier (Ciclo)',
            data: [],
            borderColor: '#10B981',
            backgroundColor: 'rgba(16, 185, 129, 0.1)',
            borderWidth: 2,
            pointRadius: 0,
            yAxisID: 'y',
            tension: 0.2,
          },
          {
            label: 'Caíram de Tier (Ciclo)',
            data: [],
            borderColor: '#F43F5E',
            borderWidth: 2,
            pointRadius: 0,
            yAxisID: 'y',
            tension: 0.2,
          },
          {
            label: 'Empresas Ativas',
            data: [],
            borderColor: '#F59E0B',
            borderWidth: 2,
            pointRadius: 0,
            yAxisID: 'y1',
            tension: 0.2,
          },
          {
            label: 'Falências Acumuladas',
            data: [],
            borderColor: '#94A3B8',
            borderDash: [4, 4],
            borderWidth: 1.5,
            pointRadius: 0,
            yAxisID: 'y1',
            tension: 0.2,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { boxWidth: 10, usePointStyle: true, padding: 10 } },
          tooltip: commonTooltip,
        },
        scales: {
          x: { grid: { color: 'rgba(148, 163, 184, 0.08)' }, ticks: { maxTicksLimit: 8 } },
          y: {
            type: 'linear',
            position: 'left',
            beginAtZero: true,
            title: { display: true, text: 'Mobilidade', color: '#94A3B8' },
            grid: { color: 'rgba(148, 163, 184, 0.08)' },
          },
          y1: {
            type: 'linear',
            position: 'right',
            beginAtZero: true,
            title: { display: true, text: 'Empresas', color: '#94A3B8' },
            grid: { drawOnChartArea: false },
          },
        },
      },
    });

    monetaryChartRef.current = new Chart(monCanvas, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Selic (% a.a.)',
            data: [],
            borderColor: '#38BDF8',
            borderWidth: 2,
            pointRadius: 0,
            stepped: true,
          },
          {
            label: 'Inflação anual (%)',
            data: [],
            borderColor: '#F43F5E',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
          },
          {
            label: 'Meta de inflação (%)',
            data: [],
            borderColor: '#10B981',
            borderDash: [5, 5],
            borderWidth: 1.5,
            pointRadius: 0,
          },
          {
            label: 'Juro do empréstimo (% a.a.)',
            data: [],
            borderColor: '#F59E0B',
            borderDash: [2, 3],
            borderWidth: 1.5,
            pointRadius: 0,
            tension: 0.25,
          },
          {
            label: 'Juro natural (% a.a.)',
            data: [],
            borderColor: '#A78BFA',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.3,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { boxWidth: 10, usePointStyle: true, padding: 10 } },
          tooltip: commonTooltip,
        },
        scales: {
          x: { grid: { color: 'rgba(148, 163, 184, 0.08)' }, ticks: { maxTicksLimit: 8 } },
          y: {
            grid: { color: 'rgba(148, 163, 184, 0.08)' },
            ticks: { callback: (v) => `${v}%` },
          },
        },
      },
    });

    capitalChartRef.current = new Chart(capCanvas, {
      type: 'line',
      data: {
        labels: [],
        datasets: [
          {
            label: 'Capital instalado ($)',
            data: [],
            borderColor: '#38BDF8',
            backgroundColor: 'rgba(56, 189, 248, 0.12)',
            fill: true,
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
          },
          {
            label: 'Dinheiro em obras andando ($)',
            data: [],
            borderColor: '#F59E0B',
            borderWidth: 2,
            pointRadius: 0,
            tension: 0.25,
          },
          {
            label: 'Malinvestimento acumulado ($)',
            data: [],
            borderColor: '#F43F5E',
            borderWidth: 2,
            pointRadius: 0,
            stepped: true,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { labels: { boxWidth: 10, usePointStyle: true, padding: 10 } },
          tooltip: commonTooltip,
        },
        scales: {
          x: { grid: { color: 'rgba(148, 163, 184, 0.08)' }, ticks: { maxTicksLimit: 8 } },
          y: { beginAtZero: true, grid: { color: 'rgba(148, 163, 184, 0.08)' }, ticks: { callback: (v) => `$${v}` } },
        },
      },
    });

    return () => {
      capitalChartRef.current?.destroy();
      monetaryChartRef.current?.destroy();
      inflationChartRef.current?.destroy();
      socialChartRef.current?.destroy();
      wealthChartRef.current?.destroy();
      mobilityChartRef.current?.destroy();
    };
  }, []);

  useEffect(() => {
    const labels = historico.map((p) => `Dia ${p.dia}`);

    const infChart = inflationChartRef.current;
    if (infChart) {
      infChart.data.labels = labels;
      infChart.data.datasets[0].data = historico.map((p) => p.precoMedio);
      infChart.data.datasets[1].data = historico.map((p) => p.precoAtacado);
      infChart.data.datasets[2].data = historico.map((p) => p.precoGraos);
      infChart.data.datasets[3].data = historico.map(() => precoTeto);
      infChart.data.datasets[3].hidden = !congelamentoAtivo;
      infChart.update('none');
    }

    const socChart = socialChartRef.current;
    if (socChart) {
      socChart.data.labels = labels;
      socChart.data.datasets[0].data = historico.map((p) => p.populacao);
      socChart.data.datasets[1].data = historico.map((p) => p.mortesAcumuladas);
      socChart.data.datasets[2].data = historico.map((p) => p.dinheiroCirculacao);
      socChart.data.datasets[3].data = historico.map((p) => p.dividaPublica);
      socChart.update('none');
    }

    const wltChart = wealthChartRef.current;
    if (wltChart) {
      wltChart.data.labels = labels;
      wltChart.data.datasets[0].data = historico.map((p) => p.pctRiquezaTop1);
      wltChart.data.datasets[1].data = historico.map((p) => p.pctRiquezaTop10);
      wltChart.data.datasets[2].data = historico.map((p) => p.pctRiquezaMediaAlta);
      wltChart.data.datasets[3].data = historico.map((p) => p.pctRiquezaTrabalhadora);
      wltChart.data.datasets[4].data = historico.map((p) => p.pctRiquezaBase);
      wltChart.update('none');
    }

    const mobChart = mobilityChartRef.current;
    if (mobChart) {
      mobChart.data.labels = labels;
      mobChart.data.datasets[0].data = historico.map((p) => p.subiramTier);
      mobChart.data.datasets[1].data = historico.map((p) => p.cairamTier);
      mobChart.data.datasets[2].data = historico.map((p) => p.empresasAtivas);
      mobChart.data.datasets[3].data = historico.map((p) => p.falenciasAcumuladas);
      mobChart.update('none');
    }

    const monChart = monetaryChartRef.current;
    if (monChart) {
      monChart.data.labels = labels;
      monChart.data.datasets[0].data = historico.map((p) => p.selicAnualPct ?? null);
      monChart.data.datasets[1].data = historico.map((p) => p.inflacao12mPct ?? null);
      monChart.data.datasets[2].data = historico.map((p) => p.metaInflacaoPct ?? null);
      monChart.data.datasets[3].data = historico.map((p) => p.jurosEmprestimoAnualPct ?? null);
      monChart.data.datasets[4].data = historico.map((p) => p.juroNaturalAnualPct ?? null);
      monChart.update('none');
    }

    const capChart = capitalChartRef.current;
    if (capChart) {
      capChart.data.labels = labels;
      capChart.data.datasets[0].data = historico.map((p) => p.capitalInstalado ?? null);
      capChart.data.datasets[1].data = historico.map((p) => p.capitalEmObra ?? null);
      capChart.data.datasets[2].data = historico.map((p) => p.malinvestimento ?? null);
      capChart.update('none');
    }
  }, [historico, congelamentoAtivo, precoTeto]);

  const ultimo = historico[historico.length - 1];

  return (
    <div id="graficos" className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800/80 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              1. Inflação e Efeito Cascata nos 3 Elos
            </h3>
            <p className="text-xs text-slate-400">
              Prateleira nas lojas (Elo 3) vs. Atacado/Padaria (Elo 2) vs. Grãos (Elo 1)
            </p>
          </div>
          <div className="font-mono-tabular text-sm font-semibold text-sky-400 whitespace-nowrap">
            ${ultimo?.precoMedio.toFixed(2) ?? '0.00'}
          </div>
        </div>
        <div className="p-4 h-72">
          <canvas ref={inflationCanvasRef} />
        </div>
      </div>

      <div className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800/80 flex items-center justify-between gap-4">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              2. Indicadores Sociais e Monetários
            </h3>
            <p className="text-xs text-slate-400">
              População viva, mortes por fome, circulação monetária vs. dívida pública
            </p>
          </div>
          <div className="font-mono-tabular text-xs text-slate-400 whitespace-nowrap">
            {ultimo?.populacao ?? 0} vivos
          </div>
        </div>
        <div className="p-4 h-72">
          <canvas ref={socialCanvasRef} />
        </div>
      </div>

      <div className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              3. Distribuição de Riqueza (Pirâmide Social)
            </h3>
            <p className="text-xs text-slate-400">
              Percentual do patrimônio total concentrado por Tier a cada 30 dias
            </p>
          </div>
          <div className="font-mono-tabular text-xs text-slate-300 whitespace-nowrap">
            1%: <span className="text-amber-300">{ultimo?.pctRiquezaTop1 ?? 0}%</span> · Base:{' '}
            <span className="text-slate-400">{ultimo?.pctRiquezaBase ?? 0}%</span>
          </div>
        </div>
        <div className="p-4 h-72">
          <canvas ref={wealthCanvasRef} />
        </div>
      </div>

      <div className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-100">
              4. Mobilidade Social e Empresas
            </h3>
            <p className="text-xs text-slate-400">
              Cidadãos que subiram ou caíram de Tier, empresas ativas e falências
            </p>
          </div>
          <div className="font-mono-tabular text-xs text-slate-300 whitespace-nowrap">
            Ativas: <span className="text-amber-400">{ultimo?.empresasAtivas ?? 0}</span> · Falências:{' '}
            <span className="text-rose-400">{ultimo?.falenciasAcumuladas ?? 0}</span>
          </div>
        </div>
        <div className="p-4 h-72">
          <canvas ref={mobilityCanvasRef} />
        </div>
      </div>

      <div className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden lg:col-span-2">
        <div className="px-5 py-3.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-100">5. Selic, Inflação, Juro de Mercado e Juro Natural</h3>
            <p className="text-xs text-slate-400">
              Juro do empréstimo (laranja) abaixo do juro natural (roxo) = crédito barato demais: sinal de boom artificial
            </p>
          </div>
          <div className="font-mono-tabular text-xs text-slate-300 whitespace-nowrap">
            Selic: <span className="text-sky-300">{(ultimo?.selicAnualPct ?? 0).toFixed(2)}%</span> · Inflação:{' '}
            <span className="text-rose-400">{(ultimo?.inflacao12mPct ?? 0).toFixed(1)}%</span>
          </div>
        </div>
        <div className="p-4 h-72">
          <canvas ref={monetaryCanvasRef} />
        </div>
      </div>

      <div className="flex flex-col bg-[#121824] border border-slate-800/80 rounded-xl overflow-hidden lg:col-span-2">
        <div className="px-5 py-3.5 border-b border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-slate-100">6. Estrutura de Capital e Ciclo</h3>
            <p className="text-xs text-slate-400">
              Bens de capital prontos, dinheiro preso em obras e o que se perdeu em obras abandonadas
            </p>
          </div>
          <div className="font-mono-tabular text-xs text-slate-300 whitespace-nowrap">
            Capital: <span className="text-sky-300">${ultimo?.capitalInstalado ?? 0}</span> · Malinvestimento:{' '}
            <span className="text-rose-400">${ultimo?.malinvestimento ?? 0}</span>
          </div>
        </div>
        <div className="p-4 h-72">
          <canvas ref={capitalCanvasRef} />
        </div>
      </div>
    </div>
  );
};
