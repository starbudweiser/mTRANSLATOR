/**
 * Choix du moteur de traduction automatique : Google gratuit (sans clé), Gemini ou DeepL (clé API).
 */

import React, { useState } from 'react';
import { Key, Zap, Sparkles, RefreshCw, Languages } from 'lucide-react';
import { getAiEngine, setAiEngine, listGeminiModels, deeplUsage, type AiEngine, type AiEngineSettings } from '../utils/aiEngine';
import { L } from '../i18n/L';

export const EngineSettings: React.FC<{ disabled?: boolean }> = ({ disabled }) => {
  const [s, setS] = useState<AiEngineSettings>(getAiEngine);
  const [models, setModels] = useState<string[]>([]);
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const update = (p: Partial<AiEngineSettings>) => {
    const next = { ...s, ...p };
    setS(next);
    setAiEngine(next);
  };

  const choose = (engine: AiEngine) => {
    if (engine !== s.engine) setMsg(null);
    update({ engine });
  };

  const checkDeepl = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const u = await deeplUsage(s.deeplKey);
      const fmt = (n: number) => n.toLocaleString();
      setMsg(L("Clé valide : {count} / {limit} caractères utilisés ce mois-ci.", { count: fmt(u.count), limit: fmt(u.limit) }));
    } catch (err: any) {
      setMsg(L("Clé refusée ou réseau indisponible : {message}", { message: err.message }));
    } finally {
      setLoading(false);
    }
  };

  const loadModels = async () => {
    setLoading(true);
    setMsg(null);
    try {
      const list = await listGeminiModels(s.apiKey);
      setModels(list);
      if (list.length && !list.includes(s.model)) update({ model: list.find((m) => m.includes('flash')) ?? list[0] });
      setMsg(list.length ? L("Clé valide : {length} modèle(s).", { length: list.length }) : L("Aucun modèle disponible pour cette clé."));
    } catch (err: any) {
      setMsg(L("Clé refusée ou réseau indisponible : {message}", { message: err.message }));
    } finally {
      setLoading(false);
    }
  };

  const card = (active: boolean) =>
    `p-2.5 rounded border text-left transition-colors disabled:opacity-50 ${
      active ? 'bg-[#262626] border-[#38bdf8] text-white ring-1 ring-[#38bdf8]' : 'bg-[#181818] border-[#2e2e2e] text-[#aaaaaa] hover:bg-[#262626]'
    }`;

  const engines: { id: AiEngine; name: string; icon: React.ReactNode; badge: string; badgeClass: string; desc: string }[] = [
    {
      id: 'google', name: 'Google', icon: <Zap className="w-3.5 h-3.5 text-[#4ade80]" />,
      badge: L("Gratuit"), badgeClass: 'bg-[#166534]',
      desc: L("Sans clé, rapide. Balises protégées, noms officiels (Blancherive, Faillaise…) d'après les SST du jeu."),
    },
    {
      id: 'deepl', name: 'DeepL', icon: <Languages className="w-3.5 h-3.5 text-[#38bdf8]" />,
      badge: L("Clé API"), badgeClass: 'bg-[#0369a1]',
      desc: L("Traduction plus naturelle. Les noms officiels du jeu partent dans un glossaire DeepL et s'accordent dans la phrase (« de Blancherive »)."),
    },
    {
      id: 'gemini', name: 'Gemini', icon: <Sparkles className="w-3.5 h-3.5 text-[#fbbf24]" />,
      badge: L("Clé API"), badgeClass: 'bg-[#0369a1]',
      desc: L("Meilleure qualité pour dialogues et livres. Clé gratuite sur aistudio.google.com (quotas limités)."),
    },
  ];

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-3 gap-2">
        {engines.map((e) => (
          <button key={e.id} type="button" disabled={disabled} onClick={() => choose(e.id)} className={card(s.engine === e.id)}>
            <div className="flex items-center gap-1.5 font-semibold text-white text-[13px] whitespace-nowrap">
              {e.icon}
              <span>{e.name}</span>
            </div>
            <span className={`${e.badgeClass} text-white text-[11px] px-1 rounded inline-block mt-1`}>{e.badge}</span>
          </button>
        ))}
      </div>
      <p className="text-[12px] text-[#aaaaaa]">{engines.find((e) => e.id === s.engine)?.desc}</p>

      {s.engine === 'gemini' && (
        <div className="bg-[#181818] border border-[#2e2e2e] rounded p-2.5 space-y-1.5">
          <label className="text-[13px] font-medium flex items-center gap-1.5">
            <Key className="w-3 h-3 text-[#38bdf8]" />{L("Clé API Gemini :")}</label>
          <div className="flex gap-2">
            <input
              type="password"
              value={s.apiKey}
              disabled={disabled}
              onChange={(e) => update({ apiKey: e.target.value })}
              placeholder="AIza…"
              className="flex-1 min-w-0 bg-[#1e1e1e] border border-[#444444] rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#38bdf8]"
            />
            <button
              type="button"
              onClick={loadModels}
              disabled={disabled || loading || !s.apiKey.trim()}
              className="shrink-0 flex items-center gap-1 px-2.5 py-1 bg-[#2c2c2c] hover:bg-[#404040] text-white rounded disabled:opacity-40"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />{L("Vérifier")}</button>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[13px] shrink-0">{L("Modèle :")}</span>
            {models.length ? (
              <select
                value={s.model}
                disabled={disabled}
                onChange={(e) => update({ model: e.target.value })}
                className="flex-1 min-w-0 bg-[#222222] border border-[#444444] rounded px-2 py-1 text-white text-[13px] outline-none"
              >
                {models.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                value={s.model}
                disabled={disabled}
                onChange={(e) => update({ model: e.target.value })}
                className="flex-1 min-w-0 bg-[#1e1e1e] border border-[#444444] rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#38bdf8]"
              />
            )}
          </div>
          <p className="text-[11px] text-[#aaaaaa]">
            {msg ?? L("Clé gardée sur ce Mac uniquement. Sans clé, Google Traduction gratuit est utilisé.")}
          </p>
        </div>
      )}
      {s.engine === 'deepl' && (
        <div className="bg-[#181818] border border-[#2e2e2e] rounded p-2.5 space-y-1.5">
          <label className="text-[13px] font-medium flex items-center gap-1.5">
            <Key className="w-3 h-3 text-[#38bdf8]" />{L("Clé API DeepL :")}</label>
          <div className="flex gap-2">
            <input
              type="password"
              value={s.deeplKey}
              disabled={disabled}
              onChange={(e) => update({ deeplKey: e.target.value })}
              placeholder="xxxxxxxx-xxxx-…:fx"
              className="flex-1 min-w-0 bg-[#1e1e1e] border border-[#444444] rounded px-2.5 py-1 text-xs text-white focus:outline-none focus:border-[#38bdf8]"
            />
            <button
              type="button"
              onClick={checkDeepl}
              disabled={disabled || loading || !s.deeplKey.trim()}
              className="shrink-0 flex items-center gap-1 px-2.5 py-1 bg-[#2c2c2c] hover:bg-[#404040] text-white rounded disabled:opacity-40"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />{L("Vérifier")}</button>
          </div>
          <p className="text-[11px] text-[#aaaaaa]">
            {msg ?? L("Clé gratuite sur deepl.com/pro-api (500 000 caractères par mois), gardée sur ce Mac uniquement. Si le quota est épuisé, Google Traduction prend le relais.")}
          </p>
        </div>
      )}
    </div>
  );
};
