/**
 * Teste de rodada longa: simula vários mundos por muitos anos e falha se a economia sair do razoável
 * (hiperinflação, dinheiro surgindo do nada ou dívida de empresa crescendo só no papel).
 *
 * Uso: npm run teste:longo            (2 mundos, 50 anos)
 *      npm run teste:longo -- 30 4    (4 mundos, 30 anos)
 */
import { criarEstadoInicial, avancarDias, type EstadoSimulacao } from '../src/engine/simulation';

const ANOS = Number(process.argv[2] ?? 50);
const MUNDOS = Number(process.argv[3] ?? 2);

// Limites folgados: a simulação é aleatória, então só pegam explosões de verdade
const PRECO_MAX_X = 20; // preço da comida até 20x o do ano 1
const DINHEIRO_MAX_X = 50; // dinheiro das pessoas (em mãos + banco) por habitante até 50x o do ano 1
const DIVIDA_EMPRESAS_MAX_X = 50; // dívida das empresas com o banco até 50x o dinheiro das pessoas
const SELIC_MAX_SUSTENTADA = 200; // Selic acima disso por 3 anos seguidos indica espiral

function medir(s: EstadoSimulacao) {
  const vivos = s.cidadaos.filter((c) => c.vivo);
  const dinheiro = vivos.reduce((t, c) => t + c.dinheiro + (c.poupanca || 0) + (c.fundoPrevidencia || 0), 0);
  const dividaEmp = s.empresas.filter((e) => e.ativa).reduce((t, e) => t + e.dividaBanco, 0);
  return { pop: vivos.length, preco: s.precoMedioComida, dinheiroPc: dinheiro / Math.max(1, vivos.length), dinheiro, dividaEmp, selic: s.selicAnualPct };
}

const fmt = (v: number) => (Math.abs(v) >= 1e6 ? v.toExponential(2) : v.toFixed(2));
let falhas = 0;

for (let m = 0; m < MUNDOS; m++) {
  const modo = m % 2 === 0 ? 'padrao' : 'sobrevivencia';
  let s: EstadoSimulacao = criarEstadoInicial({ modo: modo as never });
  // o jogo liga o custo de deslocamento por padrão (ônibus); TESTE_SEM_DESLOC=1 desliga
  s.custoDeslocamento = process.env.TESTE_SEM_DESLOC !== "1";
  s = avancarDias(s, 365);
  const base = medir(s);
  let anosSelicAlta = 0;
  const erros: string[] = [];
  for (let ano = 2; ano <= ANOS && erros.length === 0; ano++) {
    s = avancarDias(s, 365);
    // Sem isso a memória cresce com os anos (o jogo também corta o histórico)
    s.logs = s.logs.slice(-100);
    s.historico = s.historico.slice(-100);
    const r = medir(s);
    if (r.pop === 0) break;
    if (!Number.isFinite(r.preco) || r.preco > base.preco * PRECO_MAX_X)
      erros.push(`ano ${ano}: comida a $${fmt(r.preco)} (ano 1: $${fmt(base.preco)})`);
    if (!Number.isFinite(r.dinheiroPc) || r.dinheiroPc > base.dinheiroPc * DINHEIRO_MAX_X)
      erros.push(`ano ${ano}: dinheiro por habitante $${fmt(r.dinheiroPc)} (ano 1: $${fmt(base.dinheiroPc)})`);
    if (r.dividaEmp > Math.max(1000, r.dinheiro) * DIVIDA_EMPRESAS_MAX_X)
      erros.push(`ano ${ano}: dívida das empresas $${fmt(r.dividaEmp)} contra $${fmt(r.dinheiro)} de dinheiro das pessoas`);
    anosSelicAlta = r.selic > SELIC_MAX_SUSTENTADA ? anosSelicAlta + 1 : 0;
    if (anosSelicAlta >= 3) erros.push(`ano ${ano}: Selic acima de ${SELIC_MAX_SUSTENTADA}% há 3 anos (${r.selic}%)`);
  }
  const fim = medir(s);
  const status = erros.length ? 'FALHOU' : 'ok';
  console.log(
    `Mundo ${m + 1} (${modo}): ${status} · ano final pop ${fim.pop}, comida $${fmt(fim.preco)}, Selic ${fim.selic}%, dinheiro/hab $${fmt(fim.dinheiroPc)}`
  );
  for (const e of erros) console.log(`  - ${e}`);
  if (erros.length) falhas++;
}

if (falhas) {
  console.error(`${falhas} de ${MUNDOS} mundos saíram do razoável.`);
  process.exit(1);
}
console.log(`Todos os ${MUNDOS} mundos ficaram estáveis por ${ANOS} anos.`);
