/**
 * Modal de Comparaison de Versions (Diff) pour mTRANSLATOR
 * Compare le projet ouvert avec une autre version du plugin ou un export, par identifiant de chaîne.
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, GitCompare, Plus, Minus, CheckCircle2, ArrowRight, RefreshCw, FolderOpen } from 'lucide-react';
import { GameEngine, ModRecord } from '../types';
import { L } from '../i18n/L';
import { diffRecords, mergeDiff, DiffMode, DiffRow } from '../utils/versionDiff';
import { readComparedFile } from '../utils/diffSources';
import { recordsFromExtract, recordsFromSst, recordsFromTxt } from '../utils/xtRecords';
import { pickFile, xt, XtExtract } from '../utils/xtcore';

/** Nouvelle version ouverte par xtcore, que le projet adopte à la fusion. */
export interface ComparedPlugin {
  path: string;
  txtDoc: { kind: string; outputName: string } | null;
  game?: XtExtract['game'];
}

interface DiffModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentRecords: ModRecord[];
  fileName: string;
  game: GameEngine;
  /** Chemin du fichier ouvert par xtcore (app macOS), sinon null. */
  xtPath: string | null;
  /** Le fichier ouvert est un texte (MCM…) et non un plugin. */
  xtTxt: boolean;
  onMerge: (records: ModRecord[], opened?: ComparedPlugin) => void;
}

interface Compared {
  name: string;
  records: ModRecord[];
  plugin?: ComparedPlugin;
}

// Au-delà, le tableau ralentirait la fenêtre ; les compteurs et la fusion portent sur toutes les lignes.
const MAX_ROWS = 500;
const BADGE = 'px-2 py-0.5 rounded border font-medium text-[12px] inline-flex items-center space-x-1';

export const DiffModal: React.FC<DiffModalProps> = ({ isOpen, onClose, currentRecords, fileName, game, xtPath, xtTxt, onMerge }) => {
  const [compared, setCompared] = useState<Compared | null>(null);
  const [overwrite, setOverwrite] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const exportInput = useRef<HTMLInputElement>(null);
  const pluginInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setCompared(null);
    setError('');
    setDone('');
    setOverwrite(false);
  }, [isOpen]);

  const mode: DiffMode = !xtPath ? 'merge' : compared?.plugin ? 'rebase' : 'translations';
  const rows = useMemo(
    () => (compared ? diffRecords(currentRecords, compared.records, xtTxt) : []),
    [currentRecords, compared, xtTxt]
  );
  const plan = useMemo(() => mergeDiff(currentRecords, rows, mode, overwrite), [currentRecords, rows, mode, overwrite]);

  if (!isOpen) return null;

  const count = (kind: DiffRow['kind']) => rows.filter((r) => r.kind === kind).length;
  const changes = rows.filter((r) => r.kind !== 'identical');
  const conflicts = rows.filter((r) => r.conflict && !r.current!.locked).length;
  const common = rows.some((r) => r.current && r.next);
  const total = common ? plan.added + plan.updated + plan.dropped : 0;

  const load = async (read: () => Promise<Compared | null>) => {
    setError('');
    setDone('');
    setOverwrite(false);
    setBusy(true);
    try {
      const res = await read();
      if (!res) return;
      if (!res.records.length) {
        setCompared(null);
        setError(L("Aucun texte comparable dans {name}.", { name: res.name }));
      } else setCompared(res);
    } catch (err: any) {
      setCompared(null);
      setError(L("Lecture impossible : {message}", { message: err.message }));
    } finally {
      setBusy(false);
    }
  };

  const readFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (file) void load(async () => ({ name: file.name, records: await readComparedFile(file, game) }));
  };

  const choosePlugin = () => {
    if (!xtPath) return pluginInput.current?.click();
    void load(async () => {
      const path = await pickFile({
        mode: 'open',
        title: L("Choisir le fichier à comparer"),
        directory: xtPath.slice(0, xtPath.lastIndexOf('/')),
        fileTypes: [
          xtTxt ? L("Textes MCM et autres (*.txt;*.ini;*.xml)") : 'Plugins Bethesda (*.esp;*.esm;*.esl)',
          L("Dictionnaire SST (*.sst)"),
          L("Tous les fichiers (*.*)"),
        ],
      });
      if (!path) return null;
      const name = path.split('/').pop() || path;
      if (/\.sst$/i.test(path)) return { name, records: recordsFromSst((await xt.sstRead(path)).items) };
      if (xtTxt) {
        const res = await xt.txt(path);
        return { name, records: recordsFromTxt(res), plugin: { path, txtDoc: { kind: res.kind, outputName: res.output_name } } };
      }
      if (!/\.(esp|esm|esl)$/i.test(path)) throw new Error(L("Choisissez un plugin ou un SST ; pour un export, utilisez l'autre bouton."));
      const res = await xt.extract(path);
      return { name, records: recordsFromExtract(res), plugin: { path, txtDoc: null, game: res.game } };
    });
  };

  const apply = () => {
    onMerge(plan.records, mode === 'rebase' ? compared!.plugin : undefined);
    const parts = [L("Fusion faite : {added} ligne(s) ajoutée(s), {updated} mise(s) à jour, {review} à relire.", { added: plan.added, updated: plan.updated, review: plan.toReview })];
    if (mode === 'rebase') parts.push(L("Le projet ouvert est maintenant {name}.", { name: compared!.name }));
    setDone(parts.join(' '));
    setCompared(null);
  };

  const badge = (row: DiffRow) => {
    if (row.kind === 'added') {
      return (
        <span className={`${BADGE} bg-[#262626] text-[#4ade80] border-[#22c55e]`}>
          <Plus className="w-2.5 h-2.5" />
          <span>{L("Ajoutée")}</span>
        </span>
      );
    }
    if (row.kind === 'removed') {
      return (
        <span className={`${BADGE} bg-[#262626] text-[#f87171] border-[#ef4444]`}>
          <Minus className="w-2.5 h-2.5" />
          <span>{compared?.plugin ? L("Supprimée") : L("Absente du fichier")}</span>
        </span>
      );
    }
    return (
      <span className={`${BADGE} bg-[#3f2a0c] text-[#fbbf24] border-[#f59e0b]`}>
        <RefreshCw className="w-2.5 h-2.5" />
        <span>{row.sourceChanged ? L("Texte d'origine modifié") : row.conflict ? L("Traduction validée différente") : L("Traduction différente")}</span>
      </span>
    );
  };

  const button = 'px-3 py-1.5 bg-[#2c2c2c] hover:bg-[#404040] text-white rounded transition-colors flex items-center space-x-1.5 disabled:opacity-50';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-[2px] p-4 text-xs select-none">
      <div className="bg-[#1e1e1e] border border-[#333333] rounded-md shadow-2xl w-full max-w-2xl flex flex-col h-[500px] overflow-hidden text-[#dddddd]">
        {/* En-tête */}
        <div className="h-10 shrink-0 bg-[#262626] border-b border-[#333333] px-4 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <GitCompare className="w-4 h-4 text-[#f87171]" />
            <span className="font-semibold text-white">{L("Comparateur Diff de Versions de Mod")}</span>
          </div>
          <button type="button" onClick={onClose} className="text-[#aaaaaa] hover:text-white p-1 rounded hover:bg-[#303030]">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Corps */}
        <div className="p-4 space-y-3 flex-1 flex flex-col overflow-hidden">
          <p className="text-[13px] text-[#aaaaaa]">{L("Comparez {name} avec une nouvelle version du plugin ou un export (JSON, CSV, SST, XML, TXT).", { name: fileName })}</p>

          <div className="flex items-center gap-2">
            <button type="button" onClick={choosePlugin} disabled={busy} className={button}>
              <FolderOpen className="w-3.5 h-3.5" />
              <span>{xtPath ? L("Plugin ou SST…") : L("Plugin…")}</span>
            </button>
            <button type="button" onClick={() => exportInput.current?.click()} disabled={busy} className={button}>
              <FolderOpen className="w-3.5 h-3.5" />
              <span>{L("Export…")}</span>
            </button>
            <span className="truncate text-[13px] text-[#38bdf8]">{busy ? L("Lecture en cours…") : compared?.name}</span>
            <input ref={pluginInput} type="file" accept=".esp,.esm,.esl,.strings,.dlstrings,.ilstrings" onChange={readFile} className="hidden" />
            <input ref={exportInput} type="file" accept=".json,.csv,.sst,.xml,.txt,.strings,.dlstrings,.ilstrings" onChange={readFile} className="hidden" />
          </div>

          {compared && (
            <p className="text-[13px]">
              <span className="text-[#4ade80]">{L("{n} ajoutée(s)", { n: count('added') })}</span>
              {' · '}
              <span className="text-[#fbbf24]">{L("{n} modifiée(s)", { n: count('modified') })}</span>
              {' · '}
              <span className="text-[#f87171]">{compared.plugin ? L("{n} supprimée(s)", { n: count('removed') }) : L("{n} absente(s) du fichier", { n: count('removed') })}</span>
              {' · '}
              <span className="text-[#aaaaaa]">{L("{n} identique(s)", { n: count('identical') })}</span>
            </p>
          )}

          <div className="flex-1 overflow-auto border border-[#333333] rounded bg-[#181818] custom-scrollbar">
            <table className="w-full border-collapse text-left table-fixed">
              <thead className="sticky top-0 bg-[#222222] border-b border-[#333333] text-[#aaaaaa] text-[13px]">
                <tr>
                  <th className="px-3 py-2 w-24">FormID</th>
                  <th className="px-3 py-2 w-16">Type</th>
                  <th className="px-3 py-2">{L("Texte")}</th>
                  <th className="px-3 py-2 w-48">{L("Différence détectée")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2e2e2e]">
                {changes.slice(0, MAX_ROWS).map((row, idx) => {
                  const rec = (row.next ?? row.current)!;
                  return (
                    <tr key={idx} className="hover:bg-[#1e1e1e] align-top select-text">
                      <td className="px-3 py-2 font-mono text-[12px] text-[#38bdf8] truncate">{row.current?.formId || rec.formId || rec.edid}</td>
                      <td className="px-3 py-2 font-mono text-[12px] truncate">{rec.recordType}</td>
                      <td className="px-3 py-2 text-[#ffffff] break-words">
                        {row.sourceChanged ? row.next!.source : (row.current ?? rec).source}
                        {row.sourceChanged && <div className="text-[12px] text-[#888888]">{L("Avant : {text}", { text: row.current!.source })}</div>}
                        {row.translation && row.current!.target && <div className="text-[12px] text-[#888888]">{L("Projet : {text}", { text: row.current!.target })}</div>}
                        {row.translation && <div className="text-[12px] text-[#86efac]">{L("Fichier : {text}", { text: row.translation })}</div>}
                      </td>
                      <td className="px-3 py-2">{badge(row)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {!changes.length && (
              <p className="p-4 text-center text-[#888888]">{compared ? L("Aucune différence.") : L("Choisissez le fichier à comparer.")}</p>
            )}
            {changes.length > MAX_ROWS && (
              <p className="p-2 text-center text-[#888888]">{L("{shown} différences affichées sur {total}.", { shown: MAX_ROWS, total: changes.length })}</p>
            )}
          </div>

          {compared && !common && (
            <p className="text-[#fbbf24]">{L("Aucun identifiant commun avec le projet ouvert : fusion désactivée.")}</p>
          )}
          {compared && common && mode === 'rebase' && (
            <p className="text-[#aaaaaa]">
              {L("La fusion ouvre {name} et y reprend vos traductions ; l'ancien fichier n'est pas modifié.", { name: compared.name })}
              {plan.droppedTranslated > 0 && <span className="text-[#fbbf24]"> {L("{n} traduction(s) de lignes supprimées ne suivront pas : exportez-les avant.", { n: plan.droppedTranslated })}</span>}
            </p>
          )}
          {compared && common && mode === 'translations' && count('added') + rows.filter((r) => r.sourceChanged).length > 0 && (
            <p className="text-[#aaaaaa]">{L("Un export ne change pas le plugin ouvert : seules ses traductions sont reprises.")}</p>
          )}
          {compared && conflicts > 0 && mode !== 'rebase' && (
            <label className="flex items-center space-x-2 text-[#fbbf24]">
              <input type="checkbox" checked={overwrite} onChange={(e) => setOverwrite(e.target.checked)} />
              <span>{L("Remplacer aussi {n} traduction(s) validée(s) par celles du fichier", { n: conflicts })}</span>
            </label>
          )}
          {error && <p className="text-[#f87171]">{error}</p>}
          {done && (
            <div className="p-2.5 bg-[#2c2c2c] border border-[#22c55e] rounded text-[#86efac] flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-[#4ade80]" />
              <span>{done}</span>
            </div>
          )}
        </div>

        {/* Pied de page */}
        <div className="h-12 shrink-0 bg-[#1e1e1e] border-t border-[#333333] px-4 flex items-center justify-between">
          <button type="button" onClick={onClose} className={button}>{L("Fermer")}</button>
          <button
            type="button"
            onClick={apply}
            disabled={!total || busy}
            className="px-4 py-1.5 bg-[#ef4444] hover:bg-[#ef4444] text-white font-medium rounded transition-colors flex items-center space-x-1.5 disabled:opacity-50"
          >
            <span>{L("Fusionner ({n})", { n: total })}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
