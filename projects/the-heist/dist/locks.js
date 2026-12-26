'use strict'
const names={beam:'Laser refraction',bolt:'Sliding bolts',cipher:'Code breaker',plates:'Pressure plates',dual:'Dual stabilizers'}
const fees=[0,5,10,15,25,40]
const standard=[['beam',4],['bolt',4],['cipher',3],['plates',4],['dual',2]]
function cost(deck){return deck.reduce((s,[,l])=>s+fees[l],0)}
function rng(seed){
 let s=seed>>>0
 const pick=n=>{s=(s+0x6d2b79f5)|0;let t=Math.imul(s^s>>>15,s|1);t^=t+Math.imul(t^t>>>7,t|61);return Math.floor(((t^t>>>14)>>>0)/4294967296*n)}
 return pick
}
const seq=n=>Array.from({length:n},(_,i)=>i)
function mix(a,pick){for(let i=a.length-1;i>0;i--){let j=pick(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
// A piece is [head square, axis stride, length]. A slide to any reachable stop costs one move.
function slides(pieces){
 const busy=new Set(pieces.flatMap(([a,d,n])=>seq(n).map(i=>a+i*d))),moves=[]
 pieces.forEach(([a,d,n],i)=>{
  const offset=d===1?a%6:Math.floor(a/6)
  for(let j=1;j<=offset&&!busy.has(a-j*d);j++)moves.push([i,-j])
  for(let j=1;j<=6-offset-n&&!busy.has(a+(n-1+j)*d);j++)moves.push([i,j])
 })
 return moves
}
function shiftPiece(pieces,[i,k]){
 const p=pieces.slice(),[a,d,n]=p[i];p[i]=[a+d*k,d,n];return p
}
function boltSearch(initial,generate=false){
 const key=p=>p.map(b=>String.fromCharCode(65+b[0])).join('')
 const queue=[[initial,[]]],seen=new Set([key(initial)])
 let last
 for(let j=0;j<queue.length;j++){
  const [p,path]=queue[j]
  if(!generate&&p[0][0]===16)return path
  if(generate&&path.length>=20)return [p,path]
  last=[p,path]
  for(const m of slides(p)){
   let q=shiftPiece(p,m),k=key(q)
   if(!seen.has(k)){seen.add(k);queue.push([q,[...path,m]])}
  }
 }
 if(generate)return last
}
if(typeof module!=='undefined')module.exports={seq,rng,slides,boltSearch,shiftPiece}
// Reflect a beam from the left. Even on a second visit a mirror keeps its orientation.
function trace(b,map){
 let x=0,y=b.start,dx=1,dy=0,path=[[-.5,y]],hit=new Set()
 while(x>=0&&y>=0&&x<b.n&&y<b.n){
  let id=y*b.n+x
  if(id in map){
   hit.add(id);path.push([x,y])
   if(map[id]===null)return {next:id}
   let s=map[id]?1:-1;[dx,dy]=[dy*s,dx*s]
  }
  x+=dx;y+=dy
 }
 path.push([x-dx*.5,y-dy*.5])
 return {path,hit,exit:x===b.n?y:-1,won:x===b.n&&y===b.end&&b.targets.every(i=>hit.has(i))}
}
function beamSolve(b,map){
 const tmp=Object.fromEntries(Object.keys(map).map(i=>[i,null]))
 let best
 function search(changes){
  if(best&&changes.length>=best.length)return
  const {next,won}=trace(b,tmp)
  if(won)best=changes
  if(next===undefined)return
  tmp[next]=map[next];search(changes)
  tmp[next]=1-map[next];search([...changes,next]);tmp[next]=null
 }
 search([]);return best
}
function laser(level,pick){
 let n=level<3?5:6
 for(;;){
  let map={},start=pick(n)
  for(let i of mix(seq(n*n),pick).slice(0,7+level*2))map[i]=pick(2)
  const {hit,exit}=trace({start,n,targets:[]},map)
  if(exit<0||hit.size<level*2+1)continue
  let order=mix([...hit],pick),targets=order.slice(0,level+1)
  for(let i of order.slice(0,level+1))map[i]^=1
  let b={start,end:exit,n,map,targets}
  if(beamSolve(b,map).length>=level+1)return b
 }
}
function toggle(bits,i,n){
 let m=1<<i
 if(i%n)m|=1<<(i-1)
 if(i%n<n-1)m|=1<<(i+1)
 if(i>=n)m|=1<<(i-n)
 if(i<n*(n-1))m|=1<<(i+n)
 return bits^m
}
// Every row after the first is forced by the row above it.
function plateSolve(bits,n){
 let best
 for(let first=0;first<1<<n;first++){
  let b=bits,a=[]
  for(let i=0;i<n*n;i++)if(i<n?(first>>i)&1:(b>>(i-n))&1){a.push(i);b=toggle(b,i,n)}
  if(!b&&(!best||a.length<best.length))best=a
 }
 return best
}
function panel(level,pick){
 const n=[0,3,4,4,5,5][level],min=[0,3,4,6,8,11][level]
 for(;;){
  let bits=mix(seq(n*n),pick).slice(0,min).reduce((b,i)=>toggle(b,i,n),0)
  if(plateSolve(bits,n).length===min)return {bits,n}
 }
}
function feedback(code,guess){
 let exact=0,near=0
 for(let i=0;i<guess.length;i++)if(guess[i]===code[i])exact++;else if(code.includes(guess[i]))near++
 return [exact,near]
}
function codes(length,base,prefix=''){
 if(prefix.length===length)return [prefix]
 return seq(base).filter(i=>!prefix.includes(i)).flatMap(i=>codes(length,base,prefix+i))
}
// Generate a uniquely deducible puzzle by separating remaining candidate pairs.
function breaker(level,pick){
 const len=[0,3,4,4,5,5][level],base=[0,5,6,7,8,9][level]
 const pool=codes(len,base),secret=pool[pick(pool.length)],rows=[]
 let left=pool
 while(left.length>1){
  let best,score=Infinity
  for(let j=0;j<12;j++){
   let g=pool[pick(pool.length)]
   if(g===secret)continue
   let f=feedback(secret,g),rem=left.filter(c=>{let r=feedback(c,g);return f[0]===r[0]&&f[1]===r[1]})
   let rank=Math.abs(rem.length-left.length**.76*.55)
   if(rem.length<left.length&&rank<score){score=rank;best=[g,f,rem]}
  }
  if(!best)continue
  rows.push([best[0],...best[1]]);left=best[2]
 }
 return {secret,base,rows}
}
function mission(seed,deck,bank){
 if(!deck.length||deck.length>10||deck.some(([k,l])=>!Object.hasOwn(names,k)||!Number.isInteger(l)||l<1||l>5)||cost(deck)>100)throw Error('Invalid blueprint')
 let pick=rng(seed)
 let locks=deck.map(([k,l])=>{
  let data
  if(k==='bolt'){let group=bank[l-1];data=group[pick(group.length)]}
  if(k==='beam')data=laser(l,pick)
  if(k==='plates')data=panel(l,pick)
  if(k==='cipher')data=breaker(l,pick)
  if(k==='dual')data=[pick(630)/100,pick(630)/100]
  return {k,l,data}
 })
 return {version:2,seed,seconds:300,deck,locks,order:[...locks.map(x=>x.k),'vault'],keys:mix(seq(4),pick),zones:[24+pick(20),56+pick(20)]}
}
if(typeof module!=='undefined')Object.assign(module.exports,{standard,cost,trace,beamSolve,plateSolve,toggle,feedback,codes,mission})
