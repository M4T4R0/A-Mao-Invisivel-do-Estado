import React, { useState } from 'react';
import { Landmark } from 'lucide-react';
import {
  ArrecadacaoFiscal,
  EstadoSimulacao,
  PoliticaFiscal,
  SetorEmpresa,
  custoEstatizacao,
  fiscalPadrao,
  igfTeto,
} from '../engine/simulation';

interface Props {
  estado: EstadoSimulacao;
  onChange: (campos: Partial<PoliticaFiscal>) => void;
  onEstatizar: (ids: number[], indenizacaoPct: number) => void;
}

type Chave = Exclude<keyof PoliticaFiscal, 'avancado'>;

interface Linha {
  k: Chave;
  rotulo: string;
  dica: string;
  min: number;
  max: number;
  passo: number;
  sufixo?: string;
  arrecada?: keyof ArrecadacaoFiscal;
}

const GRUPOS: { titulo: string; linhas: Linha[] }[] = [
  {
    titulo: 'Capital e riqueza',
    linhas: [
      { k: 'igfPct', rotulo: 'Grandes fortunas (IGF)', dica: '% ao ano sobre o patrimônio acima do teto, cobrado todo mês. Acima de ~1% os mais ricos começam a vender tudo e sair do mapa com a família, fechando a empresa.', min: 0, max: 10, passo: 0.5, arrecada: 'igf' },
      { k: 'igfTetoAnos', rotulo: 'Teto do IGF (anos de salário médio)', dica: 'Patrimônio (dinheiro + poupança + valor da empresa) acima de N anos de salário médio paga o IGF.', min: 2, max: 60, passo: 1, sufixo: ' anos' },
      { k: 'lucroEmpresaPct', rotulo: 'Lucro das empresas', dica: '% do lucro mensal da empresa (receita menos insumos, folha, encargos, pró-labore e custos administrativos). Soma-se aos dividendos: se a carga total passar de 60% os donos param de contratar; acima de 80% fecham empresas.', min: 0, max: 90, passo: 1, arrecada: 'lucros' },
      { k: 'dividendosPct', rotulo: 'Dividendos e lucros distribuídos', dica: '% do lucro que a empresa distribui ao dono (retenção na fonte).', min: 0, max: 90, passo: 1, arrecada: 'dividendos' },
      { k: 'herancaPct', rotulo: 'Herança', dica: '% do espólio (dinheiro e poupança) que vai ao Estado quando alguém morre. Substitui a regra de ¼ da alíquota.', min: 0, max: 90, passo: 1, arrecada: 'heranca' },
    ],
  },
  {
    titulo: 'Trabalho e produção',
    linhas: [
      { k: 'folhaPct', rotulo: 'Encargos da folha', dica: '% de cada salário pago pela empresa ao Estado. Encarece contratar (acima de 35% as empresas hesitam em crescer).', min: 0, max: 80, passo: 1, arrecada: 'folha' },
      { k: 'irIsencaoPct', rotulo: 'IR: isento até (% do salário médio)', dica: 'Quem ganha até esse valor por mês não paga IR.', min: 0, max: 200, passo: 5 },
      { k: 'irMediaPct', rotulo: 'IR: alíquota média', dica: 'Faixa entre a isenção e 2,5x o salário médio (também vale para autônomos).', min: 0, max: 60, passo: 1, arrecada: 'ir' },
      { k: 'irAltaPct', rotulo: 'IR: alíquota alta', dica: 'Faixa acima de 2,5x o salário médio (donos e cargos de alta renda).', min: 0, max: 80, passo: 1 },
    ],
  },
  {
    titulo: 'Consumo e circulação',
    linhas: [
      { k: 'ivaPct', rotulo: 'IVA (imposto sobre vendas)', dica: 'Imposto sobre valor agregado, não cumulativo: entra uma vez só no preço final ao consumidor. As vendas entre empresas saem sem imposto (equivale a abater o imposto pago nas compras).', min: 0, max: 150, passo: 1 },
      { k: 'cpmfPct', rotulo: 'CPMF (movimentação financeira)', dica: 'Micro-taxa sobre o dinheiro que entra (vendas) e sai (salários) das empresas todo mês. Drena a circulação.', min: 0, max: 3, passo: 0.1, arrecada: 'cpmf' },
      { k: 'iofSegurosPct', rotulo: 'IOF / Seguros (operações financeiras)', dica: '% cobrado sobre os prêmios mensais de seguro pagos por empresas e cidadãos. Alíquota alta encarece a apólice e derruba a adesão.', min: 0, max: 25, passo: 0.5, arrecada: 'iofSeguros' },
    ],
  },
  {
    titulo: 'Intervenção direta',
    linhas: [
      { k: 'salarioMinimoPct', rotulo: 'Salário mínimo (% do piso de sobrevivência)', dica: '0 = sem piso. Se o piso passar do que a empresa aguenta, vêm demissões e menos contratações.', min: 0, max: 400, passo: 10 },
      { k: 'subsidioComidaPct', rotulo: 'Subsídio da comida', dica: '% do preço da comida que o Estado paga na compra, enquanto houver dinheiro no cofre.', min: 0, max: 90, passo: 5, arrecada: 'subsidioComida' },
    ],
  },
];

const SETORES: { v: SetorEmpresa; l: string }[] = [
  { v: 'fazenda_avancada', l: 'Fazendas' },
  { v: 'mina', l: 'Minas' },
  { v: 'madeireira', l: 'Madeireiras' },
  { v: 'padaria', l: 'Padarias' },
  { v: 'fabrica', l: 'Fábricas' },
  { v: 'marcenaria', l: 'Marcenarias' },
  { v: 'luxo', l: 'Luxo' },
  { v: 'mercado', l: 'Mercados' },
  { v: 'construtora', l: 'Construtoras' },
  { v: 'servicos', l: 'Serviços' },
  { v: 'restaurante', l: 'Restaurantes' },
  { v: 'transportadora', l: 'Transportadoras' },
  { v: 'usina', l: 'Usinas' },
  { v: 'posto', l: 'Postos' },
  { v: 'concessionaria', l: 'Concessionárias' },
  { v: 'exportadora', l: 'Exportadoras' },
  { v: 'banco', l: 'Bancos' },
  { v: 'seguradora', l: 'Seguradoras' },
  { v: 'bar', l: 'Bares' },
  { v: 'teatro', l: 'Teatros' },
  { v: 'jornal', l: 'Jornais' },
  { v: 'radio', l: 'Rádios' },
];

const fmt = (n: number) => Math.round(n).toLocaleString('pt-BR');

export const ImpostosAvancadosPanel: React.FC<Props> = ({ estado, onChange, onEstatizar }) => {
  const f = estado.fiscal ?? fiscalPadrao(estado.aliquotaImposto);
  const arr = estado.arrecadacaoFiscal;
  const [setor, setSetor] = useState<SetorEmpresa>('fazenda_avancada');
  const ativas = estado.empresas.filter((e) => e.ativa);
  const doSetor = ativas.filter((e) => e.setor === setor && !e.estatal);
  const custoSetor = doSetor.reduce((s, e) => s + custoEstatizacao(e, f.indenizacaoPct), 0);
  const estatais = ativas.filter((e) => e.estatal);

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-slate-800/80 bg-[#0F1520] p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-medium text-slate-200">
          <Landmark className="h-4 w-4 text-amber-300" />
          Impostos: modo avançado
        </div>
        <button
          type="button"
          onClick={() => onChange({ avancado: !f.avancado })}
          className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
            f.avancado ? 'bg-amber-400 text-slate-950' : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
          }`}
        >
          {f.avancado ? 'Ligado' : 'Desligado'}
        </button>
      </div>
      {!f.avancado ? (
        <div className="text-[11px] text-slate-500">
          Hoje existe uma única alíquota global, cobrada em cascata em cada elo da cadeia. Ligue para controlar cada tributo separadamente (IGF, lucros, herança, folha, IR progressivo, IVA, CPMF, salário mínimo, subsídio e estatização). Ao ligar, a cascata é desligada e o IVA começa igual à alíquota atual ({estado.aliquotaImposto}%), agora não cumulativo; os demais tributos começam em zero.
        </div>
      ) : (
        <>
          <div className="text-[11px] text-slate-500">
            O imposto em cascata fica desligado: o IVA abaixo o substitui, cobrado uma vez só no preço final (as empresas não pagam imposto nas compras entre si). Os demais tributos se somam, cada um sobre a sua própria base.
          </div>
          {GRUPOS.map((g) => (
            <div key={g.titulo} className="flex flex-col gap-2">
              <div className="text-[11px] uppercase tracking-wide text-slate-400">{g.titulo}</div>
              {g.linhas.map((l) => (
                <div key={l.k} className="flex flex-col gap-0.5">
                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span title={l.dica}>{l.rotulo}</span>
                    <span className="font-mono-tabular text-slate-100">
                      {f[l.k]}
                      {l.sufixo ?? '%'}
                      {l.arrecada && arr ? <span className="ml-2 text-slate-500">${fmt(arr[l.arrecada])}</span> : null}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={l.min}
                    max={l.max}
                    step={l.passo}
                    value={f[l.k]}
                    onChange={(e) => onChange({ [l.k]: Number(e.target.value) } as Partial<PoliticaFiscal>)}
                    className="w-full accent-amber-400"
                  />
                  {l.k === 'igfTetoAnos' && (
                    <div className="text-[10px] text-slate-500">Teto atual: ${fmt(igfTeto(estado))} por pessoa</div>
                  )}
                </div>
              ))}
            </div>
          ))}

          <div className="flex flex-col gap-2 border-t border-slate-800 pt-3">
            <div className="text-[11px] uppercase tracking-wide text-slate-400">Estatização</div>
            <div className="flex items-center justify-between text-xs text-slate-300">
              <span title="Quanto o Estado paga ao dono: percentual do valor de mercado. Abaixo de 100% é confisco parcial; acima, compra cara.">
                Indenização ao dono
              </span>
              <span className="font-mono-tabular text-slate-100">{f.indenizacaoPct}% do valor de mercado</span>
            </div>
            <input
              type="range"
              min={0}
              max={200}
              step={5}
              value={f.indenizacaoPct}
              onChange={(e) => onChange({ indenizacaoPct: Number(e.target.value) })}
              className="w-full accent-amber-400"
            />
            <div className="flex gap-2">
              <select
                value={setor}
                onChange={(e) => setSetor(e.target.value as SetorEmpresa)}
                className="flex-1 rounded-md border border-slate-700 bg-[#0B0F17] px-2 py-1 text-xs text-slate-200"
              >
                {SETORES.map((s) => (
                  <option key={s.v} value={s.v}>
                    {s.l} ({ativas.filter((e) => e.setor === s.v && !e.estatal).length})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={doSetor.length === 0 || estado.caixaGoverno < custoSetor}
                onClick={() => onEstatizar(doSetor.map((e) => e.id), f.indenizacaoPct)}
                className="rounded-md bg-amber-400 px-2.5 py-1 text-xs font-semibold text-slate-950 disabled:cursor-not-allowed disabled:opacity-40"
                title={estado.caixaGoverno < custoSetor ? 'Cofre insuficiente' : 'Estatizar todas as empresas do setor'}
              >
                Estatizar setor (${fmt(custoSetor)})
              </button>
            </div>
            <div className="text-[11px] text-slate-500">
              A empresa estatal vende com margem mínima, não tem lucro (vai para o cofre), o Estado cobre os prejuízos e o antigo dono continua como gestor. O custo inclui as dívidas bancárias assumidas.
            </div>
            <div className="text-[11px] text-slate-400 font-mono-tabular">
              {estatais.length} estatal(is) · indenizações ${fmt(arr?.indenizacoes ?? 0)} · aportes ${fmt(arr?.aportesEstatais ?? 0)} · lucro recolhido ${fmt(arr?.lucroEstatais ?? 0)}
            </div>
          </div>

          {arr && (arr.emigrados > 0 || arr.empresasFechadasFuga > 0) && (
            <div className="rounded-md border border-rose-500/30 bg-rose-950/20 p-2 text-[11px] text-rose-200">
              Fuga de capitais: {arr.emigrados} pessoa(s) emigraram, {arr.empresasFechadasFuga} empresa(s) fechadas, ${fmt(arr.capitalFugido)} saíram do país.
            </div>
          )}
        </>
      )}
    </section>
  );
};
