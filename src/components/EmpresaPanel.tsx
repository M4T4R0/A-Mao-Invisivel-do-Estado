import React from 'react';
import { Building2, X } from 'lucide-react';
import { anualizarMes, Cidadao, Empresa, multiplicadorCapital, NOMES_SETOR_EMPRESA } from '../engine/simulation';
import { R } from '../regras';

interface EmpresaPanelProps {
  empresa: Empresa | null;
  cidadaos: Cidadao[];
  onFechar: () => void;
  onSelectCidadao: (id: number) => void;
}

const dinheiro = (v: number) =>
  `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;

const Linha: React.FC<{ rotulo: string; valor: React.ReactNode; cor?: string }> = ({ rotulo, valor, cor }) => (
  <div className="flex items-baseline justify-between gap-3 text-xs">
    <span className="text-slate-400">{rotulo}</span>
    <span className={`font-mono-tabular font-medium ${cor ?? 'text-slate-100'}`}>{valor}</span>
  </div>
);

const Bloco: React.FC<{ titulo: string; children: React.ReactNode }> = ({ titulo, children }) => (
  <div className="flex flex-col gap-1 border-t border-slate-800/80 pt-2">
    <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">{titulo}</div>
    {children}
  </div>
);

/** Ficha da empresa selecionada no mapa: finanças, produção, estoque e quem trabalha lá. */
export const EmpresaPanel: React.FC<EmpresaPanelProps> = ({ empresa, cidadaos, onFechar, onSelectCidadao }) => {
  if (!empresa) return null;

  const porId = new Map(cidadaos.map((c) => [c.id, c]));
  const dono = porId.get(empresa.donoId);
  const funcionarios = empresa.funcionariosIds
    .map((id) => porId.get(id))
    .filter((c): c is Cidadao => !!c && c.vivo);
  const folhaMensal = funcionarios.length * empresa.salarioBase;
  const lucro = empresa.lucroUltimoCiclo;
  const divida = empresa.dividaBanco + (empresa.dividaGoverno ?? 0);

  return (
    <aside className="pointer-events-auto flex max-h-full w-72 flex-col gap-2 overflow-y-auto rounded-xl border border-slate-800/80 bg-[#0B0F17]/92 p-3 shadow-xl backdrop-blur sm:w-80">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-100">{empresa.nome}</div>
            <div className="text-[11px] text-slate-400">
              {empresa.porto ? 'Porto · pesca e processamento (Elo 2)' : NOMES_SETOR_EMPRESA[empresa.setor]}
              {!empresa.ativa && <span className="ml-1.5 font-medium text-rose-400">· fechou</span>}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onFechar}
          title="Fechar"
          className="rounded-md p-1 text-slate-400 hover:bg-slate-800/80 hover:text-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="text-xs text-slate-300">
        Dono:{' '}
        {dono ? (
          <button
            type="button"
            onClick={() => onSelectCidadao(dono.id)}
            className="font-medium text-amber-300 underline decoration-dotted underline-offset-2 hover:text-amber-200"
          >
            {dono.nome}
          </button>
        ) : (
          <span className="text-slate-500">sem dono vivo</span>
        )}
      </div>

      <Bloco titulo="Finanças">
        <Linha rotulo="Caixa" valor={dinheiro(empresa.caixa)} cor="text-emerald-300" />
        <Linha rotulo="Valor de mercado" valor={dinheiro(empresa.valorMercado)} />
        <Linha
          rotulo="Dívida (banco + governo)"
          valor={dinheiro(divida)}
          cor={divida > 0 ? 'text-rose-300' : 'text-slate-100'}
        />
        <Linha rotulo="Receita do ciclo" valor={dinheiro(empresa.receitaCiclo)} />
        <Linha rotulo="Receita do último ciclo" valor={dinheiro(empresa.receitaUltimoCiclo)} />
        <Linha
          rotulo="Lucro do último ciclo"
          valor={dinheiro(lucro)}
          cor={lucro >= 0 ? 'text-emerald-300' : 'text-rose-300'}
        />
        {empresa.ciclosPrejuizo > 0 && (
          <Linha rotulo="Ciclos seguidos no prejuízo" valor={empresa.ciclosPrejuizo} cor="text-amber-300" />
        )}
      </Bloco>

      <Bloco titulo="Produção e vendas">
        {empresa.setor === 'fazenda_avancada' && (
          <>
            <Linha rotulo="Colheita de hoje" valor={`+${(empresa.producaoDia ?? 0).toFixed(0)} grãos`} cor="text-lime-300" />
            <Linha
              rotulo="Armazém (grão / capacidade)"
              valor={`${empresa.estoqueProduto.toFixed(0)} / ${empresa.capacidadeProducao ?? '—'}`}
            />
            <Linha rotulo="Total colhido" valor={`${(empresa.producaoTotal ?? 0).toFixed(0)} grãos`} />
          </>
        )}
        <Linha rotulo="Vendas hoje" valor={empresa.vendasDia} />
        <Linha rotulo={empresa.porto ? "Peixe no armazém" : "Estoque de insumo"} valor={empresa.estoqueInsumo.toFixed(0)} />
        <Linha
          rotulo={empresa.setor === 'fazenda_avancada' ? 'Colheita em estoque (grão)' : 'Estoque de produto'}
          valor={empresa.estoqueProduto.toFixed(0)}
        />
        {empresa.estoqueBens > 0 && <Linha rotulo="Estoque de bens" valor={empresa.estoqueBens.toFixed(0)} />}
        <Linha rotulo="Custo por unidade" valor={`$${empresa.custoUnitario.toFixed(2)}`} />
        <Linha rotulo="Margem de lucro" valor={`${(empresa.margemLucro * 100).toFixed(0)}%`} />
        {empresa.encalheDias > 0 && (
          <Linha rotulo="Dias com estoque encalhado" valor={empresa.encalheDias} cor="text-amber-300" />
        )}
      </Bloco>

      {((empresa.capital?.length ?? 0) > 0 || empresa.obra) && (
        <Bloco titulo="Bens de capital">
          {(empresa.capital ?? []).map((b) => (
            <Linha
              key={b.tipo}
              rotulo={`${R.capital[b.tipo].nome} (ordem ${R.capital[b.tipo].ordem})`}
              valor={`+${Math.round(b.ganho * 100)}% · ${b.mesesRestantes} meses`}
              cor="text-sky-300"
            />
          ))}
          {(empresa.capital?.length ?? 0) > 0 && (
            <Linha rotulo="Produtividade com capital" valor={`×${multiplicadorCapital(empresa).toFixed(2)}`} cor="text-emerald-300" />
          )}
          {empresa.obra && (
            <div className="mt-1 flex flex-col gap-1 rounded-md border border-amber-500/30 bg-amber-500/5 p-2">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-amber-200">Obra: {R.capital[empresa.obra.tipo].nome}</span>
                <span className="font-mono-tabular text-amber-300">
                  {Math.round((empresa.obra.diasFeitos / empresa.obra.diasPrazo) * 100)}%
                </span>
              </div>
              <div className="h-1.5 overflow-hidden rounded bg-slate-800">
                <div
                  className="h-full bg-amber-400"
                  style={{ width: `${Math.min(100, (empresa.obra.diasFeitos / empresa.obra.diasPrazo) * 100)}%` }}
                />
              </div>
              <Linha rotulo="Gasto / orçamento" valor={`${dinheiro(empresa.obra.pago)} / ${dinheiro(empresa.obra.custoTotal)}`} />
              <Linha rotulo="Financiado pelo banco" valor={dinheiro(empresa.obra.financiadoBanco)} />
              <Linha
                rotulo="Juro na decisão × natural"
                valor={`${anualizarMes(empresa.obra.juroNaDecisao).toFixed(0)}% × ${anualizarMes(empresa.obra.juroNaturalNaDecisao).toFixed(0)}%`}
                cor={empresa.obra.juroNaDecisao < empresa.obra.juroNaturalNaDecisao - 0.001 ? 'text-rose-300' : 'text-slate-100'}
              />
              {empresa.obra.diasParada > 0 && (
                <div className="text-[11px] text-rose-300">
                  Parada há {empresa.obra.diasParada} dias ({empresa.obra.motivoParada === 'minerio' ? 'sem minério' : 'sem dinheiro/crédito'}) — abandona aos 30.
                </div>
              )}
            </div>
          )}
        </Bloco>
      )}

      <Bloco titulo={`Trabalhadores (${funcionarios.length})`}>
        <Linha rotulo="Salário base" valor={`${dinheiro(empresa.salarioBase)}/mês`} />
        <Linha rotulo="Folha de pagamento" valor={`${dinheiro(folhaMensal)}/mês`} />
        <Linha rotulo="Pró-labore do dono" valor={`${dinheiro(empresa.proLabore)}/mês`} />
        <Linha
          rotulo="Vagas abertas"
          valor={empresa.vagasAbertas}
          cor={empresa.vagasAbertas > 0 ? 'text-sky-300' : 'text-slate-100'}
        />
        {funcionarios.length === 0 ? (
          <div className="text-[11px] text-slate-500">Ninguém trabalha aqui além do dono.</div>
        ) : (
          <div className="mt-1 flex flex-col gap-0.5">
            {funcionarios.slice(0, 10).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => onSelectCidadao(f.id)}
                className="flex items-center justify-between rounded-md px-1.5 py-1 text-left text-xs text-slate-200 hover:bg-slate-800/80"
              >
                <span className="truncate">{f.nome}</span>
                <span className="shrink-0 pl-2 text-[11px] text-slate-500">
                  {Math.floor(f.idadeDias / 365)}a · {dinheiro(f.dinheiro + (f.poupanca || 0))}
                </span>
              </button>
            ))}
            {funcionarios.length > 10 && (
              <div className="px-1.5 text-[11px] text-slate-500">+ {funcionarios.length - 10} trabalhadores</div>
            )}
          </div>
        )}
      </Bloco>
    </aside>
  );
};
