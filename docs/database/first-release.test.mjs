import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {parseCSV,previewRow} from './export-preview.mjs';
import {shortlist} from './first-release.mjs';

const read = file => parseCSV(readFileSync(new URL(file,import.meta.url),'utf8'));
const source = read('Architecture.csv');
const rows = read('FirstRelease.csv');
const base = source.find(r => r.name==='Enabling Village');

test('only exact qualifying tags, never excluded rows or individual houses',()=>{
  for (const patch of [{collections_provisional:'SIA Gold Medal; National Monuments; WOHA; AEP'},
    {research_status:'excluded_duplicate'},{building_type:'private_house'}])
    assert.deepEqual(shortlist([{...base,...patch}]),[]);
  assert.equal(shortlist([base])[0].collections_provisional,'PDA; SIA');
  assert.equal(shortlist([{...base,collections_provisional:'Pritzker'}]).length,1);
});
test('preserve phases at the same address and reject duplicate identities or incomplete coordinates',()=>{
  const phase = {...base,name:'Another phase',app_id:'example',legacy_id:''};
  assert.equal(shortlist([phase,base]).length,2);
  assert.throws(()=>shortlist([base,{...phase,app_id:base.app_id}]));
  assert.throws(()=>shortlist([base,{...phase,name:base.name}]));
  assert.throws(()=>shortlist([{...base,longitude:''}]));
});
test('reproducible shortlist, no internal research columns or private locations',()=>{
  assert.deepEqual(rows,shortlist(source));
  for(const row of rows){
    for(const k of ['reference','reconciliation','address','perspectives']) assert(!(k in row));
    if(row.research_status==='excluded_private'){
      assert.equal(row.public_location+row.latitude+row.longitude,'');
      assert.equal(previewRow(row),null);
    }
  }
});
test('preview contains only permitted rows with existing IDs',()=>{
  const result=JSON.parse(execFileSync(process.execPath,[fileURLToPath(new URL('export-preview.mjs',import.meta.url))]));
  assert.deepEqual(result,rows.map(previewRow).filter(Boolean));
  assert(result.every(r=>r.disclosure==='exact' && r.id && !('reference' in r)));
});
