// Internal shortlist only. Read-only unless explicitly regenerated with --write.
import { readFileSync, writeFileSync, renameSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import { parseCSV } from './export-preview.mjs';

const routes = ['PDA', 'SIA', 'AHA', 'Pritzker'];
const fields = ['name','architects','completion_year','building_type','public_location',
  'collections_provisional','latitude','longitude','location_disclosure','research_status','app_id','legacy_id'];
const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const normalize = s => s.normalize('NFKC').trim().replace(/\s+/g,' ').toLowerCase();
const cell = s => /[",\r\n]/.test(s) ? '"' + s.replaceAll('"','""') + '"' : s;

export function shortlist(source) {
  const rows = [];
  for (const r of source) {
    if (r.research_status.startsWith('excluded_') || r.building_type === 'private_house') continue;
    const tags = new Set(r.collections_provisional.split(';').map(t => t.trim()));
    const selected = routes.filter(t => tags.has(t));
    if (!selected.length) continue;
    const row = Object.fromEntries(fields.map(k => [k,r[k].trim()]));
    row.collections_provisional = selected.join('; ');
    row.completion_year = row.completion_year.replace(/^(\d{4})\.0$/, '$1');
    assert.match(row.completion_year, /^(?:\d{4}|—)?$/);
    assert(row.name && row.building_type);
    assert(['checking','candidate'].includes(row.research_status));
    assert(['exact','approximate','review','withheld'].includes(row.location_disclosure));
    // These records concern a single home, not the entire apartment block.
    const privateInterior = r.building_type === 'interior' &&
      (/domestic private interior|private-home sensory room|residential interior/i.test(r.reconciliation) ||
       ['terrace flat','room for max','in a park'].includes(normalize(r.name)));
    if (privateInterior) {
      row.research_status = 'excluded_private';
      row.location_disclosure = 'withheld';
    }
    if (row.location_disclosure === 'withheld') {
      row.public_location = row.latitude = row.longitude = '';
    }
    if (row.latitude || row.longitude) {
      assert(+row.latitude >= 1.15 && +row.latitude <= 1.5 &&
             +row.longitude >= 103.55 && +row.longitude <= 104.1, 'Invalid pair: '+row.name);
    }
    rows.push(row);
  }
  for (const field of ['app_id','legacy_id','name']) {
    const values = rows.map(r => normalize(r[field])).filter(Boolean);
    assert.equal(values.length,new Set(values).size,'Review duplicate '+field);
  }
  const key = r => (r.research_status.startsWith('excluded_') ? '1' : '0') + normalize(r.name);
  return rows.sort((a,b) => key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [action = '--check', ...extra] = process.argv.slice(2);
  assert(['--check','--write'].includes(action) && !extra.length);
  const rows = shortlist(parseCSV(read('Architecture.csv')));
  assert(rows.length);
  const csv = [fields.join(','), ...rows.map(r => fields.map(k => cell(r[k])).join(','))].join('\n')+'\n';
  assert.deepEqual(parseCSV(csv), rows);
  if (action === '--write') {
    const tmp = new URL('FirstRelease.csv.tmp', import.meta.url);
    writeFileSync(tmp,csv,{flag:'wx'});
    renameSync(tmp,new URL('FirstRelease.csv',import.meta.url));
  }
  assert(read('FirstRelease.csv') === csv,'Stale shortlist. Regenerate with --write and review the diff.');
  const active = rows.filter(r => !r.research_status.startsWith('excluded_'));
  const count = test => active.filter(test).length;
  console.log({shortlisted:rows.length, active:active.length, excluded:rows.length-active.length,
    works:count(r => r.collections_provisional !== 'Pritzker'),
    practiceOnly:count(r => r.collections_provisional === 'Pritzker'),
    year:count(r => /^\d{4}$/.test(r.completion_year)), location:count(r => r.public_location),
    coordinates:count(r => r.latitude), exactPairs:count(r => r.latitude && r.location_disclosure==='exact'),
    bytes:Buffer.byteLength(csv)});
}
