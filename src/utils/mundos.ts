import { atualizarEstradas, corrigirNomesPorSexo, criarEstadoInicial, Empresa, espalharCasasSobrepostas, EstadoSimulacao, sincronizarPrediosPublicos, TipoLazer } from '../engine/simulation';
import { gerarMapa, lerGrade, locaisCivicos, mapaValido } from '../engine/terreno';
import { ativarRegras, R } from '../regras';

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
    empresas: r.empresas.map((e) => ({ ...e, saldoBanco: typeof e.saldoBanco === 'number' ? e.saldoBanco : 0 })),
    depositosEmpresas: typeof r.depositosEmpresas === 'number' ? r.depositosEmpresas : 0,
    populacaoReferencia:
      typeof r.populacaoReferencia === 'number'
        ? r.populacaoReferencia
        : Math.max(40, Math.min(300, Math.round(vivos || 60))),
    reservaBanco: typeof r.reservaBanco === 'number' ? r.reservaBanco : padrao.reservaBanco,
    historico: Array.isArray(r.historico) ? r.historico : padrao.historico,
    logs: Array.isArray(r.logs) ? r.logs : padrao.logs,
    rotasComerciais: [],
    // Preserva o marcador do save original (padrao nasce com true para mundos novos)
    casasEspalhadas: r.casasEspalhadas === true,
  };
  // Nomes trocados de saves antigos (homem com nome de mulher e vice-versa)
  corrigirNomesPorSexo(estado.cidadaos);
  // O deslocamento agora sempre conta; casamento vem ligado em quem nunca mexeu nele
  estado.custoDeslocamento = true;
  if (r.casamentos === undefined) estado.casamentos = true;
  // Os painéis leem as regras já com os ajustes deste mundo, antes mesmo do primeiro dia rodar
  ativarRegras(estado.regrasAjustes);

  if (estado.comercio) {
    const c = estado.comercio;
    const defMad = R.comercioExterior.precoMundialInicial.madeira;
    if (c.precoMundial && c.precoMundial.madeira === undefined) c.precoMundial.madeira = defMad;
    if (c.exportUnMes && c.exportUnMes.madeira === undefined) c.exportUnMes.madeira = 0;
    if (c.importUnMes && c.importUnMes.madeira === undefined) c.importUnMes.madeira = 0;
    if (c.exportUnUltimoMes && c.exportUnUltimoMes.madeira === undefined) c.exportUnUltimoMes.madeira = 0;
    if (c.importUnUltimoMes && c.importUnUltimoMes.madeira === undefined) c.importUnUltimoMes.madeira = 0;
    if (c.usadoHoje && c.usadoHoje.madeira === undefined) c.usadoHoje.madeira = 0;
  }

  // Migração de saves antigos: casas de lazer (lazerLocais) viram empresas reais ('bar' / 'teatro')
  if (Array.isArray(estado.lazerLocais) && estado.lazerLocais.length > 0) {
    const porId = new Map(estado.cidadaos.map((c) => [c.id, c]));
    const legadosPorId = new Map<number, number>();
    const salBase = Math.max(185, Math.round(estado.salarioMedioPrivado || 195));
    for (const l of estado.lazerLocais) {
      const tipo: TipoLazer = l.tipo === 'teatro' ? 'teatro' : 'bar';
      const donoCand = l.donoId != null ? porId.get(l.donoId) : undefined;
      const dono =
        donoCand && donoCand.vivo && donoCand.empresaId === null
          ? donoCand
          : estado.cidadaos.find((c) => c.vivo && c.empresaId === null && c.cargo !== 'Político' && c.cargo !== 'Servidor Público');
      const novoId = estado.nextEmpresaId++;
      const funcs: number[] = [];
      for (const fid of l.funcionariosIds ?? []) {
        const f = porId.get(fid);
        if (f && f.vivo && f.empresaId === null) {
          f.empresaId = novoId;
          funcs.push(f.id);
        }
      }
      if (dono) {
        dono.empresaId = novoId;
        dono.cargo = 'Dono / CEO';
        dono.salarioMensal = Math.round(salBase * 1.5);
      }
      const empLazer: Empresa = {
        id: novoId,
        nome: l.nome.replace(/^Taverna\b/, 'Bar'),
        setor: tipo,
        donoId: dono ? dono.id : (l.donoId ?? 1),
        caixa: Math.max(0, l.caixa ?? 50),
        saldoBanco: 0,
        dividaBanco: 0,
        salarioBase: salBase,
        proLabore: Math.round(salBase * 1.5),
        precoFator: 1.0,
        custoAdminMensal: 0,
        valorMercado: Math.max(120, (l.caixa ?? 50) * 1.5),
        receitaCiclo: l.receitaMes ?? 0,
        receitaUltimoCiclo: l.receitaMes ?? 0,
        lucroUltimoCiclo: (l.receitaMes ?? 0) - (l.custoMes ?? 0),
        ciclosPrejuizo: l.mesesNoVermelho ?? 0,
        vagasAbertas: 0,
        funcionariosIds: funcs,
        x: l.x,
        y: l.y,
        ativa: !!l.ativa,
        estoqueInsumo: 0,
        custoInsumoMedio: 0,
        estoqueProduto: 0,
        custoUnitario: 3,
        estoqueBens: 0,
        custoUnitarioBens: 4.8,
        margemLucro: 0.16,
        vendasDia: l.visitasHoje ?? 0,
        encalheDias: 0,
        qualidadeLazer: l.qualidade,
        capacidadeDia: l.capacidadeDia ?? R.lazer.capacidade[tipo],
        visitasHoje: l.visitasHoje ?? 0,
        visitasMes: l.visitasMes ?? 0,
        visitasTotal: l.visitasTotal ?? 0,
        precoIngresso: l.preco,
      };
      estado.empresas.push(empLazer);
      legadosPorId.set(l.id, novoId);
    }
    for (const c of estado.cidadaos) {
      if (c.lazerHojeId != null && legadosPorId.has(c.lazerHojeId)) {
        c.lazerHojeId = legadosPorId.get(c.lazerHojeId)!;
      }
      if ('lazerTrabalhoId' in (c as unknown as Record<string, unknown>)) {
        delete (c as unknown as Record<string, unknown>).lazerTrabalhoId;
      }
    }
  }
  delete estado.lazerLocais;

  // Migração de saves antigos: garante empresa do banco comercial quando o sistema bancário está ativo
  if (
    !estado.empresas.some((e) => e.ativa && e.setor === 'banco') &&
    (estado.modoJogo !== 'sobrevivencia' || (estado.depositosBanco || 0) > 0 || (estado.creditoBancarioTotal || 0) > 0)
  ) {
    const posBanco = locaisCivicos(lerGrade(estado.mapa)).banco;
    const donoBanco =
      estado.cidadaos.find((c) => c.vivo && c.empresaId === null && c.profissao === 'comerciante' && c.cargo !== 'Político' && c.cargo !== 'Servidor Público') ??
      estado.cidadaos.find((c) => c.vivo && c.empresaId === null && c.cargo !== 'Político' && c.cargo !== 'Servidor Público');
    if (donoBanco) {
      const salB = Math.max(215, Math.round(estado.salarioMedioPrivado || 215));
      const empBanco: Empresa = {
        id: estado.nextEmpresaId++,
        nome: 'Banco da Ilha',
        setor: 'banco',
        donoId: donoBanco.id,
        caixa: Math.max(180, Math.round((estado.depositosBanco || 0) * Math.max(0.01, estado.jurosPoupancaMes || 0.01) * 1.5)),
        saldoBanco: 0,
        dividaBanco: 0,
        salarioBase: salB,
        proLabore: Math.round(salB * 1.55),
        precoFator: 1.0,
        custoAdminMensal: 0,
        valorMercado: Math.max(250, Math.round((estado.reservaBanco || 0) * 0.4)),
        receitaCiclo: 0,
        receitaUltimoCiclo: salB * 2.5,
        lucroUltimoCiclo: 0,
        ciclosPrejuizo: 0,
        vagasAbertas: 0,
        funcionariosIds: [],
        x: posBanco.x,
        y: posBanco.y,
        ativa: true,
        estoqueInsumo: 0,
        custoInsumoMedio: 0,
        estoqueProduto: 0,
        custoUnitario: 0,
        estoqueBens: 0,
        custoUnitarioBens: 4.8,
        margemLucro: 0.16,
        vendasDia: 0,
        encalheDias: 0,
      };
      donoBanco.empresaId = empBanco.id;
      donoBanco.cargo = 'Dono / CEO';
      donoBanco.salarioMensal = empBanco.proLabore;
      estado.empresas.push(empBanco);
    }
  }

  // Migração única de saves antigos: espalha casas que ficaram sobrepostas
  if (!estado.casasEspalhadas) {
    const movidas = espalharCasasSobrepostas(estado);
    if (movidas > 0) console.log(`[Migração] ${movidas} casa(s) sobreposta(s) recolocada(s).`);
  }

  // Migração de saves antigos: garante campos novos de IOF / Seguros sem quebrar saves existentes
  if (estado.fiscal && estado.fiscal.iofSegurosPct === undefined) {
    estado.fiscal.iofSegurosPct = 0;
  }
  if (estado.arrecadacaoFiscal && estado.arrecadacaoFiscal.iofSeguros === undefined) {
    estado.arrecadacaoFiscal.iofSeguros = 0;
  }
  if (estado.impostometro?.porTipo && estado.impostometro.porTipo.iofSeguros === undefined) {
    estado.impostometro.porTipo.iofSeguros = 0;
  }

  // Saves de antes da rede de estradas: traça a rede ligando as empresas e os bairros que já existem
  if (!estado.estradas || !Array.isArray(estado.estradas.cel)) {
    estado.estradas = undefined;
    atualizarEstradas(estado, true);
  }

  // Corrige saves antigos que possam ter empresas com IDs repetidos (ex.: Bar do Porto e Transportadora com o mesmo id)
  {
    const vistos = new Set<number>();
    let maxId = estado.empresas.reduce((m, e) => Math.max(m, e.id), 0);
    let proxId = Math.max(estado.nextEmpresaId || 1, maxId + 1);
    const porIdCidadao = new Map(estado.cidadaos.map((c) => [c.id, c]));
    for (const emp of estado.empresas) {
      if (vistos.has(emp.id)) {
        const antigoId = emp.id;
        const novoId = proxId++;
        emp.id = novoId;
        const dono = porIdCidadao.get(emp.donoId);
        if (dono && dono.empresaId === antigoId) dono.empresaId = novoId;
        for (const fid of emp.funcionariosIds) {
          const func = porIdCidadao.get(fid);
          if (func && func.empresaId === antigoId) func.empresaId = novoId;
        }
      }
      vistos.add(emp.id);
    }
    estado.nextEmpresaId = Math.max(estado.nextEmpresaId || 1, proxId);
  }

  if (estado.seguradora && estado.seguradora.sinistrosSaude === undefined) {
    estado.seguradora.sinistrosSaude = 0;
  }
  sincronizarPrediosPublicos(estado);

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
