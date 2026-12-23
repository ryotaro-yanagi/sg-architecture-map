import { PbfReader, PbfWriter } from 'pbf'
import rings from './r12.json'
const districts = ['west','north','northeast','east','central'] as const
type Point = [number,number]
type Edge = {x:number,y:number,u:number,v:number,min:number,max:number}
function partition(z:number, tx:number, ty:number, extent:number) {
  const n=2**z
  const edges:Edge[][] = rings.map(ring=>{
    const points = ring.map(([lng,lat])=>[
      ((lng+180)/360*n-tx)*extent,
      ((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*n/2-ty)*extent,
    ])
    return points.flatMap(([x,y],i)=>{
      const [u,v]=points[(i+1)%points.length]
      const min=Math.min(y,v), max=Math.max(y,v)
      return max < -extent || min > 2*extent ? [] : [{x,y,u,v,min,max}]
    })
  })
  const borders=edges.flat().filter(e=>Math.max(e.x,e.u)>=-extent && Math.min(e.x,e.u)<=2*extent)
  function region(a:number,b:number) {
    return edges.findIndex(list=>{
      let inside=false
      for (const {x,y,u,v} of list)
        if ((y>b)!==(v>b) && a<x+(b-y)*(u-x)/(v-y)) inside=!inside
      return inside
    })
  }
  // Split at actual crossings, including lines with both endpoints in
  // the same region. Snap only at output, in the source tile's own grid.
  return (commands:number[])=>{
    const parts=new Map<number,Point[][]>()
    let x=0,y=0,last=-2
    for(let i=0;i<commands.length;){
      const op=commands[i++], kind=op&7
      if(kind!==1 && kind!==2) throw new Error('Unexpected road command')
      for(let j=0;j<(op>>>3);j++){
        const a=commands[i++],b=commands[i++]
        const dx=(a>>>1)^-(a&1),dy=(b>>>1)^-(b&1)
        if(kind===1){x+=dx;y+=dy;last=-2;continue}
        const cuts=[1]
        for(const e of borders){
          if(e.min>Math.max(y,y+dy)||e.max<Math.min(y,y+dy)||
             Math.min(e.x,e.u)>Math.max(x,x+dx)||Math.max(e.x,e.u)<Math.min(x,x+dx))continue
          const ex=e.u-e.x,ey=e.v-e.y,det=dx*ey-dy*ex
          if(!det)continue
          const t=((e.x-x)*ey-(e.y-y)*ex)/det, s=((e.x-x)*dy-(e.y-y)*dx)/det
          if(t>0 && t<1 && s>=0 && s<=1)cuts.push(t)
        }
        let start=0
        for(const end of cuts.sort((a,b)=>a-b)){
          const p:Point=[Math.round(x+dx*start),Math.round(y+dy*start)]
          const q:Point=[Math.round(x+dx*end),Math.round(y+dy*end)]
          const mid=(start+end)/2
          start=end
          if(p[0]===q[0] && p[1]===q[1])continue
          const r=region(x+dx*mid,y+dy*mid)
          const lines=parts.get(r)??[]
          if(last!==r)lines.push([p])
          lines[lines.length-1].push(q)
          parts.set(r,lines)
          last=r
        }
        x+=dx;y+=dy
      }
    }
    return parts
  }
}

function encode(lines:Point[][]) {
  const cmds:number[]=[]
  let x=0,y=0
  for(const line of lines)line.forEach(([u,v],i)=>{
    if(!i)cmds.push(9)
    else if(i===1)cmds.push(((line.length-1)<<3)|2)
    const dx=u-x,dy=v-y
    cmds.push((dx<<1)^(dx>>31),(dy<<1)^(dy>>31))
    x=u;y=v
  })
  return cmds
}

function roads(bytes:Uint8Array,z:number,x:number,y:number) {
  const layer=new PbfReader(bytes)
  const features:Uint8Array[]=[],keys:string[]=[],values:Uint8Array[]=[]
  let extent=4096,version=1
  layer.readFields((tag,_,r)=>{
    if(tag===1)r.readString()
    if(tag===2)features.push(r.readBytes())
    if(tag===3)keys.push(r.readString())
    if(tag===4)values.push(r.readBytes())
    if(tag===5)extent=r.readVarint()
    if(tag===15)version=r.readVarint()
  },null)
  const split=partition(z,x,y,extent)
  const w=new PbfWriter()
  w.writeStringField(1,'transportation')
  w.writeVarintField(15,version)
  w.writeVarintField(5,extent)
  for(const k of keys)w.writeStringField(3,k)
  w.writeStringField(3,'archimap_region')
  for(const v of values)w.writeBytesField(4,v)
  for(const name of districts)w.writeMessage(4,(s,p)=>p.writeStringField(1,s),name)
  for(const data of features){
    let id:number|undefined,type=0
    const tags:number[]=[],geometry:number[]=[]
    new PbfReader(data).readFields((tag,_,r)=>{
      if(tag===1)id=r.readVarint()
      if(tag===2)r.readPackedVarint(tags)
      if(tag===3)type=r.readVarint()
      if(tag===4)r.readPackedVarint(geometry)
    },null)
    if(type!==2){w.writeBytesField(2,data);continue}
    for(const [region,lines] of split(geometry)){
      w.writeMessage(2,(_,p)=>{
        if(id!==undefined)p.writeVarintField(1,id)
        p.writePackedVarint(2,region<0?tags:[...tags,keys.length,values.length+region])
        p.writeVarintField(3,2)
        p.writePackedVarint(4,encode(lines))
      },null)
    }
  }
  return w.finish()
}

// Leave all other layers byte-for-byte intact.
export function districtTile(data:ArrayBuffer,z:number,x:number,y:number){
  const tile=new PbfReader(data),out=new PbfWriter()
  tile.readFields((tag,_,r)=>{
    if(tag!==3)return
    const bytes=r.readBytes()
    let name=''
    new PbfReader(bytes).readFields((t,_,p)=>{if(t===1)name=p.readString()},null)
    out.writeBytesField(3,name==='transportation'?roads(bytes,z,x,y):bytes)
  },null)
  return out.finish().slice().buffer
}

self.onmessage = ({data:{data,z,x,y},ports})=>{
  let result=data
  try {result=districtTile(data,z,x,y)}
  catch(error){console.warn('Using original road tile',error)}
  ports[0].postMessage(result,[result])
  ports[0].close()
}
