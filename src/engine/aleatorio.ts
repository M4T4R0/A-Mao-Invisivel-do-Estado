/**
 * Sorteio com semente para a simulação. Com a mesma semente, o mesmo mundo dá sempre o mesmo resultado,
 * o que permite comparar duas versões do motor número a número (teste de referência).
 *
 * O estado do sorteio vai junto com o mundo (EstadoSimulacao.sementeSorteio): avancarDias retoma dele e
 * grava de volta no fim, então salvar e carregar um mundo não muda o que acontece depois.
 */

let estadoAtual = 0x9e3779b9;

/** Número entre 0 (incluído) e 1 (excluído), como Math.random. Gerador mulberry32. */
export function aleatorio(): number {
  estadoAtual = (estadoAtual + 0x6d2b79f5) | 0;
  let t = estadoAtual;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** Recomeça o sorteio a partir de uma semente (ou do estado gravado num mundo). */
export function semearAleatorio(semente: number): void {
  estadoAtual = semente | 0;
}

/** Estado atual do sorteio, para gravar no mundo. */
export function estadoAleatorio(): number {
  return estadoAtual;
}

/** Semente nova de verdade (usada só para criar mundos). */
export function sortearSemente(): number {
  return Math.floor(Math.random() * 2147483647);
}
