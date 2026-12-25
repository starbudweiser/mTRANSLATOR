// Comparaison de versions et fusion (données fictives). Usage : npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { ModRecord } from '../src/types';
import { diffRecords, mergeDiff } from '../src/utils/versionDiff';
import { readComparedFile } from '../src/utils/diffSources';
import { recordsFromSst } from '../src/utils/xtRecords';
import { exportToCSV, exportToSST, exportToTranslationTxt } from '../src/utils/translatorUtils';
import { exportToXtXml } from '../src/utils/xtXml';

const rec = (formId: string, source: string, o: Partial<ModRecord> = {}): ModRecord => ({
  id: `r-${formId}-${source}`, formId, edid: `E_${formId}`, recordType: 'WEAP', field: 'FULL',
  source, target: '', status: 'untranslated', modified: false, validated: false, ...o,
});
const done = (target: string): Partial<ModRecord> => ({ target, status: 'translated', validated: true });

const project = [
  rec('01000800', 'Iron Sword', done('Épée de fer')),
  rec('01000801', 'Old Axe', done('Vieille hache')),
  rec('01000802', 'Gone Bow', done('Arc disparu')),
  rec('01000803', 'Dagger'),
];
// Nouvelle version : un maître de plus (octet de chargement 02), un texte réécrit, un retrait, un ajout.
const update = [
  rec('02000800', 'Iron Sword', { id: 'xt-0', xtId: 0 }),
  rec('02000801', 'Ancient Axe', { id: 'xt-1', xtId: 1 }),
  rec('02000803', 'Dagger', { id: 'xt-2', xtId: 2 }),
  rec('02000804', 'Silver Mace', { id: 'xt-3', xtId: 3 }),
];
const kinds = (rows: ReturnType<typeof diffRecords>) => rows.map((r) => r.kind);
const fileOf = (name: string, content: string) => new File([content], name);

test('ajoutées, modifiées, supprimées par identifiant', () => {
  assert.deepEqual(kinds(diffRecords(project, update)), ['identical', 'modified', 'identical', 'added', 'removed']);
});

test('lignes répétées d’un même record : un retrait au milieu ne décale pas les autres', () => {
  const cur = ['One', 'Two', 'Three'].map((s) => rec('00000010', s));
  const rows = diffRecords(cur, ['One', 'Three'].map((s) => rec('00000010', s)));
  assert.deepEqual(kinds(rows), ['identical', 'identical', 'removed']);
  assert.equal(rows[2].current!.source, 'Two');
});

test('rebase : traductions reprises, texte réécrit à relire, identifiants de la nouvelle version', () => {
  const res = mergeDiff(project, diffRecords(project, update), 'rebase');
  assert.deepEqual(res.records.map((r) => r.xtId), [0, 1, 2, 3]);
  assert.equal(res.records[0].target, 'Épée de fer');
  assert.equal(res.records[0].validated, true);
  assert.deepEqual([res.records[1].source, res.records[1].target, res.records[1].status], ['Ancient Axe', 'Vieille hache', 'partial']);
  assert.deepEqual([res.added, res.updated, res.dropped, res.droppedTranslated], [1, 1, 1, 1]);
});

test('une traduction validée n’est remplacée que sur demande', () => {
  const file = [rec('01000800', 'Iron Sword', done('Glaive de fer')), rec('01000803', 'Dagger', done('Dague'))];
  const rows = diffRecords(project, file);
  assert.equal(rows[0].conflict, true);
  const kept = mergeDiff(project, rows, 'translations');
  assert.equal(kept.records[0].target, 'Épée de fer');
  assert.equal(kept.records[3].target, 'Dague');
  assert.equal(kept.updated, 1);
  assert.equal(mergeDiff(project, rows, 'translations', true).records[0].target, 'Glaive de fer');
});

test('fusion en mémoire : ajoute les vraies lignes, ne supprime rien, identifiants uniques', () => {
  const res = mergeDiff(project, diffRecords(project, update), 'merge');
  assert.equal(res.records.length, 5);
  assert.deepEqual([res.records[4].source, res.records[4].xtId], ['Silver Mace', undefined]);
  const twice = mergeDiff(res.records, diffRecords(res.records, [rec('01000900', 'New')]), 'merge');
  assert.equal(new Set(twice.records.map((r) => r.id)).size, twice.records.length);
});

test('export ouvert contre un plugin : aucune ligne ajoutée ni texte d’origine changé', () => {
  const res = mergeDiff(project, diffRecords(project, update), 'translations');
  assert.deepEqual(res.records, project);
});

for (const [name, content] of [
  ['p.json', JSON.stringify({ records: project })],
  ['p.csv', exportToCSV(project)],
  ['p.xml', exportToXtXml(project, 'p.esp', 'en', 'fr')],
  ['p.sst', exportToSST(project, 'Skyrim Special Edition')],
  ['p.txt', exportToTranslationTxt(project)],
]) {
  test(`export de soi-même sans différence : ${name}`, async () => {
    const rows = diffRecords(project, await readComparedFile(fileOf(name, content), 'Skyrim Special Edition'));
    assert.deepEqual(rows.filter((r) => r.kind === 'added' || r.kind === 'modified'), []);
    assert.ok(rows.some((r) => r.kind === 'identical'));
  });
}

test('CSV : champ multiligne avec guillemets et traduction vide conservés', async () => {
  const [r, empty] = await readComparedFile(fileOf('m.csv', exportToCSV([rec('1', 'A "b",\nc', done('d,\n"e"')), rec('2', 'Z')])), 'Fallout 4');
  assert.deepEqual([r.source, r.target, empty.target], ['A "b",\nc', 'd,\n"e"', '']);
});

test('SST binaire : en attente sans traduction, incomplet à relire', () => {
  const item = { form_id: 0x01000800, rec: 'WEAP', field: 'FULL', source: 'Iron Sword', dest: 'Glaive' };
  const [partial, pending] = recordsFromSst([{ ...item, params: 4 }, { ...item, params: 128 }]);
  assert.deepEqual([partial.status, partial.validated, pending.target], ['partial', false, '']);
});

test('SST binaire illisible par le navigateur : erreur, pas de fausses lignes', async () => {
  await assert.rejects(readComparedFile(fileOf('b.sst', 'SSU9\0\0'), 'Fallout 4'));
});
