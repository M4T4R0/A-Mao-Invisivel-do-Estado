import React, { useRef, useState } from 'react';
import { Download, FolderOpen, Save, Trash2, Upload, X } from 'lucide-react';
import type { MapaSerial } from '../engine/terreno';
import { excluirMapa, exportarMapaArquivo, lerArquivoMapa, listarMapas, salvarMapa } from '../utils/mapas';

interface BibliotecaMapasProps {
  /** Mapa que está na tela agora (para salvar ou exportar). */
  mapaAtual: MapaSerial;
  onUsar: (mapa: MapaSerial) => void;
  onFechar: () => void;
}

/** Biblioteca de mapas: guarda só o terreno (sem a economia) no navegador, ou em arquivo para compartilhar. */
export const BibliotecaMapas: React.FC<BibliotecaMapasProps> = ({ mapaAtual, onUsar, onFechar }) => {
  const [lista, setLista] = useState(() => listarMapas());
  const [nome, setNome] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const arquivoRef = useRef<HTMLInputElement>(null);

  const guardar = () => {
    try {
      salvarMapa(nome, mapaAtual);
      setLista(listarMapas());
      setNome('');
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Não foi possível salvar.');
    }
  };

  const importar = async (f: File | undefined) => {
    if (!f) return;
    try {
      const { nome: n, mapa } = await lerArquivoMapa(f);
      salvarMapa(n, mapa);
      setLista(listarMapas());
      setErro(null);
    } catch (e) {
      setErro(e instanceof Error ? e.message : 'Arquivo inválido.');
    }
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/55 p-3" onClick={onFechar}>
      <div
        className="max-h-[90%] w-[min(94vw,440px)] overflow-y-auto rounded-2xl border border-slate-700/80 bg-[#0B0F17] p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-100">Biblioteca de mapas</h2>
          <button type="button" onClick={onFechar} className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100" title="Fechar">
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-400">Só o terreno é guardado, sem a economia. Use para reaproveitar um mapa em outros mundos.</p>

        <div className="mt-3 flex gap-1.5">
          <input
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder={`Nome (${mapaAtual.cols}×${mapaAtual.rows})`}
            className="min-w-0 flex-1 rounded-lg border border-slate-700 bg-[#121824] px-2 py-1.5 text-xs text-slate-100 placeholder:text-slate-500"
          />
          <button type="button" onClick={guardar} className="inline-flex items-center gap-1 rounded-lg bg-sky-500 px-2.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400">
            <Save className="h-3.5 w-3.5" />
            Salvar atual
          </button>
        </div>
        <div className="mt-1.5 flex gap-1.5">
          <button
            type="button"
            onClick={() => exportarMapaArquivo(nome, mapaAtual)}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700/80 py-1.5 text-[11px] text-slate-200 hover:border-sky-500/50"
          >
            <Download className="h-3.5 w-3.5" />
            Exportar atual (.json)
          </button>
          <button
            type="button"
            onClick={() => arquivoRef.current?.click()}
            className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-slate-700/80 py-1.5 text-[11px] text-slate-200 hover:border-sky-500/50"
          >
            <Upload className="h-3.5 w-3.5" />
            Importar arquivo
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
        {erro && <p className="mt-2 text-[11px] text-amber-300">{erro}</p>}

        <div className="mt-3 space-y-1.5">
          {lista.length === 0 && <p className="text-[11px] text-slate-500">Nenhum mapa salvo ainda.</p>}
          {lista.map((m) => (
            <div key={m.id} className="flex items-center gap-2 rounded-lg border border-slate-700/80 bg-[#121824] px-2.5 py-2">
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-medium text-slate-100">{m.nome}</div>
                <div className="text-[10.5px] text-slate-500">
                  {m.cols}×{m.rows} · {new Date(m.salvoEm).toLocaleDateString('pt-BR')}
                </div>
              </div>
              <button type="button" onClick={() => onUsar(m.mapa)} className="inline-flex items-center gap-1 rounded-md bg-emerald-500/90 px-2 py-1 text-[11px] font-semibold text-slate-950 hover:bg-emerald-400">
                <FolderOpen className="h-3 w-3" />
                Usar
              </button>
              <button type="button" onClick={() => exportarMapaArquivo(m.nome, m.mapa)} title="Exportar" className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-slate-100">
                <Download className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                title="Excluir"
                onClick={() => {
                  excluirMapa(m.id);
                  setLista(listarMapas());
                }}
                className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-red-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
