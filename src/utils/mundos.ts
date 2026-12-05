import { atualizarEstradas, corrigirNomesPorSexo, criarEstadoInicial, EstadoSimulacao } from '../engine/simulation';
import { gerarMapa, mapaValido } from '../engine/terreno';
import { ativarRegras } from '../regras';

const CHAVE = 'brasil-simulator:mundos:v1';
export const MAX_MUNDOS_SALVOS = 8;

export interface MundoSalvo {
  id: string;
  nome: string;
  salvoEm: number;
  dia: number;
  populacao: number;
  mapaSeed: number;
  estado: EstadoSimulacao;
}

interface ArquivoMundo {
  formato: 'brasil-simulator-mundo';
  versao: 1;
  nome: string;
  salvoEm: number;
  estado: EstadoSimulacao;
}

export function listarMundos(): MundoSalvo[] {
  try {
    const bruto = localStorage.getItem(CHAVE);
    if (!bruto) return [];
    const lista = JSON.parse(bruto);
    return Array.isArray(lista) ? (lista as MundoSalvo[]) : [];
  } catch {
    return [];
  }
}

function gravarLista(lista: MundoSalvo[]): void {
  localStorage.setItem(CHAVE, JSON.stringify(lista));
}

/** Garante que um estado carregado (de um save antigo ou de arquivo) tenha todos os campos atuais. */
export function normalizarEstado(bruto: unknown): EstadoSimulacao {
  const r = bruto as Partial<EstadoSimulacao> | null;
  if (
    !r ||
    typeof r !== 'object' ||
    !Array.isArray(r.cidadaos) ||
    !Array.isArray(r.empresas) ||
    typeof r.dia !== 'number' ||
    typeof r.mapaSeed !== 'number'
  ) {
    throw new Error('Arquivo de mundo inválido.');
  }
  const padrao = criarEstadoInicial({ mapaSeed: r.mapaSeed });
  const vivos = r.cidadaos.filter((c) => c && c.vivo).length;
  const estado: EstadoSimulacao = {
    ...padrao,
    ...(r as EstadoSimulacao),
    // Saves antigos só tinham a semente: o terreno é gerado dela (o mesmo mapa que o jogo desenharia)
    mapa: mapaValido(r.mapa) ? r.mapa : gerarMapa(r.mapaSeed),
    // Saves antigos não tinham poupança nem tamanho de referência do mundo
    cidadaos: r.cidadaos.map((c) => ({
      ...c,
      poupanca: typeof c.poupanca === 'number' ? c.poupanca : 0,
      fundoPrevidencia: typeof c.fundoPrevidencia === 'number' ? c.fundoPrevidencia : 0,
      aposentadoriaPrivadaMes: typeof c.aposentadoriaPrivadaMes === 'number' ? c.aposentadoriaPrivadaMes : 0,
    })),
    populacaoReferencia:
      typeof r.populacaoReferencia === 'number'
        ? r.populacaoReferencia
        : Math.max(40, Math.min(300, Math.round(vivos || 60))),
    reservaBanco: typeof r.reservaBanco === 'number' ? r.reservaBanco : padrao.reservaBanco,
    historico: Array.isArray(r.historico) ? r.historico : padrao.historico,
    logs: Array.isArray(r.logs) ? r.logs : padrao.logs,
    rotasComerciais: [],
  };
  // Nomes trocados de saves antigos (homem com nome de mulher e vice-versa)
  corrigirNomesPorSexo(estado.cidadaos);
  // O deslocamento agora sempre conta; casamento vem ligado em quem nunca mexeu nele
  estado.custoDeslocamento = true;
  // Saves de antes da rede de estradas foram criados com o casamento desligado por padrão: liga agora
  if (r.casamentos === undefined || !(r as { estradas?: unknown }).estradas) estado.casamentos = true;
  // Os painéis leem as regras já com os ajustes deste mundo, antes mesmo do primeiro dia rodar
  ativarRegras(estado.regrasAjustes);
  // Saves de antes da rede de estradas: traça a rede ligando as empresas e os bairros que já existem
  if (!estado.estradas || !Array.isArray(estado.estradas.cel)) {
    estado.estradas = undefined;
    atualizarEstradas(estado, true);
  }
  return estado;
}

export function salvarMundo(nome: string, estado: EstadoSimulacao): MundoSalvo {
  const limpo = nome.trim() || `Mundo do dia ${estado.dia}`;
  const novo: MundoSalvo = {
    id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
    nome: limpo,
    salvoEm: Date.now(),
    dia: estado.dia,
    populacao: estado.cidadaos.filter((c) => c.vivo).length,
    mapaSeed: estado.mapaSeed,
    estado,
  };
  let lista = [novo, ...listarMundos()].slice(0, MAX_MUNDOS_SALVOS);
  // Se estourar a cota do navegador, descarta os saves mais antigos até caber
  for (;;) {
    try {
      gravarLista(lista);
      return novo;
    } catch {
      if (lista.length <= 1) {
        throw new Error('Sem espaço no navegador. Use "Exportar .json" para guardar em arquivo.');
      }
      lista = lista.slice(0, -1);
    }
  }
}

export function excluirMundo(id: string): void {
  try {
    gravarLista(listarMundos().filter((m) => m.id !== id));
  } catch {
    /* sem armazenamento disponível */
  }
}

export function exportarMundoArquivo(nome: string, estado: EstadoSimulacao): void {
  const arquivo: ArquivoMundo = {
    formato: 'brasil-simulator-mundo',
    versao: 1,
    nome: nome.trim() || `Mundo do dia ${estado.dia}`,
    salvoEm: Date.now(),
    estado,
  };
  const blob = new Blob([JSON.stringify(arquivo)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${arquivo.nome.replace(/[^\w\-]+/g, '_') || 'mundo'}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function lerArquivoMundo(arquivo: File): Promise<{ nome: string; estado: EstadoSimulacao }> {
  const texto = await arquivo.text();
  const json = JSON.parse(texto) as Partial<ArquivoMundo>;
  if (json.formato !== 'brasil-simulator-mundo' || !json.estado) {
    throw new Error('Esse arquivo não é um mundo do A Mão Invisível do Estado Simulator.');
  }
  return { nome: json.nome ?? arquivo.name, estado: normalizarEstado(json.estado) };
}
