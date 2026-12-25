/** Lecture du fichier à comparer avec les lecteurs déjà utilisés pour ouvrir et importer. */
import type { GameEngine, ModRecord } from '../types';
import { parseModFile } from './bethesdaBinaryParser';
import { parseXtXml } from './xtXml';
import { L } from '../i18n/L';

export async function readComparedFile(file: File, game: GameEngine): Promise<ModRecord[]> {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  if (ext === 'xml' || ext === 'sst') {
    const text = await file.text();
    if (!text.trimStart().startsWith('<')) throw new Error(L("SST binaire : choisissez-le avec « Plugin ou SST »."));
    if (/<String\b/.test(text)) {
      return parseXtXml(text).map((e, i) => ({
        id: `xml-${i}`,
        formId: e.sId,
        edid: e.edid,
        recordType: e.rec,
        field: e.field,
        source: e.source,
        target: e.dest,
        status: !e.dest ? 'untranslated' : e.partial ? 'partial' : 'translated',
        modified: false,
        validated: Boolean(e.dest) && !e.partial,
      }));
    }
  }
  const { records } = await parseModFile(file, game);
  return records
    .filter((r) => r && typeof r.source === 'string' && r.source)
    .map((r) => ({ ...r, formId: String(r.formId ?? ''), edid: String(r.edid ?? ''), recordType: String(r.recordType ?? ''), target: r.target ?? '' }));
}
