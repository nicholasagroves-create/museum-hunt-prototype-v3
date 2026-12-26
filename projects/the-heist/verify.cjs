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
