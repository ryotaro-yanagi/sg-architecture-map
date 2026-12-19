export type Point = [number, number]
export type View = {yaw:number; pitch:number; roll:number}
export const radians = Math.PI / 180
export const clamp = (n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
export const wrap = (angle:number)=>((angle%360)+360)%360
export const delta = (a:number,b:number)=>wrap(a-b+180)-180

export function relative([lng,lat]:Point, point:Point){
  const x=(point[0]-lng)*111320*Math.cos(lat*radians)
  const y=(point[1]-lat)*110575
  return {distance:Math.hypot(x,y), bearing:wrap(Math.atan2(x,y)/radians)}
}

// Stereographic projection from inside the sphere. Latitude encodes range,
// not the physical elevation or visibility of a facade.
export function lens(w:number,h:number,view:View){
  const p=view.pitch*radians, r=view.roll*radians
  const cp=Math.cos(p),sp=Math.sin(p),cr=Math.cos(r),sr=Math.sin(r)
  const scale=Math.min(w*1.375,h*.82)
  return (bearing:number,latitude:number)=>{
    const a=(bearing-view.yaw)*radians, lat=latitude*radians
    const x=Math.sin(a)*Math.cos(lat),z=Math.cos(a)*Math.cos(lat)
    const y=Math.sin(lat)*cp-z*sp, depth=z*cp+Math.sin(lat)*sp
    const f=scale/Math.max(.01,1+depth)
    return {x:w/2+f*(x*cr+y*sr),y:h*.505+f*(x*sr-y*cr),depth}
  }
}

export function mesh(view:View,project:ReturnType<typeof lens>){
  const path:string[]=[]
  function curve(start:number,end:number,at:(v:number)=>ReturnType<typeof project>){
    let join=false
    for(let v=start;v<=end;v+=3){
      const {x,y,depth}=at(v)
      if(depth<.01){join=false;continue}
      path.push((join?'L':'M')+x.toFixed(1)+' '+y.toFixed(1))
      join=true
    }
  }
  for(let a=10;a<360;a+=20)curve(-90,90,v=>project(a,v))
  for(let l=-80;l<=80;l+=20)curve(view.yaw-180,view.yaw+180,v=>project(v,l))
  return path.join('')
}
