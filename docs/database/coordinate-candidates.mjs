// Offline, read-only coordinate review queue. Node >=18.
// node docs/database/coordinate-candidates.mjs dataset.geojson [Architecture.csv]
// Outputs proposed matches, never modifies the register; review source quality and site identity.
import {readFileSync} from 'node:fs';
import {parseCSV} from './export-preview.mjs';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
const norm=s=>String(s??'').normalize('NFKD').toLowerCase().replace(/[^a-z0-9]/g,'');
const postal=s=>String(s??'').match(/(?:^|[^\d])(\d{6})(?!\d)/)?.[1]??'';
const field=(p,key)=>p[key]??p[key.toLowerCase()]??String(p.Description??'').match(new RegExp('<th[^>]*>\\s*'+key+'\\s*</th>\\s*<td[^>]*>([^<]*)</td>','i'))?.[1]??'';
const allowed=new Set(['civic_cultural','civic','retail','hospitality','office','sports','infrastructure','commercial','community','landscape','education','mixed_use','religious','industrial','healthcare']);
export function candidates(rows,geo){
 if(geo.type!=='FeatureCollection'||!Array.isArray(geo.features))throw Error('Expected GeoJSON FeatureCollection');
 const publicRows=rows.filter(r=>!r.research_status?.startsWith('excluded_')&&r.location_disclosure==='exact'&&allowed.has(r.building_type)&&!r.latitude&&!r.longitude&&r.public_location?.trim());
 const byName=new Map(),byPostal=new Map();
 for(const r of publicRows){const n=norm(r.name),p=postal(r.public_location);if(n)byName.set(n,[...(byName.get(n)??[]),r]);if(p)byPostal.set(p,[...(byPostal.get(p)??[]),r]);}
 const out=[];
 for(const f of geo.features){if(f.geometry?.type!=='Point')continue;const [lon,lat]=f.geometry.coordinates??[];if(!Number.isFinite(lon)||!Number.isFinite(lat)||lat<1.15||lat>1.50||lon<103.55||lon>104.10)continue;
 const p=f.properties??{},name=field(p,'NAME')||field(p,'PAGETITLE'),host=field(p,'ADDRESSBUILDINGNAME'),code=postal(field(p,'ADDRESSPOSTALCODE')||field(p,'POSTALCODE'));
 const n=norm(name),h=norm(String(host).replace(/^Located in /i,''));const exact=byName.get(n)??[],hostRows=byName.get(h)??[],post=byPostal.get(code)??[];
 const combined=new Map();for(const [kind,rs] of [['name',exact],['host',hostRows],['postal',post]])for(const r of rs){const e=combined.get(r)??[];e.push(kind);combined.set(r,e)}
 for(const [r,evidence] of combined){out.push({register_name:r.name,source_name:name,source_host:host,source_postal:code,latitude:lat,longitude:lon,evidence,ambiguous:combined.size>1||exact.length>1||post.length>1,review_required:true});}
 }return out;
}
const fixture={name:'Example Library',public_location:'1 Example Road Singapore 123456',building_type:'civic',location_disclosure:'exact',latitude:'',longitude:'',research_status:'checking'};
const geo={type:'FeatureCollection',features:[{geometry:{type:'Point',coordinates:[103.8,1.3]},properties:{NAME:'Example Library',POSTALCODE:'123456'}}]};
assert.deepEqual(candidates([fixture],geo)[0].evidence,['name','postal']);
assert.equal(candidates([{...fixture,building_type:'private_house'}],geo).length,0);
assert.equal(candidates([{...fixture,latitude:'1.3'}],geo).length,0);
assert.equal(candidates([{...fixture,location_disclosure:'review'}],geo).length,0);
assert.equal(candidates([fixture],{...geo,features:[{geometry:{type:'Point',coordinates:[1.3,103.8]},properties:{NAME:'Example Library'}}]}).length,0);
if(process.argv[1]===fileURLToPath(import.meta.url)){
 if(!process.argv[2])throw Error('Usage: node coordinate-candidates.mjs dataset.geojson [Architecture.csv]');
 const rows=parseCSV(readFileSync(process.argv[3]??new URL('./Architecture.csv',import.meta.url),'utf8'));
 console.log(JSON.stringify(candidates(rows,JSON.parse(readFileSync(process.argv[2],'utf8'))),null,2));
}
