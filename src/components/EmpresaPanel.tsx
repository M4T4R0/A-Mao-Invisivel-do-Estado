import React from 'react';
import { Building2, Landmark, Music, ShieldCheck, X } from 'lucide-react';
import {
  anualizarMes,
  capacidadeEmprestimo,
  Cidadao,
  creditoCarros,
  ehSetorAgenda,
  Empresa,
  EstadoSimulacao,
  multiplicadorCapital,
  NOMES_SETOR_EMPRESA,
  patrimonioBancoDe,
} from '../engine/simulation';
import { R } from '../regras';

interface EmpresaPanelProps {
  empresa: Empresa | null;
  cidadaos: Cidadao[];
  estado?: EstadoSimulacao;
  onFechar: () => void;
  onSelectCidadao: (id: number) => void;
}

const dinheiro = (v: number) =>
  `${v < 0 ? '-' : ''}$${Math.abs(v).toLocaleString('pt-BR', { maximumFractionDigits: 0 })}`;
const pctMes = (v: number) => `${(v * 100).toFixed(2).replace('.', ',')}%`;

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

/** Ficha da empresa selecionada no mapa: finanças, produção/serviço, balanço bancário ou lazer e quem trabalha lá. */
export const EmpresaPanel: React.FC<EmpresaPanelProps> = ({ empresa, cidadaos, estado, onFechar, onSelectCidadao }) => {
  if (!empresa) return null;

  const porId = new Map(cidadaos.map((c) => [c.id, c]));
  const dono = porId.get(empresa.donoId);
  const funcionarios = empresa.funcionariosIds
    .map((id) => porId.get(id))
    .filter((c): c is Cidadao => !!c && c.vivo);
  const folhaMensal = funcionarios.length * empresa.salarioBase;
  const lucro = empresa.lucroUltimoCiclo;
  const divida = empresa.dividaBanco + (empresa.dividaGoverno ?? 0);

  const ehBanco = empresa.setor === 'banco';
  const ehSeguradora = empresa.setor === 'seguradora';
  const ehLazer = empresa.setor === 'bar' || empresa.setor === 'teatro' || empresa.setor === 'jornal' || empresa.setor === 'radio';
  const ehRadio = empresa.setor === 'radio';
  const ehJornal = empresa.setor === 'jornal';
  const ehAgenda = ehSetorAgenda(empresa.setor);

  const cofre = estado?.reservaBanco ?? 0;
  const depositos = estado?.depositosBanco ?? 0;
  const creditoEmpresas = estado ? estado.empresas.reduce((s, e) => s + (e.ativa ? e.dividaBanco : 0), 0) : 0;
  const creditoAuto = estado ? creditoCarros(estado) : 0;
  const credito = creditoEmpresas + creditoAuto;
  const patrimonioBanco = estado ? patrimonioBancoDe(estado) : 0;
  const livreEmprestar = estado ? capacidadeEmprestimo(estado) : 0;
  const lastro = depositos > 0 ? cofre / depositos : 1;
  const poupadores = cidadaos.filter((c) => c.vivo && (c.poupanca || 0) > 1).length;
  const devedoras = estado ? estado.empresas.filter((e) => e.ativa && e.dividaBanco > 1).length : 0;

  return (
    <aside className="pointer-events-auto flex max-h-full w-72 flex-col gap-2 overflow-y-auto rounded-xl border border-slate-800/80 bg-[#0B0F17]/92 p-3 shadow-xl backdrop-blur sm:w-80">
      <div className="flex items-start justify-between gap-2">
        <div className="flex min-w-0 items-start gap-2">
          {ehBanco ? (
            <Landmark className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300" />
          ) : ehSeguradora ? (
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-300" />
          ) : ehLazer ? (
            <Music className="mt-0.5 h-4 w-4 shrink-0 text-pink-300" />
          ) : (
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          )}
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold text-slate-100">{empresa.nome}</div>
            <div className="text-[11px] text-slate-400">
              {empresa.porto ? 'Porto · pesca e processamento (Elo 2)' : NOMES_SETOR_EMPRESA[empresa.setor]}
              {empresa.estatal && <span className="ml-1.5 font-medium text-sky-300">· estatal</span>}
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
        {empresa.estatal ? (
          <span className="font-medium text-sky-300">Estado</span>
        ) : dono ? (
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

      {ehBanco && estado?.bancoInsolvente && (
        <div className="rounded-md border border-rose-700/60 bg-rose-950/50 px-2 py-1.5 text-[11px] text-rose-200">
          Banco quebrado: deve mais do que tem e não empresta até se recompor.
        </div>
      )}

      <Bloco titulo="Finanças">
        <Linha rotulo={ehBanco ? 'Caixa operacional' : 'Caixa'} valor={dinheiro(empresa.caixa)} cor="text-emerald-300" />
        {!ehBanco && (
          <Linha rotulo="Saldo no banco" valor={dinheiro(empresa.saldoBanco ?? 0)} cor="text-sky-300" />
        )}
        {(empresa.folhaAtrasada ?? 0) > 0 && (
          <Linha rotulo="Folha atrasada" valor={dinheiro(empresa.folhaAtrasada ?? 0)} cor="text-rose-300" />
        )}
        <Linha rotulo="Valor de mercado" valor={dinheiro(empresa.valorMercado)} />
        {!ehBanco && (
          <Linha
            rotulo="Dívida (banco + governo)"
            valor={dinheiro(divida)}
            cor={divida > 0 ? 'text-rose-300' : 'text-slate-100'}
          />
        )}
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
        {!ehBanco && !ehSeguradora && !empresa.estatal && (
          <Linha
            rotulo="Seguro contra falência"
            valor={
              empresa.ultimoSinistroDia !== undefined && estado && estado.dia - empresa.ultimoSinistroDia < 365
                ? `Carência (${365 - (estado.dia - empresa.ultimoSinistroDia)}d)`
                : empresa.seguroAtivo
                  ? `Ativo (${dinheiro(empresa.seguroPremioMes ?? 0)}/mês)`
                  : 'Sem apólice'
            }
            cor={
              empresa.ultimoSinistroDia !== undefined && estado && estado.dia - empresa.ultimoSinistroDia < 365
                ? 'text-amber-300'
                : empresa.seguroAtivo
                  ? 'text-teal-300'
                  : 'text-slate-500'
            }
          />
        )}
        {!ehBanco && !ehSeguradora && !empresa.estatal && empresa.setor !== 'vigilancia' && (
          <Linha
            rotulo="Contrato de ronda"
            valor={
              empresa.vigilanciaAtiva
                ? `Ativo (${dinheiro(empresa.vigilanciaTaxaMes ?? 0)}/mês)`
                : (estado?.policiaPct ?? 0) > 0
                  ? 'Dispensado (polícia)'
                  : 'Sem contrato'
            }
            cor={empresa.vigilanciaAtiva ? 'text-amber-300' : 'text-slate-500'}
          />
        )}
      </Bloco>

      {ehBanco && estado ? (
        <>
          <Bloco titulo="Onde está o dinheiro (cofre)">
            <Linha rotulo="No cofre (dinheiro vivo)" valor={dinheiro(cofre)} cor="text-emerald-300" />
            <Linha rotulo="Reserva externa (banco fora)" valor={dinheiro(estado.reservaExternaBanco ?? 0)} cor="text-sky-300" />
            <Linha rotulo="Emprestado a empresas" valor={dinheiro(creditoEmpresas)} />
            <Linha rotulo="Emprestado para carros" valor={dinheiro(creditoAuto)} />
            <Linha rotulo="Devido aos depositantes" valor={dinheiro(depositos)} cor="text-amber-300" />
            <Linha
              rotulo="Patrimônio líquido do cofre"
              valor={dinheiro(patrimonioBanco)}
              cor={patrimonioBanco < 0 ? 'text-rose-300' : 'text-slate-100'}
            />
          </Bloco>
          <Bloco titulo="Operação bancária">
            <Linha rotulo="Pode emprestar agora" valor={dinheiro(livreEmprestar)} />
            <Linha
              rotulo="Cofre / depósitos"
              valor={pctMes(lastro).replace(/,\d+%$/, '%')}
              cor={lastro < 0.1 ? 'text-rose-300' : 'text-slate-100'}
            />
            <Linha rotulo="Selic" valor={`${estado.selicAnualPct.toFixed(2).replace('.', ',')}% ao ano`} />
            <Linha rotulo="Juro do empréstimo" valor={`${pctMes(estado.jurosEmprestimoMes)} ao mês`} />
            <Linha rotulo="Juro da poupança" valor={`${pctMes(estado.jurosPoupancaMes)} ao mês`} />
            <Linha
              rotulo="Lucro op. (juros − calotes)"
              valor={dinheiro(estado.lucroOperacionalBancoMes ?? 0)}
              cor={(estado.lucroOperacionalBancoMes ?? 0) > 0 ? 'text-emerald-300' : 'text-rose-300'}
            />
            <Linha
              rotulo="Juros pagos depositantes (mês)"
              valor={dinheiro(estado.jurosDepositantesBancoMes ?? 0)}
              cor={(estado.jurosDepositantesBancoMes ?? 0) > 0 ? 'text-amber-300' : 'text-slate-400'}
            />
            <Linha rotulo="Clientes com poupança" valor={poupadores} />
            <Linha rotulo="Empresas devendo" valor={devedoras} />
          </Bloco>
        </>
      ) : ehSeguradora && estado?.seguradora ? (
        <Bloco titulo="Operação de seguros">
          <Linha
            rotulo="Fator de risco"
            valor={`${estado.seguradora.fatorRisco.toFixed(2).replace('.', ',')}×`}
            cor={estado.seguradora.fatorRisco >= 1.5 ? 'text-amber-300' : 'text-teal-300'}
          />
          <Linha
            rotulo="Sinistralidade (mês)"
            valor={`${estado.seguradora.sinistralidadePct.toFixed(0)}%`}
            cor={estado.seguradora.sinistralidadePct >= 100 ? 'text-rose-300' : 'text-slate-100'}
          />
          <Linha
            rotulo="Apólices · empresas"
            valor={estado.empresas.filter((e) => e.ativa && e.seguroAtivo).length}
            cor="text-sky-300"
          />
          <Linha
            rotulo="Apólices · cidadãos"
            valor={cidadaos.filter((c) => c.vivo && c.seguroAtivo).length}
            cor="text-teal-300"
          />
          <Linha
            rotulo="Empresas salvas"
            valor={estado.seguradora.empresasSalvas}
            cor="text-emerald-300"
          />
          <Linha rotulo="Sinistros · desemprego" valor={estado.seguradora.sinistrosDesemprego} />
          <Linha rotulo="Sinistros · residencial" valor={estado.seguradora.sinistrosResidenciais} />
          <Linha rotulo="Sinistros · auxílio-família" valor={estado.seguradora.sinistrosVida} />
          <Linha rotulo="Prêmios (último mês)" valor={dinheiro(estado.seguradora.premiosMes)} />
          <Linha rotulo="Indenizações (último mês)" valor={dinheiro(estado.seguradora.indenizacoesMes)} />
        </Bloco>
      ) : ehLazer ? (
        <Bloco titulo={ehRadio || ehJornal ? 'Mídia e entretenimento' : 'Entretenimento'}>
          <Linha
            rotulo={ehRadio ? 'Acesso para ouvintes' : ehJornal ? 'Preço do exemplar' : 'Ingresso'}
            valor={ehRadio ? 'Gratuito (anúncios)' : `$${(empresa.precoIngresso ?? 0).toFixed(2)}`}
            cor={ehRadio ? 'text-sky-300' : 'text-pink-300'}
          />
          {ehRadio && (
            <>
              <Linha rotulo="Anúncios hoje (empresas)" valor={empresa.vendasDia} cor="text-emerald-300" />
              <Linha rotulo="Anúncios no mês" valor={empresa.anunciosMes ?? 0} />
              <Linha rotulo="Fator de tabela (anúncio)" valor={`${empresa.precoFator.toFixed(2)}×`} />
            </>
          )}
          <Linha rotulo="Qualidade" valor={`${Math.round((empresa.qualidadeLazer ?? 1) * 100)}%`} />
          <Linha
            rotulo={ehRadio ? 'Ouvintes hoje' : ehJornal ? 'Exemplares hoje' : 'Visitas hoje'}
            valor={`${empresa.visitasHoje ?? 0} / ${empresa.capacidadeDia ?? R.lazer.capacidade[empresa.setor as 'bar' | 'teatro' | 'jornal' | 'radio']}`}
          />
          <Linha rotulo={ehRadio ? 'Ouvintes no mês' : ehJornal ? 'Exemplares no mês' : 'Visitas no mês'} valor={empresa.visitasMes ?? 0} />
          <Linha rotulo={ehRadio ? 'Total de ouvintes' : ehJornal ? 'Total de exemplares' : 'Total de visitas'} valor={empresa.visitasTotal ?? 0} />
          <Linha rotulo="Ocupação média" valor={`${Math.round((empresa.ocupacaoServico ?? 0) * 100)}%`} />
        </Bloco>
      ) : (
        <Bloco titulo={ehAgenda ? 'Serviços e operação' : 'Produção e vendas'}>
          {(empresa.setor === 'fazenda_avancada' || empresa.setor === 'mina' || empresa.setor === 'madeireira') && (
            <>
              <Linha
                rotulo={empresa.setor === 'fazenda_avancada' ? 'Colheita de hoje' : 'Extração de hoje'}
                valor={`+${(empresa.producaoDia ?? 0).toFixed(0)} ${empresa.setor === 'fazenda_avancada' ? 'grãos' : empresa.setor === 'mina' ? 'minérios' : 'madeiras'}`}
                cor="text-lime-300"
              />
              <Linha
                rotulo={`Armazém (${empresa.setor === 'fazenda_avancada' ? 'grão' : empresa.setor === 'mina' ? 'minério' : 'madeira'} / cap.)`}
                valor={`${empresa.estoqueProduto.toFixed(0)} / ${empresa.capacidadeProducao ?? '—'}`}
              />
              <Linha
                rotulo={empresa.setor === 'fazenda_avancada' ? 'Total colhido' : 'Total extraído'}
                valor={`${(empresa.producaoTotal ?? 0).toFixed(0)} ${empresa.setor === 'fazenda_avancada' ? 'grãos' : empresa.setor === 'mina' ? 'minérios' : 'madeiras'}`}
              />
            </>
          )}
          <Linha rotulo={ehAgenda ? 'Atendimentos hoje' : 'Vendas hoje'} valor={empresa.vendasDia} />
          {!ehAgenda && (
            <>
              <Linha
                rotulo={empresa.porto ? 'Peixe no armazém' : empresa.setor === 'marcenaria' ? 'Madeira em estoque' : 'Estoque de insumo'}
                valor={empresa.estoqueInsumo.toFixed(0)}
              />
              <Linha
                rotulo={
                  empresa.setor === 'fazenda_avancada'
                    ? 'Colheita em estoque (grão)'
                    : empresa.setor === 'mina'
                      ? 'Minério em estoque'
                      : empresa.setor === 'madeireira'
                        ? 'Madeira em estoque'
                        : empresa.setor === 'marcenaria'
                          ? 'Móveis/bens em estoque'
                          : 'Estoque de produto'
                }
                valor={empresa.estoqueProduto.toFixed(0)}
              />
            </>
          )}
          {ehAgenda && empresa.ocupacaoServico !== undefined && (
            <Linha rotulo="Ocupação" valor={`${Math.round(empresa.ocupacaoServico * 100)}%`} />
          )}
          {empresa.setor === 'vigilancia' && estado && (
            <>
              <Linha
                rotulo="Capacidade (pontos)"
                valor={`${empresa.producaoDia ?? 0} / ${(empresa.funcionariosIds.length + 1) * 150} pts`}
                cor="text-emerald-300"
              />
              <Linha
                rotulo="Contratos de ronda (emp.)"
                valor={estado.empresas.filter((e) => e.ativa && e.vigilanciaAtiva).length}
                cor="text-amber-300"
              />
              <Linha
                rotulo="Vigilância de rua (casas)"
                valor={(estado.casas ?? []).filter((h) => !h.publica && h.vigilanciaAtiva).length}
                cor="text-sky-300"
              />
            </>
          )}
          {empresa.estoqueBens > 0 && <Linha rotulo="Estoque de bens" valor={empresa.estoqueBens.toFixed(0)} />}
          <Linha rotulo={ehAgenda ? 'Custo por atendimento' : 'Custo por unidade'} valor={`$${empresa.custoUnitario.toFixed(2)}`} />
          <Linha rotulo="Margem de lucro" valor={`${(empresa.margemLucro * 100).toFixed(0)}%`} />
          {!ehAgenda && empresa.encalheDias > 0 && (
            <Linha rotulo="Dias com estoque encalhado" valor={empresa.encalheDias} cor="text-amber-300" />
          )}
        </Bloco>
      )}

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
