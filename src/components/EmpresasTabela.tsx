import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, Landmark, MapPin, Search } from 'lucide-react';
import { Cidadao, Empresa, NOMES_SETOR_EMPRESA } from '../engine/simulation';

/**
 * Seção "Empresas": todas as empresas do mapa numa tabela, uma linha por empresa.
 * O nome é um link: leva ao mapa e abre a ficha da empresa.
 */

type Coluna =
  | 'nome'
  | 'setor'
  | 'dono'
  | 'funcionarios'
  | 'vagas'
  | 'salario'
  | 'caixa'
  | 'receita'
  | 'lucro'
  | 'divida'
  | 'estoque'
  | 'preco'
  | 'status';

interface Props {
  empresas: Empresa[];
  cidadaos: Cidadao[];
  onAbrirEmpresa: (id: number) => void;
  /** O banco não é uma empresa como as outras (o dinheiro dele é o cofre da ilha), mas tem sede e aparece na lista */
  banco?: { cofre: number; depositos: number; credito: number; insolvente: boolean };
  onAbrirBanco?: () => void;
}

function setorCurto(e: Empresa): string {
  if (e.porto) return 'Porto';
  const nome = NOMES_SETOR_EMPRESA[e.setor] ?? e.setor;
  return nome.split(' · ')[0];
}

function status(e: Empresa): { txt: string; cls: string } {
  if (!e.ativa) return { txt: 'Fechada', cls: 'text-slate-500' };
  if (e.estatal) return { txt: 'Estatal', cls: 'text-sky-300' };
  if (e.lucroUltimoCiclo < 0 && e.caixa < e.salarioBase) return { txt: 'Em risco', cls: 'text-rose-300' };
  if (e.lucroUltimoCiclo < 0) return { txt: 'Prejuízo', cls: 'text-amber-300' };
  return { txt: 'Lucrando', cls: 'text-emerald-300' };
}

const dinheiro = (v: number) => `${v < 0 ? '-' : ''}$${Math.abs(Math.round(v)).toLocaleString('pt-BR')}`;

export const EmpresasTabela: React.FC<Props> = ({ empresas, cidadaos, onAbrirEmpresa, banco, onAbrirBanco }) => {
  const [busca, setBusca] = useState('');
  const [soAtivas, setSoAtivas] = useState(true);
  const [ordem, setOrdem] = useState<{ col: Coluna; desc: boolean }>({ col: 'receita', desc: true });

  const nomePorId = useMemo(() => new Map(cidadaos.map((c) => [c.id, c.nome])), [cidadaos]);

  const linhas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const valor = (e: Empresa, col: Coluna): number | string => {
      switch (col) {
        case 'nome':
          return e.nome;
        case 'setor':
          return setorCurto(e);
        case 'dono':
          return e.estatal ? 'Estado' : nomePorId.get(e.donoId) ?? '';
        case 'funcionarios':
          return e.funcionariosIds.length;
        case 'vagas':
          return e.vagasAbertas;
        case 'salario':
          return e.salarioBase;
        case 'caixa':
          return e.caixa;
        case 'receita':
          return e.receitaUltimoCiclo;
        case 'lucro':
          return e.lucroUltimoCiclo;
        case 'divida':
          return e.dividaBanco;
        case 'estoque':
          return e.estoqueProduto;
        case 'preco':
          return e.precoFator;
        case 'status':
          return status(e).txt;
      }
    };
    return empresas
      .filter((e) => (soAtivas ? e.ativa : true))
      .filter((e) => {
        if (!q) return true;
        const dono = e.estatal ? 'estado' : (nomePorId.get(e.donoId) ?? '').toLowerCase();
        return e.nome.toLowerCase().includes(q) || setorCurto(e).toLowerCase().includes(q) || dono.includes(q);
      })
      .sort((a, b) => {
        const va = valor(a, ordem.col);
        const vb = valor(b, ordem.col);
        const r = typeof va === 'number' && typeof vb === 'number' ? va - vb : String(va).localeCompare(String(vb), 'pt-BR');
        return ordem.desc ? -r : r;
      });
  }, [empresas, busca, soAtivas, ordem, nomePorId]);

  const ativas = empresas.filter((e) => e.ativa);
  const totalFunc = ativas.reduce((s, e) => s + e.funcionariosIds.length, 0);
  const semEquipe = ativas.filter((e) => e.funcionariosIds.length === 0).length;

  const Cab: React.FC<{ col: Coluna; children: React.ReactNode; dir?: boolean }> = ({ col, children, dir }) => {
    const ativo = ordem.col === col;
    return (
      <th className={`whitespace-nowrap px-2 py-1.5 font-semibold ${dir ? 'text-right' : 'text-left'}`}>
        <button
          type="button"
          onClick={() => setOrdem((o) => (o.col === col ? { col, desc: !o.desc } : { col, desc: dir ?? false }))}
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
          <strong className="text-slate-200">{ativas.length}</strong> empresas ativas ·{' '}
          <strong className="text-slate-200">{totalFunc}</strong> funcionários ·{' '}
          <strong className={semEquipe > 0 ? 'text-amber-300' : 'text-slate-200'}>{semEquipe}</strong> sem equipe
        </span>
        <label className="ml-auto flex items-center gap-1.5 rounded-md border border-slate-700 bg-slate-900/60 px-2 py-1">
          <Search className="h-3.5 w-3.5" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar empresa, setor ou dono"
            className="w-48 bg-transparent text-slate-100 outline-none placeholder:text-slate-500"
          />
        </label>
        <label className="flex cursor-pointer items-center gap-1.5">
          <input type="checkbox" checked={!soAtivas} onChange={(e) => setSoAtivas(!e.target.checked)} />
          Mostrar fechadas
        </label>
      </div>

      <div className="max-h-[70vh] overflow-auto rounded-lg border border-slate-800">
        <table className="w-full text-xs">
          <thead className="sticky top-0 z-[1] bg-slate-900 text-slate-400">
            <tr>
              <Cab col="nome">Empresa</Cab>
              <Cab col="setor">Setor</Cab>
              <Cab col="dono">Dono</Cab>
              <Cab col="funcionarios" dir>
                Func.
              </Cab>
              <Cab col="vagas" dir>
                Vagas
              </Cab>
              <Cab col="salario" dir>
                Salário
              </Cab>
              <Cab col="caixa" dir>
                Caixa
              </Cab>
              <Cab col="receita" dir>
                Receita/mês
              </Cab>
              <Cab col="lucro" dir>
                Lucro/mês
              </Cab>
              <Cab col="divida" dir>
                Dívida
              </Cab>
              <Cab col="estoque" dir>
                Estoque
              </Cab>
              <Cab col="preco" dir>
                Preço
              </Cab>
              <Cab col="status">Situação</Cab>
            </tr>
          </thead>
          <tbody>
            {banco && (!busca.trim() || 'banco da ilha'.includes(busca.trim().toLowerCase())) && (
              <tr className="border-t border-slate-800/80 bg-emerald-950/20 hover:bg-slate-800/40">
                <td className="whitespace-nowrap px-2 py-1.5">
                  <button
                    type="button"
                    onClick={onAbrirBanco}
                    title="Ver no mapa"
                    className="inline-flex items-center gap-1 font-medium text-emerald-300 underline-offset-2 hover:text-emerald-200 hover:underline"
                  >
                    <Landmark className="h-3 w-3" />
                    Banco da Ilha
                  </button>
                </td>
                <td className="whitespace-nowrap px-2 py-1.5 text-slate-300">Banco</td>
                <td className="whitespace-nowrap px-2 py-1.5 text-slate-300">Depositantes</td>
                <td className="px-2 py-1.5 text-right text-slate-500">—</td>
                <td className="px-2 py-1.5 text-right text-slate-500">—</td>
                <td className="px-2 py-1.5 text-right text-slate-500">—</td>
                <td className="px-2 py-1.5 text-right tabular-nums text-emerald-300" title="Dinheiro vivo no cofre">
                  {dinheiro(banco.cofre)}
                </td>
                <td className="px-2 py-1.5 text-right text-slate-500" colSpan={2}>
                  emprestado {dinheiro(banco.credito)}
                </td>
                <td className="px-2 py-1.5 text-right tabular-nums text-amber-300" title="Devido aos depositantes">
                  {dinheiro(banco.depositos)}
                </td>
                <td className="px-2 py-1.5 text-right text-slate-500">—</td>
                <td className="px-2 py-1.5 text-right text-slate-500">—</td>
                <td className={`whitespace-nowrap px-2 py-1.5 ${banco.insolvente ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {banco.insolvente ? 'Quebrado' : 'Operando'}
                </td>
              </tr>
            )}
            {linhas.map((e) => {
              const st = status(e);
              return (
                <tr key={e.id} className={`border-t border-slate-800/80 hover:bg-slate-800/40 ${e.ativa ? '' : 'opacity-60'}`}>
                  <td className="whitespace-nowrap px-2 py-1.5">
                    {e.ativa ? (
                      <button
                        type="button"
                        onClick={() => onAbrirEmpresa(e.id)}
                        title="Ver no mapa"
                        className="inline-flex items-center gap-1 font-medium text-sky-300 underline-offset-2 hover:text-sky-200 hover:underline"
                      >
                        <MapPin className="h-3 w-3" />
                        {e.nome}
                      </button>
                    ) : (
                      <span className="text-slate-400">{e.nome}</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-slate-300">{setorCurto(e)}</td>
                  <td className="whitespace-nowrap px-2 py-1.5 text-slate-300">{e.estatal ? 'Estado' : nomePorId.get(e.donoId) ?? '—'}</td>
                  <td className={`px-2 py-1.5 text-right tabular-nums ${e.ativa && e.funcionariosIds.length === 0 ? 'text-amber-300' : 'text-slate-200'}`}>
                    {e.funcionariosIds.length}
                  </td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-slate-300">{e.vagasAbertas || '—'}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-slate-300">{dinheiro(e.salarioBase)}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-slate-200">{dinheiro(e.caixa)}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-slate-200">{dinheiro(e.receitaUltimoCiclo)}</td>
                  <td className={`px-2 py-1.5 text-right tabular-nums ${e.lucroUltimoCiclo < 0 ? 'text-rose-300' : 'text-emerald-300'}`}>
                    {dinheiro(e.lucroUltimoCiclo)}
                  </td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-slate-300">{e.dividaBanco > 0 ? dinheiro(e.dividaBanco) : '—'}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-slate-300">{Math.round(e.estoqueProduto)}</td>
                  <td className="px-2 py-1.5 text-right tabular-nums text-slate-300">{e.precoFator.toFixed(2)}×</td>
                  <td className={`whitespace-nowrap px-2 py-1.5 ${st.cls}`}>{st.txt}</td>
                </tr>
              );
            })}
            {linhas.length === 0 && (
              <tr>
                <td colSpan={13} className="px-2 py-6 text-center text-slate-500">
                  Nenhuma empresa encontrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
