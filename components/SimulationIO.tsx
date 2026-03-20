'use client';

import { useRef, useState, useEffect, useCallback } from 'react';
import { InputParams } from '../lib/types';

interface Props {
  params: InputParams;
  onImport: (params: InputParams) => void;
}

const STORAGE_KEY = 'riserva_simulazioni';

interface SavedSimulation {
  name: string;
  date: string;
  params: InputParams;
}

export default function SimulationIO({ params, onImport }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [savedList, setSavedList] = useState<SavedSimulation[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load saved simulations on mount
  useEffect(() => {
    try {
      setSavedList(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'));
    } catch { /* empty */ }
  }, []);

  // Close on click outside
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [isOpen]);

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setIsOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen]);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(null), 2000);
  }, []);

  const handleSave = () => {
    const name = saveName.trim() || `Sim. ${new Date().toLocaleDateString('it-IT')} ${new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}`;
    const entry: SavedSimulation = { name, date: new Date().toISOString(), params };
    const updated = [...savedList, entry];
    setSavedList(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    setSaveName('');
    showFeedback('Salvata!');
  };

  const handleLoad = (idx: number) => {
    const entry = savedList[idx];
    if (entry) {
      onImport(entry.params);
      showFeedback('Caricata!');
      setIsOpen(false);
    }
  };

  const handleDelete = (idx: number) => {
    const updated = savedList.filter((_, i) => i !== idx);
    setSavedList(updated);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  };

  const handleExportJson = () => {
    const data = {
      _type: 'riserva_proprieta_simulation',
      _version: 1,
      _exportDate: new Date().toISOString(),
      params,
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simulazione_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showFeedback('File scaricato');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target?.result as string);
        if (data._type === 'riserva_proprieta_simulation' && data.params) {
          onImport(data.params);
          showFeedback('Importata!');
          setIsOpen(false);
        } else if (data.propertyValue !== undefined) {
          onImport(data as InputParams);
          showFeedback('Importata!');
          setIsOpen(false);
        } else {
          showFeedback('Formato non valido');
        }
      } catch {
        showFeedback('Errore lettura file');
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const fmtEuro = (v: number) => new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(v);

  return (
    <div className="relative" ref={containerRef}>
      {/* Trigger button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg transition-colors shadow-sm ${
          isOpen
            ? 'bg-blue-600 text-white'
            : 'text-gray-600 bg-white border border-gray-200 hover:bg-gray-50'
        }`}
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
        </svg>
        Salva/Carica
        {feedback && (
          <span className="ml-1 text-xs bg-white/20 rounded px-1.5 py-0.5">{feedback}</span>
        )}
      </button>

      {/* Dropdown panel */}
      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden animate-slide-down">
          {/* Salva */}
          <div className="p-3 bg-gray-50 border-b">
            <div className="flex gap-2">
              <input
                type="text"
                value={saveName}
                onChange={(e) => setSaveName(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSave(); }}
                placeholder="Nome simulazione..."
                className="flex-1 border border-gray-300 rounded-lg px-2.5 py-1.5 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                autoFocus
              />
              <button
                onClick={handleSave}
                className="px-3 py-1.5 bg-blue-600 text-white rounded-lg text-xs font-semibold hover:bg-blue-700 transition-colors whitespace-nowrap"
              >
                Salva
              </button>
            </div>
          </div>

          {/* Lista salvate */}
          {savedList.length > 0 && (
            <div className="max-h-52 overflow-y-auto divide-y divide-gray-100">
              {savedList.map((s, i) => (
                <div key={i} className="flex items-center gap-2 px-3 py-2 hover:bg-blue-50 transition-colors group">
                  <div className="flex-1 min-w-0 cursor-pointer" onClick={() => handleLoad(i)}>
                    <div className="text-sm font-medium text-gray-800 truncate">{s.name}</div>
                    <div className="text-[11px] text-gray-400">
                      {fmtEuro(s.params.propertyValue)} &middot; {s.params.annualRate}% &middot; {s.params.installments} rate
                    </div>
                  </div>
                  <button
                    onClick={() => handleLoad(i)}
                    className="px-2 py-1 text-[11px] bg-blue-100 text-blue-700 rounded font-medium hover:bg-blue-200 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    Carica
                  </button>
                  <button
                    onClick={() => handleDelete(i)}
                    className="p-1 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                    title="Elimina"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}

          {savedList.length === 0 && (
            <div className="px-3 py-4 text-center text-xs text-gray-400">
              Nessuna simulazione salvata
            </div>
          )}

          {/* Import/Export file */}
          <div className="flex border-t divide-x">
            <button
              onClick={handleExportJson}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-green-700 hover:bg-green-50 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Esporta JSON
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium text-amber-700 hover:bg-amber-50 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Importa JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleImportJson}
              className="hidden"
            />
          </div>
        </div>
      )}
    </div>
  );
}
