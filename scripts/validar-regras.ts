/**
 * Confere os arquivos de regras (src/regras/*.json) contra o esquema: todo número precisa existir,
 * ter descrição e limites em src/regras/esquema.ts e estar dentro da faixa. Roda antes do build:
 * se falhar, a versão não é publicada.
 *
 * Uso: npm run regras:validar
 */
import { validarRegras } from '../src/regras';

const erros = validarRegras();
if (erros.length) {
  console.error(`Regras com problema (${erros.length}):`);
  for (const e of erros) console.error('  - ' + e);
  process.exit(1);
}
console.log('Regras OK.');
