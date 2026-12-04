/**
 * Formatação de números para o painel. Valores abaixo de 1 milhão aparecem por extenso; acima disso são
 * abreviados (mi, bi, tri, quatri) e, se passarem de 1e18, viram notação científica curta. Assim uma
 * hiperinflação não estoura o layout dos cartões.
 */
const ESCALAS: [number, string][] = [
  [1e15, 'quatri'],
  [1e12, 'tri'],
  [1e9, 'bi'],
  [1e6, 'mi'],
];

export function numeroCurto(v: number, casas = 0): string {
  if (!Number.isFinite(v)) return v > 0 ? '∞' : v < 0 ? '-∞' : '—';
  const abs = Math.abs(v);
  if (abs >= 1e18) {
    const [m, e] = v.toExponential(1).split('e');
    return `${m.replace('.', ',')}e${e.replace('+', '')}`;
  }
  for (const [lim, nome] of ESCALAS) {
    if (abs >= lim) {
      const x = v / lim;
      const c = Math.abs(x) >= 100 ? 0 : Math.abs(x) >= 10 ? 1 : 2;
      return `${x.toLocaleString('pt-BR', { maximumFractionDigits: c })} ${nome}`;
    }
  }
  return v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

/** Valor em dinheiro: "$1.234", "$12,5 mi", "$3,4 tri", "$2,7e53". */
export function moedaCurta(v: number, casas = 0): string {
  return `${v < 0 ? '-' : ''}$${numeroCurto(Math.abs(v), casas)}`;
}

/** Percentual: "15,6%", "1.096,1%" e, acima de 1 milhão por cento, abreviado ("8,8e50%"). */
export function pctCurto(v: number, casas = 1): string {
  return `${numeroCurto(v, casas)}%`;
}
