import React from 'react';
import { Zap } from 'lucide-react';
import {
  custoUsinaPublica,
  EstadoSimulacao,
  NOMES_SETOR_EMPRESA,
  recursosGoverno,
  SetorEmpresa,
} from '../engine/simulation';
import { moedaCurta } from '../utils/formato';
import { R } from '../regras';

interface EnergiaPanelProps {
  estado: EstadoSimulacao;
  onConstruirUsina: () => void;
  onChangeTeto: (teto: number) => void;
}

/** Rede elétrica: usinas, oferta e demanda, racionamento, preço e a usina pública do Estado. */
export const EnergiaPanel: React.FC<EnergiaPanelProps> = ({ estado, onConstruirUsina, onChangeTeto }) => {
  const usinas = estado.empresas.filter((e) => e.ativa && e.setor === 'usina');
  const en = estado.energia;
  const geradores = usinas.reduce((s, u) => s + (u.geradores ?? 1), 0);
  const operadores = usinas.reduce((s, u) => s + u.funcionariosIds.length + 1, 0);
  const custo = custoUsinaPublica(estado);
  const podeConstruir = recursosGoverno(estado) >= custo;
  const teto = estado.tetoEnergia ?? 0;
  const servido = (en?.servidoFrac ?? 0) * 100;
  const temPublica = usinas.some((u) => u.estatal);

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
        <Zap className="h-4 w-4 text-yellow-300" />
        Energia elétrica
      </div>
      {usinas.length === 0 ? (
        <p className="text-[11px] text-slate-400">
          A ilha ainda não tem luz. Um investidor rico monta uma usina termelétrica quando já existe fábrica para comprar
          energia, ou o Estado pode construir uma usina pública.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-2 text-[11px] font-mono-tabular">
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2">
              <div className="text-slate-400">Usinas</div>
              <div className="text-base font-semibold text-yellow-300">{usinas.length}</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2" title={`Cada gerador produz até ${R.energia.porGerador} por dia e precisa de um operador.`}>
              <div className="text-slate-400">Geradores</div>
              <div className="text-base font-semibold text-slate-100">{geradores}</div>
            </div>
            <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2" title="Quem trabalha nas usinas (o dono também opera).">
              <div className="text-slate-400">Operadores</div>
              <div className="text-base font-semibold text-slate-100">{operadores}</div>
            </div>
          </div>
          <div className="flex flex-col gap-1 text-[11px] font-mono-tabular text-slate-300">
            <div className="flex justify-between">
              <span>Demanda / capacidade (por dia)</span>
              <span>
                {(en?.demandaDia ?? 0).toFixed(1)} / {(en?.ofertaDia ?? 0).toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between" title="Abaixo de 100% há racionamento: o ganho das máquinas cai na mesma proporção.">
              <span>Demanda atendida</span>
              <span className={servido < 98 ? 'text-rose-300' : 'text-emerald-300'}>{servido.toFixed(0)}%</span>
            </div>
            <div className="flex justify-between">
              <span>Dias de racionamento (mês)</span>
              <span>{en?.diasRacionamentoUltimoMes ?? 0}</span>
            </div>
            <div className="flex justify-between">
              <span>Consumo: empresas · casas ({en?.casasLigadas ?? 0})</span>
              <span>
                {(en?.consumoEmpresasDia ?? 0).toFixed(1)} · {(en?.consumoCasasDia ?? 0).toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between" title="A usina queima minério: é mais um comprador para os garimpeiros.">
              <span>Minério queimado por dia</span>
              <span>{(en?.combustivelDia ?? 0).toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span>Preço da energia · faturamento (mês)</span>
              <span>
                ${(en?.precoUn ?? 0).toFixed(2)} · {moedaCurta(en?.receitaUltimoMes ?? 0)}
              </span>
            </div>
          </div>
          <div className="text-[11px] text-slate-500">
            Ganho com luz plena:{' '}
            {(Object.entries(R.setores.ganhoEnergia) as [SetorEmpresa, number][])
              .map(([s, g]) => `${NOMES_SETOR_EMPRESA[s].split(' ')[0]} +${Math.round(g * 100)}%`)
              .join(' · ')}
          </div>
        </>
      )}
      <div className="flex flex-col gap-1.5 border-t border-slate-800 pt-2">
        <div className="flex items-center justify-between text-[11px] text-slate-300">
          <span title="Teto baixo barateia a luz, mas a usina privada perde dinheiro e deixa de pôr gerador novo: vem o racionamento.">
            Teto do preço da energia
          </span>
          <span className="font-mono-tabular">{teto > 0 ? `$${teto.toFixed(2)}` : 'livre'}</span>
        </div>
        <input
          type="range"
          min={0}
          max={1.5}
          step={0.05}
          value={teto}
          onChange={(e) => onChangeTeto(Number(e.target.value))}
          className="econ-slider"
        />
        <button
          type="button"
          disabled={!podeConstruir || temPublica}
          onClick={onConstruirUsina}
          className="mt-1 rounded-lg border border-yellow-500/40 bg-yellow-500/10 px-3 py-1.5 text-xs font-medium text-yellow-200 hover:bg-yellow-500/20 disabled:cursor-not-allowed disabled:opacity-40"
          title="O Estado paga a obra com o caixa do governo. A usina pública vende energia a preço de custo."
        >
          {temPublica ? 'Usina pública já existe' : `Construir usina pública (${moedaCurta(custo)})`}
        </button>
        {!podeConstruir && !temPublica && (
          <span className="text-[11px] text-slate-500">O Estado não tem caixa nem espaço para emitir dívida ({moedaCurta(recursosGoverno(estado))} disponíveis).</span>
        )}
      </div>
    </section>
  );
};
