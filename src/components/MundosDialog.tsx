import React, { useEffect, useRef, useState } from 'react';
import { Download, FolderOpen, Save, Trash2, Upload, X } from 'lucide-react';
import { EstadoSimulacao } from '../engine/simulation';
import { InfoTip } from './InfoTip';
import {
  excluirMundo,
  exportarMundoArquivo,
  lerArquivoMundo,
  listarMundos,
  MundoSalvo,
  normalizarEstado,
  salvarMundo,
} from '../utils/mundos';

interface MundosDialogProps {
  estado: EstadoSimulacao;
  podeSalvar: boolean;
  onCarregar: (estado: EstadoSimulacao) => void;
  onFechar: () => void;
}

export const MundosDialog: React.FC<MundosDialogProps> = ({
  estado,
  podeSalvar,
  onCarregar,
  onFechar,
}) => {
  const [lista, setLista] = useState<MundoSalvo[]>(() => listarMundos());
  const [nome, setNome] = useState('');
  const [mensagem, setMensagem] = useState<{ tipo: 'ok' | 'erro'; texto: string } | null>(null);
  const arquivoRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
    };
    document.addEventListener('keydown', esc);
    return () => document.removeEventListener('keydown', esc);
  }, [onFechar]);

  const salvar = () => {
    try {
      const salvo = salvarMundo(nome, estado);
      setLista(listarMundos());
      setNome('');
      setMensagem({ tipo: 'ok', texto: `Mundo "${salvo.nome}" salvo (dia ${salvo.dia}).` });
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e instanceof Error ? e.message : 'Não foi possível salvar.' });
    }
  };

  const abrir = (m: MundoSalvo) => {
    try {
      onCarregar(normalizarEstado(m.estado));
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e instanceof Error ? e.message : 'Save corrompido.' });
    }
  };

  const importar = async (arquivo: File | undefined) => {
    if (!arquivo) return;
    try {
      const { estado: carregado } = await lerArquivoMundo(arquivo);
      onCarregar(carregado);
    } catch (e) {
      setMensagem({ tipo: 'erro', texto: e instanceof Error ? e.message : 'Arquivo inválido.' });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
    >
      <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0B0F17] p-5 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-slate-100">
              <InfoTip ajuda="mundos">Salvar &amp; carregar mundos</InfoTip>
            </h2>
            <p className="text-xs text-slate-400">Guardados neste navegador. Exporte para levar em arquivo.</p>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100"
            aria-label="Fechar"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 flex gap-2">
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && podeSalvar) salvar();
            }}
            placeholder={`Nome (ex.: Mundo do dia ${estado.dia})`}
            maxLength={40}
            disabled={!podeSalvar}
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#121824] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-sky-500 focus:outline-none disabled:opacity-40"
          />
          <button
            type="button"
            onClick={salvar}
            disabled={!podeSalvar}
            className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500 px-3 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-40"
          >
            <Save className="h-3.5 w-3.5" />
            Salvar
          </button>
        </div>
        {!podeSalvar && (
          <div className="mt-1.5 text-[11px] text-slate-500">Comece a simulação para poder salvar este mundo.</div>
        )}
        <div className="mt-2 flex gap-2">
          <button
            type="button"
            onClick={() => exportarMundoArquivo(nome, estado)}
            disabled={!podeSalvar}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 py-1.5 text-xs text-slate-300 hover:border-sky-500/50 disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar .json
          </button>
          <button
            type="button"
            onClick={() => arquivoRef.current?.click()}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-700 py-1.5 text-xs text-slate-300 hover:border-sky-500/50"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar .json
          </button>
          <input
            ref={arquivoRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              void importar(e.target.files?.[0]);
              e.target.value = '';
            }}
          />
        </div>

        {mensagem && (
          <div
            className={`mt-3 rounded-lg px-3 py-2 text-xs ${
              mensagem.tipo === 'ok' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-rose-500/10 text-rose-300'
            }`}
          >
            {mensagem.texto}
          </div>
        )}

        <div className="mt-5 text-xs font-medium text-slate-300">Mundos salvos ({lista.length})</div>
        {lista.length === 0 ? (
          <div className="mt-2 text-xs text-slate-500">Nenhum mundo salvo ainda.</div>
        ) : (
          <ul className="mt-2 flex flex-col gap-2">
            {lista.map((m) => (
              <li
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#121824] px-3 py-2"
              >
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-slate-100">{m.nome}</div>
                  <div className="text-[11px] text-slate-400 font-mono-tabular">
                    Dia {m.dia} · {m.populacao} vivos · mapa #{m.mapaSeed} ·{' '}
                    {new Date(m.salvoEm).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => abrir(m)}
                    className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2.5 py-1.5 text-xs text-slate-100 hover:bg-sky-500 hover:text-slate-950"
                  >
                    <FolderOpen className="h-3.5 w-3.5" />
                    Abrir
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      excluirMundo(m.id);
                      setLista(listarMundos());
                    }}
                    className="rounded-md p-1.5 text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    aria-label={`Excluir ${m.nome}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
