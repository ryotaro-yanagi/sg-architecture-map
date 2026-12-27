// Read-only, bounded output. Node 18+. No raw CSV output.
import {readFileSync} from 'node:fs';
import {parseCSV} from './export-preview.mjs';
function activeRows(rows){return rows.filter(r=>!r.research_status?.startsWith('excluded_'))}
function metrics(rows){
 const active=activeRows(rows),p=v=>Boolean(v?.trim()),specific=v=>p(v)&&!['—','-','unknown','singapore','singapore, singapore'].includes(v.trim().toLowerCase()),numeric=v=>/^\d{4}(?:\.0)?$/.test(v?.trim()??''), count=f=>active.filter(f).length;
 return {total:active.length,architects:count(r=>specific(r.architects)),year_researched:count(r=>p(r.completion_year)),year_numeric:count(r=>numeric(r.completion_year)),building_type:count(r=>specific(r.building_type)),location:count(r=>specific(r.address)),public_location:count(r=>specific(r.public_location)),collections:count(r=>specific(r.collections_provisional)),basic_five:count(r=>specific(r.name)&&specific(r.architects)&&numeric(r.completion_year)&&specific(r.building_type)&&specific(r.address)),coordinates:count(r=>p(r.latitude)&&p(r.longitude))};
}
function queue(rows,{field='coordinates',name='',limit=20,offset=0}={}){
 const missing=v=>!v?.trim(), types=new Set(['civic_cultural','mixed_use','retail','community','hospitality','office','sports','infrastructure','civic','landscape','commercial','religious','interior','education','healthcare','industrial']);
 if(!['coordinates','architects','completion_year','building_type','public_location','name'].includes(field))throw Error('unsupported field');
 if(!Number.isInteger(limit)||limit<1||limit>50||!Number.isInteger(offset)||offset<0)throw Error('limit 1–50; offset >= 0');
 const found=activeRows(rows).filter(r=>field==='name'?name.trim()&&r.name.toLowerCase().includes(name.toLowerCase()):field==='coordinates'?missing(r.latitude)&&missing(r.longitude)&&r.location_disclosure==='exact'&&types.has(r.building_type)&&!missing(r.public_location):missing(r[field]));
 return {total:found.length,offset,limit,items:found.slice(offset,offset+limit).map(r=>({app_id:r.app_id,legacy_id:r.legacy_id,name:r.location_disclosure==='exact'&&types.has(r.building_type)?r.name:undefined,building_type:r.building_type,location_disclosure:r.location_disclosure,public_location:r.location_disclosure==='exact'&&types.has(r.building_type)?r.public_location:undefined}))};
}
function sourceQueue(rows,{id='',limit=20,offset=0}={}){
 if(!Number.isInteger(limit)||limit<1||limit>50||!Number.isInteger(offset)||offset<0)throw Error('limit 1–50; offset >= 0');
 const found=id?rows.filter(r=>r.source_id===id):rows;
 return {total:found.length,offset,limit,items:found.slice(offset,offset+limit).map(r=>({source_id:r.source_id,entry_order:r.entry_order,match_state:r.match_state,detail_state:r.detail_state,collection:r.collection,list_status:r.list_status,visible_entries:r.visible_entries,scope:r.scope,next_action:r.next_action}))};
}
const [command='summary',...args]=process.argv.slice(2);
const options={};for(let i=0;i<args.length;i+=2){if(!['--field','--name','--id','--limit','--offset'].includes(args[i])||args[i+1]===undefined)throw Error('Invalid option: '+args[i]);const k=args[i].slice(2);options[k]=['limit','offset'].includes(k)?Number(args[i+1]):args[i+1]}
const load=name=>parseCSV(readFileSync(new URL('./'+name,import.meta.url),'utf8'));
let result;
if(command==='release'){
 const rows=load('FirstRelease.csv'), active=activeRows(rows);
 const {total,architects,year_numeric,building_type,public_location,coordinates}=metrics(rows);
 result={shortlist:rows.length,excluded:rows.length-active.length,total,architects,year_numeric,building_type,public_location,coordinates};
}
else if(command==='release-queue')result=queue(load('FirstRelease.csv'),options);
else if(command==='summary'){result={register:metrics(load('Architecture.csv')),source_items:load('SourceItems.csv').length,source_inventory:load('SourceInventory.csv').length}}
else if(command==='queue')result=queue(load('Architecture.csv'),options);
else if(command==='source')result=sourceQueue(load('SourceItems.csv'),options);
else if(command==='inventory')result=sourceQueue(load('SourceInventory.csv'),options);
else throw Error('Usage: node research-query.mjs release|release-queue|summary|queue|source|inventory [--field ...] [--name ...] [--id ...] [--limit 20] [--offset 0]');
console.log(JSON.stringify(result,null,2));
