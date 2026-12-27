import {useEffect,useRef,useState} from 'react'
import type {PointerEvent as PE} from 'react'
import data from './data/buildings.json'
import coast from './data/share-record-coastline-sla.json'
import {getBuildingCopy,getLocaleFromPath} from './i18n'
import {clamp,relative,wrap,delta} from './sightProjection'
import type {Point} from './sightProjection'
import './study19.css'

const locale=getLocaleFromPath()
const t=(en:string,ja:string)=>locale==='ja'?ja:en
const places=data.buildings.map(b=>{
 const copy=getBuildingCopy(locale,b.id,b.name)
 return {id:b.id,name:copy.name,coordinates:b.coordinates as Point,
  credit:[copy.previewArchitectCredit||copy.architectCredit||b.architectCredit,b.completionYear].filter(Boolean).join(' · '),address:b.address}
})
type Place=typeof places[number]
const sample:Point=[103.84505,1.28278]
const first=places.find(b=>b.id==='dpa-peoples-park-complex')!
const initial=relative(sample,first.coordinates).bearing
const distance=(n:number)=>n<1000?Math.round(n)+' m':(n/1000).toFixed(1)+' km'
function onMappedLand([x,y]: Point) {
  const [west,south,east,north] = coast.bbox
  if (!(x>=west && x<=east && y>=south && y<=north)) return false
  function inside(ring:number[][]) {
    let hit=false
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i], [c,d]=ring[j]
      if((b>y)!==(d>y) && x < a+(c-a)*(y-b)/(d-b)) hit=!hit
    }
    return hit
  }
  return coast.features.some(({geometry:g})=>{
    const parts=(g.type==='Polygon'?[g.coordinates]:g.coordinates) as number[][][][]
    return parts.some(([outer,...holes])=>inside(outer)&&!holes.some(inside))
  })
}


function compassAngle(e:DeviceOrientationEvent, screenAngle:number) {
  const {webkitCompassHeading:h,webkitCompassAccuracy:a}=e as DeviceOrientationEvent & {
    webkitCompassHeading?:number; webkitCompassAccuracy?:number
  }
  const raw=typeof h==='number' && h>=0 && !(typeof a==='number' && a<0)
    ? h : e.absolute && e.alpha!==null ? 360-e.alpha : NaN
  return (raw+screenAngle+360)%360
}

const art={
 map:'M3 6L9 3L15 6L21 3V18L15 21L9 18L3 21Z M9 3V18 M15 6V21',
 camera:'M2 7H7L9 4H15L17 7H22V20H2Z M16 13A4 4 0 1 0 8 13A4 4 0 1 0 16 13',
 close:'M5 5L19 19M5 19L19 5',
 back:'M20 12H4L11 5M4 12L11 19',
 left:'M20 12H4L10 6M4 12L10 18',
 right:'M4 12H20L14 6M20 12L14 18',
 share:'M6 9H4V21H20V9H18M12 15V2M7 7L12 2L17 7',
 compass:'M3 10L21 3L14 21L11 13Z',
 fit:'M3 9V3H9 M15 3H21V9 M21 15V21H15 M9 21H3V15'
}
function Icon({i}:{i:keyof typeof art}){
 return <svg aria-hidden="true" viewBox="0 0 24 24" width="25" height="25" stroke="currentColor" strokeWidth="1.8" fill="none" strokeLinejoin="round" strokeLinecap="round"><path d={art[i]}/></svg>
}
function useSize(){
 const read=()=>({w:window.innerWidth,h:window.innerHeight})
 const [size,set]=useState(read)
 useEffect(()=>{const resize=()=>set(read());window.addEventListener('resize',resize);return ()=>window.removeEventListener('resize',resize)},[])
 return size
}
type Photo={url:string;file:File;date:string;place?:Place}

// Use local SLA outlines so the index also works without a tile service or WebGL.
const centre:Point=[103.825,1.34]
const xy=([x,y]:Point)=>[(x-centre[0])*1000,(centre[1]-y)*1000] as Point
const land=coast.features.map(({geometry:g})=>{
 const polys=(g.type==='Polygon'?[g.coordinates]:g.coordinates) as Point[][][]
 return polys.flatMap(poly=>poly.map(ring=>'M'+ring.map(pt=>xy(pt).map(v=>v.toFixed(3)).join(',')).join('L')+'Z')).join('')
})
type Frame={k:number;x:number;y:number}
const whole={k:1,x:0,y:0}
function Index({origin,current,back,aim,real}:{origin:Point;current?:Place;back:()=>void;aim:(p:Place)=>void;real:boolean}){
 const {w,h}=useSize()
 const base=Math.min((w-38)/440,(h-105)/265)
 const cx=w/2,cy=h*.46
 const [frame,setFrame]=useState(whole)
 const [sel,pick]=useState(current)
 const touches=useRef(new Map<number,Point>())
 const moved=useRef(false)
 const f=useRef(frame)
 const scale=base*frame.k
 const plot=(pt:Point)=>{const [x,y]=xy(pt);return [cx+frame.x+x*scale,cy+frame.y+y*scale]}
 function adjust(k:number,x:number,y:number,dx=0,dy=0){
   const prev=f.current, z=clamp(k,1,110), r=z/prev.k
   const a={k:z,x:clamp((prev.x-x+cx)*r+x-cx+dx,-220*base*z,220*base*z),y:clamp((prev.y-y+cy)*r+y-cy+dy,-133*base*z,133*base*z)}
   f.current=z===1?whole:a;setFrame(f.current)
 }
 function move(e:PE<SVGSVGElement>){
   const a=touches.current,old=a.get(e.pointerId)
   if(!old)return
   const x=e.clientX,y=e.clientY, dx=x-old[0],dy=y-old[1]
   if(!moved.current&&Math.hypot(dx,dy)<4)return
   moved.current=true
   const other=Array.from(a.entries()).find(([id])=>id!==e.pointerId)?.[1]
   if(other){
     const [u,v]=other
     adjust(f.current.k*Math.hypot(x-u,y-v)/Math.max(1,Math.hypot(old[0]-u,old[1]-v)),(u+old[0])/2,(v+old[1])/2,dx/2,dy/2)
   }else adjust(f.current.k,x,y,dx,dy)
   a.set(e.pointerId,[x,y])
 }
 const plotted=places.map(p=>({p,pt:plot(p.coordinates)}))
 const [ox,oy]=plot(origin)
 function tap(e:PE<SVGSVGElement>){
   if(!touches.current.delete(e.pointerId)||moved.current)return
   const d=({pt:[x,y]}:typeof plotted[number])=>Math.hypot(e.clientX-x,e.clientY-y)
   const near=plotted.filter(row=>d(row)<22).sort((a,b)=>d(a)-d(b))
   if(!near.length){pick(undefined);return}
   const {p,pt}=near[0]
   pick(p)
   if(near.length>1&&frame.k<90)adjust(frame.k*3,pt[0],pt[1],cx-pt[0],cy-pt[1])
 }
 return <section className="s19-index">
  <svg width="100%" height="100%" aria-label={t('Singapore architecture index','シンガポールの建築索引')}
    onPointerDown={e=>{if(!touches.current.size)moved.current=false;else moved.current=true
     touches.current.set(e.pointerId,[e.clientX,e.clientY]);e.currentTarget.setPointerCapture(e.pointerId)}}
    onPointerMove={move} onPointerUp={tap} onPointerCancel={e=>touches.current.delete(e.pointerId)}
    onWheel={e=>adjust(frame.k*Math.exp(-e.deltaY*.003),e.clientX,e.clientY)}
    onDoubleClick={e=>adjust(frame.k*2,e.clientX,e.clientY)}>
   <g transform={'translate('+(cx+frame.x)+' '+(cy+frame.y)+') scale('+scale+')'}>
    {land.map((d,i)=><path key={i} d={d} fill="#fbf9ef" fillRule="evenodd" stroke="#9cb4bb" strokeWidth=".75" vectorEffect="non-scaling-stroke"/>)}
   </g>
   {plotted.map(({p,pt:[x,y]})=><circle key={p.id} cx={x} cy={y} r={frame.k>4?6:4.3} fill="#264a83" opacity=".74"><title>{p.name}</title></circle>)}
   {sel&&<circle cx={plot(sel.coordinates)[0]} cy={plot(sel.coordinates)[1]} r="9" fill="#72e0fc" stroke="#173149" strokeWidth="2"/>}
   <circle cx={ox} cy={oy} r="4.5" fill="#e6562b" stroke="#fff" strokeWidth="1.5"/>
  </svg>
  <button className="s19-back" aria-label={t('Back to explore','探索へ戻る')} onClick={back}><Icon i="back"/></button>
  {frame.k>1&&<button className="s19-fit" aria-label={t('Show entire island','全体を表示')} onClick={()=>adjust(1,cx,cy)}><Icon i="fit"/></button>}
  <div className="s19-caption">{sel?<><b>{sel.name}</b><small>{sel.credit}</small>
    <button onClick={()=>aim(sel)}>{t('Look in this direction','この方向を見る')} ↗</button></>:<small>{t('Tap a dot to see the building','点をタップして建築を見る')}</small>}</div>
  <footer>{real?t('Your location','現在地'):t('Preview','プレビュー')} <i/>　<a href={coast.metadata.licenceUrl} target="_blank" rel="noreferrer">SLA · National Map Polygon · 24 Nov 2026</a></footer>
 </section>
}

// A schematic skyline for the manual view. It carries no building coordinates.
const blocks=[[-4,29,53],[23,18,85],[43,32,68],[71,12,100],[84,32,61],[118,18,42],[137,16,50],[150,33,38],[181,18,67],[193,24,86],[217,17,47],[231,35,62],[283,27,44],[316,45,59],[359,16,71],[379,21,92],[403,38,74],[431,12,95],[450,30,66],[487,35,35],[524,40,69],[558,14,86],[572,32,60],[601,21,45],[624,23,57],[647,17,90],[666,25,60],[694,26,48]]
function Skyline({yaw}:{yaw:number}){
 return <svg className="s19-sky" viewBox="0 0 360 130" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  {[0,1,2].map(layer=><g key={layer} transform={'translate('+(-wrap(yaw-initial)*2+layer*95)+' '+(22+layer*20)+')'} fill={['#b7cdd0','#91b1bb','#60849a'][layer]} opacity={.45-layer*.045}>
  {[-720,0,720].map(k=><g key={k} transform={'translate('+k+' 0)'}>
   {blocks.map(([x,b,height],i)=><g key={i}>
    <rect x={x} y={130-height} width={b} height={height}/>
    {i%3===0&&<rect x={x+b*.25} y={126-height} width={b*.65} height={6}/>}
    {i%4===2&&<path stroke="currentColor" strokeOpacity=".16" strokeWidth="1.3" strokeDasharray="1 3" d={'M'+(x+b/2)+' '+(132-height)+'v'+height}/>}
   </g>)}
  </g>)}</g>)}
 </svg>
}

export default function Study19(){
 const {w,h}=useSize()
 const [index,setIndex]=useState(false)
 const [origin,setOrigin]=useState<Point>(sample)
 const [located,setLocated]=useState(false)
 const [yaw,setYaw]=useState(initial)
 const [manual,setManual]=useState(true)
 const [camera,setCamera]=useState(false)
 const [ready,setReady]=useState(false)
 const [tracking,setTracking]=useState(false)
 const [error,notify]=useState('')
 const [detail,show]=useState<Place>()
 const [picture,review]=useState<Photo>()
 const [taking,busy]=useState(false)
 const [forced,force]=useState<string>()
 const video=useRef<HTMLVideoElement>(null)
 const ticket=useRef(0)
 const drag=useRef<{x:number;yaw:number;moved:boolean}|null>(null)
 const last=useRef<Photo|undefined>(undefined)
 const active=camera&&!index&&!picture
 const preview=!camera&&!located
 const span=clamp(w/h*110,58,94)
 function pause(){
  ticket.current++;setCamera(false);setManual(true);setTracking(false);force(undefined)
 }
 function reset(){
  pause();setOrigin(sample);setLocated(false);setYaw(initial);notify('')
 }
 function start(){
  const id=++ticket.current
  notify('');show(undefined);force(undefined);setCamera(true);setTracking(false)
  const api=window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {requestPermission?:()=>Promise<string>}
  const fallback=()=>{if(ticket.current===id){setManual(true);notify(t('Compass unavailable','方位を取得できません'))}}
  if(!api){fallback();return}
  try{
   Promise.resolve(api.requestPermission?.()??'granted').then(answer=>{
    if(id!==ticket.current)return
    if(answer==='granted')setManual(false)
    else fallback()
   }).catch(fallback)
  }catch{fallback()}
 }
 useEffect(()=>{
  const hide=()=>{if(document.hidden)pause()}
  document.addEventListener('visibilitychange',hide)
  return ()=>{ticket.current++;document.removeEventListener('visibilitychange',hide);if(last.current)URL.revokeObjectURL(last.current.url)}
 },[])
 useEffect(()=>{
   if(!active)return
   const el=video.current!
   let dead=false,stream:MediaStream|undefined
   function stop(){stream?.getTracks().forEach(track=>track.stop());if(el.srcObject===stream)el.srcObject=null}
   async function open(){
    try{
     stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1440}},audio:false})
     if(dead){stop();return}
     el.srcObject=stream;await el.play()
     if(!dead)setReady(true)
    }catch{stop();if(!dead){pause();notify(t('Camera unavailable · Swipe to explore','カメラを使用できません。スワイプで探索できます'))}}
   }
   void open()
   return ()=>{dead=true;stop();setReady(false)}
 },[active])
 useEffect(()=>{
   if(!active||!ready)return
   let dead=false
   function fail(){if(dead)return;setLocated(false);setOrigin(sample);notify(t('Location unavailable','現在地を取得できません'))}
   if(!navigator.geolocation){fail();return}
   const watch=navigator.geolocation.watchPosition(({coords})=>{
     if(dead)return
     const pt:Point=[coords.longitude,coords.latitude]
     if(!onMappedLand(pt)){setLocated(false);setOrigin(sample);notify(t('Outside coverage · Try the Singapore preview','対象エリア外です。プレビューで探索できます'));return}
     setOrigin(pt);setLocated(true);notify(s=>s===t('Location unavailable','現在地を取得できません')?'':s)
   },fail,{enableHighAccuracy:true,maximumAge:4000,timeout:12000})
   return ()=>{dead=true;navigator.geolocation.clearWatch(watch)}
 },[active,ready])
 useEffect(()=>{
  if(!active||manual||detail)return
  let lastTime=-Infinity
  const timer=setTimeout(()=>{setManual(true);setTracking(false);notify(t('Compass unavailable','方位を取得できません'))},5500)
  function orient(e:DeviceOrientationEvent){
   const angle=compassAngle(e,window.screen.orientation?.angle??window.orientation??0)
   const now=performance.now()
   if(!Number.isFinite(angle)||now-lastTime<36)return
   clearTimeout(timer)
   const k=lastTime===-Infinity?1:.32
   lastTime=now;setTracking(true);setYaw(v=>wrap(v+delta(angle,v)*k))
  }
  window.addEventListener('deviceorientation',orient)
  window.addEventListener('deviceorientationabsolute',orient as EventListener)
  return ()=>{clearTimeout(timer);window.removeEventListener('deviceorientation',orient);window.removeEventListener('deviceorientationabsolute',orient as EventListener)}
 },[active,manual,detail])
 const canLocate=!camera||located&&tracking&&ready
 const all=places.map(b=>({...b,...relative(origin,b.coordinates)})).sort((a,b)=>a.distance-b.distance)
 const nearby=all.filter(b=>b.distance<=1000)
 const pool=nearby.length?nearby:all.slice(0,5)
 const candidates=canLocate?all.filter(b=>pool.includes(b)||b.id===forced).map(b=>({...b,angle:delta(b.bearing,yaw)})):[]
 const ranked=candidates.slice().sort((a,b)=>Math.abs(a.angle)-Math.abs(b.angle))
 const held=useRef<string|null>(null)
 const previous=ranked.find(p=>p.id===held.current)
 const best=ranked[0]
 const picked=ranked.find(b=>b.id===forced)
 const current=picked??(previous&&Math.abs(previous.angle)<9&&Math.abs(previous.angle)<Math.abs(best.angle)+2?previous:best&&Math.abs(best.angle)<=7?best:undefined)
 useEffect(()=>{held.current=current?.id??null},[current?.id])
 function aim(p:Place){
   pause();setIndex(false);notify('');show(undefined)
   setYaw(relative(origin,p.coordinates).bearing);force(p.id)
 }
 function turn(deg:number){
   if(camera)pause()
   force(undefined);notify('');setYaw(wrap(deg))
 }
 const sides=[-1,1].flatMap(dir=>{
   const list=ranked.filter(p=>p.id!==current?.id&&p.angle*dir>0)
   const near=list.filter(p=>Math.abs(p.angle)<span/2)
   const far=list.find(p=>Math.abs(p.angle)>=span/2)
   const rows=near.slice(0,h<480?1:2)
   if(far&&rows.length<(h<480?1:2))rows.push(far)
   return rows.map((p,i)=>({p,dir,edge:Math.abs(p.angle)>=span/2,
    x:clamp(w/2+dir*Math.max(Math.min(90,w*.26),Math.abs(p.angle)*w/span),34,w-34),
    y:h*(i===0?(dir===1?.32:.61):(dir===1?.65:.27))}))
 })
 const caption=error||(!ready&&camera?t('Opening camera…','カメラを起動中…'):camera&&!canLocate?t('Finding position and direction…','位置と方位を確認中…'):!current&&camera?t('Turn to find buildings','向きを変えて探索'):'')
 async function capture(){
   const el=video.current
   if(!camera){start();return}
   if(!ready||!el?.videoWidth||taking)return
   busy(true)
   try{
    const canvas=document.createElement('canvas')
    const a=el.videoWidth,b=el.videoHeight,r=w/h
    canvas.width=Math.round(Math.min(a,b*r));canvas.height=Math.round(Math.min(b,a/r))
    const ctx=canvas.getContext('2d')!
    ctx.drawImage(el,(a-canvas.width)/2,(b-canvas.height)/2,canvas.width,canvas.height,0,0,canvas.width,canvas.height)
    const at=new Date()
    const blob=await new Promise<Blob|null>(res=>canvas.toBlob(res,'image/jpeg',.94))
    if(!blob)throw Error()
    if(last.current)URL.revokeObjectURL(last.current.url)
    const shot={file:new File([blob],'Archimap-'+at.getTime()+'.jpg',{type:'image/jpeg'}),
       url:URL.createObjectURL(blob),place:current,date:at.toLocaleString(locale==='ja'?'ja-JP':'en-SG',{dateStyle:'medium',timeStyle:'short'})}
    last.current=shot;setTracking(false);review(shot);notify('')
   }catch{notify(t('Could not capture. Try again.','撮影できませんでした。もう一度お試しください'))}
   finally{busy(false)}
 }
 async function share(p:Photo){
  try{await navigator.share({files:[p.file],text:[p.place?.name,p.place?.credit,p.date].filter(Boolean).join('\n')})}
  catch(e){if((e as Error).name!=='AbortError')notify(t('Please save the photo instead','写真を保存してください'))}
 }

 if(index)return <main className="s19"><Index current={current} origin={origin} real={located} aim={aim} back={()=>setIndex(false)}/></main>
 if(picture)return <main className="s19 s19-live s19-photo">
  <img src={picture.url} alt={picture.place?.name||t('Photo','写真')}/>
  <div className="s19-head"><button aria-label={t('Close photo','写真を閉じる')} onClick={()=>{review(undefined);notify('')}}><Icon i="close"/></button>
  <a href={picture.url} download={picture.file.name}>{t('Save','保存')}</a></div>
  <div className="s19-record">
   {picture.place&&<><strong>{picture.place.name}</strong><small>{picture.place.credit}</small></>}
   <small>{picture.date}</small>
   {error&&<small>{error}</small>}
   {navigator.canShare?.({files:[picture.file]})&&<button onClick={()=>share(picture)}><Icon i="share"/>{t('Share','共有')}</button>}
  </div>
 </main>
 return <main className={'s19'+(ready?' s19-live':'')}>
   {!ready&&<Skyline yaw={yaw}/>}
   <video ref={video} playsInline muted autoPlay aria-hidden="true"/>
   <div className="s19-scenes" inert={!!detail}
    onKeyDown={e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft')turn(yaw+(e.key==='ArrowRight'?8:-8))}}
    onPointerDown={e=>{
      if((e.target as Element).closest('.s19-head,.s19-foot,.s19-note')||camera)return
      drag.current={x:e.clientX,yaw,moved:false}
    }}
    onPointerMove={e=>{
      const d=drag.current
      if(!d||!e.buttons||camera)return
      const dx=e.clientX-d.x
      if(!d.moved&&Math.abs(dx)<5)return
      if(!d.moved)e.currentTarget.setPointerCapture(e.pointerId)
      d.moved=true;turn(d.yaw-dx*span/w)
    }} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
    <div className="s19-head">
     {!camera?<><span>{preview?t('Chinatown · Preview','チャイナタウン · プレビュー'):t('Manual view','手動探索')}</span>
     <button onClick={start}><Icon i="camera"/>{t('Use camera','カメラで探索')}</button></>:
     <button aria-label={t('Close camera','カメラを閉じる')} onClick={()=>{pause();notify('')}}><Icon i="close"/></button>}
    </div>
    {caption&&<div role="status" className="s19-note">{caption}
      {error&&camera&&<button onClick={reset}>{t('Preview','プレビュー')}</button>}</div>}
    {sides.map(({p,x,y,edge,dir})=><button className={'s19-near'+(dir===1?' s19-r':'')} key={p.id}
      style={{left:x,top:y}} aria-label={p.name+' · '+distance(p.distance)}
      onClick={()=>camera?show(p):aim(p)}>
      {edge&&<Icon i={dir===1?'right':'left'}/>}<i/>
    </button>)}
    <div className="s19-axis">
     {current&&<button key={current.id} className="s19-name" onClick={()=>show(current)}>{current.name}</button>}
     <button className="s19-focus" aria-label={current?.name||t('Centre','中心')} disabled={!current} onClick={()=>show(current)}>
       <i className={current?'found':''}/>
     </button>
     {current&&<div className="s19-distance">{distance(current.distance)}</div>}
    </div>
    {!camera&&<div className="s19-hint">{t('Swipe to look around','左右にスワイプして探索')}</div>}
    <div className="s19-foot">
     <button className="s19-map" aria-label={t('Map index','地図を開く')} onClick={()=>{setIndex(true);setTracking(false);notify('')}}><Icon i="map"/></button>
     <button className="s19-shutter" disabled={taking||camera&&!ready} onClick={capture}
       aria-label={camera?t('Take photo','写真を撮る'):t('Open camera','カメラを開く')}><i/></button>
     {last.current&&<button className="s19-thumb" aria-label={t('Last photo','直前の写真')} onClick={()=>review(last.current)}><img src={last.current.url} alt=""/></button>}
    </div>
   </div>
   {detail&&<div className="s19-shade" onClick={()=>show(undefined)} onKeyDown={e=>{if(e.key==='Escape')show(undefined)}}>
    <section role="dialog" aria-modal="true" aria-label={detail.name} onClick={e=>e.stopPropagation()}>
     <button autoFocus aria-label={t('Close','閉じる')} onClick={()=>show(undefined)}><Icon i="close"/></button>
     <strong>{detail.name}</strong><p>{detail.credit}</p><p>{detail.address}</p>
     <small>{distance(relative(origin,detail.coordinates).distance)} · {t('Based on bearing and distance','位置と方位から推定')}</small>
     <a href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(detail.address)} target="_blank" rel="noreferrer">Google Maps ↗</a>
    </section>
   </div>}
 </main>
}
