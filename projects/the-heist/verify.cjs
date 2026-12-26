const {design,turn,connected}=require('./dist/engine.js')
const assert=require('node:assert/strict')
for(let seed=0;seed<10000;seed++){
 let p=design(seed),[s,d,t]=p.clue
 assert.deepEqual(p.dial,[(s+d)/2,(s-d)/2,t-s])
 assert(connected(p.wires,p.wires))
 assert(!connected(p.wires,[[],[],[],[]]))
 assert(p.echo.length===6&&p.echo.every((v,i)=>v>=0&&v<6&&v!==p.echo[i-1]))
 let r=p.rings.slice()
 for(let i=0;i<3;i++)for(let j=0;j<5&&r[i]!==p.target[i];j++)turn(r,i)
 assert.deepEqual(r,p.target)
 assert.deepEqual(p.keys.slice().sort(),[0,1,2,3])
 assert(p.zones.every(v=>v>12&&v<88))
 assert.deepEqual(p,design(seed))
}
console.log('10000 deterministic vaults verified')
const lib=require('./dist/locks'),bank=require('./dist/stock')
assert.equal(lib.cost(lib.standard),100)
assert.throws(()=>lib.mission(1,[['bolt',5],['dual',5],['beam',5]],bank))
for(const [index,group] of bank.entries()){
 assert(group.length)
 for(let p of group){
  let path=lib.boltSearch(p)
  assert(path.length>=[3,5,7,10,14][index])
  for(let m of path){
   assert(lib.slides(p).some(x=>String(x)===String(m)))
   p=lib.shiftPiece(p,m)
  }
  assert.equal(p[0][0],16)
 }
}
for(let i=0;i<1000;i++){
 const l=i%5+1
 const p=lib.mission(i,[['beam',l],['plates',l]],bank)
 let [b,plate]=p.locks.map(k=>k.data)
 let solution=lib.beamSolve(b,b.map)
 assert(solution.length>=l+1)
 for(let j of solution)b.map[j]^=1
 assert(lib.trace(b,b.map).won)
 let flips=lib.plateSolve(plate.bits,plate.n)
 assert.equal(flips.length,[0,3,4,6,8,11][l])
 assert.equal(flips.reduce((v,j)=>lib.toggle(v,j,plate.n),plate.bits),0)
 if(i<100){
  let {secret,base,rows}=lib.mission(i,[['cipher',l]],bank).locks[0].data
  assert.deepEqual(lib.codes(secret.length,base).filter(s=>rows.every(([g,a,b])=>lib.feedback(s,g).join()===[a,b].join())),[secret])
 }
}
console.log('Verified all bolt boards, 1000 beams, 1000 plates and 100 unique codes across five levels')
