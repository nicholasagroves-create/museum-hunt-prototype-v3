// Versioned, serializable challenge. All randomness lives here.
const rules={dial:2,grid:3,echo:2,rings:3,vault:4}
function design(seed,order=Object.keys(rules),budget=14){
 if(order.at(-1)!=='vault'||new Set(order).size!==order.length||order.some(k=>!rules[k])||order.reduce((a,k)=>a+rules[k],0)>budget)throw Error('Invalid vault')
 let s=seed>>>0
 function roll(n){s=(Math.imul(s,1664525)+1013904223)>>>0;return Math.floor(s*n/4294967296)}
 function shuffle(a){for(let i=a.length-1;i;i--){let j=roll(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
 const dial=shuffle([1,2,3,4,5,6,7,8,9,10,11]).slice(0,3)
 const [a,b,c]=dial
 // Partition a random Hamiltonian walk into four nontrivial wires.
 function walk(p){
  if(p.length===16)return p
  for(let n of shuffle(neighbors(p.at(-1))))if(!p.includes(n)){
   let result=walk([...p,n]);if(result)return result
  }
 }
 let wires
 do{
  let path=walk([roll(16)])
  wires=shuffle([3,4,4,5]).map(n=>path.splice(0,n))
 }while(wires.some(w=>neighbors(w[0]).includes(w.at(-1))))
 let echo=[]
 while(echo.length<6){let n=roll(6);if(n!==echo.at(-1))echo.push(n)}
 let target=shuffle([0,1,2,3,4,5]).slice(0,3)
 let rings=target.map(x=>(x+1+roll(5))%6)
 return {version:1,seed,order,budget,seconds:300,dial,clue:[a+b,a-b,a+b+c],wires,echo,target,rings,keys:shuffle([0,1,2,3]),zones:[25+roll(20),55+roll(20)]}
}
function neighbors(i){return [i-4,i+4,i-1,i+1].filter(j=>j>=0&&j<16&&(Math.abs(j-i)===4||Math.floor(j/4)===Math.floor(i/4)))}
function turn(r,i){r[i]=(r[i]+1)%6;if(i<2)r[i+1]=(r[i+1]+5)%6}
function linked(w,p){return p.length>1&&w.includes(p[0])&&w.includes(p.at(-1))&&p[0]!==p.at(-1)}
function connected(wires,paths){
 let cells=paths.flat()
 return cells.length===16&&new Set(cells).size===16&&paths.every((p,i)=>linked([wires[i][0],wires[i].at(-1)],p)&&p.every((n,j)=>!j||neighbors(n).includes(p[j-1])))
}
if(typeof module!=='undefined')module.exports={design,neighbors,turn,connected}
