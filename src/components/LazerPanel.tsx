import React from 'react';
import { Music } from 'lucide-react';
import { EstadoSimulacao, lazerAtivos, PoliticaLazer } from '../engine/simulation';

interface LazerPanelProps {
  estado: EstadoSimulacao;
  onChange: (campos: { politicaLazer?: PoliticaLazer; impostoLazerPct?: number }) => void;
}

const POLITICAS: { v: PoliticaLazer; l: string; c: string }[] = [
  { v: 'livre', l: 'Livre', c: 'bg-slate-200 text-slate-950' },
  { v: 'subsidiado', l: 'Subsidiar 40%', c: 'bg-emerald-400 text-slate-950' },
  { v: 'proibido', l: 'Proibir', c: 'bg-rose-400 text-slate-950' },
];

const TEXTO: Record<PoliticaLazer, string> = {
  livre: 'Empreendedores abrem bares, teatros, jornais (venda ao público) e rádios (financiadas por anúncios das empresas). Quem não fecha a conta fecha as portas.',
  subsidiado: 'O Estado paga 40% do ingresso enquanto houver dinheiro no cofre; sem verba, o ingresso volta ao preço cheio. Mais gente se diverte, mas o gasto sai do Tesouro.',
  proibido: 'Tudo fecha. Ninguém recupera ânimo, e o povo fica cada vez mais sem graça.',
};

export const LazerPanel: React.FC<LazerPanelProps> = ({ estado, onChange }) => {
  const politica = estado.politicaLazer ?? 'livre';
  const imposto = estado.impostoLazerPct ?? 0;
  const ativos = lazerAtivos(estado);
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
        <Music className="h-4 w-4 text-pink-300" />
        Lazer e entretenimento
      </div>
      <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B0F17] border border-slate-800 rounded-lg">
        {POLITICAS.map((o) => (
          <button
            key={o.v}
            type="button"
            onClick={() => onChange({ politicaLazer: o.v })}
            className={`py-1.5 px-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
              politica === o.v ? `${o.c} font-semibold` : 'text-slate-300 hover:bg-slate-800/70'
            }`}
          >
            {o.l}
          </button>
        ))}
      </div>
      <div className="text-[11px] text-slate-500">{TEXTO[politica]}</div>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span title="Imposto extra sobre o ingresso, além do imposto normal de venda (o imposto do pecado).">Imposto extra sobre o lazer</span>
          <span className="font-mono-tabular text-slate-100">{imposto}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={200}
          step={5}
          value={imposto}
          onChange={(e) => onChange({ impostoLazerPct: Number(e.target.value) })}
          className="w-full accent-pink-400"
        />
      </div>
      <div className="text-[11px] text-slate-400 font-mono-tabular">
        {ativos.length} {ativos.length === 1 ? 'casa aberta' : 'casas abertas'} · arrecadado ${Math.round(estado.totalImpostoLazer ?? 0)} · subsídio pago ${Math.round(estado.totalSubsidioLazer ?? 0)}
      </div>
    </section>
  );
};
