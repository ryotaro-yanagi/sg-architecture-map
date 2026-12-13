// Offline candidate generator. Node 18+. No canonical writes or automatic coordinate adoption.
// Source must be a OneMap Search address CSV with blk_no,street,postal_code,name,lat,lon.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {parseCSV} from './export-preview.mjs';
import assert from 'node:assert/strict';
function activeRows(rows){return rows.filter(r=>!r.research_status?.startsWith('excluded_'))}
function oneMapCandidates(rows,source){
 const allowed=new Set(['civic_cultural','mixed_use','retail','community','hospitality','office','sports','infrastructure','civic','landscape','commercial','religious','interior']);
 const norm=s=>String(s??'').normalize('NFKD').replace(/\p{M}/gu,'').toUpperCase().replace(/[^A-Z0-9]/g,'');
 const key=(b,s)=>norm(b)+'|'+norm(s);
 const postal=s=>String(s??'').match(/(?:^|[^\d])(\d{6})(?!\d)/)?.[1]??'';
 const byAddr=new Map(),byPost=new Map();
 const add=(map,k,p)=>{if(k)map.set(k,[...(map.get(k)??[]),p])};
 for(const p of source){const lat=Number(p.lat),lon=Number(p.lon);if(!p.lat?.trim()||!p.lon?.trim()||!(lat>=1.15&&lat<=1.5&&lon>=103.55&&lon<=104.1))continue;const item={block:p.blk_no,street:p.street,postal:p.postal_code,source_name:p.name,latitude:lat,longitude:lon};if(norm(p.blk_no)&&norm(p.street))add(byAddr,key(p.blk_no,p.street),item);add(byPost,postal(p.postal_code),item)}
 const eligible=activeRows(rows).filter(r=>r.location_disclosure==='exact'&&allowed.has(r.building_type)&&!r.latitude?.trim()&&!r.longitude?.trim()&&r.public_location?.trim());
 const matches=[];
 for(const r of eligible){
   const label=r.public_location.trim(),code=postal(label);
   const stripped=label.replace(/(?:,?\s*Singapore)?\s+\d{6}\s*$/i,'').replace(/,?\s*Singapore\s*$/i,'').trim();
   const m=stripped.match(/^(?:BLK\s+)?(\d+[A-Z]?)\s+(.+)$/i);
   const addressKeys=m?[key(m[1],m[2]),key(m[1],m[2].split(',')[0])]:[];
   const found=new Map();
   for(const [kind,items] of [['address',addressKeys.flatMap(k=>byAddr.get(k)??[])],['postal',byPost.get(code)??[]]])for(const p of items){
     const pk=JSON.stringify(p);if(!found.has(pk))found.set(pk,{...p,evidence:[]});const x=found.get(pk);if(!x.evidence.includes(kind))x.evidence.push(kind)
   }
   if(!found.size)continue;
   const items=[...found.values()].map(p=>({...p,exact_name:!!norm(p.source_name)&&norm(p.source_name)===norm(r.name)}));
   matches.push({name:r.name,app_id:r.app_id,legacy_id:r.legacy_id,candidate_count:items.length,status:'review_required',candidates:items});
 }
 return {eligible:eligible.length,matched:matches.length,unmatched:eligible.length-matches.length,matches};
}
const fixture={"name":"Example Library","app_id":"test","legacy_id":"","building_type":"civic","public_location":"12A Example Road, Singapore 123456","location_disclosure":"exact","latitude":"","longitude":"","research_status":"checking"};
const point={"blk_no":"12A","street":"EXAMPLE ROAD","postal_code":"123456","name":"EXAMPLE LIBRARY","lat":"1.3","lon":"103.8"};
const test=oneMapCandidates([fixture,{...fixture,building_type:'private_house'},{...fixture,location_disclosure:'approximate'},{...fixture,latitude:'1.3'}],[point,{...point,lat:'0'}]);
assert.equal(test.eligible,1);assert.equal(test.matched,1);assert.equal(test.matches[0].candidate_count,1);assert.equal(test.matches[0].candidates[0].exact_name,true);assert.equal(test.matches[0].status,'review_required');
const [input,output,register]=process.argv.slice(2);
if(!input||!output)throw Error('Usage: node onemap-address-candidates.mjs input.csv local-candidates.json [Architecture.csv]');
if(!output.endsWith('.json'))throw Error('Output must be a new JSON file');
const bytes=readFileSync(input),source=parseCSV(bytes.toString('utf8'));
if(!source.length||!['blk_no','street','postal_code','name','lat','lon'].every(k=>k in source[0]))throw Error('Unexpected OneMap columns');
const rows=parseCSV(readFileSync(register??new URL('./Architecture.csv',import.meta.url),'utf8'));
const result=oneMapCandidates(rows,source),sha256=createHash('sha256').update(bytes).digest('hex');
const summary={source_rows:source.length,sha256,eligible:result.eligible,matched:result.matched,unmatched:result.unmatched,output,attribution:'Singapore Land Authority (OneMap); review licence and source provenance before use'};
writeFileSync(output,JSON.stringify({...summary,matches:result.matches},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify(summary,null,2));
