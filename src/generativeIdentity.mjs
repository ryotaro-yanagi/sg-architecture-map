// Generative Identity v0.1 — Study 02, preserved Original / Impulse / Field / Revisit.
const base=[[.05,.65],[.11,.35],[.25,.20],[.29,.29],[.47,.09],[.57,.17],[.59,.34],[.69,.30],[.80,.43],[.96,.55],[.87,.77],[.64,.82],[.57,.94],[.40,.77],[.22,.85],[.06,.72]];
const outline=[[325,98],[290,140],[212,155],[197,186],[156,186],[115,150],[41,161],[15,131],[52,48],[94,28],[109,51],[168,12],[201,26],[206,59],[251,55],[260,79],[319,79]].map(([x,y])=>[35+x*.79,20+y*.84]);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
function rng(s){return()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function generate(mode,s,pull,len){let R=rng(s),f=pull/100,N=Math.round(340*len/100),x=outline[7][0]+R()*30,y=outline[7][1]-R()*60,a=-1+R()*1.5,v=0,w=0,pts=[[x,y]];let route=[8,9,11,12,14,16,0,2,3,5,7];if(R()<.5)route.reverse();let phase=R()*6.28,bias=R()>.5?1:-1,pulses=Array.from({length:7},(_,i)=>({t:(i+.4+R()*.5)*N/7,width:(.055+R()*.075)*N,angle:(R()-.5)*5,amp:.5+R()*1.6}));for(let i=0;i<N;i++){let u=i/N,j=Math.min(route.length-1,Math.floor(u*route.length)),q=outline[route[j]],goal=Math.atan2(q[1]-y,q[0]-x),force=wrap(goal-a),nx=(x-170)/145,ny=(y-105)/85;let home=Math.atan2(105-y,170-x),edge=Math.max(0,Math.hypot(nx,ny)-.85);let turn=0,speed=1.8;if(mode===1){let t=0,z=0;for(const p of pulses){let g=Math.exp(-(((i-p.t)/p.width)**2));t+=g*p.angle;z+=g*p.amp}turn=.045*t+.045*f*force;speed=.4+2.5*z}else{let dir=Math.sin(x*.019+phase)*1.9+Math.cos(y*.027-phase)*1.6+i*.008*bias;turn=.055*wrap(dir-a)+.037*f*force;speed=2.4+.9*Math.sin(i*.033+phase)}turn+=Math.min(.28,edge*.22)*wrap(home-a);w=.80*w+.20*turn;a+=w;let env=Math.min(1,i/22,(N-i)/27);let wanted=Math.max(.35,speed)*Math.max(.04,env)/(1+Math.abs(w)*6);v=.88*v+.12*wanted;x+=Math.cos(a)*v;y+=Math.sin(a)*v;pts.push([x,y])}let minX=Math.min(...pts.map(p=>p[0])),maxX=Math.max(...pts.map(p=>p[0])),minY=Math.min(...pts.map(p=>p[1])),maxY=Math.max(...pts.map(p=>p[1]));let scale=Math.min(1,310/(maxX-minX||1),180/(maxY-minY||1));if(scale<1||minX<8||maxX>332||minY<8||maxY>202)pts=pts.map(p=>[170+(p[0]-(minX+maxX)/2)*scale,105+(p[1]-(minY+maxY)/2)*scale]);return pts}
function revisit(s,f){let mode=1,R=rng(s*7919+mode*29),N=420,x=40+R()*30,y=100+R()*55,a=-.9+R()*.9,v=0,w=0,pts=[[x,y]],phase=R()*6.28;let goals=[[65,63],[137,44],[235,56],[285,100],[212,151],[126,145],[57,130]];goals=[goals[0],goals[2],goals[1],goals[4],goals[3],goals[5],goals[2]];goals=goals.map(([x,y])=>[x+(R()-.5)*30,y+(R()-.5)*30]);let pulses=Array.from({length:5+Math.floor(R()*4)},(_,j)=>({t:(j+.3+R()*.5)/8,width:.035+R()*.09,amp:(R()-.5)*.20}));for(let i=0;i<N;i++){let t=i/N,g=t*(goals.length-1),j=Math.floor(g),u=g-j;u=u*u*(3-2*u);let p=goals[j],q=goals[Math.min(j+1,goals.length-1)],gx=p[0]+(q[0]-p[0])*u,gy=p[1]+(q[1]-p[1])*u;let goal=Math.atan2(gy-y,gx-x),dist=Math.hypot(gx-x,gy-y);let pulse=pulses.reduce((sum,p)=>sum+p.amp*Math.exp(-(((t-p.t)/p.width)**2)),0);let edge=Math.max(0,Math.hypot((x-170)/150,(y-105)/83)-.8);let turn=(.018+.065*f)*wrap(goal-a)*Math.min(1,dist/35)+pulse+Math.min(.21,edge*.25)*wrap(Math.atan2(105-y,170-x)-a);w=.91*w+.09*turn;a+=w;let env=Math.min(1,i/22,(N-i)/32);let speed=(1.2+1.6*(.5+.5*Math.sin(t*6.28*1.7+phase)))*1.15;v=.91*v+.09*Math.max(.03,env*speed/(1+Math.abs(w)*8));x+=v*Math.cos(a);y+=v*Math.sin(a);pts.push([x,y]);}return pts}
export const models=['Original','Impulse','Field','Revisit'];
export function logo(seed=42,freedom=52,rounds=2,model='Original',mix=.65){if(!models.includes(model)||!Number.isSafeInteger(seed)||!Number.isFinite(freedom)||freedom<0||freedom>100||!Number.isInteger(rounds)||rounds<1||rounds>4||!Number.isFinite(mix)||mix<0||mix>1)throw new RangeError('Invalid drawing parameters');let r=seed>>>0;const rnd=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296};let f=freedom/100,n=Math.round(rounds*base.length*38),phase=rnd()*base.length,a=rnd()*6.28,b=rnd()*6.28,d=rnd()*6.28,x=base[Math.floor(phase)][0],y=base[Math.floor(phase)][1],vx=0,vy=0,pts=[];let prior=model==='Original'?null:model==='Revisit'?revisit(seed,.45):generate(model==='Impulse'?1:2,seed,45,100);for(let i=0;i<n;i++){let t=i/(n-1),s=phase+t*(rounds-.12)*base.length,j=Math.floor(s)%base.length,u=s-Math.floor(s),p=base[j],q=base[(j+1)%base.length],tx=p[0]+(q[0]-p[0])*u,ty=p[1]+(q[1]-p[1])*u,k=.3+.7*Math.pow(.5+.5*Math.sin(t*8+a),2);tx+=f*k*(.12*Math.sin(t*17+a)+.10*Math.sin(t*33+b));ty+=f*k*(.23*Math.cos(t*19+b)+.13*Math.sin(t*41+d));if(prior){let z=t*(prior.length-1),j=Math.floor(z),u=z-j,P=prior[j],Q=prior[Math.min(j+1,prior.length-1)],px=P[0]+(Q[0]-P[0])*u,py=P[1]+(Q[1]-P[1])*u;tx+=mix*f*(px-170)/340;ty+=mix*f*(py-105)/210;}vx=vx*.91+(tx-x)*.013;vy=vy*.91+(ty-y)*.013;x+=vx;y+=vy;pts.push([x,y]);}return pts;}
export function pathData(points){return points.map(([x,y],i)=>(i?'L':'M')+(20+x*200).toFixed(3)+' '+(20+y*100).toFixed(3)).join(' ');}

// Continuous Original motion: same reference, inertia and oscillators as logo(),
// but time never resets at the end of a drawing. Retain only recent samples.
export function createLoadingTrail(seed=42) {
  const R=rng(seed), phase=R()*base.length, a=R()*6.28,b=R()*6.28,d=R()*6.28;
  let x=base[Math.floor(phase)][0],y=base[Math.floor(phase)][1],vx=0,vy=0,i=0;
  const points=[];
  function step(){
    const t=i++/1215,s=phase+t*1.88*base.length,j=Math.floor(s)%base.length,u=s-Math.floor(s);
    const p=base[j],q=base[(j+1)%base.length],k=.3+.7*Math.pow(.5+.5*Math.sin(t*8+a),2);
    const tx=p[0]+(q[0]-p[0])*u+.52*k*(.12*Math.sin(t*17+a)+.10*Math.sin(t*33+b));
    const ty=p[1]+(q[1]-p[1])*u+.52*k*(.23*Math.cos(t*19+b)+.13*Math.sin(t*41+d));
    vx=vx*.91+(tx-x)*.013;vy=vy*.91+(ty-y)*.013;x+=vx;y+=vy;
    points.push([x,y]);
    if(points.length>970)points.shift();
  }
  // A visible tail is already present on the first frame, even on fast loads.
  for(let n=0;n<1138;n++)step();
  return {advance(count){for(let n=0;n<count;n++)step();}, points(){return points.map(p=>p.slice());}};
}

// Study 22B: gently slow, then recover the original pace without reversing.
export function drawingTime(seconds) {
  const phase = seconds % 3.6
  if (phase <= 1.25 || phase >= 3.45) return seconds
  const rise = Math.min(1, (phase - 1.25) / .42)
  const fall = Math.max(0, (phase - 1.67) / 1.78)
  return seconds - .215 * (1 - Math.cos(Math.PI * rise)) * (1 + Math.cos(Math.PI * fall)) / 4
}
