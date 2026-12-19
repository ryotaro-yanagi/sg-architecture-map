import { useRef, useState } from 'react'
import type { RefObject, PointerEvent as ReactPointerEvent } from 'react'
import {ToolGlyph} from './InkLayer'
import {classifyGesture,type InstrumentMode} from './instrumentNavigation'

export function InstrumentTool({mode, active, buttonRef, label, gaze, onTap, onStep,onDrop,disabled=false,paging=false,showSwipe=false}:{
  mode:InstrumentMode;active:boolean;buttonRef:RefObject<HTMLButtonElement|null>;label:string;gaze:number;
  onTap:()=>void; onStep:(direction:1|-1)=>void;onDrop:(x:number,y:number)=>void;disabled?:boolean;paging?:boolean;showSwipe?:boolean
}) {
  const pointer=useRef<{id:number; x:number;y:number;last:number;stepped:boolean}|null>(null)
  const suppressClick=useRef(false)
  const [ghost,setGhost]=useState<{x:number;y:number}|null>(null)
  const end=(e:ReactPointerEvent<HTMLButtonElement>)=>{
    const start=pointer.current
    if(!start || e.pointerId!==start.id)return
    pointer.current=null
    setGhost(null)
    const gesture=classifyGesture(e.clientX-start.x,e.clientY-start.y,mode)
    suppressClick.current=start.stepped||gesture!=='tap'
    if(start.stepped)return
    if(gesture==='previous'||gesture==='next')onStep(gesture==='next'?1:-1)
    if(gesture==='drop')onDrop(e.clientX,e.clientY-38)
  }
  return <>
    <button style={showSwipe?{position:'relative'}:undefined} ref={buttonRef} type="button" aria-pressed={active} className={'instrument-main-button tool-'+mode} aria-label={label} disabled={disabled}
      onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY,last:e.clientX,stepped:false};suppressClick.current=false;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{
        const p=pointer.current
        if(!p||p.id!==e.pointerId)return
        if(mode==='explore'){
          if(paging && p.stepped)return
          const dx=e.clientX-p.last
          if(Math.abs(dx)>=24&&(p.stepped||Math.abs(dx)>Math.abs(e.clientY-p.y)*1.25)){
            p.last=e.clientX;p.stepped=true;onStep(dx<0?1:-1)
          }
        }else if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>=12)setGhost({x:e.clientX,y:e.clientY-38})
      }}
      onPointerUp={end}
      onPointerCancel={()=>{pointer.current=null;setGhost(null);suppressClick.current=true}}
      onLostPointerCapture={()=>{pointer.current=null;setGhost(null)}}
      onClick={e=>{if(!suppressClick.current||e.detail===0)onTap();suppressClick.current=false}}
      onKeyDown={e=>{if(mode==='explore'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();onStep(e.key==='ArrowRight'?1:-1)}}}>
      <ToolGlyph mode={mode} large gaze={gaze}/>
      {showSwipe && <span aria-hidden="true" style={{position:'absolute',inset:0,display:'grid',placeItems:'center',pointerEvents:'none'}}>
        <svg width="58" height="16" viewBox="0 0 58 16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 4 Q4 5.8 2 8 L6 12 M52 4 Q54 6.3 56 8 L52 12"/>
        </svg>
      </span>}
    </button>
    {ghost&&<div className={'instrument-drag-ghost ghost-'+mode} aria-hidden="true" style={{left:ghost.x,top:ghost.y}}><ToolGlyph mode={mode}/></div>}
  </>
}
