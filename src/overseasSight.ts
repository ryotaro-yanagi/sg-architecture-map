import {radians,wrap} from './sightProjection'
import type {Point} from './sightProjection'

// The central stop is Marina Bay Sands.
export const featured=['SGM-0095','SGM-0109','SGM-0145','dpa-esplanade','SGM-0104']
export const singapore:Point=[103.85196,1.29027]
export function greatCircle([x,y]:Point,[lng,lat]:Point){
 const a=y*radians,b=lat*radians,d=(lng-x)*radians
 const east=Math.sin(d)*Math.cos(b)
 const north=Math.cos(a)*Math.sin(b)-Math.sin(a)*Math.cos(b)*Math.cos(d)
 const dot=Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(b)*Math.cos(d)
 return {bearing:wrap(Math.atan2(east,north)/radians),distance:6371000*Math.atan2(Math.hypot(east,north),dot)}
}
// One shared geographical bearing. Separate the five hit targets for selection.
export function overseasPlaces<T extends {id:string;coordinates:Point;personal?:boolean}>(places:T[],origin:Point,width:number,span:number){
 const centre=greatCircle(origin,singapore).bearing
 const gap=Math.max(46,Math.min(70,width*.15))*span/width
 return featured.flatMap((id,i)=>{
   const p=places.find(item=>!item.personal&&item.id===id)
   return p?[{...p,distance:greatCircle(origin,p.coordinates).distance,bearing:wrap(centre+(i-2)*gap)}]:[]
 })
}
