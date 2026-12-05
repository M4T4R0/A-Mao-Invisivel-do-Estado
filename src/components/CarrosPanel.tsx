import React from 'react';
import { Car } from 'lucide-react';
import { EstadoSimulacao } from '../engine/simulation';
import { moedaCurta } from '../utils/formato';
import { R } from '../regras';

interface CarrosPanelProps {
  estado: EstadoSimulacao;
  onChangeImposto: (pct: number) => void;
}

/** Carros das famílias: frota, financiamento, combustível, postos e o imposto sobre combustível. */
export const CarrosPanel: React.FC<CarrosPanelProps> = ({ estado, onChangeImposto }) => {
  const ca = estado.carros;
  const postos = estado.empresas.filter((e) => e.ativa && e.setor === 'posto');
  const frentistas = postos.reduce((s, p) => s + p.funcionariosIds.length + 1, 0);
  const imposto = estado.impostoCombustivelPct ?? R.comercioExterior.impostoCombustivelPadrao;
  const viagens = ca?.viagensUltimoMes ?? 0;
  const hPe = viagens > 0 ? (ca?.horasPeUltimoMes ?? 0) / viagens : 0;
  const hCarro = viagens > 0 ? (ca?.horasCarroUltimoMes ?? 0) / viagens : 0;
  const adultos = estado.cidadaos.filter((c) => c.vivo && c.idadeDias >= 18 * 365).length;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
        <Car className="h-4 w-4 text-sky-300" />
        Carros e combustível
      </div>
      <div className="grid grid-cols-3 gap-2 text-[11px] font-mono-tabular">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2" title="Carros das famílias rodando hoje na ilha.">
          <div className="text-slate-400">Carros</div>
          <div className="text-base font-semibold text-sky-300">{ca?.frota ?? 0}</div>
          <div className="text-[10px] text-slate-500">{adultos > 0 ? `${(((ca?.frota ?? 0) / adultos) * 100).toFixed(0)}% dos adultos` : ''}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2" title="Postos de combustível (também fazem a manutenção dos carros).">
          <div className="text-slate-400">Postos</div>
          <div className="text-base font-semibold text-slate-100">{postos.length}</div>
          <div className="text-[10px] text-slate-500">{frentistas} frentista{frentistas === 1 ? '' : 's'}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2" title="Carros comprados com financiamento do banco (36 parcelas).">
          <div className="text-slate-400">Financiados</div>
          <div className="text-base font-semibold text-slate-100">{ca?.financiados ?? 0}</div>
          <div className="text-[10px] text-slate-500">{moedaCurta(ca?.saldoFinanciado ?? 0)} devidos</div>
        </div>
      </div>
      {(ca?.frota ?? 0) === 0 && (
        <p className="text-[11px] text-slate-400">
          Ninguém tem carro ainda. Compra quem mora longe do trabalho e ganha o bastante para que a hora poupada valha
          mais que o custo do carro (cerca de {moedaCurta(R.transporte.carro.custoRef)}, à vista ou financiado), ou quem é muito rico.
        </p>
      )}
      <div className="flex flex-col gap-1 text-[11px] font-mono-tabular text-slate-300">
        <div className="flex justify-between">
          <span>Vendidos no mês · vindos de fora</span>
          <span>
            {ca?.compradosUltimoMes ?? 0} · {ca?.importadosUltimoMes ?? 0}
          </span>
        </div>
        <div className="flex justify-between" title="Sem fábrica, o carro é importado e o dinheiro sai da ilha. Com fábrica, ela monta o carro com a própria produção.">
          <span>Fábrica da ilha monta os carros</span>
          <span>{estado.empresas.some((e) => e.ativa && e.setor === 'fabrica') ? 'sim' : 'não (importados)'}</span>
        </div>
        <div className="flex justify-between">
          <span>Ida e volta de carro por dia</span>
          <span>{(viagens / 30).toFixed(1)}</span>
        </div>
        <div className="flex justify-between" title="Tempo de ida e volta: a pé contra de carro, para quem dirige.">
          <span>Trajeto a pé → de carro</span>
          <span>
            {hPe.toFixed(1)} h → {hCarro.toFixed(1)} h
          </span>
        </div>
        <div className="flex justify-between">
          <span>Galão · gasto com combustível (mês)</span>
          <span>
            ${(ca?.precoCombustivel ?? 0).toFixed(2)} · {moedaCurta(ca?.gastoCombustivelUltimoMes ?? 0)}
          </span>
        </div>
        <div className="flex justify-between" title="Sem posto, o combustível é comprado no porto, mais caro.">
          <span>Abastecidas sem posto (mês)</span>
          <span>{ca?.semPostoUltimoMes ?? 0}</span>
        </div>
        <div className="flex justify-between">
          <span>Atrasados · retomados pelo banco (mês)</span>
          <span>
            {ca?.inadimplentes ?? 0} · {ca?.retomadosUltimoMes ?? 0}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Imposto arrecadado (mês)</span>
          <span>{moedaCurta(ca?.impostoUltimoMes ?? 0)}</span>
        </div>
      </div>
      <div className="flex flex-col gap-1.5 border-t border-slate-800 pt-2">
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <span title="Sobre o preço do combustível importado. Mais imposto arrecada mais, encarece o carro e empurra gente para o ônibus.">
            Imposto sobre combustível
          </span>
          <span className="font-mono-tabular">{imposto.toFixed(0)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={150}
          step={5}
          value={imposto}
          onChange={(e) => onChangeImposto(Number(e.target.value))}
          className="econ-slider"
        />
      </div>
    </section>
  );
};
