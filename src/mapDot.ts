// Study 14. A single cached sprite per map, drawn at the existing dot radius.
// Straight alpha, source-over: overlaps deepen naturally without merging IDs.
export function makeDot(mode:string|null) {
  if (mode !== 'glass' && mode !== 'sphere' && mode !== 'red') return null
  const tile=document.createElement('canvas')
  tile.width=tile.height=64
  const g=tile.getContext('2d')
  if (!g) return null
  g.translate(32,32)
  g.scale(32,32)
  g.beginPath()
  g.arc(0,0,1,0,2*Math.PI)
  g.clip()
  if (mode === 'red') {
    g.fillStyle='#d61d32'
    g.fillRect(-1,-1,2,2)
    return tile
  }
  const glass=mode==='glass'
  const body=g.createRadialGradient(-.32,-.38,.03,0,0,1)
  body.addColorStop(0,glass?'rgba(255,99,92,.54)':'#ff8a77')
  body.addColorStop(.48,glass?'rgba(225,12,34,.59)':'#eb2533')
  body.addColorStop(.84,glass?'rgba(193,0,29,.74)':'#bd0826')
  body.addColorStop(1,glass?'rgba(126,0,28,.92)':'#800e25')
  g.fillStyle=body
  g.fillRect(-1,-1,2,2)
  if (glass) {
    // A warm transmitted crescent opposite the reflected light.
    const light=g.createRadialGradient(.28,.65,0,.28,.65,.68)
    light.addColorStop(0,'rgba(255,192,130,.66)')
    light.addColorStop(1,'rgba(255,127,98,0)')
    g.fillStyle=light
    g.fillRect(-1,-1,2,2)
  }
  const rim=g.createLinearGradient(-.65,-.75,.65,.75)
  rim.addColorStop(0,'rgba(255,250,238,.94)')
  rim.addColorStop(.38,'rgba(255,230,220,0)')
  rim.addColorStop(1,glass?'rgba(255,186,149,.64)':'rgba(255,186,149,.15)')
  g.lineWidth=.105
  g.strokeStyle=rim
  g.beginPath()
  g.arc(0,0,.91,0,2*Math.PI)
  g.stroke()
  return tile
}
