import React from 'react';
import { Bus, Truck } from 'lucide-react';
import { custoLinhaOnibusPublica, recursosGoverno, EstadoSimulacao, fracaoAsfalto, tarifaOnibus, velocidadeCaminhao } from '../engine/simulation';
import { moedaCurta } from '../utils/formato';
import { R } from '../regras';

interface FretePanelProps {
  estado: EstadoSimulacao;
  onToggle: (ligado: boolean) => void;
  onCriarLinhaPublica: () => void;
  onTarifaPublica: (pct: number) => void;
  /** Estado do botão Deslocamento (o estado da simulação só recebe no próximo dia). */
  deslocLigado?: boolean;
}

/** Frete: transportadoras, caminhões, motoristas e quanto da carga ainda vai a pé. */
export const FretePanel: React.FC<FretePanelProps> = ({ estado, onToggle, onCriarLinhaPublica, onTarifaPublica, deslocLigado }) => {
  const ligado = estado.freteFisico !== false;
  const transps = estado.empresas.filter((e) => e.ativa && e.setor === 'transportadora');
  const caminhoes = transps.reduce((s, e) => s + (e.caminhoes ?? 1), 0);
  const motoristas = transps.reduce((s, e) => s + Math.min(e.funcionariosIds.length + 1, e.caminhoes ?? 1), 0);
  const fr = estado.frete;
  const desloc = deslocLigado ?? estado.custoDeslocamento === true;
  const vans = transps.reduce((s, e) => s + (e.onibus ?? 0), 0);
  const passDia = (fr?.passageirosUltimoMes ?? 0) / 30;
  const semLugar = (fr?.demandaOnibusUltimoMes ?? 0) / 30;
  const frotas = estado.empresas.filter((e) => e.ativa && e.setor !== 'transportadora' && (e.caminhoes ?? 0) > 0);
  const camProprios = frotas.reduce((s, e) => s + (e.caminhoes ?? 0), 0);
  const unProprio = fr?.unProprioUltimoMes ?? 0;
  const cam = fr?.unCaminhaoUltimoMes ?? 0;
  const pe = fr?.unPeUltimoMes ?? 0;
  const pctCam = cam + pe + unProprio > 0 ? ((cam + unProprio) / (cam + pe + unProprio)) * 100 : 0;
  const emEstrada = (estado.cargas ?? []).reduce((s, c) => s + c.qtd, 0);
  const asfalto = fracaoAsfalto(estado) * 100;
  const publica = transps.find((e) => e.estatal);
  const custoLinha = custoLinhaOnibusPublica(estado);
  const podeCriarLinha = !publica && recursosGoverno(estado) >= custoLinha;
  const tarifaPub = estado.tarifaOnibusPublicoPct ?? 50;
  const longeDia = (fr?.moramLongeUltimoMes ?? 0) / 30;
  const carroDia = (fr?.vaoDeCarroUltimoMes ?? 0) / 30;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <Truck className="h-4 w-4 text-cyan-300" />
          Frete, transportadoras e lotação
        </div>
        <button
          type="button"
          onClick={() => onToggle(!ligado)}
          title={
            ligado
              ? 'Ligado: o que uma empresa compra viaja de caminhão (no mesmo dia, pagando frete) ou a pé (dias depois). Clique para voltar ao teletransporte.'
              : 'Desligado: a mercadoria chega na hora, sem custo. Clique para ligar o frete.'
          }
          className={`rounded-md px-2 py-1 text-[11px] font-medium ${ligado ? 'bg-cyan-500/20 text-cyan-200' : 'bg-slate-800 text-slate-400'}`}
        >
          {ligado ? 'Ligado' : 'Desligado'}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2 text-[11px] font-mono-tabular">
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2">
          <div className="text-slate-400">Transportadoras</div>
          <div className="text-base font-semibold text-cyan-300">{transps.length}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2" title={`Cada caminhão leva até ${R.transporte.caminhao.capacidade} unidades por viagem e precisa de um motorista.`}>
          <div className="text-slate-400">Caminhões</div>
          <div className="text-base font-semibold text-slate-100">{caminhoes}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0B0F17] p-2" title="Motoristas com caminhão (o dono também dirige).">
          <div className="text-slate-400">Motoristas</div>
          <div className="text-base font-semibold text-slate-100">{motoristas}</div>
        </div>
      </div>
      <div className="flex flex-col gap-1 text-[11px] font-mono-tabular text-slate-300">
        <div className="flex justify-between" title="Unidades entregues no último mês. A pé chega dias depois e atrasa a produção de quem comprou.">
          <span>Carga do mês por transportadora</span>
          <span>{cam} un</span>
        </div>
        <div className="flex justify-between" title="Empresas que gastariam com frete mais do que custa um caminhão e um motorista compram o seu (caminhão azul no mapa).">
          <span>Frota própria · {camProprios} cam.</span>
          <span>
            {unProprio} un
          </span>
        </div>
        <div className="flex justify-between">
          <span>Carga do mês a pé</span>
          <span>{pe} un</span>
        </div>
        <div className="flex justify-between">
          <span>Frete médio por unidade</span>
          <span>${(fr?.tarifaMediaUltimoMes ?? 0).toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Faturamento das transportadoras (mês)</span>
          <span>{moedaCurta(fr?.receitaUltimoMes ?? 0)}</span>
        </div>
        <div className="flex justify-between" title="Horas dirigidas sobre as horas disponíveis dos motoristas. Acima de 85% a transportadora sobe o frete e contrata.">
          <span>Ocupação da frota</span>
          <span>{((fr?.ocupacaoUltimoMes ?? 0) * 100).toFixed(0)}%</span>
        </div>
        <div className="flex justify-between">
          <span>Mercadoria na estrada agora</span>
          <span>{emEstrada} un</span>
        </div>
        <div className="flex justify-between" title="O asfalto vem do investimento em infraestrutura (Máquina pública).">
          <span>Velocidade do caminhão</span>
          <span>
            {velocidadeCaminhao(estado).toFixed(0)} cél/h · {asfalto.toFixed(0)}% asfaltado
          </span>
        </div>
      </div>
      <div className="border-t border-slate-800 pt-2 text-[11px] font-mono-tabular text-slate-300">
        <div className="mb-1 flex items-center gap-1.5 font-sans text-xs font-medium text-slate-200">
          <Bus className="h-3.5 w-3.5 text-yellow-400" /> Lotação (ônibus)
        </div>
        {!desloc ? (
          <p className="font-sans text-slate-500">
            Com o Deslocamento desligado, andar não custa nada e ninguém paga passagem. Ligue no botão Deslocamento, no alto do mapa.
          </p>
        ) : (
          <div className="flex flex-col gap-1">
            <div className="flex justify-between">
              <span>Vans na rua</span>
              <span>{vans}</span>
            </div>
            <div className="flex justify-between" title="Funcionários que vão de lotação: a empresa paga o vale-transporte e o funcionário entra com até 6% do salário.">
              <span>Passageiros por dia</span>
              <span>{passDia.toFixed(1)}</span>
            </div>
            <div className="flex justify-between" title="Queriam ir de lotação, mas não havia lugar. Acima de 5 por dia a transportadora põe mais uma van na rua.">
              <span>Sem lugar por dia</span>
              <span>{semLugar.toFixed(1)}</span>
            </div>
            <div className="flex justify-between">
              <span>Ida e volta (a pé → lotação)</span>
              <span>
                {(fr?.horasPeUltimoMes ?? 0).toFixed(1)} h → {(fr?.horasBusUltimoMes ?? 0).toFixed(1)} h
              </span>
            </div>
            <div className="flex justify-between" title="Empregados que moram a mais de 45 minutos a pé do trabalho: são os únicos que ganham com a lotação. Quem tem carro vai de carro.">
              <span>Moram longe do trabalho · vão de carro</span>
              <span>
                {longeDia.toFixed(1)} · {carroDia.toFixed(1)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Passagem · faturamento (mês)</span>
              <span>
                ${tarifaOnibus(estado, publica ?? null, 1).toFixed(2)} · {moedaCurta(fr?.receitaOnibusUltimoMes ?? 0)}
              </span>
            </div>
            <p className="font-sans text-slate-500">
              Uma van privada só se paga com uns 5 passageiros por dia sem lugar; antes disso nenhuma transportadora põe van na rua. Numa vila onde quase todos trabalham por conta
              própria, poucos moram longe do emprego. O Estado pode criar uma linha pública: compra a van, paga o motorista com o caixa do governo e fixa a passagem (pode ser de graça).
            </p>
            <div className="flex flex-col gap-1.5 border-t border-slate-800 pt-2 font-sans">
              <div className="flex items-center justify-between text-slate-300">
                <span title="Em % da passagem de referência. 0% = de graça: todo empregado que mora longe vai de lotação, e o Estado banca o motorista.">Passagem da linha pública</span>
                <span className="font-mono-tabular">{tarifaPub === 0 ? 'grátis' : `${tarifaPub.toFixed(0)}%`}</span>
              </div>
              <input type="range" min={0} max={150} step={10} value={tarifaPub} onChange={(e) => onTarifaPublica(Number(e.target.value))} className="econ-slider" />
              <button
                type="button"
                disabled={!podeCriarLinha}
                onClick={onCriarLinhaPublica}
                className="mt-1 rounded-lg border border-yellow-500/40 bg-yellow-500/10 px-3 py-1.5 text-xs font-medium text-yellow-200 hover:bg-yellow-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                title="O Estado compra a van e nomeia um motorista. A folha sai do caixa do governo; com falta de lugar, o Estado põe mais vans."
              >
                {publica ? `Linha pública ativa: ${publica.onibus ?? 0} van(s), ${publica.funcionariosIds.length + 1} motorista(s)` : `Criar linha pública de ônibus (${moedaCurta(custoLinha)})`}
              </button>
              {!publica && !podeCriarLinha && <span className="text-slate-500">O Estado não tem caixa nem espaço para emitir dívida ({moedaCurta(recursosGoverno(estado))} disponíveis).</span>}
            </div>
          </div>
        )}
      </div>
      <p className="text-[11px] text-slate-500">
        Caminhão vermelho é de transportadora; azul é da própria empresa. A transportadora só abre quando há carga indo a pé. Frota cheia: o frete sobe, ela contrata motorista e compra
        caminhão (da fábrica da ilha, ou importado).
      </p>
    </section>
  );
};
