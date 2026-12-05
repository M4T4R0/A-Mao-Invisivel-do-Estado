import React from 'react';
import { Ship } from 'lucide-react';
import { BemComerciavel, comercioDe, EstadoSimulacao, precoExportacao, precoImportacao } from '../engine/simulation';
import { moedaCurta } from '../utils/formato';

interface ComercioExteriorPanelProps {
  estado: EstadoSimulacao;
  onChangeTarifa: (pct: number) => void;
}

const NOMES: Record<BemComerciavel, string> = { graos: 'Grão', minerio: 'Minério', madeira: 'Madeira', bens: 'Bens' };

export const ComercioExteriorPanel: React.FC<ComercioExteriorPanelProps> = ({ estado, onChangeTarifa }) => {
  // leitura sem alterar o estado: comercioDe cria o registro só se ainda não existir
  const c = estado.comercio ?? comercioDe({ ...estado });
  const tarifa = estado.tarifaImportacaoPct ?? 10;
  const saldo = c.exportUltimoMes - c.importUltimoMes;
  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
        <Ship className="h-4 w-4 text-cyan-300" />
        Comércio exterior e câmbio
      </div>
      <div className="grid grid-cols-2 gap-2 text-[11px] font-mono-tabular">
        <div
          className="rounded-lg bg-[#0B0F17] border border-slate-800 p-2"
          title="Quanto da moeda da ilha vale 1 unidade da moeda mundial. Sobe quando a ilha imprime dinheiro (inflação) ou importa mais do que exporta."
        >
          <div className="text-slate-400">Câmbio</div>
          <div className="text-base font-semibold text-cyan-300">{c.cambio.toFixed(2)}</div>
        </div>
        <div
          className="rounded-lg bg-[#0B0F17] border border-slate-800 p-2"
          title="Exportações menos importações no último mês. Superávit traz dinheiro de fora e valoriza a moeda."
        >
          <div className="text-slate-400">Balança (mês)</div>
          <div className={`text-base font-semibold ${saldo >= 0 ? 'text-emerald-300' : 'text-rose-300'}`}>
            {saldo >= 0 ? '+' : ''}
            {moedaCurta(saldo)}
          </div>
        </div>
      </div>
      <div className="text-[11px] text-slate-400 font-mono-tabular">
        Exportou {moedaCurta(c.exportUltimoMes)} · Importou {moedaCurta(c.importUltimoMes)} · Tarifas {moedaCurta(c.tarifaUltimoMes)}
      </div>
      <table className="text-[11px] font-mono-tabular">
        <thead>
          <tr className="text-slate-500">
            <th className="text-left font-normal">Bem</th>
            <th className="text-right font-normal" title="Quanto o exportador recebe por unidade, já descontado o frete.">Exporta a</th>
            <th className="text-right font-normal" title="Quanto custa trazer 1 unidade de fora, com frete e tarifa.">Importa a</th>
            <th className="text-right font-normal">Saiu/Entrou</th>
          </tr>
        </thead>
        <tbody>
          {(['graos', 'minerio', 'madeira', 'bens'] as BemComerciavel[]).map((b) => (
            <tr key={b} className="text-slate-300">
              <td>{NOMES[b]}</td>
              <td className="text-right">${precoExportacao({ ...estado, comercio: c }, b).toFixed(2)}</td>
              <td className="text-right">${precoImportacao({ ...estado, comercio: c }, b).toFixed(2)}</td>
              <td className="text-right">
                {c.exportUnUltimoMes[b]}/{c.importUnUltimoMes[b]}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between text-xs text-slate-300">
          <span title="Imposto sobre o que entra de fora. Protege a fábrica local, mas encarece os bens para as famílias. Não vale para o que a ilha exporta.">
            Tarifa de importação
          </span>
          <span className="font-mono-tabular text-slate-100">{tarifa}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={200}
          step={5}
          value={tarifa}
          onChange={(e) => onChangeTarifa(Number(e.target.value))}
          className="w-full accent-cyan-400"
        />
      </div>
      <div className="text-[11px] text-slate-500">
        Com fome na ilha, a comida não é exportada. O porto movimenta mais carga a cada porto pesqueiro aberto.
      </div>
    </section>
  );
};
