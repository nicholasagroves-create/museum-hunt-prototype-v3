// Offline board construction. Verify distance to ANY open position after scrambling.
const {seq,rng,boltSearch}=require("./dist/locks.js"),pick=rng(497)
const banks=[[],[],[],[],[]],unique=new Set()
for(let t=0;t<30000&&banks.some(b=>b.length<32);t++){
 let p=[[16,1,2]],used=new Set([16,17])
 for(let j=0;j<55&&p.length<12;j++){
  let a=pick(36),d=pick(2)?6:1,n=2+pick(2)
  if((d===1?a%6:Math.floor(a/6))+n>6||d===1&&Math.floor(a/6)===2)continue
  let cells=seq(n).map(i=>a+d*i)
  if(cells.some(x=>used.has(x)))continue
  p.push([a,d,n]);cells.forEach(x=>used.add(x))
 }
 if(p.length<8)continue
 let output=boltSearch(p,true);if(!output)continue;let [q]=output
 if(q[0][0]>14)continue
 let sol=boltSearch(q),n=sol.length,idx=[3,5,7,10,14].filter(x=>n>=x).length-1
 if(idx<0||banks[idx].length>=32)continue
 let k=JSON.stringify(q);if(!unique.has(k)){unique.add(k);banks[idx].push(q)}
 if(t%50===0)console.error(t,banks.map(a=>a.length))
}
console.error(banks.map(a=>a.length))
require('fs').writeFileSync('dist/stock.js','const boards='+JSON.stringify(banks)+'\nif(typeof module!=="undefined")module.exports=boards\n')
