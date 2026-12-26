import {greatCircle,overseasPlaces,singapore} from './overseasSight'
import {getPerspectiveEvidence,perspectives} from './perspectives'
import {useState,useLayoutEffect,useEffect,useMemo,useRef} from 'react'
import type {CSSProperties,ReactNode} from 'react'
import type {Map as LiveMap} from 'maplibre-gl'
import {relative,clamp,delta,wrap} from './sightProjection'
import type {Point,View} from './sightProjection'
import './sight.css'
import './dock18.css'
const studyPanel = new URLSearchParams(location.search).get('panel') ?? 'mist'
const panel18 = studyPanel && ['paper','mist','ink'].includes(studyPanel) ? studyPanel : ''

function BearingDot({id}:{id:string}){
 const feature=getPerspectiveEvidence(id)[0]
 const symbol=feature&&perspectives.find(item=>item.id===feature.id)
 return <i className={symbol?'has-glyph':undefined}>
   {symbol&&<svg className="bearing-glyph" viewBox="0 0 24 24" aria-hidden="true"><path d={symbol.path}/></svg>}
 </i>
}

// The dot responds immediately. Its glyph and the reading share one reveal.
const fadeOutMs=65
const motionStyle={'--sight-out':fadeOutMs+'ms','--sight-in':'85ms'} as CSSProperties
function useReveal(identity?:string|null){
 const [shown,setShown]=useState<string|null>(null)
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches
 useLayoutEffect(()=>{
   if(reduced||shown===identity)return
   if(!identity&&!shown)return
   const timer=setTimeout(()=>setShown(identity||null),shown?fadeOutMs+30:25)
   return ()=>clearTimeout(timer)
 },[identity,shown,reduced])
 const key=reduced?identity:shown
 return {visible:!!key&&key===identity,mounted:!!key}
}

function ReadingFade({phase,children}:{phase:ReturnType<typeof useReveal>;children:ReactNode}){
 const last=useRef<ReactNode>(null)
 useLayoutEffect(()=>{
   if(phase.visible)last.current=children
   else if(!phase.mounted)last.current=null
 },[children,phase.visible,phase.mounted])
 return <div className={'reading-fade'+(phase.visible?' readable':'')} inert={!phase.visible}>
   {phase.visible?children:phase.mounted?last.current:null}
 </div>
}

type Place={id:string; name:string; credit:string; coordinates:Point; personal?:boolean}
type Props={
 flags:(id:string)=>{saved:boolean;visited:boolean}|undefined
 mark:(id:string,field:'saved'|'visited')=>void
 map:LiveMap; ja:boolean; night:boolean; places:Place[]; focus:string|null
 select:(id:string|null)=>void; locate:()=>void; current:()=>Point|undefined
 valid:(p:Point)=>boolean; heading:(e:DeviceOrientationEvent,rotation:number)=>number
 position:(p:Point,angle:number)=>void
 settings:()=>void; search:()=>void; plot:(p:Point)=>boolean; onPlotting:(active:boolean)=>void; edit:(id:string)=>void
 detail:(id:string,distance:string,close:()=>void)=>ReactNode
 onSphere:(active:boolean)=>void
}
const icons={
 camera:'M4 7H8L10 4H14L16 7H20Q22 7 22 9V18Q22 20 20 20H4Q2 20 2 18V9Q2 7 4 7Z',
 locate:'M2.5 10.5L21.5 2.5L13.5 21.5L11 13Z',
 settings:'M2 7H22 M2 17H22',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5 M16 16L21.5 21.5',
 plus:'M2.5 12H21.5 M12 2.5V21.5'
}
function icon(kind:keyof typeof icons,title:string,action:()=>void,active?:boolean){
 return <button type="button" aria-label={title} aria-pressed={active} onClick={action}>
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d={icons[kind]}/>
    {kind==='settings'&&<g fill="currentColor" stroke="none">
      <circle cx="16" cy="7" r="3.5"/><circle cx="8" cy="17" r="3.5"/>
    </g>}
    {kind==='camera'&&<circle cx="12" cy="13" r="3.5" fill={active?'currentColor':'none'}/>}
  </svg>
 </button>
}
// Keep the building fixed while the surrounding lines describe the destination.
function ViewSwitch({exploring,title,toggle}:{exploring:boolean;title:string;toggle:()=>void}){
 return <button className="sight-switch" type="button" aria-label={title} onClick={toggle}>
   <svg viewBox="0 0 40 32" aria-hidden="true">
     <path key={exploring?'map':'bearing'} d={exploring
       ?'M6 8L14 5L26 9L34 6V24L26 27L14 23L6 26Z M14 5V23 M26 9V27'
       :'M3 16H37 M9 13.5V18.5 M31 13.5V18.5 M20 5V9 M20 23V27'}/>
     <circle cx="20" cy="16" r="3.5" fill="currentColor" stroke="none"/>
   </svg>
 </button>
}
const initial={yaw:0,pitch:0,roll:0}
export default function Sight(p:Props){
 const {map,ja,places,focus}=p
 const tr=(en:string,jp:string)=>ja?jp:en
 const [sphere,setSphere]=useState(false),[manual,setManual]=useState(true)
 const [view,setView]=useState(initial), [range,setRange]=useState(1000)
 const [origin,setOrigin]=useState<Point|undefined>(p.current)
 const [abroad,setAbroad]=useState(false)
 const overseas=sphere&&abroad
 const [gps,setGps]=useState(false),[camera,setCamera]=useState(false)
 const [message,msg]=useState(''),[details,show]=useState(false)
 const [plotting,plot]=useState(false)
 const dock = !sphere && !plotting && panel18
 const [rev,redraw]=useState(0)
 const video=useRef<HTMLVideoElement>(null)
 const drag=useRef<{x:number;y:number;v:View;moved:boolean}|null>(null)
 const latest=useRef(p);latest.current=p
 const live=useRef(initial)
 // GPS callbacks and the map marker must use the same yaw as the visible reading.
 function updateYaw(yaw:number){
   live.current={...initial,yaw:wrap(yaw)}
   setView(live.current)
 }
 const request=useRef(0)
 useLayoutEffect(()=>{
   latest.current.onPlotting(plotting)
   return ()=>latest.current.onPlotting(false)
 },[plotting])
 const selected=places.find(x=>x.id===focus)
 const w=map.getContainer().clientWidth||390,h=map.getContainer().clientHeight||780
 useLayoutEffect(()=>{
   const move=()=>redraw(v=>v+1)
   map.on('resize',move)
   if(!sphere)map.on('move',move)
   return ()=>{map.off('resize',move);map.off('move',move)}
 },[map,sphere])
 useEffect(()=>{
   if(!message)return
   const id=setTimeout(()=>msg(''),3500)
   return ()=>clearTimeout(id)
 },[message])
 useEffect(()=>{
   const hide=()=>{if(document.hidden){request.current++;setCamera(false);setManual(true)}}
   document.addEventListener('visibilitychange',hide)
   return ()=>{document.removeEventListener('visibilitychange',hide);request.current++}
 },[])
 function follow(){
   const ticket=++request.current
   const api=window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {requestPermission?:()=>Promise<string>}
   const denied=()=>{if(ticket===request.current){setCamera(false);setManual(true);msg(tr('Compass unavailable · Drag to look around','方位を取得できません。指で見渡せます'))}}
   if(!api){denied();return}
   try{
     Promise.resolve(api.requestPermission?.()??'granted').then(answer=>{
       if(ticket!==request.current)return
       if(answer==='granted')setManual(false)
       else denied()
     }).catch(denied)
   }catch{denied()}
 }
 useEffect(()=>{
   if(!sphere||manual||details)return
   let last=-Infinity
   const timeout=setTimeout(()=>{setCamera(false);setManual(true);msg(tr('Drag to look around','指で見渡せます'))},4500)
   function orient(e:DeviceOrientationEvent){
     const rotation=window.screen.orientation?.angle??window.orientation??0
     const yaw=latest.current.heading(e,rotation)
     const now=performance.now()
     if(!Number.isFinite(yaw)||now-last<32)return
     clearTimeout(timeout)
     const k=last===-Infinity?1:.38
     last=now
     updateYaw(live.current.yaw+delta(yaw,live.current.yaw)*k)
   }
   window.addEventListener('deviceorientation',orient)
   window.addEventListener('deviceorientationabsolute',orient as EventListener)
   return ()=>{clearTimeout(timeout);window.removeEventListener('deviceorientation',orient);window.removeEventListener('deviceorientationabsolute',orient as EventListener)}
 },[sphere,manual,details,ja])
 useEffect(()=>{
   if(!sphere)return
   let received=false
   function fallback(){if(received)return;setAbroad(false);setGps(false);const c=map.getCenter();setOrigin([c.lng,c.lat]);msg(tr('Location unavailable · Using map centre','現在地を取得できないため地図中心から表示'))}
   if(!navigator.geolocation){fallback();return}
   let alive=true
   const watch=navigator.geolocation.watchPosition(({coords})=>{
     if(!alive)return
     const pt:Point=[coords.longitude,coords.latitude]
     if(!pt.every(Number.isFinite)||Math.abs(pt[0])>180||Math.abs(pt[1])>90){fallback();return}
     const outside=!latest.current.valid(pt)
     if(!received&&outside)latest.current.select(null)
     received=true
     setAbroad(outside);setOrigin(pt);setGps(true)
     if(outside)return
     latest.current.position(pt,live.current.yaw)
   },()=>{if(alive)fallback()},{enableHighAccuracy:true,maximumAge:5000,timeout:10000})
   return ()=>{alive=false;navigator.geolocation.clearWatch(watch)}
 },[sphere,ja])
 useEffect(()=>{
   if(!camera||!sphere||details)return
   const v=video.current!
   let cancelled=false,stream:MediaStream|undefined
   function stop(){stream?.getTracks().forEach(track=>track.stop());if(v.srcObject===stream)v.srcObject=null}
   async function start(){
     try{
       stream=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'}}})
       if(cancelled){stop();return}
       v.srcObject=stream
       await v.play()
     }catch{stop();if(!cancelled){setCamera(false);msg(tr('Camera unavailable','カメラを使用できません'))}}
   }
   void start()
   return ()=>{cancelled=true;stop()}
 },[camera,sphere,details,ja])
 const centre=map.getCenter()
 const ref=(sphere?origin:p.current())??[centre.lng,centre.lat] as Point
 const span=82
 const sg=overseas?greatCircle(ref,singapore):null
 const turn=sg?delta(sg.bearing,view.yaw):0
 const candidates=useMemo(()=>overseas?overseasPlaces(places,ref,w,span):places.map(place=>({...place,...relative(ref,place.coordinates)})),[places,ref[0],ref[1],overseas,w])
 function toggle(){
   request.current++
   setAbroad(false);setCamera(false);plot(false);setManual(true);msg('')
   if(!sphere){
     const here=p.current()
     const from:Point=here??[centre.lng,centre.lat]
     setOrigin(from);setGps(!!here)
     if(selected?.personal)p.select(null)
     const target=selected&&!selected.personal&&relative(from,selected.coordinates)
     if(target&&target.distance>1000){msg(tr('Outside 1 km · Showing surroundings','1 km圏外です。周囲を表示します'));p.select(null)}
     if(target&&target.distance>range)setRange(1000)
     if(target&&target.distance<=1000){
       updateYaw(target.bearing)
     }else follow()
   }else{
     p.select(current?.id??null)
     if(current&&overseas)map.jumpTo({center:current.coordinates,zoom:15})
     else if(current){
       const bounds=map.cameraForBounds([[Math.min(ref[0],current.coordinates[0]),Math.min(ref[1],current.coordinates[1])],[Math.max(ref[0],current.coordinates[0]),Math.max(ref[1],current.coordinates[1])]],{padding:{left:Math.min(100,w*.26),right:Math.min(100,w*.26),top:125,bottom:170},maxZoom:16})
       if(bounds)map.jumpTo(bounds)
     }
     if(gps&&!overseas) p.position(ref,live.current.yaw)
   }
   setSphere(!sphere);p.onSphere(!sphere)
 }
 const info=candidates.find(v=>v.id===focus)
 const meters=(n:number)=>overseas&&n>=1000?Math.round(n/1000).toLocaleString(ja?'ja-JP':'en-SG')+' km':Math.max(0,Math.round(n/10)*10)+' m'
 const distance=info&&(sphere||p.current())?meters(info.distance):''
 // Horizontal bearings only. Reserve one touch target for neighbours sharing a direction.
 const visible=candidates.filter(b=>!plotting&&(sphere?!b.personal&&(overseas||b.distance<=range):b.id===focus))
   .map(b=>({...b,offset:delta(b.bearing,view.yaw),x:w*(.5+delta(b.bearing,view.yaw)/span)}))
   .filter(b=>!sphere||Math.abs(b.offset)<=span/2).sort((a,b)=>a.x-b.x)
 const groups:(typeof visible)[]=[]
 for(const b of visible){
   const last=groups[groups.length-1]
   if(last&&b.x-last[0].x<44)last.push(b)
   else groups.push([b])
 }
 const ranked=groups.map(group=>{
   group.sort((a,b)=>a.distance-b.distance)
   const chosen=group.find(b=>b.id===focus)
   return {group,b:chosen??group[0],chosen}
 })
 // A tap may pick a side marker. Release it once the user turns away.
 const pickedAt=useRef<number|null>(null)
 useLayoutEffect(()=>{
   if(!sphere||!focus||details){pickedAt.current=null;return}
   pickedAt.current=view.yaw
 },[sphere,focus,details])
 useLayoutEffect(()=>{
   if(!sphere||!focus||details)return
   if(!ranked.some(row=>row.chosen)||(pickedAt.current!==null&&Math.abs(delta(view.yaw,pickedAt.current))>8))
     p.select(null)
 },[sphere,focus,details,view.yaw,range,origin])
 const front=ranked.slice().sort((a,b)=>Math.abs(a.b.offset)-Math.abs(b.b.offset))[0]
 // Keep a reading through small changes in heading near the acquisition boundary.
 const reading=useRef<string|null>(null)
 const held=ranked.find(row=>row.b.id===reading.current)
 const keep=held&&front&&Math.abs(held.b.offset)<=8&&Math.abs(held.b.offset)<=Math.abs(front.b.offset)+1.5
 const active=ranked.find(row=>row.chosen)??(keep?held:front&&Math.abs(front.b.offset)<=6?front:undefined)
 const readingId=sphere?active?.b.id:null
 useLayoutEffect(()=>{reading.current=readingId??null},[readingId])
 const reveal=useReveal(readingId)
 const current=active?.b
 // Use one documented lens at a time. Untagged and personal points keep their shape.
 const fact=current&&!current.personal?getPerspectiveEvidence(current.id)[0]:undefined
 const perspective=fact&&perspectives.find(item=>item.id===fact.id)
 const label=perspective?.[ja?'ja':'en']
 const flags=current&&!current.personal?p.flags(current.id):undefined
 function openPlace(b:typeof visible[number]){
   if(b.personal){p.edit(b.id);return}
   p.select(b.id);setCamera(false);show(true)
 }
 const points=ranked.map(row=>{
   const {b,group,chosen}=row
   const {x,y}=sphere?{x:b.x,y:h*.48}:map.project(b.coordinates)
   if(x<0||x>w||y<0||y>h)return null
   const size=Math.min(248,w-32),shift=clamp(x,size/2+16,w-size/2-16)-x
   const above=y>Math.min(240,h*.46)
   const gap=label?46:40
   const offset=above?Math.max(gap,y-h+132):Math.max(gap,100-y)
   const meta=[b.credit,p.current()?meters(b.distance):''].filter(Boolean).join(' · ')
   return <button key={b.id} type="button" className={'sight-point'+(chosen?' chosen':'')+(b.personal?' mine':'')+(row===active?' front':'')+(row===active&&reveal.visible?' readable':'')}
     style={{left:x,top:y,zIndex:row===active?4:1,transform:'translate(-50%,-50%)'}}
     aria-label={[b.name,row===active&&label,sphere?meters(b.distance):meta].filter(Boolean).join(' · ')} aria-pressed={!!chosen}
     onClick={e=>{
       if(e.detail&&drag.current?.moved)return
       if(chosen)openPlace(b);else p.select(b.id)
     }}>
     {b.personal?<i/>:<BearingDot id={b.id}/>}
     {sphere&&row!==active&&group.length>1&&<small>{group.length}</small>}
     {!sphere&&<span style={{width:size,marginLeft:shift,...(above?{bottom:offset}:{top:offset})}}>
       <strong>{b.name}</strong>
       {b.personal?<b>{[meta,tr('Edit note','メモを編集')].filter(Boolean).join(' · ')}</b>:meta&&<b>{meta}</b>}
     </span>}
   </button>
 })
 const next=active&&active.group[(active.group.indexOf(active.b)+1)%active.group.length]
 const ticks=Array.from({length:72},(_,i)=>i*5).filter(a=>Math.abs(delta(a,view.yaw))<=span/2)
 const status=plotting?tr('Move the map to position the point','地図を動かして位置を合わせる'):message||(sg?(Math.abs(turn)>12
   ?tr('Singapore','シンガポール')+' '+(turn<0?'← ':'→ ')+Math.round(Math.abs(turn))+'°'
   :tr('Singapore · 5 buildings, spread for clarity','シンガポール · 5件を広げて表示')):sphere&&!gps?tr('From map centre','地図中心から表示'):sphere&&!points.some(Boolean)?tr('Turn to explore','向きを変えて探索'):'')
 const statusReveal=useReveal(status)
 const resumeReveal=useReveal(sphere&&manual?'manual':null)
 const scale=100/Math.cos(centre.lat*Math.PI/180)*512*2**map.getZoom()/40075017
 const maxMetres=Math.min(120,w*.26)*100/scale
 const step=10**Math.floor(Math.log10(maxMetres))
 const unit=step*(maxMetres>=5*step?5:maxMetres>=2*step?2:1)
 return <div style={motionStyle} className={'sight'+(sphere?' in-sphere':'')+(camera?' camera':'')+(p.night?' night':'')} data-view={rev?'ready':'initial'}
    onPointerDown={e=>{
      drag.current=(e.target as Element).closest('.sight-field,.bearing-title')
        ?{x:e.clientX,y:e.clientY,v:view,moved:false}:null
    }}
    onPointerMove={e=>{
      const begin=drag.current
      if(!sphere||!begin||!e.buttons)return
      const dx=e.clientX-begin.x
      if(!begin.moved&&Math.abs(dx)<6)return
      begin.moved=true;request.current++
      e.currentTarget.setPointerCapture(e.pointerId)
      setManual(true);setCamera(false)
      updateYaw(begin.v.yaw-dx*span/w)
    }}
    onPointerCancel={()=>drag.current=null}
    >
   <div className="sight-sky" aria-hidden="true">
     <video ref={video} playsInline muted autoPlay/>
     {sphere&&<div className="bearing-line">
       {ticks.map(a=><i key={a} style={{left:(50+100*delta(a,view.yaw)/span)+'%'}}>
         {a%45===0&&<span>{['N','NE','E','SE','S','SW','W','NW'][a/45]}</span>}
       </i>)}
     </div>}
   </div>
   <div className="sight-field"
    onClick={e=>{if(e.target===e.currentTarget&&!drag.current?.moved)p.select(null)}}>
     {points}
   </div>
   {sphere&&<ReadingFade phase={reveal}>
   {current&&<>
     <button className="bearing-title" onClick={e=>{if(!e.detail||!drag.current?.moved)openPlace(current)}}>
       <span key={current.id} className="bearing-copy"><strong>{current.name}</strong>
       {current.credit&&<span>{current.credit}</span>}</span>
     </button>
     <div className="bearing-readout">
       <strong key={current.id}>{meters(current.distance)}<span>{label}</span></strong>
       <div>
         {active&&active.group.length>1&&next&&<button onClick={()=>p.select(next.id)}>
           {active.group.indexOf(current)+1} / {active.group.length} ›
         </button>}
         {!current.personal&&<a target="_blank" rel="noreferrer" href={'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(current.name+' Singapore architecture')}>{tr('Images','画像検索')} ↗︎</a>}
         {!current.personal&&<>
           <button aria-pressed={!!flags?.saved} aria-label={tr('Want to visit','行きたい')} onClick={()=>p.mark(current.id,'saved')}>
             <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3H19V21L12 16L5 21Z" fill={flags?.saved?'currentColor':'none'}/></svg>
           </button>
           <button aria-pressed={!!flags?.visited} aria-label={tr('Visited','行った')} onClick={()=>p.mark(current.id,'visited')}>
             <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill={flags?.visited?'currentColor':'none'}/><path d="M7.5 12L11 15.5L17 9" stroke={flags?.visited?'var(--paper)':'currentColor'}/></svg>
           </button>
         </>}
       </div>
     </div>
   </>}
   </ReadingFade>}
   <div className={'sight-row sight-top'+(dock?' dock-scale':'')}>
    {sphere?icon('camera',tr('Camera','カメラ'),()=>{setCamera(!camera);if(!camera&&manual)follow()},camera):!dock&&icon('locate',tr('My location','現在地'),p.locate)}
    {sphere?<div>
      {sg?<button onClick={()=>{
        request.current++;setManual(true);setCamera(false);p.select(null);msg('');updateYaw(sg.bearing)
      }} aria-label={tr('Face Singapore','シンガポールの方角を表示')}>SG {Math.round(sg.bearing)%360}°</button>:<button onClick={()=>setRange(range===1000?450:1000)}>{range===1000?'1 km':'450 m'}</button>} ·{' '}
      <span>{String(Math.round(view.yaw)%360).padStart(3,'0')}°</span>
    </div>:<div className="sight-scale">{unit>=1000?unit/1000+' km':Number(unit.toPrecision(2))+' m'}<i style={{width:scale*unit/100}}/></div>}
    {!dock&&icon('settings',tr('Settings','設定'),()=>{setCamera(false);p.settings()})}
   </div>
   <ReadingFade phase={statusReveal}><div className="sight-status" role="status">{status}</div></ReadingFade>
   {plotting&&<div className="sight-cross" aria-hidden="true">
     <svg viewBox="0 0 40 40"><path d="M20 2V8 M20 32V38 M2 20H8 M32 20H38"/><path fill="currentColor" d="M20 14L26 20L20 26L14 20Z"/></svg>
   </div>}
   {sphere&&<ReadingFade phase={resumeReveal}><button className="bearing-resume" onClick={follow}>
     <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons.locate}/></svg>
     {tr('Follow compass','方位追従に戻る')}
   </button></ReadingFade>}
   <div className={'sight-row sight-bottom'+(dock?' dock18 '+dock:'')}>
    {plotting?<><button onClick={()=>plot(false)}>{tr('Cancel','戻る')}</button>
      <button className="save-point" onClick={()=>{
        map.stop()
        const pt=map.unproject([w/2,h/2]).wrap()
        if(p.plot([pt.lng,pt.lat])){
          plot(false)
          msg(tr('Saved to My points','自分の点に保存しました'))
        }
      }}>{tr('Save here','ここに保存')}</button></>:<>
    {dock&&icon('locate',tr('My location','現在地'),p.locate)}
    {!sphere&&icon('search',tr('Search','検索'),p.search)}
    <ViewSwitch exploring={sphere} title={sphere?tr('Map','地図'):tr('Explore around me','周囲を探索')} toggle={toggle}/>
    {!sphere&&icon('plus',tr('Add my point','自分の点を追加'),()=>{msg('');plot(true)})}
    {dock&&icon('settings',tr('Settings','設定'),p.settings)}</>}
   </div>
   {details&&selected&&p.detail(selected.id,distance,()=>show(false))}
 </div>
}


