// Staging export only. Not wired to production. Run with Node 18+.
// node docs/database/export-preview.mjs > /tmp/archimap-preview.json
import {readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

export function parseCSV(s) {
  const rows=[]; let row=[], value='', quoted=false;
  for(let i=0;i<s.length;i++){
    const c=s[i];
    if(c==='"'){if(quoted&&s[i+1]==='"'){value+='"';i++;}else quoted=!quoted;}
    else if(c===','&&!quoted){row.push(value);value='';}
    else if(c==='\n'&&!quoted){row.push(value);rows.push(row);row=[];value='';}
    else if(c!=='\r')value+=c;
  }
  if(quoted)throw new Error('Unclosed CSV quote');
  if(value||row.length){row.push(value);rows.push(row);}
  const header=rows.shift();
  if(!header||new Set(header).size!==header.length)throw new Error('Invalid header');
  return rows.map(r=>{if(r.length!==header.length)throw new Error('Invalid row width');return Object.fromEntries(header.map((k,i)=>[k,r[i]]));});
}

// Fail closed: only existing app IDs, non-residential public-facing types,
// exact mode, all required fields and valid Singapore coordinates.
// Approximate/withheld/review rows await explicit safe-name and area review.
// No raw references, raw address, notes or research metadata in output.
const allowed = new Set(['civic_cultural','civic','retail','hospitality','office','sports','infrastructure','commercial','community','landscape']);
export function previewRow(r){
  if(r.research_status?.startsWith('excluded_')||r.location_disclosure!=='exact'||!allowed.has(r.building_type))return null;
  if(!r.app_id||!r.name||!r.architects||!r.public_location||!r.latitude||!r.longitude||!(r.completion_year==='—'||/^\d{4}(?:\.0)?$/.test(r.completion_year)))return null;
  const lat=Number(r.latitude),lon=Number(r.longitude);
  if(!(lat>=1.15&&lat<=1.5&&lon>=103.55&&lon<=104.1))return null;
  return {id:r.app_id,name:r.name,architects:r.architects,year:r.completion_year==='—'?null:Number(r.completion_year),type:r.building_type,location:r.public_location,coordinates:[lon,lat],disclosure:'exact'};
}

const sample={app_id:'test',name:'Library',architects:'Practice',completion_year:'2020',building_type:'civic',public_location:'Public Road',latitude:'1.3',longitude:'103.8',location_disclosure:'exact',research_status:'checking',address:'RAW ADDRESS',reference:'RAW REFERENCE'};
assert.equal(previewRow(sample).location,'Public Road');
assert.equal(previewRow({...sample,completion_year:'—'}).year,null);
assert.equal(previewRow({...sample,completion_year:''}),null);
assert.equal(previewRow(sample).address,undefined);
assert.equal(previewRow(sample).reference,undefined);
for(const patch of [{building_type:'private_house'},{building_type:'residential'},{building_type:'collective_housing'},{location_disclosure:'approximate'},{location_disclosure:'withheld'},{location_disclosure:'review'},{research_status:'excluded_duplicate'},{latitude:''},{longitude:'200'}])assert.equal(previewRow({...sample,...patch}),null);

if(process.argv[1]===fileURLToPath(import.meta.url)){
  const rows=parseCSV(readFileSync(new URL('./FirstRelease.csv',import.meta.url),'utf8'));
  const preview=rows.filter(r=>['candidate','checking'].includes(r.research_status) &&
    r.collections_provisional.split('; ').some(t=>['PDA','SIA','AHA','Pritzker'].includes(t))).map(previewRow).filter(Boolean);
  if(new Set(preview.map(r=>r.id)).size!==preview.length)throw new Error('Duplicate app ID');
  // Preview is NOT approved publication data. Never deploy without review.
  process.stdout.write(JSON.stringify(preview,null,2)+'\n');
}
