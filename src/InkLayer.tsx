import { makeDot, softGlass, simpleGlass } from './mapDot'
import {softPolychromy} from './colorTokens'
import {instrumentShapes} from './instrumentShapes'
import {useLayoutEffect,useRef} from 'react'
import type {Map as LiveMap} from 'maplibre-gl'
import type {InstrumentMode} from './instrumentNavigation'
import type {CollectionSnapshot} from './collectionState'
import type {MapInks} from './colorTokens'
import type {MapVoice} from './mapExperience'
export const flagPath = instrumentShapes.flag
const diamond='M0 -7 Q1 -7 6.3 -.6 Q7 0 6 1 L.7 7 Q0 7.7 -1 6.6 L-6.4 .7 Q-7 0 -6 -.9Z'
function oval(cx:number,cy:number,rx:number,ry:number,seed:number,rough=.032){
 const pts=[]
 for(let j=0;j<64;j++){
 let t=j*Math.PI/32,r=1+rough*(Math.cos(3*t+seed)+.6*Math.sin(5*t-seed)+.31*Math.sin(11*t+seed)+.21*Math.sin(23*t+seed))
 pts.push((cx+rx*r*(Math.cos(t)-.075*Math.sin(t))).toFixed(2)+' '+(cy+ry*r*Math.sin(t)).toFixed(2))
 }
 return 'M'+pts.join('L')+'Z'
}
const passes=[[1.65,.13,.19,.12],[.56,.33,-.09,.05],[0,.84,0,0]]
const shapes={

lens:'M13.4 2.7C21 2 26.2 7.8 25.6 14.6Q25.3 18.6 23 21L30.5 27.4Q32.5 30.6 29 31L20.5 23.5C12.2 29 1.6 23.4 2 14Q2.3 3.7 13.4 2.7ZM13 6.4C3.8 7 3.2 22.6 14.3 22C24.4 21.3 24 5.3 13 6.4Z',
pen:'M5 20Q12 12 21.7 2.5Q23.5 .8 25.6 2.6L30 7.2Q31.7 9 29.7 11Q21 20.5 13 27.4Q11.7 28.3 10.2 27L5 22.2Q4 21 5 20ZM19.4 8.7L24.1 13.3L26 11.2L21.3 6.6ZM4.3 23.2L9.1 27.8L6.8 30.1L1 29.6L1.4 26.4Z',

eyeOutline:'M8 4.4C13 4 15.7 8.7 15.4 16.3C15.4 23 12.7 27.3 8.1 27.2C3 27.1 .7 22 1 15.2C1.1 9.2 3.4 4.8 8 4.4ZM8.1 7.8C3.3 8 2.5 23.7 8.4 23.9C13.4 24 13.5 7.8 8.1 7.8ZM23.8 4C28.7 4 31.3 9.4 31 16.3C30.9 23.5 28 27.5 23.5 27.5C18.6 27.4 16.3 22.9 16.5 15.6C16.8 8.7 19.2 4.1 23.8 4ZM23.9 7.5C18.8 7.3 18.1 24.1 23.6 24C28.9 23.9 29.1 7.6 23.9 7.5Z',
foot:instrumentShapes.foot,
pupils:oval(8.2,16,2.05,3.95,1)+oval(23.8,15.9,2.05,4,2)
}

export function MarkerInk({d,width=0}:{d:string;width?:number}){
 return <>{passes.map(([extra,alpha,x,y],i)=><path key={i} d={d} opacity={alpha} fillRule="evenodd" fill={width?'none':'currentColor'} stroke={width+extra?'currentColor':'none'} strokeWidth={width+extra} strokeLinejoin="round" strokeLinecap="round" transform={'translate('+x+' '+y+')'}/>)}</>
}
export function ToolGlyph({mode,gaze=0}:{mode:InstrumentMode;gaze?:number;large?:boolean}){
 return <svg aria-hidden="true" viewBox="0 0 32 32" width="100%" height="100%">
 <MarkerInk d={mode==='trace'?shapes.foot:mode==='voices'?shapes.pen:shapes.eyeOutline}/>
 {mode==='explore'&&<g className="instrument-pupils" style={{transform:'translate(var(--eye-x, '+gaze+'px),var(--eye-y, 0px))'}}><MarkerInk d={shapes.pupils}/></g>}
 </svg>
}
type Place={id:string;coordinates:[number,number]}
type InkProps={
 map:LiveMap;places:Place[];records:CollectionSnapshot;notes:readonly MapVoice[]
 simple?:boolean;distant?:ReadonlySet<string>;inks?:MapInks;focus:string|null;night:boolean;emphasis:Set<string>|null;editing:boolean
}
const clamp=(n:number,min:number,max:number)=>Math.min(max,Math.max(min,n))
// Project the actual map coordinates on every camera change. Only the ink
// has an independent clock; the basemap and camera stay with MapLibre.
export function InkLayer(props:InkProps){
 const whiteDots = new URLSearchParams(location.search).get('roads') === 'white'
 const canvas=useRef<HTMLCanvasElement>(null)
 const latest=useRef(props)
 const repaint=useRef(()=>{})
 useLayoutEffect(()=>{latest.current=props;repaint.current()})
 const {map,places}=props
 useLayoutEffect(()=>{
  const c=canvas.current!,g=c.getContext('2d')
  if(!g)return
  const mode=new URLSearchParams(location.search).get('dots')
  const simple=mode==='simple'
  const diffuse=mode==='diffuse'
  const soft=diffuse || mode==='soft' || mode==='multiply' || mode==='screen'
  const dot=simple ? simpleGlass() : soft ? softGlass(diffuse) : makeDot(mode)
  const blend=simple || diffuse ? 'multiply' : mode==='multiply'||mode==='screen' ? mode : 'source-over'
  function drawDot(ctx:CanvasRenderingContext2D,r:number){
    if(!dot)return
    // The map is a separate canvas. Only the marks on this layer mix.
    if(simple || diffuse)ctx.imageSmoothingQuality='high'
    ctx.globalCompositeOperation=blend
    ctx.drawImage(dot,-r,-r,2*r,2*r)
  }
  const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
  const flag=new Path2D(flagPath),placeMark=new Path2D(diamond)
  const ring=new Path2D(oval(0,0,14.6,15.2,7,.019)),foot=new Path2D(shapes.foot)
  const points=places.map((place,i)=>({place,shape:new Path2D(oval(0,0,5.4,5.15,i*2.41,.067)),inside:false,start:0,scale:0,from:0,visit:!!latest.current.records.buildings[place.id]?.visited,pressed:-1000}))
  function paint(ctx:CanvasRenderingContext2D,path:Path2D,color:string){
   const alpha=ctx.globalAlpha
   for(const [w,a,x,y] of passes){
    ctx.save();ctx.translate(x,y);ctx.globalAlpha=alpha*a;ctx.lineJoin='round';ctx.strokeStyle=ctx.fillStyle=color
    ctx.fill(path,'evenodd')
    if(w){ctx.lineWidth=w;ctx.stroke(path)}
    ctx.restore()
   }
  }
  let frame=0
  function draw(){
   if(!g)return
   const {records,notes,focus,night,emphasis,editing,inks,distant}=latest.current
   const w=c.clientWidth,h=c.clientHeight,d=Math.min(3,window.devicePixelRatio||1)
   if(!w||!h)return
   if(c.width!==Math.round(w*d)||c.height!==Math.round(h*d)){c.width=Math.round(w*d);c.height=Math.round(h*d)}
   g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h)
   const palette=softPolychromy[night?'night':'day']
   const ink=inks?.explore ?? palette.ink
   const noteInk=latest.current.simple?(night?'#9ac0cd':'#476e82'):(inks?.voices ?? palette.pen)
   const zoom=map.getZoom(),time=performance.now(),size=clamp(.56+(zoom-11)*.117,.48,1.18)
   let moving=false,selected:null|{x:number;y:number}=null
   for(const [i,p] of points.entries()){
    const {id,coordinates}=p.place,{x,y}=map.project(coordinates)
    const marked=records.buildings[id],visit=!!marked?.visited
    const edge=Math.min(x,w-x,y,h-y)
    const inside=edge>(p.inside?6:15)
    if(inside!==p.inside){
      p.inside=inside;p.from=p.scale;p.start=time+(inside&&p.from<.02?(i*17%51):0)
    }
    if(visit&&!p.visit&&inside)p.pressed=time
    p.visit=visit
    const t=reduced.matches?1:clamp((time-p.start)/(inside?252:132),0,1)
    const f=inside?1-(1-t)**3*(1-(p.from<.1?4.2:1)*t):t*t*(3-2*t)
    p.scale=inside?p.from+(1-p.from)*f:p.from*(1-f)
    if(t<1&&(inside||p.from>0))moving=true
    if(id===focus){selected={x,y};p.scale=1}
    if(p.scale<.01||edge < -20)continue
    g.save();g.translate(x,y);g.globalAlpha=Math.min(1,p.scale)*(editing?.31:emphasis&&!emphasis.has(id)?.17:distant?.has(id)?.53:1)
    g.scale(p.scale,p.scale)
    if(latest.current.simple){
      const radius=clamp(3.5+(zoom-13)*.75,2.5,6.5)
      if(dot && id!==focus){
        drawDot(g,radius)
        g.restore();continue
      }
      g.fillStyle=id===focus?(night?'#9ae4f4':'#006c85'):(whiteDots?'#ffffff':night?'#e0f0f7':'#213d50')
      g.beginPath()
      g.arc(0,0,id===focus?9:radius,0,2*Math.PI)
      g.fill();g.restore();continue
    }
    const age=reduced.matches?1:clamp((time-p.pressed)/195,0,1)
    if(visit && age<1)moving=true
    if(visit)g.scale(1+.24*(1-age)**3,1+.24*(1-age)**3)
    if(marked?.saved){
      const scale=clamp(size*1.06,.69,1.04)
      g.scale(scale,scale);g.translate(-12,-12);paint(g,flag,ink)
      if(visit){
        // The check is cut into the flag, so one building takes one footprint.
        g.translate(8,3);g.scale(.31,.31)
        g.globalCompositeOperation='destination-out'
        g.lineJoin='round';g.lineWidth=1.1;g.fill(foot);g.stroke(foot)
      }
    }else if(visit){
      const s=clamp(size*.7,.43,.69)
      g.scale(s,s);g.translate(-16,-16);paint(g,foot,inks?.trace??ink)
    }else{
      if(dot)drawDot(g,5.3*size)
      else {g.scale(size,size);paint(g,p.shape,ink)}
    }
    g.restore()
   }
   for(const note of notes){
    const {x,y}=map.project(note.coordinates)
    const onBuilding=places.some(p=>p.coordinates[0]===note.coordinates[0]&&p.coordinates[1]===note.coordinates[1])
    g.save();g.translate(x+(onBuilding?10:0),y-(onBuilding?10:0))
    if(latest.current.simple){
      const factor=clamp(.56+(zoom-13)*.1,.45,1)
      g.scale(factor,factor)
    }
    if(onBuilding)g.scale(.73,.73)
    paint(g,placeMark,noteInk);g.restore()
   }
   if(selected&&!editing&&!latest.current.simple){g.save();g.translate(selected.x,selected.y);if(focus && distant?.has(focus))g.globalAlpha=.60;g.lineWidth=1.68;g.strokeStyle=ink;g.stroke(ring);g.restore()}
   if(moving&&!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})
  }
  repaint.current=draw;draw();map.on('move',draw);map.on('resize',draw)
  return ()=>{cancelAnimationFrame(frame);repaint.current=()=>{};map.off('move',draw);map.off('resize',draw)}
 },[map,places])
 return <canvas ref={canvas} className="architecture-ink" aria-hidden="true"/>
}
