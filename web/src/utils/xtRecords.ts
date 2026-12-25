/** Lignes de l'interface à partir de l'extraction du cœur xtcore (plugin, texte MCM, SST). */
import type { ModRecord } from '../types';
import type { XtExtract, XtSstItem, XtTxt } from './xtcore';
import { L } from '../i18n/L';

const hex8 = (n: number) => n.toString(16).toUpperCase().padStart(8, '0');

export function recordsFromExtract(res: XtExtract): ModRecord[] {
  return res.strings.map((s) => ({
    id: `xt-${s.id}`,
    xtId: s.id,
    formId: hex8(s.form_id),
    edid: s.edid,
    recordType: s.rec,
    field: s.field,
    source: s.text,
    target: '',
    status: 'untranslated',
    modified: false,
    validated: false,
    ...(s.vmad ? { locked: true, notes: L("Script {script} · propriété {prop}", { script: s.vmad.script, prop: s.vmad.prop }) } : {}),
  }));
}

export function recordsFromTxt(res: XtTxt): ModRecord[] {
  return res.strings.map((s) => ({
    id: `xt-${s.id}`,
    xtId: s.id,
    formId: (s.line + 1).toString().padStart(5, '0'),
    edid: s.key,
    recordType: res.kind.toUpperCase(),
    field: res.kind,
    source: s.text,
    target: '',
    status: 'untranslated',
    modified: false,
    validated: false,
  }));
}

/** SST binaire de xTranslator (`xtcore sst --full`) : params 4 = à revoir, 128 = en attente. */
export function recordsFromSst(items: XtSstItem[]): ModRecord[] {
  return items.map((e, i) => {
    const target = e.params & 128 ? '' : e.dest;
    const partial = Boolean(e.params & 4);
    return {
      id: `sst-${i}`,
      formId: hex8(e.form_id >>> 0),
      edid: '',
      recordType: e.rec,
      field: e.field,
      source: e.source,
      target,
      status: !target ? 'untranslated' : partial ? 'partial' : 'translated',
      modified: false,
      validated: Boolean(target) && !partial,
    };
  });
}
