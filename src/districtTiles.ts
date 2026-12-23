import type { AddProtocolAction } from 'maplibre-gl'

// Inland edges: adapted and simplified (~7 m) from URA Master Plan 2019
// Region Boundary (No Sea), Singapore Open Data Licence. Offshore joins
// are for display only. The basemap supplies shorelines and inland water.
// https://data.gov.sg/datasets/d_bf4d24df9129d5a8ff8cf82e20959ee0/view
export const districts = ['west','north','northeast','east','central'] as const
export function currentRegions() {
  const version = new URLSearchParams(location.search).get('regions')
  return version === null || version === '12'
}

const path=/^https:\/\/tiles\.openfreemap\.org\/planet\/[^/]+\/(\d+)\/(\d+)\/(\d+)\.pbf(?:\?.*)?$/
export function tileRequest(url:string) {
  return {url:path.test(url)?'archimap://'+url:url}
}
export const loadDistrictTile:AddProtocolAction=async ({url},{signal})=>{
  const original=url.slice('archimap://'.length)
  const m=original.match(path)
  if(!m)throw new Error('Unknown map tile')
  const response=await fetch(original,{signal})
  if(!response.ok)throw new Error('Tile '+response.status)
  const data=await response.arrayBuffer()
  if (signal.aborted)throw signal.reason
  const worker = processor ??= new Worker(new URL('./roadWorker.ts',import.meta.url),{type:'module'})
  return new Promise((resolve,reject)=>{
    const {port1,port2}=new MessageChannel()
    const cleanup=()=>{
      port1.close()
      signal.removeEventListener('abort',abort)
      worker.removeEventListener('error',fail)
    }
    const abort=()=>{cleanup();reject(signal.reason)}
    const fail=()=>{cleanup();processor=undefined;resolve({data})}
    signal.addEventListener('abort',abort)
    worker.addEventListener('error',fail)
    port1.onmessage=event=>{cleanup();resolve({data:event.data})}
    worker.postMessage({data,z:+m[1],x:+m[2],y:+m[3]},[port2])
  })
}
let processor:Worker|undefined
