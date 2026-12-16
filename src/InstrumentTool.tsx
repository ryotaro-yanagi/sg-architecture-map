import { useRef, useState } from 'react'
import type { RefObject, PointerEvent as ReactPointerEvent } from 'react'
import { InkSvg, ExploreEyes, VisitTrace, Voices } from './drawnIcons'
import { classifyGesture } from './instrumentNavigation'
import type { InstrumentMode } from './instrumentNavigation'
import { instrumentShapes } from './instrumentShapes'

export const ToolGlyph = ({mode,large=false,gaze=0}: {mode:InstrumentMode;large?:boolean;gaze?:number}) => {
  if(mode==='explore' && large) return <InkSvg viewBox="0 0 32 32" width="100%" height="100%" inkScale={32/24} aria-hidden="true">
    <path d={instrumentShapes.eyeOutline} fill="currentColor" fillRule="evenodd"/>
    <g className="instrument-pupils" style={{transform:`translate(${gaze}px,-.9px)`}}><path d={instrumentShapes.pupils} fill="currentColor"/></g>
  </InkSvg>
  return mode==='explore' ? <ExploreEyes size="100%" aria-hidden="true"/> : mode==='trace' ? <VisitTrace size="100%" aria-hidden="true"/> : <Voices size="100%" aria-hidden="true"/>
}

export function InstrumentTool({mode, buttonRef, label, gaze, onTap, onStep,onDrop,disabled=false}:{
  mode:InstrumentMode;buttonRef:RefObject<HTMLButtonElement|null>;label:string;gaze:number;
  onTap:()=>void; onStep:(direction:1|-1)=>void;onDrop:(x:number,y:number)=>void;disabled?:boolean
}) {
  const pointer=useRef<{id:number; x:number;y:number}|null>(null)
  const suppressClick=useRef(false)
  const [ghost,setGhost]=useState<{x:number;y:number}|null>(null)
  const end=(e:ReactPointerEvent<HTMLButtonElement>)=>{
    const start=pointer.current
    if(!start || e.pointerId!==start.id)return
    pointer.current=null
    setGhost(null)
    const gesture=classifyGesture(e.clientX-start.x,e.clientY-start.y,mode)
    suppressClick.current=gesture!=='tap'
    if(gesture==='previous'||gesture==='next')onStep(gesture==='next'?1:-1)
    if(gesture==='drop')onDrop(e.clientX,e.clientY)
  }
  return <>
    <button ref={buttonRef} type="button" className="instrument-main-button" aria-label={label} disabled={disabled}
      onPointerDown={e=>{if(!e.isPrimary||e.button!==0)return;pointer.current={id:e.pointerId,x:e.clientX,y:e.clientY};suppressClick.current=false;e.currentTarget.setPointerCapture(e.pointerId)}}
      onPointerMove={e=>{const p=pointer.current;if(p&&p.id===e.pointerId&&mode!=='explore'&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>=12)setGhost({x:e.clientX,y:e.clientY})}}
      onPointerUp={end}
      onPointerCancel={()=>{pointer.current=null;setGhost(null);suppressClick.current=true}}
      onLostPointerCapture={()=>{pointer.current=null;setGhost(null)}}
      onClick={e=>{if(!suppressClick.current||e.detail===0)onTap();suppressClick.current=false}}
      onKeyDown={e=>{if(mode==='explore'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();onStep(e.key==='ArrowRight'?1:-1)}}}>
      <ToolGlyph mode={mode} large gaze={gaze}/>
    </button>
    {ghost&&<div className="instrument-drag-ghost" aria-hidden="true" style={{left:ghost.x,top:ghost.y}}><ToolGlyph mode={mode}/></div>}
  </>
}
