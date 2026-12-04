import { MapaSerial, mapaValido } from '../engine/terreno';

const CHAVE = 'brasil-simulator:mapas:v1';
export const MAX_MAPAS_SALVOS = 16;

export interface MapaSalvo {
  id: string;
  nome: string;
  salvoEm: number;
  cols: number;
  rows: number;
  mapa: MapaSerial;
}

interface ArquivoMapa {
  formato: 'brasil-simulator-mapa';
  versao: 1;
  nome: string;
  salvoEm: number;
  mapa: MapaSerial;
}

export function listarMapas(): MapaSalvo[] {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return [];
    const lista = JSON.parse(bruto);
    return Array.isArray(lista) ? (lista as MapaSalvo[]).filter((m) => m && mapaValido(m.mapa)) : [];
  } catch {
    return [];
  }
}

function gravar(lista: MapaSalvo[]): void {
  localStorage.setItem(CHAVE, JSON.stringify(lista));
}

/** Guarda um mapa (só o terreno, sem a economia) na biblioteca do navegador. */
export function salvarMapa(nome: string, mapa: MapaSerial): MapaSalvo {
  const novo: MapaSalvo = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    nome: nome.trim() || `Mapa ${mapa.cols}x${mapa.rows}`,
    salvoEm: Date.now(),
    cols: mapa.cols,
    rows: mapa.rows,
    mapa,
  };
  let lista = [novo, ...listarMapas()].slice(0, MAX_MAPAS_SALVOS);
  for (;;) {
    try {
      gravar(lista);
      return novo;
    } catch {
      if (lista.length <= 1) throw new Error('Sem espaço no navegador. Use "Exportar" para guardar o mapa em arquivo.');
      lista = lista.slice(0, -1);
    }
  }
}

export function excluirMapa(id: string): void {
  try {
    gravar(listarMapas().filter((m) => m.id !== id));
  } catch {
    /* sem armazenamento disponível */
  }
}

export function exportarMapaArquivo(nome: string, mapa: MapaSerial): void {
  const arquivo: ArquivoMapa = {
    formato: 'brasil-simulator-mapa',
    versao: 1,
    nome: nome.trim() || `Mapa ${mapa.cols}x${mapa.rows}`,
    salvoEm: Date.now(),
    mapa,
  };
  const blob = new Blob([JSON.stringify(arquivo)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${arquivo.nome.replace(/[^\w\-]+/g, '_') || 'mapa'}.mapa.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function lerArquivoMapa(arquivo: File): Promise<{ nome: string; mapa: MapaSerial }> {
  const json = JSON.parse(await arquivo.text()) as Partial<ArquivoMapa>;
  if (json.formato !== 'brasil-simulator-mapa' || !mapaValido(json.mapa)) {
    throw new Error('Esse arquivo não é um mapa do A Mão Invisível do Estado Simulator.');
  }
  return { nome: json.nome ?? arquivo.name, mapa: json.mapa };
}
