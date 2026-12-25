/**
 * Comparaison du projet ouvert avec un autre fichier (autre version du plugin ou export), par identifiant
 * de chaîne : type, champ, FormID sans l'octet de chargement (ou clé $ des textes MCM), puis occurrence.
 */
import type { ModRecord } from '../types';
import { shortId } from './xtXml';
import { validateTags } from './translatorUtils';

/** rebase : le fichier est la nouvelle version ouverte par xtcore ; merge : ajout au projet en mémoire ;
 *  translations : export comparé à un fichier ouvert par xtcore (seules les traductions sont reprenables). */
export type DiffMode = 'rebase' | 'merge' | 'translations';

export interface DiffRow {
  kind: 'added' | 'modified' | 'removed' | 'identical';
  current?: ModRecord;
  next?: ModRecord;
  sourceChanged: boolean;
  /** Traduction du fichier différente de celle du projet ('' sinon). */
  translation: string;
  /** La traduction du fichier remplacerait une traduction validée. */
  conflict: boolean;
}

// Types attribués faute de mieux par les lecteurs de textes : ils ne font pas partie de l'identifiant.
const GENERIC = new Set(['', 'TXT', 'LINE', 'STRG', 'SST', 'CSV', 'MCM', 'STRINGS', 'DLSTRINGS', 'ILSTRINGS']);
const norm = (s: string) => s.replace(/\r\n/g, '\n').trim();
const isDone = (r: ModRecord) =>
  Boolean(r.locked) || (Boolean(r.target.trim()) && (r.validated || r.status === 'translated' || r.status === 'identical'));

export function diffRecords(current: ModRecord[], next: ModRecord[], byKey = false): DiffRow[] {
  const typed = !byKey && next.every((r) => !GENERIC.has(r.recordType));
  const fielded = typed && next.every((r) => r.field);
  const idOf = (r: ModRecord) => {
    const id = byKey || r.edid?.startsWith('$') || !r.formId ? r.edid : shortId(r.formId);
    return `${typed ? r.recordType : ''}:${fielded ? r.field || 'FULL' : ''}:${id}`;
  };

  const groups = new Map<string, ModRecord[]>();
  for (const r of current) {
    const k = idOf(r);
    const g = groups.get(k);
    if (g) g.push(r);
    else groups.set(k, [r]);
  }

  // Appariement : d'abord les textes identiques, puis les restants dans l'ordre.
  const pairs = new Map<ModRecord, ModRecord>(); // nouvelle → actuelle
  const used = new Set<ModRecord>();
  const tests: Array<(c: ModRecord, n: ModRecord) => boolean> = [
    (c, n) => norm(c.source) === norm(n.source),
    (c, n) => Boolean(c.target) && norm(c.target) === norm(n.source),
    () => true,
  ];
  for (const test of tests) {
    for (const n of next) {
      if (pairs.has(n)) continue;
      const hit = groups.get(idOf(n))?.find((c) => !used.has(c) && test(c, n));
      if (hit) {
        pairs.set(n, hit);
        used.add(hit);
      }
    }
  }

  const rows: DiffRow[] = next.map((n) => {
    const c = pairs.get(n);
    if (!c) return { kind: 'added', next: n, sourceChanged: false, translation: '', conflict: false };
    // Un export d'un seul texte (TXT) porte la traduction à la place de l'original : ce n'est pas un changement.
    const sourceChanged = norm(n.source) !== norm(c.source) && !(c.target && norm(n.source) === norm(c.target));
    const fromFile = n.target?.trim() && (n.target !== n.source || n.status === 'identical') && norm(n.target) !== norm(c.source);
    const translation = fromFile && norm(n.target) !== norm(c.target) ? n.target : '';
    return {
      kind: sourceChanged || translation ? 'modified' : 'identical',
      current: c,
      next: n,
      sourceChanged,
      translation,
      conflict: Boolean(translation) && isDone(c),
    };
  });
  for (const c of current) {
    if (!used.has(c)) rows.push({ kind: 'removed', current: c, sourceChanged: false, translation: '', conflict: false });
  }
  return rows;
}

export interface MergeResult {
  records: ModRecord[];
  added: number;
  /** Lignes existantes dont le texte d'origine ou la traduction change. */
  updated: number;
  /** Traductions gardées ou reprises qui restent à relire. */
  toReview: number;
  /** Lignes disparues de la nouvelle version (rebase seulement), dont celles qui étaient traduites. */
  dropped: number;
  droppedTranslated: number;
}

export function mergeDiff(current: ModRecord[], rows: DiffRow[], mode: DiffMode, overwriteValidated = false): MergeResult {
  const res: MergeResult = { records: [], added: 0, updated: 0, toReview: 0, dropped: 0, droppedTranslated: 0 };

  const update = (base: ModRecord, row: DiffRow): ModRecord => {
    const source = row.sourceChanged && mode !== 'translations' ? row.next!.source : base.source;
    const take = Boolean(row.translation) && !base.locked && (!row.conflict || overwriteValidated);
    if (!take && source === base.source) return base;
    const target = take ? row.translation : base.target;
    const tagWarnings = target ? validateTags(source, target) : [];
    // Validée seulement si la traduction du fichier est sûre et porte sur le même texte d'origine.
    const sure = take && !row.sourceChanged && row.next!.status !== 'partial' && !tagWarnings.length;
    const status = !target.trim() ? 'untranslated' : sure ? (row.next!.status === 'identical' ? 'identical' : 'translated') : 'partial';
    if (status === 'partial') res.toReview++;
    return { ...base, source, target, status, validated: sure, modified: true, tagWarnings };
  };

  if (mode === 'rebase') {
    for (const row of rows) {
      if (row.kind === 'removed') {
        res.dropped++;
        if (row.current!.target.trim()) res.droppedTranslated++;
        continue;
      }
      const n = row.next!;
      const c = row.current;
      if (!c) {
        res.added++;
        res.records.push(n);
        continue;
      }
      // La ligne de la nouvelle version (identifiant xtcore compris) reçoit le travail fait sur l'ancienne.
      let line: ModRecord = {
        ...n,
        target: c.target,
        status: c.status,
        validated: c.validated,
        tagWarnings: c.tagWarnings,
        modified: Boolean(c.target.trim()),
      };
      if (row.sourceChanged) {
        res.updated++;
        if (c.target.trim()) {
          res.toReview++;
          line = { ...line, status: 'partial', validated: false, tagWarnings: validateTags(n.source, c.target) };
        } else line = { ...line, status: 'untranslated', validated: false };
      }
      res.records.push(line);
    }
    return res;
  }

  const byRecord = new Map(rows.filter((r) => r.current && r.kind === 'modified').map((r) => [r.current!, r]));
  res.records = current.map((c) => {
    const row = byRecord.get(c);
    if (!row) return c;
    const line = update(c, row);
    if (line !== c) res.updated++;
    return line;
  });
  if (mode === 'merge') {
    const ids = new Set(current.map((r) => r.id));
    let n = 0;
    for (const row of rows) {
      if (row.kind !== 'added') continue;
      do n++; while (ids.has(`diff-${n}`));
      const { xtId: _, ...rec } = row.next!;
      const target = rec.target ?? '';
      res.records.push({
        ...rec,
        id: `diff-${n}`,
        target,
        status: target ? rec.status : 'untranslated',
        validated: Boolean(target) && Boolean(rec.validated),
        modified: true,
      });
      res.added++;
    }
  }
  return res;
}
