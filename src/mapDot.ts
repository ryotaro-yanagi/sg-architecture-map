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

// Study 15. The gradient and the antialiased edge are generated once per map.
// All comparisons use identical colour and alpha. Only the overlap rule changes.
export function softGlass() {
  const tile = document.createElement('canvas')
  const n = tile.width = tile.height = 128
  const g = tile.getContext('2d')
  if (!g) return null
  const data = g.createImageData(n,n)
  const clamp = (x:number) => Math.max(0,Math.min(1,x))
  const bell = (x:number) => Math.exp(-x*x)
  let seed = 137
  for(let j=0;j<n;j++) for(let i=0;i<n;i++) {
    const x = (2*i+1)/n-1, y = (2*j+1)/n-1
    const r = Math.hypot(x,y)
    if (r>=1) continue
    const side = .58*x+.815*y
    const light = clamp(.51+side*.61)
    const haze = bell((x-.27)/.85)*bell((y-.39)/.85)
    const rim = bell((r-.937)/.055)
    const edge = bell((r-.855)/.155)
    const reflection = bell((r-.929)/.054)*clamp(-side*1.3)
    seed = (Math.imul(seed,1664525)+1013904223)>>>0
    const grain = (seed/4294967296-.5)*12
    const k = 4*(j*n+i)
    const glow = 192*reflection+grain
    data.data[k]   = 49+43*light+30*haze-33*edge-26*rim+glow
    data.data[k+1] = 65+104*light+36*haze-47*edge-36*rim+glow
    data.data[k+2] = 184+49*light+13*haze-24*edge-43*rim+glow
    data.data[k+3] = 255*clamp((1-r)*33)*clamp(.49-.21*light+.09*edge+.25*rim+.08*reflection)
  }
  g.putImageData(data,0,0)
  return tile
}
