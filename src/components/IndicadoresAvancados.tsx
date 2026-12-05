import React, { useMemo } from 'react';
import { calcularCustoDeVida, CATEGORIAS_GASTO, NOMES_CATEGORIA_GASTO, creditoPublicoBloqueado, dinheiroTotalEconomia, dividaPctPib, impressoAcumulado, jurosDividaAnualPct, anualizarMes, EstadoSimulacao, inflacaoDoCopom, lazerAtivos, NOMES_TRIBUTO, TipoTributo, totalImpostometro } from '../engine/simulation';
import { moedaCurta, pctCurto } from '../utils/formato';
import { R } from '../regras';

const pct = (v: number, casas = 1) => pctCurto(v, casas);
const sinal = (v: number, casas = 1) => `${v > 0 ? '+' : ''}${pct(v, casas)}`;
const dinheiro = (v: number) => moedaCurta(v);

const Card: React.FC<{
  titulo: string;
  valor: string;
  cor: string;
  linhas: string[];
  ajuda: string;
}> = ({ titulo, valor, cor, linhas, ajuda }) => (
  <div className="px-3 py-2.5" title={ajuda}>
    <div className="text-[11px] text-slate-400">{titulo}</div>
    <div className={`truncate text-base font-semibold font-mono-tabular ${cor}`}>{valor}</div>
    {linhas.map((l) => (
      <div key={l} className="truncate text-[11px] text-slate-400 font-mono-tabular">
        {l}
      </div>
    ))}
  </div>
);

/** Indicadores econômicos de segunda camada: preços, poder de compra, capital, peso do Estado, base monetária, mobilidade. */
export const IndicadoresAvancados: React.FC<{ estado: EstadoSimulacao }> = ({ estado }) => {
  const ind = useMemo(() => {
    const vivos = estado.cidadaos.filter((c) => c.vivo);
    const adultos = vivos.filter((c) => c.idadeDias >= 16 * 365 && c.idadeDias < 65 * 365);
    const pm = estado.precosMensais ?? [];
    const inflMensal =
      pm.length >= 2 ? (pm[pm.length - 1] / Math.max(0.01, pm[pm.length - 2]) - 1) * 100 : null;
    const infl = inflacaoDoCopom(estado);

    // Custo de vida (cesta ampla) e poder de compra (salário médio / cesta básica de 30 dias de comida)
    const hist = estado.historico;
    const cv = calcularCustoDeVida(estado);
    const salNow = estado.salarioMedioMensal;
    const cestasHoje = salNow > 0 ? salNow / Math.max(0.01, cv.cestaBasica) : 0;
    const custosVidaHoje = salNow > 0 ? salNow / Math.max(0.01, cv.total) : 0;
    const pesoComidaCesta = (cv.itens.comida / Math.max(0.01, cv.total)) * 100;
    // Base do índice: o primeiro ponto do histórico depois que a economia se acomodou (2 meses)
    const baseCv = hist.find((h) => h.dia >= 60 && (h.custoVida ?? 0) > 0);
    const custoVidaIdx = baseCv ? (cv.total / baseCv.custoVida!) * 100 : null;
    const baseCompra = hist.find((h) => h.dia >= 60 && h.salarioMedioMensal > 0 && (h.cestaBasica ?? 0) > 0);
    const cestasBase = baseCompra ? baseCompra.salarioMedioMensal / baseCompra.cestaBasica! : 0;
    const poderCompraIdx = cestasBase > 0 && cestasHoje > 0 ? (cestasHoje / cestasBase) * 100 : null;
    const ref12 = [...hist].reverse().find((h) => h.dia <= estado.dia - 365 && (h.custoVida ?? 0) > 0);
    const inflCustoVida12m = ref12 ? (cv.total / ref12.custoVida! - 1) * 100 : null;
    // Orçamento das famílias no último mês: fatia de cada categoria no gasto total
    const gm = estado.gastoFamiliasMes ?? {};
    const gastoTotalMes = CATEGORIAS_GASTO.reduce((a, k) => a + (gm[k] ?? 0), 0);
    const orcamento = CATEGORIAS_GASTO.map((k) => ({ k, pct: gastoTotalMes > 0 ? ((gm[k] ?? 0) / gastoTotalMes) * 100 : 0 }));

    // Poupança e capital produtivo
    const liquido = vivos.reduce((s, c) => s + c.dinheiro, 0);
    const poupado = vivos.reduce((s, c) => s + (c.poupanca || 0) + (c.fundoPrevidencia || 0), 0);
    const riqueza = Math.max(1, liquido + poupado);
    const ativas = estado.empresas.filter((e) => e.ativa);
    const capitalProd = ativas.reduce((s, e) => s + e.valorMercado, 0);
    // Bens de capital por ordem (3 = perto do consumo, 4 = longe: obras longas e mais sensíveis ao juro)
    let cap3 = 0, cap4 = 0, emObra = 0, obrasAndando = 0, obrasLongas = 0;
    for (const e of ativas) {
      for (const b of e.capital ?? []) {
        if (R.capital[b.tipo].ordem === 4) cap4 += b.valor;
        else cap3 += b.valor;
      }
      if (e.obra) {
        obrasAndando++;
        emObra += e.obra.pago;
        if (R.capital[e.obra.tipo].ordem === 4) obrasLongas++;
      }
    }
    const bensSuperiores = ativas.reduce((s, e) => s + e.estoqueBens + e.estoqueInsumo, 0);

    // Peso do Estado: quem consome sem produzir para o mercado vs. massa de renda privada
    const estatais = vivos.filter((c) => c.cargo === 'Político' || c.cargo === 'Servidor Público');
    const massaEstatal = estatais.reduce((s, c) => s + c.salarioMensal, 0);
    const transferencias = vivos.reduce((s, c) => s + (c.beneficioSocialMes || 0) + (c.beneficioPrevidenciaMes || 0), 0);
    const massaPrivada = vivos
      .filter((c) => c.cargo !== 'Político' && c.cargo !== 'Servidor Público')
      .reduce((s, c) => s + (c.empresaId !== null ? c.salarioMensal : c.rendaAutonomaUltimoMes || 0), 0);
    const consumoEstado = massaEstatal + transferencias;
    const pesoEstado = (consumoEstado / Math.max(1, consumoEstado + massaPrivada)) * 100;
    const razaoProdutivos = estatais.length / Math.max(1, vivos.length - estatais.length);

    // Expansão da base monetária: dinheiro total hoje vs. 12 meses atrás, medido igual nas duas pontas
    // (em mãos + poupança + caixa das empresas), e quanto disso foi impresso no mesmo período
    const dinheiroHoje = dinheiroTotalEconomia(estado);
    const alvoDia = estado.dia - 365;
    const comTotal = hist.filter((h) => h.dinheiroTotal !== undefined && h.dinheiroTotal > 0);
    const ref = alvoDia > 0 ? [...comTotal].reverse().find((h) => h.dia <= alvoDia) ?? comTotal[0] : comTotal[0];
    const expansao12m =
      ref && estado.dia - ref.dia >= 60 ? (dinheiroHoje / ref.dinheiroTotal! - 1) * 100 : null;
    const impressoTotal = impressoAcumulado(estado);
    const impresso = ref ? Math.max(0, impressoTotal - (ref.impressoAcumulado ?? 0)) : impressoTotal;
    const variacaoTotal = ref ? dinheiroHoje - ref.dinheiroTotal! : 0;
    const impressoPct = ref ? (impresso / Math.max(1, ref.dinheiroTotal!)) * 100 : 0;
    const outrasFontes = variacaoTotal - impresso;

    // Mobilidade social e empreendedorismo
    const donos = vivos.filter((c) => c.cargo === 'Dono / CEO').length;
    const autonomos = adultos.filter((c) => c.cargo === 'Autônomo' && c.empresaId === null).length;
    const selfMade = vivos.filter(
      (c) => c.tierNascimento === 'Base da Pirâmide' && (c.tier === 'Elite' || c.tier === 'Magnatas')
    ).length;
    const empreend = (donos / Math.max(1, adultos.length)) * 100;
    const empreendTotal = ((donos + autonomos) / Math.max(1, adultos.length)) * 100;

    // Composição da força de trabalho (16 a 64 anos)
    const pea = vivos.filter((c) => c.idadeDias >= 16 * 365 && c.idadeDias < 65 * 365);
    const nPea = Math.max(1, pea.length);
    const cont = (f: (c: (typeof pea)[number]) => boolean) => pea.filter(f).length;
    const nDonos = cont((c) => c.cargo === 'Dono / CEO');
    const nEstado = cont((c) => c.cargo === 'Político' || c.cargo === 'Servidor Público');
    const nDesemp = cont((c) => c.cargo === 'Desempregado');
    const ehContaPropria = (c: (typeof pea)[number]) => c.cargo === 'Autônomo' && c.empresaId === null;
    // Fazendeiro, pescador e lojista têm negócio próprio registrado: são empresários (sem funcionários).
    // Autônomo é só quem vende o próprio serviço: artesão e garimpeiro.
    const nCpRoca = cont((c) => ehContaPropria(c) && (c.profissao === 'fazendeiro' || c.profissao === 'pescador'));
    const nCpLoja = cont((c) => ehContaPropria(c) && c.profissao === 'comerciante');
    const nCpOficio = cont((c) => ehContaPropria(c) && c.profissao === 'artesao');
    const nCpGarimpo = cont((c) => ehContaPropria(c) && c.profissao === 'garimpeiro');
    const nAutonomos = nCpOficio + nCpGarimpo;
    const nEmpregados = Math.max(0, pea.length - nDonos - nEstado - nDesemp - nAutonomos - nCpRoca - nCpLoja);
    const pc = (n: number) => (n / nPea) * 100;
    const adultosL = vivos.filter((c) => c.idadeDias >= 16 * 365);
    const animoMedio = adultosL.length > 0 ? adultosL.reduce((a, c) => a + (c.lazer ?? 0), 0) / adultosL.length : 0;
    const lazerAbertos = lazerAtivos(estado).length;
    const gastoLazerMes = estado.empresas
      .filter((e) => e.setor === 'bar' || e.setor === 'teatro' || e.setor === 'jornal' || e.setor === 'radio')
      .reduce((a, l) => a + (l.receitaCiclo > 0 ? l.receitaCiclo : l.receitaUltimoCiclo), 0);

    // PIB pela ótica da renda do mês: salários + renda dos autônomos + lucro das empresas + folha do Estado
    const salariosPriv = vivos
      .filter((c) => c.empresaId !== null && c.cargo !== 'Dono / CEO' && c.cargo !== 'Político' && c.cargo !== 'Servidor Público')
      .reduce((s, c) => s + c.salarioMensal, 0);
    const rendaAutonomos = vivos
      .filter((c) => c.empresaId === null && c.cargo === 'Autônomo')
      .reduce((s, c) => s + (c.rendaAutonomaUltimoMes || 0), 0);
    const proLabores = ativas.reduce((s, e) => s + e.proLabore, 0);
    const lucros = ativas.reduce((s, e) => s + Math.max(0, e.lucroUltimoCiclo), 0);
    const pibMes = salariosPriv + rendaAutonomos + proLabores + lucros + massaEstatal;

    return {
      cap3, cap4, emObra, obrasAndando, obrasLongas,
      animoMedio, lazerAbertos, gastoLazerMes, gastoLazerPct: (gastoLazerMes / Math.max(1, pibMes)) * 100,
      pibMes, pibPerCapita: pibMes / Math.max(1, vivos.length), pibEstadoPct: (massaEstatal / Math.max(1, pibMes)) * 100,
      pAut: pc(nAutonomos), pCpRoca: pc(nCpRoca), pCpLoja: pc(nCpLoja), pCpOficio: pc(nCpOficio), pCpGarimpo: pc(nCpGarimpo), pEmp: pc(nEmpregados), pDono: pc(nDonos + nCpRoca + nCpLoja), pDonoEmpresa: pc(nDonos), pDes: pc(nDesemp), pEst: pc(nEstado),
      inflMensal, infl, outrasFontes, cestasHoje, poderCompraIdx, cv, custosVidaHoje, pesoComidaCesta, custoVidaIdx, inflCustoVida12m, orcamento, gastoTotalMes, liquido, poupado, riqueza, capitalProd, bensSuperiores,
      massaEstatal, transferencias, pesoEstado, estatais: estatais.length, razaoProdutivos,
      expansao12m, impresso, impressoPct, donos, autonomos, selfMade, empreend, empreendTotal,
      txPoupanca: (poupado / riqueza) * 100,
    };
  }, [estado]);

  const corInfl = (v: number) => (v > 8 ? 'text-rose-400' : v > 4 ? 'text-amber-300' : v < 0 ? 'text-sky-300' : 'text-emerald-400');

  return (
    <section
      aria-label="Indicadores econômicos avançados"
      className="grid grid-cols-2 divide-x divide-y divide-slate-800/80 overflow-hidden rounded-xl border border-slate-800/80 bg-[#0B0F17]/90 backdrop-blur sm:grid-cols-4 lg:grid-cols-6"
    >
      <Card
        titulo="Dívida pública / PIB"
        valor={dividaPctPib(estado) === null ? '—' : pct(dividaPctPib(estado)!, 1)}
        cor={(dividaPctPib(estado) ?? 0) >= 90 ? 'text-rose-400' : (dividaPctPib(estado) ?? 0) >= 60 ? 'text-amber-300' : 'text-emerald-300'}
        linhas={[
          `Dívida ${dinheiro(estado.dividaPublica)} · juros ${pct(jurosDividaAnualPct(estado), 1)} a.a.`,
          `Juros no ano ${dinheiro(estado.jurosDividaAno ?? 0)}`,
          creditoPublicoBloqueado(estado) ? 'Sem crédito (calote)' : 'Com acesso ao crédito',
        ]}
        ajuda="Dívida pública em relação ao PIB de 12 meses. Os juros (Selic, mais prêmio de risco depois de um calote) são pagos todo mês."
      />
      <Card
        titulo="Impostômetro (ano por tributo)"
        valor={dinheiro(totalImpostometro(estado.impostometro))}
        cor="text-rose-300"
        linhas={
          estado.impostometro
            ? (Object.keys(NOMES_TRIBUTO) as TipoTributo[])
                .filter((k) => estado.impostometro!.porTipo[k] > 0)
                .sort((a, b) => estado.impostometro!.porTipo[b] - estado.impostometro!.porTipo[a])
                .slice(0, 4)
                .map((k) => `${NOMES_TRIBUTO[k]} ${dinheiro(estado.impostometro!.porTipo[k])}`)
            : ['Nada arrecadado ainda']
        }
        ajuda="Tudo o que o Estado arrecadou em impostos neste ano do jogo, separado por tributo (passe o mouse no impostômetro do topo para ver a lista completa). Zera na virada do ano."
      />
      <Card
        titulo="Inflação mensal"
        valor={ind.inflMensal === null ? '—' : sinal(ind.inflMensal, 2)}
        cor={ind.inflMensal === null ? 'text-slate-400' : corInfl(ind.inflMensal * 12)}
        linhas={[`Preço da comida $${estado.precoMedioComida.toFixed(2)}`]}
        ajuda="Variação do preço médio da comida de um mês para o outro."
      />
      <Card
        titulo={ind.infl.rotulo === 'Inflação 12 meses' ? 'Inflação anual (12m)' : 'Inflação anualizada'}
        valor={ind.infl.medida ? sinal(ind.infl.valor) : '—'}
        cor={ind.infl.medida ? corInfl(ind.infl.valor) : 'text-slate-400'}
        linhas={[`Meta ${pct(estado.metaInflacaoPct ?? 0)} · Selic ${pct(estado.selicAnualPct ?? 0)}`]}
        ajuda="Inflação que o Banco Central usa para decidir a Selic."
      />
      <Card
        titulo="Custo de vida"
        valor={`${dinheiro(ind.cv.total)}/mês`}
        cor={ind.inflCustoVida12m === null ? 'text-slate-100' : corInfl(ind.inflCustoVida12m)}
        linhas={[
          `Índice ${ind.custoVidaIdx === null ? '—' : ind.custoVidaIdx.toFixed(0)} · 12m ${ind.inflCustoVida12m === null ? '—' : sinal(ind.inflCustoVida12m)}`,
          `Comida pesa ${pct(ind.pesoComidaCesta, 0)} da cesta`,
        ]}
        ajuda={
          'Quanto custa um mês de vida de um adulto: 30 dias de comida, 1 aluguel médio, 2 bens de loja, 2 idas ao lazer e 1 serviço de artesão, aos preços de hoje.\n' +
          'Índice: começo da economia = 100. 12m: quanto a cesta subiu em um ano (a inflação do custo de vida, não só do pão).'
        }
      />
      <Card
        titulo="Poder de compra"
        valor={ind.cestasHoje > 0 ? `${ind.cestasHoje.toFixed(1).replace('.', ',')} cestas` : '—'}
        cor={ind.cestasHoje >= 3 ? 'text-emerald-400' : ind.cestasHoje >= 1.5 ? 'text-amber-300' : 'text-rose-400'}
        linhas={[
          `Salário médio = ${ind.custosVidaHoje.toFixed(1).replace('.', ',')} custos de vida`,
          `Índice ${ind.poderCompraIdx === null ? '—' : ind.poderCompraIdx.toFixed(0)} (início = 100) · cesta ${dinheiro(ind.cv.cestaBasica)}`,
        ]}
        ajuda={
          'Quantas cestas básicas (30 dias de comida) o salário médio compra. Abaixo de 2 cestas a comida passa de metade do salário e a sociedade fica presa na subsistência: sobra pouco para comprar outras coisas.\n' +
          'Custos de vida: quantas cestas amplas (comida, moradia, bens, lazer e serviços) o salário paga.'
        }
      />
      <Card
        titulo="Índice de poupança"
        valor={pct(ind.txPoupanca)}
        cor="text-emerald-400"
        linhas={[`Guardado ${dinheiro(ind.poupado)}`, `Em mãos ${dinheiro(ind.liquido)}`]}
        ajuda="Parcela da riqueza das pessoas que está guardada (banco e previdência) em vez de circulando."
      />
      <Card
        titulo="Capital (ordem superior)"
        valor={dinheiro(ind.cap3 + ind.cap4)}
        cor="text-sky-400"
        linhas={[
          `Perto do consumo ${dinheiro(ind.cap3)} · longe ${dinheiro(ind.cap4)}`,
          ind.obrasAndando > 0
            ? `${ind.obrasAndando} obras (${ind.obrasLongas} longas) · ${dinheiro(ind.emObra)} gastos`
            : estado.modoJogo === 'sobrevivencia' && estado.selvagemMax
              ? `Fartura da mata ${((100 * (estado.selvagem ?? 0)) / estado.selvagemMax).toFixed(0)}%`
              : `Empresas valem ${dinheiro(ind.capitalProd)}`,
        ]}
        ajuda="Bens de capital prontos (arado, barcos, forno, moinho, máquinas), divididos entre os de ordem 3 (obra curta, perto do consumo) e ordem 4 (obra longa, longe do consumo). Obras longas são as que mais dependem do juro."
      />
      <Card
        titulo="Juro de mercado × natural"
        valor={
          estado.juroNaturalMes === undefined
            ? '—'
            : `${pct(anualizarMes(estado.jurosEmprestimoMes), 0)} × ${pct(anualizarMes(estado.juroNaturalMes), 0)}`
        }
        cor={
          estado.juroNaturalMes === undefined
            ? 'text-slate-400'
            : estado.jurosEmprestimoMes < estado.juroNaturalMes - 0.002
              ? 'text-rose-400'
              : estado.jurosEmprestimoMes > estado.juroNaturalMes + 0.004
                ? 'text-amber-300'
                : 'text-emerald-400'
        }
        linhas={[
          estado.juroNaturalMes === undefined
            ? 'Calculando com a poupança…'
            : estado.jurosEmprestimoMes < estado.juroNaturalMes - 0.002
              ? 'Crédito barato demais: boom artificial'
              : estado.jurosEmprestimoMes > estado.juroNaturalMes + 0.004
                ? 'Crédito caro: investimento freia'
                : 'Perto do equilíbrio',
          `Selic ${pct(estado.selicAnualPct ?? 0)} · ${estado.modoCopom === 'livre' ? 'juro livre' : estado.modoCopom === 'manual' ? 'fixada' : 'Copom'}`,
        ]}
        ajuda="Juro de mercado = o que o banco cobra. Juro natural = a taxa que equilibra a poupança real com a procura por crédito (a impaciência do poupador marginal). Quando o de mercado fica abaixo do natural, obras longas parecem lucrativas sem que exista poupança para elas: é o começo do ciclo austríaco."
      />
      <Card
        titulo="Ciclo econômico"
        valor={
          estado.faseCiclo === 'boom'
            ? 'Boom artificial'
            : estado.faseCiclo === 'crise'
              ? 'Crise'
              : estado.faseCiclo === 'aperto'
                ? 'Crédito caro'
                : 'Equilíbrio'
        }
        cor={
          estado.faseCiclo === 'boom'
            ? 'text-amber-300'
            : estado.faseCiclo === 'crise'
              ? 'text-rose-400'
              : estado.faseCiclo === 'aperto'
                ? 'text-sky-300'
                : 'text-emerald-400'
        }
        linhas={[
          `${estado.capitalStats?.obrasConcluidas ?? 0} obras prontas · ${estado.capitalStats?.obrasAbandonadas ?? 0} abandonadas`,
          `Malinvestimento ${dinheiro(estado.capitalStats?.malinvestimento ?? 0)}`,
        ]}
        ajuda="Boom: juro abaixo do natural e obras começando. Crise: obras abandonadas (o dinheiro gasto nelas é malinvestimento). Crédito caro: juro acima do natural ou banco sem capital para emprestar."
      />
      <Card
        titulo="Peso parasitário do Estado"
        valor={pct(ind.pesoEstado)}
        cor={ind.pesoEstado > 35 ? 'text-rose-400' : ind.pesoEstado > 20 ? 'text-amber-300' : 'text-emerald-400'}
        linhas={[
          `${ind.estatais} no Estado (1 p/ ${ind.razaoProdutivos > 0 ? (1 / ind.razaoProdutivos).toFixed(1) : '—'} priv.)`,
          `Consumo ${dinheiro(ind.massaEstatal + ind.transferencias)}/mês`,
        ]}
        ajuda="Folha do Estado e transferências (benefícios e aposentadoria) como fatia da renda total: quanto do consumo não vem de produção para o mercado."
      />
      <Card
        titulo="Expansão da base monetária"
        valor={ind.expansao12m === null ? '—' : sinal(ind.expansao12m, 0)}
        cor={ind.expansao12m === null ? 'text-slate-400' : ind.expansao12m > 25 ? 'text-rose-400' : 'text-slate-100'}
        linhas={[
          `Impresso em 12m: ${dinheiro(ind.impresso)} (${sinal(ind.impressoPct, 0)})`,
          `Outras fontes: ${ind.outrasFontes >= 0 ? '+' : '-'}${dinheiro(Math.abs(ind.outrasFontes))}`,
        ]}
        ajuda={
          'Quanto o dinheiro total cresceu em 12 meses: em mãos + poupança + caixa das empresas, comparado com o mesmo total de um ano atrás.\n' +
          'Impresso: o que o Banco Central criou no período (gasto do governo, resgate do banco, crédito público).\n' +
          'Outras fontes: o resto da variação. Dinheiro só trocando de lugar (da mão para o banco ou para a empresa) não muda o total; ' +
          'o que entra aqui é crédito do banco às empresas, juro da poupança, impostos e gastos do governo e quem emigra levando dinheiro.'
        }
      />
      <div
        className="px-3 py-2.5"
        title="Como a força de trabalho (16 a 64 anos) se divide: autônomos (vendem o próprio serviço: artesão e garimpeiro), empregados (com carteira numa empresa), empresários (têm negócio próprio: fazenda, barco ou loja, sozinhos, e donos de empresas com equipe), funcionários públicos (servidores e políticos) e desempregados. A soma dá 100%."
      >
        <div className="text-[11px] text-slate-400">Ocupação (16 a 64 anos)</div>
        {(
          [
            ['Empregados', ind.pEmp, 'text-sky-300'],
            ['Autônomos', ind.pAut, 'text-emerald-300'],
            ['· artesãos', ind.pCpOficio, 'text-emerald-300/70'],
            ['· garimpo', ind.pCpGarimpo, 'text-emerald-300/70'],
            ['Empresários', ind.pDono, 'text-violet-300'],
            ['· fazenda e barco próprio', ind.pCpRoca, 'text-violet-300/70'],
            ['· loja e banca', ind.pCpLoja, 'text-violet-300/70'],
            ['· empresas com equipe', ind.pDonoEmpresa, 'text-violet-300/70'],
            ['Func. públicos', ind.pEst, 'text-amber-300'],
            ['Desempregados', ind.pDes, ind.pDes > 10 ? 'text-rose-400' : 'text-slate-200'],
          ] as const
        ).map(([nome, v, cor]) => (
          <div key={nome} className="flex items-baseline justify-between text-[11px] font-mono-tabular">
            <span className="text-slate-400">{nome}</span>
            <span className={`font-semibold ${cor}`}>{pct(v, 1)}</span>
          </div>
        ))}
      </div>
      <div
        className="px-3 py-2.5"
        title="Como os adultos dividiram o que gastaram no último mês. A comida inclui o que os agricultores comeram da própria colheita, pelo preço do grão. Comida acima de 50% indica armadilha da subsistência; em países ricos ela fica perto de 10 a 15%, no Brasil uns 18 a 21%."
      >
        <div className="text-[11px] text-slate-400">Orçamento das famílias · {dinheiro(ind.gastoTotalMes)}/mês</div>
        {ind.orcamento.map(({ k, pct: v }) => (
          <div key={k} className="flex items-baseline justify-between text-[11px] font-mono-tabular">
            <span className="text-slate-400">{NOMES_CATEGORIA_GASTO[k]}</span>
            <span className={`font-semibold ${k === 'comida' && v > 50 ? 'text-rose-400' : 'text-slate-200'}`}>{pct(v, 1)}</span>
          </div>
        ))}
      </div>
      <Card
        titulo="Lazer e ânimo"
        valor={`${ind.animoMedio.toFixed(0)}/100`}
        cor={ind.animoMedio < 25 ? 'text-rose-400' : ind.animoMedio < 45 ? 'text-amber-300' : 'text-pink-300'}
        linhas={[
          `${ind.lazerAbertos} casas · ${estado.visitasLazerMes ?? 0} visitas no mês`,
          `Gasto ${dinheiro(ind.gastoLazerMes)}/mês (${pct(ind.gastoLazerPct, 1)} da renda)`,
        ]}
        ajuda="Ânimo médio dos adultos (0 a 100). Cai todo dia e só sobe com bar e teatro, que dão cada vez menos ânimo a quem já está animado (utilidade marginal decrescente). O gasto mostra quanto do consumo vai para diversão."
      />
      <Card
        titulo="PIB (renda do mês)"
        valor={dinheiro(ind.pibMes)}
        cor="text-amber-300"
        linhas={[`Por habitante ${dinheiro(ind.pibPerCapita)}`, `Estado = ${pct(ind.pibEstadoPct, 0)} do PIB`]}
        ajuda="PIB pela ótica da renda: salários, renda dos autônomos, pró-labore, lucros das empresas e folha do Estado em um mês."
      />
      <Card
        titulo="Mobilidade e empreendedorismo"
        valor={`${pct(ind.empreend)} donos`}
        cor="text-violet-300"
        linhas={[
          `↑${estado.totalSubiramTier} · ↓${estado.totalCairamTier} · ${ind.selfMade} self-made`,
          `Donos + autônomos ${pct(ind.empreendTotal, 0)} dos adultos`,
        ]}
        ajuda="Taxa de empreendedorismo: donos de empresa entre os adultos. Mobilidade: quem subiu ou caiu de classe social."
      />
    </section>
  );
};
