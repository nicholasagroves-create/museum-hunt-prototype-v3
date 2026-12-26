'use strict'
let draft=standard.map(row=>row.slice())
try{const saved=JSON.parse(localStorage.heistDeck);if(saved){mission(5,saved,boards);draft=saved}}catch{}
function builder(){
 view('<div>'+micro('Custom mission')+'<h2>Vault workshop</h2></div><div class="action row"><span id="funds"></span>'+btn('clear','Clear','text')+'</div><div class="rack action"></div><div class="row action"><select aria-label="Mechanism">'+Object.entries(names).map(([k,v])=>'<option value="'+k+'">'+v+'</option>').join('')+'</select>'+btn('add','+ Add','')+'</div><p class="small">Levels 1–5 cost 5, 10, 15, 25 or 40 credits. The final release is free.</p><div class="action">'+btn('launch','Start custom')+btn('back','Back','text')+'</div>')
 function paint(){
  const costNow=cost(draft)
  $('#funds').textContent=costNow+' / 100 credits'
  $('#launch').disabled=!draft.length
  $('#add').disabled=draft.length===10||costNow>95
  $('.rack').innerHTML=draft.map(([k,l],i)=>'<div class="slot"><span>'+names[k]+'<small>Level '+l+' · '+fees[l]+' cr</small></span><button aria-label="Lower level" '+(l===1?'disabled':'')+'>−</button><button aria-label="Raise level" '+(l===5||costNow-fees[l]+fees[l+1]>100?'disabled':'')+'>+</button><button aria-label="Move up" '+(!i?'disabled':'')+'>↑</button><button aria-label="Remove">×</button></div>').join('')||'<p>Add a lock to begin.</p>'
  all('.slot').forEach((row,i)=>row.querySelectorAll('button').forEach((el,j)=>el.onclick=()=>{
   if(j<2)draft[i][1]+=j?1:-1
   if(j===2)[draft[i-1],draft[i]]=[draft[i],draft[i-1]]
   if(j===3)draft.splice(i,1)
   paint()
  }))
 }
 $('#clear').onclick=()=>{draft=[];paint()}
 $('#add').onclick=()=>{draft.push([$('select').value,1]);paint();$('.rack').scrollTop=9999}
 $('#launch').onclick=()=>{
  try{localStorage.heistDeck=JSON.stringify(draft)}catch{}
  mode='Custom';deck=draft.map(row=>row.slice());start()
 }
 $('#back').onclick=home;paint()
}
function renderLock({k,l,data}){
 ;({beam:beamGame,plates:plateGame,bolt:boltGame,cipher:codeGame,dual:dualGame})[k](data,l)
 let footer=document.createElement('div');footer.className='row action aids'
 footer.innerHTML=btn('hint','Hint −15s','')+btn('skip','Skip −60s','')
 screenEl.append(footer)
 $('#hint').onclick=()=>{if(!locked&&hint){run.hints++;charge(15);hint();tick()}}
 let confirmUntil=0
 $('#skip').onclick=()=>{
  if(locked)return
  if(Date.now()>confirmUntil){
   confirmUntil=Date.now()+3000;$('#skip').textContent='Confirm?'
   notice('−60s and −$40,000',true)
   later(()=>$('#skip').textContent='Skip −60s',3010);return
  }
  run.skips++;run.skipped=stage;charge(60);pass()
 }
}
function panelHTML(k,tip,n,body,tail=''){
 view(title(names[k],tip)+'<div class="matrix '+k+'" style="--n:'+n+'">'+body+'</div>'+tail)
}
function flag(el){el.classList.add('marked');later(()=>el.classList.remove('marked'),3500)}
function beamGame(b){
 let map={...b.map}
 panelHTML('beam','Tap mirrors to light every gold stud and send the beam to the right arrow.',b.n,
 list(b.n*b.n,i=>i in map?'<button aria-label="Turn mirror" data-cell="'+i+'"><i></i>'+(b.targets.includes(i)?'<b></b>':'')+'</button>':'<span></span>')+
 '<svg viewBox="0 0 '+b.n+' '+b.n+'"><polyline/></svg><em style="top:'+100*(b.start+.5)/b.n+'%">▶</em><em class="exit" style="top:'+100*(b.end+.5)/b.n+'%">▶</em>',micro(''))
 const buttons=all('.matrix button')
 function draw(){
  let {path,hit,won}=trace(b,map)
  $('.beam polyline').setAttribute('points',path.map(([x,y])=>(x+.5)+','+(y+.5)).join(' '))
  buttons.forEach(el=>{
   let i=+el.dataset.cell
   el.classList.toggle('hit',hit.has(i))
   el.firstChild.style.transform='rotate('+(map[i]?45:-45)+'deg)'
  })
  $('section>.micro').textContent=b.targets.filter(i=>hit.has(i)).length+' / '+b.targets.length+' studs online'
  if(won)pass()
 }
 buttons.forEach(el=>el.onclick=()=>{if(!locked){map[el.dataset.cell]^=1;fx(680,.13);draw()}})
 hint=()=>flag($('[data-cell="'+beamSolve(b,map)[0]+'"]'))
 draw()
}
function plateGame({bits,n}){
 let initial=bits,steps=0
 panelHTML('plates','Turn every plate green. A tap flips its own light and its four direct neighbors.',n,list(n*n,i=>'<button aria-label="Plate '+(i+1)+'"><i></i></button>'),'<div class="row action"><span class="micro"></span>'+btn('reset','Reset','text')+'</div>')
 let els=all('.plates button')
 function paint(){
  els.forEach((e,i)=>e.classList.toggle('green',!(bits>>i&1)))
  $('.action .micro').textContent=steps+' flips · '+plateSolve(initial,n).length+' par'
  if(!bits)pass()
 }
 els.forEach((el,i)=>el.onclick=()=>{if(!locked){steps++;bits=toggle(bits,i,n);fx(bits>>i&1?190:550,.16);paint()}})
 $('#reset').onclick=()=>{if(!locked){bits=initial;steps=0;paint()}}
 hint=()=>flag(els[plateSolve(bits,n)[0]])
 paint()
}
function boltGame(initial){
 let pieces=initial,history=[],drag=null
 panelHTML('bolt','Drag each bar along its length. Slide the brass bolt to the right edge.',6,list(pieces.length,i=>'<button aria-label="Slide bar '+(i+1)+'"><i></i></button>')+'<em class="exit" style="top:41.67%">▶</em>','<div class="row action">'+btn('reset','Reset','text')+micro('')+btn('undo','Undo','text')+'</div>')
 let board=$('.matrix'),els=all('.matrix button')
 function paint(){
  pieces.forEach(([a,d,n],i)=>{
   Object.assign(els[i].style,{left:(a%6)*100/6+'%',top:Math.floor(a/6)*100/6+'%',width:(d===1?n:1)*100/6+'%',height:(d===6?n:1)*100/6+'%',transform:''})
   els[i].classList.toggle('vertical',d===6)
  })
  $('.row .micro').textContent=history.length+' moves'
  if(pieces[0][0]===16)pass()
 }
 els.forEach((el,i)=>{
  el.onpointerdown=e=>{
   if(locked||drag)return
   el.setPointerCapture(e.pointerId)
   const steps=[0,...slides(pieces).filter(m=>m[0]===i).map(m=>m[1])]
   drag={id:e.pointerId,axis:pieces[i][1]===1?'X':'Y',x:e.clientX,y:e.clientY,min:Math.min(...steps),max:Math.max(...steps),step:0}
   el.classList.add('moving')
  }
  el.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return
   let d=drag,w=board.clientWidth/6
   let v=Math.min(d.max,Math.max(d.min,(d.axis==='X'?e.clientX-d.x:e.clientY-d.y)/w))
   d.step=Math.round(v);el.style.transform='translate'+d.axis+'('+v*w+'px)'
  }
  el.onpointerup=el.onpointercancel=e=>{
   if(drag?.id!==e.pointerId)return
   if(drag.step&&e.type==='pointerup'){
    history.push(pieces);pieces=shiftPiece(pieces,[i,drag.step]);fx(140,.24,.3)
   }
   drag=null;el.classList.remove('moving');paint()
  }
 })
 $('#reset').onclick=()=>{if(!locked&&!drag){pieces=initial;history=[];paint()}}
 $('#undo').onclick=()=>{if(!locked&&!drag&&history.length){pieces=history.pop();paint()}}
 hint=()=>{
  let [i,m]=boltSearch(pieces)[0];flag(els[i])
  $('.row .micro').textContent=(pieces[i][1]===1?(m>0?'Right':'Left'):(m>0?'Down':'Up'))+' '+Math.abs(m)
 }
 paint()
}
function codeGame({secret,base,rows}){
 let input='',shown=0,guesses=[],fixed='',tries=0
 view(title(names.cipher,'No repeats. Exact = right spot. Shift = right digit in the wrong spot.')+
 '<div class="ledger action"><div>Probe <span>Exact</span><span>Shift</span></div><article></article></div>'+
 '<div class="slots digits"></div><div class="digitsPad action">'+list(base,i=>btn('num'+i,i,''))+btn('del','⌫','')+'</div>'+btn('submit','Submit · 3 left'))
 function reveal(){
  if(shown<secret.length-1)shown++
  fixed=secret.slice(0,shown);input=fixed
  draw()
 }
 function draw(){
  $('.ledger article').innerHTML=[...rows,...guesses].map(([g,a,b])=>'<div>'+g+'<span>'+a+'</span><span>'+b+'</span></div>').join('')
  $('.ledger article').scrollTop=9999
  $('.digits').innerHTML=list(secret.length,i=>'<b style="color:'+(i<shown?'var(--gold)':'var(--ice)')+'">'+(input[i]??'·')+'</b>')
  seq(base).forEach(i=>$('#num'+i).disabled=input.includes(i))
  $('#submit').disabled=input.length!==secret.length
  $('#submit').textContent='Submit · '+(3-tries)+' left'
 }
 seq(base).forEach(i=>$('#num'+i).onclick=()=>{if(!locked&&input.length<secret.length){input+=i;fx();draw()}})
 $('#del').onclick=()=>{if(!locked&&input.length>shown){input=input.slice(0,-1);draw()}}
 $('#submit').onclick=()=>{
  if(locked)return
  if(input===secret)return pass()
  guesses.push([input,...feedback(secret,input)])
  input=fixed;tries++;mistake('Rejected')
  if(tries===3){tries=0;reveal();if(shown===secret.length-1)$("#hint").disabled=true}
  draw()
 }
 hint=()=>{reveal();if(shown===secret.length-1)$('#hint').disabled=true}
 draw()
}
function dualGame(phases,l){
 let since=null,active=false,last=0,held=0,t=0,slow=false,assist=false,values=[80,20],grips=[null,null]
 view(title(names.dual,'Slide both brass grips to follow the green bands for 5 continuous seconds.')+
 '<div class="rails">'+list(2,i=>'<div class="rail"><div class="zone"></div><div class="grip">≡</div></div>')+'</div>'+
 '<div class="duration"><i></i></div><div class="row action"><b class="micro" id="sync">0.0 / 5.0 s</b>'+btn('solo','One finger','text')+'</div>')
 const rails=all('.rail'),zones=all('.zone'),handles=all('.grip'),tally=$('#sync'),bar=$('.duration i')
 function position(i,e){
  let rect=rails[i].getBoundingClientRect()
  values[i]=Math.max(0,Math.min(100,100*(e.clientY-rect.top)/rect.height))
  active=true
 }
 rails.forEach((el,i)=>{
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);grips[i]=e.pointerId;position(i,e)}
  el.onpointermove=e=>{if(grips[i]===e.pointerId)position(i,e)}
  el.onlostpointercapture=()=>grips[i]=null
 })
 $('#solo').onclick=()=>{
  if(locked||assist)return
  slow=!slow;held=0;since=null;$('#solo').textContent=slow?'Two thumbs':'One finger'
  $('section p').textContent=slow?'Alternate between grips. They stay where you leave them. Match both for 5 seconds.':'Track both green bands for 5 continuous seconds.'
 }
 hint=()=>{assist=true;$('#hint').disabled=true;$('#solo').disabled=true;$('section p').textContent='Right grip automated. Track the left band for 5 seconds.'}
 document.addEventListener('visibilitychange',()=>{since=null;held=0},{signal:visibility.signal})
 function frame(now){
  if(!tally.isConnected||locked)return
  let dt=Math.min(.1,(now-last)/1000);last=now
  if(active)t+=dt*(slow?.29:1)
  let ok=true
  for(let i=0;i<2;i++){
   let width=18-l*1.85+(slow?3:0)
   let center=50+27*Math.sin(phases[i]+t*(.56+.18*l+i*.21))+5*Math.sin(2.1*t+i)
   if(assist&&i===1)values[1]=center
   let aligned=Math.abs(values[i]-center)<=width
   if(!aligned)ok=false
   zones[i].style.top=center+'%';zones[i].style.height=width*2+'%'
   handles[i].style.top=values[i]+'%';handles[i].classList.toggle('matched',aligned)
  }
  if(active&&ok&&!document.hidden){
   since??=now
   const seconds=(now-since)/1000
   if(Math.floor(seconds)>Math.floor(held))fx(440+held*60,.16)
   held=seconds
  }else {held=0;since=null}
  tally.textContent=held.toFixed(1)+' / 5.0 s';bar.style.width=Math.min(100,held*20)+'%'
  if(held>=5)return pass()
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
