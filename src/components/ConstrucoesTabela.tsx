import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, MapPin, Search } from 'lucide-react';
import { Casa, Cidadao, Empresa, nomeDaCasa } from '../engine/simulation';

/**
 * Seção "Construções e moradias": todas as casas e prédios do mapa numa tabela, uma linha por imóvel.
 * Mostra quem mora em cada construção; clicar no imóvel leva ao mapa e abre a ficha da casa,
 * e clicar em um morador ou dono seleciona o mob no mapa.
 */

type Coluna =
  | 'nome'
  | 'tipo'
  | 'dono'
  | 'moradores'
  | 'ocupacao'
  | 'valor'
  | 'negocio'
  | 'construcao'
  | 'situacao';

interface Props {
  casas: Casa[];
  cidadaos: Cidadao[];
  empresas: Empresa[];
  onAbrirCasa: (id: number) => void;
  onAbrirCidadao: (id: number) => void;
}

const dinheiro = (v: number) => `${v < 0 ? '-' : ''}$${Math.abs(Math.round(v)).toLocaleString('pt-BR')}`;

function tipoCasa(h: Casa): string {
  if (h.publica) return 'Pública';
  if (h.predio) return 'Prédio';
  if (h.autoconstruida) return 'Autoconstruída';
  return 'Casa';
}

function funcaoPublica(h: Casa): string {
  if (h.publica === 'prefeitura') return 'Sede administrativa do Estado';
  if (h.publica === 'hospital') return 'Atendimento gratuito (Saúde)';
  if (h.publica === 'delegacia') return 'Policiamento estatal (Segurança)';
  return '';
}

function situacaoCasa(h: Casa, vivosCount: number): { txt: string; cls: string } {
  if (h.publica) return { txt: 'Ativa', cls: 'text-sky-300' };
  if (h.aVenda) return { txt: 'À venda', cls: 'text-amber-300' };
  if (h.paraAlugar) {
    return vivosCount > 0
      ? { txt: 'Alugada', cls: 'text-emerald-300' }
      : { txt: 'Para alugar', cls: 'text-sky-300' };
  }
  if (h.predio) {
    if (vivosCount >= h.capacidade) return { txt: 'Lotado', cls: 'text-emerald-300' };
    if (vivosCount > 0) return { txt: 'Alugando', cls: 'text-sky-300' };
    return { txt: 'Vago', cls: 'text-slate-400' };
  }
  return vivosCount > 0 ? { txt: 'Ocupada', cls: 'text-emerald-300' } : { txt: 'Vazia', cls: 'text-slate-500' };
}

export const ConstrucoesTabela: React.FC<Props> = ({ casas, cidadaos, empresas, onAbrirCasa, onAbrirCidadao }) => {
  const [busca, setBusca] = useState('');
  const [filtro, setFiltro] = useState<'todas' | 'ocupadas' | 'vazias' | 'mercado' | 'publicas'>('todas');
  const [ordem, setOrdem] = useState<{ col: Coluna; desc: boolean }>({ col: 'ocupacao', desc: true });

  const cidadaoPorId = useMemo(() => new Map(cidadaos.map((c) => [c.id, c])), [cidadaos]);
  const empresaPorId = useMemo(() => new Map(empresas.map((e) => [e.id, e])), [empresas]);

  const dados = useMemo(() => {
    return casas.map((h) => {
      const dono = h.donoId !== null ? cidadaoPorId.get(h.donoId) : undefined;
      const construtora = h.empresaId != null ? empresaPorId.get(h.empresaId) : undefined;
      const construtor = h.construtorId !== null ? cidadaoPorId.get(h.construtorId) : undefined;
      const moradores = h.moradoresIds
        .map((id) => cidadaoPorId.get(id))
        .filter((c): c is Cidadao => !!c && c.vivo);
      const nome = nomeDaCasa(h);
      const tipo = tipoCasa(h);
      const sit = situacaoCasa(h, moradores.length);
      const donoNome = h.publica
        ? 'Estado'
        : dono
          ? dono.nome
          : construtora
            ? `Construtora ${construtora.nome}`
            : h.donoId === null
              ? 'Estado (vacante)'
              : 'Falecido';
      const moradoresTexto = h.publica ? funcaoPublica(h) : moradores.map((m) => m.nome).join(', ');
      return { h, dono, construtora, construtor, moradores, nome, tipo, sit, donoNome, moradoresTexto };
    });
  }, [casas, cidadaoPorId, empresaPorId]);

  const linhas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const valor = (item: (typeof dados)[number], col: Coluna): number | string => {
      switch (col) {
        case 'nome':
          return item.nome;
        case 'tipo':
          return item.tipo;
        case 'dono':
          return item.donoNome;
        case 'moradores':
          return item.moradoresTexto || 'zzz';
        case 'ocupacao':
          return item.h.publica ? -1 : item.moradores.length;
        case 'valor':
          return item.h.valor;
        case 'negocio':
          return item.h.aVenda ? item.h.preco : item.h.paraAlugar || item.h.predio ? item.h.aluguel : -1;
        case 'construcao':
          return item.h.diaConstrucao;
        case 'situacao':
          return item.sit.txt;
      }
    };

    return dados
      .filter((item) => {
        if (filtro === 'ocupadas') return item.moradores.length > 0;
        if (filtro === 'vazias') return !item.h.publica && item.moradores.length === 0;
        if (filtro === 'mercado') return !item.h.publica && (item.h.aVenda || !!item.h.paraAlugar || item.h.predio);
        if (filtro === 'publicas') return !!item.h.publica;
        return true;
      })
      .filter((item) => {
        if (!q) return true;
        return (
          item.nome.toLowerCase().includes(q) ||
          item.tipo.toLowerCase().includes(q) ||
          item.donoNome.toLowerCase().includes(q) ||
          item.moradoresTexto.toLowerCase().includes(q) ||
          item.sit.txt.toLowerCase().includes(q) ||
          (item.construtor?.nome.toLowerCase().includes(q) ?? false)
        );
      })
      .sort((a, b) => {
        const va = valor(a, ordem.col);
        const vb = valor(b, ordem.col);
        const r =
          typeof va === 'number' && typeof vb === 'number'
            ? va - vb
            : String(va).localeCompare(String(vb), 'pt-BR');
        if (r === 0) return a.h.id - b.h.id;
        return ordem.desc ? -r : r;
      });
  }, [dados, busca, filtro, ordem]);

  const totalMoradores = useMemo(() => dados.reduce((s, d) => s + d.moradores.length, 0), [dados]);
  const ocupadas = useMemo(() => dados.filter((d) => d.moradores.length > 0).length, [dados]);
  const predios = useMemo(() => dados.filter((d) => d.h.predio).length, [dados]);
  const publicas = useMemo(() => dados.filter((d) => !!d.h.publica).length, [dados]);
  const aVenda = useMemo(() => dados.filter((d) => d.h.aVenda).length, [dados]);

  const Cab: React.FC<{ col: Coluna; children: React.ReactNode; dir?: boolean }> = ({ col, children, dir }) => {
    const ativo = ordem.col === col;
    return (
      <th className={`whitespace-nowrap px-2 py-1.5 font-semibold ${dir ? 'text-right' : 'text-left'}`}>
        <button
          type="button"
          onClick={() => setOrdem((o) => (o.col === col ? { col, desc: !o.desc } : { col, desc: !!dir }))}
          className={`inline-flex items-center gap-0.5 hover:text-slate-100 ${ativo ? 'text-slate-100' : ''}`}
        >
          {children}
          {ativo && (ordem.desc ? <ArrowDown className="h-3 w-3" /> : <ArrowUp className="h-3 w-3" />)}
        </button>
      </th>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3 text-xs text-slate-400">
        <span>
          <strong className="text-slate-200">{casas.length}</strong> construções
          {predios > 0 && (
            <>
              {' '}
              (<strong className="text-slate-200">{predios}</strong> {predios === 1 ? 'prédio' : 'prédios'})
            </>
          )}
          {publicas > 0 && (
            <>
              {' '}
              · <strong className="text-sky-300">{publicas}</strong> {publicas === 1 ? 'pública' : 'públicas'}
            </>
          )}{' '}
          · <strong className="text-emerald-300">{ocupadas}</strong> ocupadas ·{' '}
          <strong className="text-slate-200">{totalMoradores}</strong> moradores ·{' '}
          <strong className={aVenda > 0 ? 'text-amber-300' : 'text-slate-200'}>{aVenda}</strong> à venda
        </span>
        <label className="ml-auto flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1">
          <Search className="h-3.5 w-3.5" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar moradia, morador ou dono..."
            className="w-56 bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
          />
        </label>
        <select
          value={filtro}
          onChange={(e) => setFiltro(e.target.value as typeof filtro)}
          aria-label="Filtrar construções"
          className="rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1 text-slate-200 outline-none"
        >
          <option value="todas">Todas ({casas.length})</option>
          <option value="ocupadas">Com moradores ({ocupadas})</option>
          <option value="vazias">Vazias ({Math.max(0, casas.length - ocupadas - publicas)})</option>
          <option value="mercado">À venda / aluguel</option>
          <option value="publicas">Públicas ({publicas})</option>
        </select>
      </div>

      <div className="max-h-[70vh] overflow-auto rounded-lg border border-slate-800">
        <table className="w-full text-xs">
          <thead className="sticky top-0 z-[1] bg-slate-900 text-slate-400">
            <tr>
              <Cab col="nome">Construção</Cab>
              <Cab col="tipo">Tipo</Cab>
              <Cab col="dono">Dono</Cab>
              <Cab col="moradores">Moradores / Uso</Cab>
              <Cab col="ocupacao" dir>
                Qtd.
              </Cab>
              <Cab col="valor" dir>
                Valor
              </Cab>
              <Cab col="negocio" dir>
                Preço / Aluguel
              </Cab>
              <Cab col="construcao" dir>
                Construção
              </Cab>
              <Cab col="situacao">Situação</Cab>
            </tr>
          </thead>
          <tbody>
            {linhas.map((item) => {
              const { h, dono, moradores, nome, tipo, sit, donoNome } = item;
              return (
                <tr key={h.id} className="border-t border-slate-800/80 hover:bg-slate-800/40">
                  <td className="whitespace-nowrap px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => onAbrirCasa(h.id)}
                      title="Ver construção no mapa"
                      className="inline-flex items-center gap-1 font-medium text-sky-300 underline-offset-2 hover:text-sky-200 hover:underline"
                    >
                      <MapPin className="h-3 w-3" />
                      {nome}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5">
                    {h.publica ? (
                      <span className="rounded bg-sky-500/15 px-1.5 py-0.5 text-[11px] font-medium text-sky-300 border border-sky-500/30">
                        {tipo}
                      </span>
                    ) : (
                      <span className="text-slate-300">{tipo}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-slate-300">
                    {h.publica ? (
                      <span className="font-medium text-sky-300">Estado</span>
                    ) : dono && dono.vivo ? (
                      <button
                        type="button"
                        onClick={() => onAbrirCidadao(dono.id)}
                        title="Ver dono no mapa"
                        className="text-amber-300 underline decoration-dotted underline-offset-2 hover:text-amber-200"
                      >
                        {dono.nome}
                      </button>
                    ) : (
                      <span className={h.donoId === null || item.construtora ? 'text-slate-300' : 'text-slate-500'}>
                        {donoNome}
                      </span>
                    )}
                  </td>
                  <td className="min-w-[200px] px-2 py-1.5">
                    {h.publica ? (
                      <span className="text-slate-400">{funcaoPublica(h)}</span>
                    ) : moradores.length === 0 ? (
                      <span className="text-slate-500">Ninguém morando</span>
                    ) : (
                      <div className="flex flex-wrap items-center gap-1">
                        {moradores.map((m) => {
                          const idade = Math.floor(m.idadeDias / 365);
                          const papel =
                            idade < 18
                              ? 'filho(a)'
                              : m.id === h.donoId
                                ? 'dono(a)'
                                : h.predio
                                  ? 'inquilino'
                                  : 'morador';
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => onAbrirCidadao(m.id)}
                              title={`${m.nome} · ${idade} anos (${papel}) — clicar para ver no mapa`}
                              className="inline-flex items-center gap-1 rounded bg-slate-800/80 px-1.5 py-0.5 text-[11px] text-slate-200 hover:bg-slate-700 hover:text-white"
                            >
                              <span>{m.nome}</span>
                              <span className="text-slate-400">{idade}a</span>
                            </button>
                          );
                        })}
                        {h.vigilanciaAtiva && (
                          <span className="rounded bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-medium text-amber-300 border border-amber-500/25">
                            Vigilância de rua
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums text-slate-200">
                    {h.publica ? '—' : h.predio ? `${moradores.length}/${h.capacidade}` : moradores.length}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums text-slate-200">
                    {h.publica ? '—' : dinheiro(h.valor)}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums">
                    {h.publica ? (
                      <span className="text-slate-500">—</span>
                    ) : h.aVenda ? (
                      <span className="text-amber-300">{dinheiro(h.preco)}</span>
                    ) : h.paraAlugar || h.predio ? (
                      <span className="text-emerald-300">{dinheiro(h.aluguel)}/mês</span>
                    ) : (
                      <span className="text-slate-500">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-right tabular-nums text-slate-400">
                    {h.diaConstrucao < 0 ? 'Inicial' : `Dia ${h.diaConstrucao}`}
                  </td>
                  <td className={`whitespace-nowrap px-2 py-1.5 ${sit.cls}`}>{sit.txt}</td>
                </tr>
              );
            })}
            {linhas.length === 0 && (
              <tr>
                <td colSpan={9} className="px-2 py-6 text-center text-slate-500">
                  Nenhuma construção encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
