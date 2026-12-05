/**
 * Teste de referência: prova que uma mudança no motor NÃO mudou a economia.
 *
 * Roda mundos com semente fixa por alguns anos e compara, número a número, com a referência gravada em
 * scripts/referencia.json. Serve para mudanças que devem ser neutras (mover constantes para os arquivos
 * de regras, reorganizar código). Quando a mudança é de propósito (recalibrar), grave uma nova referência.
 *
 * Uso: npm run teste:referencia              (compara com a referência)
 *      npm run teste:referencia -- --gravar   (grava uma nova referência)
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { avancarDias, calcularPibMes, criarEstadoInicial, type EstadoSimulacao } from '../src/engine/simulation';

const ARQUIVO = fileURLToPath(new URL('./referencia.json', import.meta.url));
const ANOS = 10;
const GRAVAR = process.argv.includes('--gravar');

/** Mundos de teste: um normal e um de sobrevivência com os sistemas opcionais ligados. */
const MUNDOS = [
  { nome: 'padrao', mapaSeed: 424242, semente: 12345, modo: 'padrao', opcionais: false },
  { nome: 'sobrevivencia-completo', mapaSeed: 777001, semente: 98765, modo: 'sobrevivencia', opcionais: true },
] as const;

function arred(v: number | undefined): number | null {
  return v == null || !Number.isFinite(v) ? null : Number(v.toPrecision(12));
}

function medir(s: EstadoSimulacao) {
  const vivos = s.cidadaos.filter((c) => c.vivo);
  const adultos = vivos.filter((c) => c.idadeDias >= 16 * 365);
  const empregados = adultos.filter((c) => s.empresas.some((e) => e.ativa && e.funcionariosIds.includes(c.id))).length;
  return {
    dia: s.dia,
    populacao: vivos.length,
    precoComida: arred(s.precoMedioComida),
    dinheiroPessoas: arred(vivos.reduce((t, c) => t + c.dinheiro + (c.poupanca || 0), 0)),
    pibMes: arred(calcularPibMes(s)),
    empresasAtivas: s.empresas.filter((e) => e.ativa).length,
    empregados,
    selic: arred(s.selicAnualPct),
    mortesFome: s.mortesPorFome,
  };
}

/** Impressão digital do mundo inteiro: qualquer diferença em qualquer campo muda o código. */
function digital(s: EstadoSimulacao): string {
  return createHash('sha256').update(JSON.stringify(s)).digest('hex').slice(0, 16);
}

const resultado: Record<string, { anos: ReturnType<typeof medir>[]; digital: string }> = {};
for (const m of MUNDOS) {
  let s = criarEstadoInicial({ mapaSeed: m.mapaSeed, semente: m.semente, modo: m.modo as never });
  if (m.opcionais) {
    s.dinamicaSocial = true;
    s.casamentos = true;
    s.saudeIndividual = true;
    s.crimeSeguranca = true;
  }
  const anos: ReturnType<typeof medir>[] = [];
  for (let ano = 1; ano <= ANOS; ano++) {
    s = avancarDias(s, 365);
    anos.push(medir(s));
  }
  resultado[m.nome] = { anos, digital: digital(s) };
  const f = anos[anos.length - 1];
  console.log(`${m.nome}: ${ANOS} anos, pop ${f.populacao}, comida ${f.precoComida}, empresas ${f.empresasAtivas}, digital ${resultado[m.nome].digital}`);
}

if (GRAVAR || !existsSync(ARQUIVO)) {
  writeFileSync(ARQUIVO, JSON.stringify(resultado, null, 2) + '\n');
  console.log(`Referência gravada em scripts/referencia.json`);
  process.exit(0);
}

const ref = JSON.parse(readFileSync(ARQUIVO, 'utf8')) as typeof resultado;
let falhas = 0;
for (const m of MUNDOS) {
  const a = resultado[m.nome];
  const r = ref[m.nome];
  if (!r) {
    console.log(`FALHA ${m.nome}: não existe na referência`);
    falhas++;
    continue;
  }
  for (let i = 0; i < a.anos.length; i++) {
    for (const k of Object.keys(a.anos[i]) as (keyof ReturnType<typeof medir>)[]) {
      if (a.anos[i][k] !== r.anos[i]?.[k]) {
        console.log(`FALHA ${m.nome} ano ${i + 1}: ${k} = ${a.anos[i][k]} (referência ${r.anos[i]?.[k]})`);
        falhas++;
      }
    }
    if (falhas) break;
  }
  if (!falhas && a.digital !== r.digital) {
    console.log(`FALHA ${m.nome}: indicadores iguais, mas o estado do mundo mudou (digital ${a.digital}, referência ${r.digital})`);
    falhas++;
  }
}
if (falhas) {
  console.log('A economia mudou. Se foi de propósito, grave de novo: npm run teste:referencia -- --gravar');
  process.exit(1);
}
console.log('OK: a economia deu exatamente os mesmos números da referência.');
