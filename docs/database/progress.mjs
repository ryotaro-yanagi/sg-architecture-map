// Staging research metrics only; Node 18+. No data writes or deployment.
import {readFileSync} from 'node:fs';
import {parseCSV} from './export-preview.mjs';
const defaultPath=new URL('./Architecture.csv',import.meta.url);
const load=p=>parseCSV(readFileSync(p,'utf8'));
const present=v=>Boolean(v?.trim());
const specific=v=>present(v)&&!['—','-','unknown','singapore','singapore, singapore'].includes(v.trim().toLowerCase());
const numeric=v=>/^\d{4}(?:\.0)?$/.test(v?.trim()??'');
export function metrics(rows){
 const active=rows.filter(r=>!r.research_status?.startsWith('excluded_'));
 const count=fn=>active.filter(fn).length;
 return {total:active.length,architects:count(r=>specific(r.architects)),year_researched:count(r=>present(r.completion_year)),year_numeric:count(r=>numeric(r.completion_year)),building_type:count(r=>specific(r.building_type)),location:count(r=>specific(r.address)),public_location:count(r=>specific(r.public_location)),collections:count(r=>specific(r.collections_provisional)),basic_five:count(r=>specific(r.name)&&specific(r.architects)&&numeric(r.completion_year)&&specific(r.building_type)&&specific(r.address)),coordinates:count(r=>present(r.latitude)&&present(r.longitude))};
}
const args=process.argv.slice(2);
if(args.length>2)throw Error('Usage: node progress.mjs [previous.csv] [current.csv]');
const current=metrics(load(args.length===2?args[1]:defaultPath));
const previous=args.length?metrics(load(args[0])):null;
const pct=(n,d)=>d?100*n/d:0;
const result={current_total:current.total,previous_total:previous?.total??null,metrics:Object.fromEntries(Object.keys(current).filter(k=>k!=='total').map(k=>[k,{count:current[k],percent:pct(current[k],current.total),...(previous?{previous_count:previous[k],previous_percent:pct(previous[k],previous.total),delta:current[k]-previous[k],delta_pp:pct(current[k],current.total)-pct(previous[k],previous.total)}:{})}]))};
console.log(JSON.stringify(result,null,2));
