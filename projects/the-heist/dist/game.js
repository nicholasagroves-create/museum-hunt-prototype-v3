'use strict'
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)]
const screenEl=$('section'),clock=$('time'),statusEl=$('aside')
const list=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('')
const svg=body=>'<svg viewBox="0 0 300 300">'+body+'</svg>'
const gem='<svg viewBox="0 0 48 40" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 13 11 2H37L46 13 24 38Z M2 13H46M11 2 15 13 24 38 33 13 37 2M15 13 24 2 33 13"/></svg>'
const around=(n,body)=>list(n,i=>'<g transform="rotate('+i*360/n+' 150 150)">'+body(i)+'</g>')
const studs=n=>around(n,i=>'<circle cx="150" cy="13" r="5" fill="#060b0f"/><circle cx="150" cy="12" r="4" fill="url(#metal)"/><path d="M147 12h6" transform="rotate('+i*37+' 150 12)" stroke="#141a21"/>')
const ticks=(n,y)=>around(n,i=>'<path d="M150 '+y+'v'+(i%5?4:9)+'" stroke="'+(i%5?'#a2adb4':'#ffdc9a')+'"/>')
function vault(){
 return '<div class="face hero"><div class="rim treasure">'+gem+'</div><div class="door"><div class="core"></div><div class="band" style="inset:9%;background:var(--brass)"><div class="core"></div></div><div class="band" style="inset:15%"><div class="core" style="inset:7%"></div></div>'+
 svg(studs(16)+ticks(120,32)+around(8,i=>'<g class="bolt"><rect x="137" y="19" width="26" height="54" rx="5" fill="#03080b" stroke="#48535c"/><rect x="140" y="21" width="20" height="47" rx="3" fill="url(#metal)"/><path d="M141 34h18M141 38h18" stroke="#151c22" stroke-width="2"/><rect x="144" y="25" width="12" height="4" rx="2" fill="#7bffe2" style="filter:drop-shadow(0 0 3px cyan)"/></g>'))+
 '<div class="wheel">'+svg(around(6,i=>'<rect x="137" y="34" width="26" height="118" rx="9" fill="url(#metal)" stroke="#141820" stroke-width="3"/><rect x="144" y="47" width="12" height="91" rx="4" fill="url(#gold)"/>')+'<circle cx="150" cy="150" r="115" fill="none" stroke="#080a0e" stroke-width="29"/><circle cx="150" cy="150" r="115" fill="none" stroke="url(#gold)" stroke-width="23"/><circle cx="150" cy="150" r="115" fill="none" stroke="#fbe1aa" stroke-width="2"/>'+around(6,i=>'<circle cx="150" cy="35" r="10" fill="url(#metal)" stroke="#392418"/>'))+'<div class="hub"><div class="core">'+gem+'</div></div></div></div></div>'
}
let audio,muted=false
function fx(freq=520,d=.065,noise=.14){
 if(!audio||muted)return
 let buf=audio.createBuffer(1,Math.ceil(audio.sampleRate*d),audio.sampleRate),a=buf.getChannelData(0)
 for(let i=0;i<a.length;i++){
  let t=i/audio.sampleRate,k=i/a.length
  a[i]=Math.exp(-6*k)*(.29*Math.sin(6.28*freq*t*(1-.14*k))+.09*Math.sin(15*freq*t)+noise*(Math.random()*2-1))
 }
 let src=audio.createBufferSource();src.buffer=buf;src.connect(audio.destination);src.start()
}
function soundIcon(){
 $('#sound').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 9H7L12 5V19L7 15H3Z M16 8'+(muted?'L23 16M23 8L16 16':'Q20 12 16 16M19 5Q26 12 19 19')+'"/></svg>'
}
$('#sound').onclick=()=>{muted=!muted;soundIcon();fx()}
soundIcon()
$('#brand').innerHTML=gem+' CURIOSITY WORKS'
const btn=(id,label,cls='primary')=>'<button id="'+id+'" class="'+cls+'">'+label+'</button>'
const micro=t=>'<div class="micro">'+t+'</div>'
const title=(t,p)=>'<div>'+micro('Lock '+pad(stage+1)+' / '+pad(plan.order.length)+(plan.locks?.[stage]?'  ·  Level '+plan.locks[stage].l:''))+'<h2>'+t+'</h2></div><p>'+p+'</p>'
const pad=n=>String(n).padStart(2,'0'),format=n=>pad(Math.floor(n/60))+':'+pad(n%60)
let visibility=new AbortController()
let plan,stage,deadline,run,locked=true,epoch=0,msg,endAt
function later(fn,ms){let e=epoch;setTimeout(()=>{if(epoch===e)fn()},ms)}
function view(html){
 if(epoch){visibility.abort();visibility=new AbortController()}
 epoch++;clearTimeout(msg);statusEl.className=''
 screenEl.innerHTML=html;screenEl.className='';void screenEl.offsetWidth;screenEl.className='enter'
}
function notice(t,bad=false,ms=1100){
 clearTimeout(msg);statusEl.innerText=t;statusEl.className='on'+(bad?' bad':'')
 msg=setTimeout(()=>statusEl.className='',ms)
}
let mode='Onyx',deck=standard,hint,streak=0
function mistake(t){
 run.mistakes++;fx(106,.36,.2)
 if(plan.version===1)return notice(t,true)
 charge(5);streak++
 if(streak===3){
  streak=0;screenEl.inert=true
  const until=Date.now()+10000
  function countdown(){
   const left=Math.ceil((until-Date.now())/1000)
   if(left<=0){screenEl.inert=false;statusEl.className='';return}
   notice('Lockdown · '+left+'s',true,1200);later(countdown,250)
  }
  countdown()
 }else notice(t+' · −5s',true)
}
function charge(s){run.penalty+=s;deadline-=s*1000}
function start(){
 $('#brand').innerHTML=gem+' THE HEIST'
 try{audio??=new AudioContext();audio.resume()}catch{}
 try{document.documentElement.requestFullscreen?.().catch(()=>{})}catch{}
 fx(92,.6,.3)
 const seed=crypto.getRandomValues(new Uint32Array(1))[0]
 plan=mode==='Training'?design(seed):mission(seed,deck,boards)
 stage=0;run={seed:plan.seed,mode,deck:plan.deck,version:plan.version,hints:0,skips:0,penalty:0,started:Date.now(),mistakes:0,splits:[]}
 deadline=run.started+plan.seconds*1000;show();tick()
}
function tick(){
 if(!deadline)return
 let n=Math.max(0,Math.ceil((deadline-Date.now())/1000))
 if(clock.textContent!==format(n)&&n<=10)fx(830,.13,0)
 clock.textContent=format(n);clock.className=n<=30?'low':''
 if(!n)finish(false)
}
setInterval(tick,100)
function show(){
 locked=false;hint=null;streak=0;screenEl.inert=false
 $('#track').innerHTML=list(plan.order.length,i=>'<i class="'+(i<stage?'past':i===stage?'now':'')+'"></i>')
 if(plan.locks?.[stage])return renderLock(plan.locks[stage])
 ;({dial,grid,echo,rings,vault:finale})[plan.order[stage]]()
}
function pass(){
 if(locked)return
 if(Date.now()>=deadline)return finish(false)
 locked=true;run.splits.push(Date.now()-run.started)
 fx(165,.35,.33);later(()=>fx(940,.33,.02),140)
 all('#track i')[stage].className='past'
 if(stage===plan.order.length-1){
  endAt=Date.now();deadline=0
  $('.face').classList.add('open')
  $('section p').textContent='All locks released.'
  $('section>.micro').textContent='Black diamond secured'
  for(let i=0;i<8;i++)later(()=>fx(95+20*i,.16,.45),350+i*65)
  later(()=>fx(72,1.6,.32),425);later(()=>fx(350,1.5,.04),1410)
  later(()=>finish(true),3000);return
 }
 notice('Lock '+pad(stage+1)+(run.skipped===stage?' bypassed':' released'),false,850)
 later(()=>{stage++;show()},900)
}
function finish(won){
 locked=true;deadline=0;screenEl.inert=false
 let elapsed=won?endAt-run.started:Math.min(Date.now()-run.started,300000)
 let scoreTime=elapsed+1000*run.penalty
 let perfect=won&&plan.version===2&&!run.mistakes&&!run.hints&&!run.skips
 let loot=won?Math.max(10000,100000+Math.floor((300000-scoreTime)/1000)*500-run.mistakes*2500-run.skips*40000+(perfect?25000:0)):0
 Object.assign(run,{won,elapsed,scoreTime,loot})
 let best
 try{
  let history=JSON.parse(localStorage.heistRuns||'[]');history.unshift(run)
  best=Math.min(...history.filter(x=>x.won&&(x.mode||'Training')===mode&&JSON.stringify(x.deck)===JSON.stringify(run.deck)&&!x.skips).map(x=>x.scoreTime??x.elapsed))
  localStorage.heistRuns=JSON.stringify(history.slice(0,100))
 }catch{}
 view(micro(mode+' · '+(won?'Diamond secured':'Alarm triggered'))+'<h2>'+(perfect?'Perfect heist':won?'Vault open':'Time expired')+'</h2><div class="face result"><div class="rim '+(won?'treasure':'')+'">'+(won?gem:'<div class="core">'+micro(stage+' / '+plan.order.length+' cleared')+'</div>')+'</div></div><div class="stats">'+['Run time','Errors','Loot'].map((s,i)=>'<div class="sub">'+s+'<strong>'+[format(Math.floor(elapsed/1000)),run.mistakes,'$'+loot.toLocaleString('en-US')][i]+'</strong></div>').join('')+'</div><p>'+(perfect?'Flawless bonus +$25,000':run.penalty+'s penalties · '+run.hints+' hints · '+run.skips+' skips')+'</p>'+micro(isFinite(best)?'Best incl. penalties · '+format(Math.floor(best/1000)):'No ranked time')+'<div class="action">'+btn('again','New vault ↻')+btn('home','Mission select','text')+'</div>')
 $('#again').onclick=start;$('#home').onclick=home
}
function home(){
 locked=true;deadline=0;clock.textContent='';$('#track').innerHTML=''
 $('#brand').innerHTML=gem+' CURIOSITY WORKS'
 view('<div><h1><small>THE</small>HEIST</h1><div class="micro line">Operation Onyx</div></div>'+vault()+'<div>'+micro('100 credits · Five minutes')+'<p style="margin-top:6px">Five new locks. One final release.</p></div><div class="action">'+btn('start','Start Onyx  ›')+'<div class="row menu">'+btn('training','Training','')+btn('build','Build vault','')+'</div></div>')
 $('#start').onclick=()=>{mode='Onyx';deck=standard;start()}
 $('#training').onclick=()=>{mode='Training';start()}
 $('#build').onclick=builder
}
home()
function dial(){
 let [sum,d,total]=plan.clue,value=0,rotation=0,entry=[]
 view(title('Combination','A + B = '+sum+' &nbsp;·&nbsp; A is '+Math.abs(d)+(d>0?' above':' below')+' B.<br>All three add up to '+total+'.')+
 '<div class="slots"><b>A</b><b>B</b><b>C</b></div><div class="face dial"><div class="rim"><div class="core"></div>'+svg(studs(12))+
 '<div class="rotor"><div class="core"></div>'+svg(ticks(60,10)+around(12,i=>'<text x="150" y="43" font-size="21" fill="#f6e7ca" font-family="monospace" text-anchor="middle">'+i+'</text>'))+'</div><div class="hub read"><div class="core"><b>00</b></div></div>'+svg('<path d="M139 13h22l-11 20z" fill="#ffca74"/>')+'</div></div>'+
 '<div class="sub">Drag dial or use − / +</div><div class="action"><div class="row adjust">'+btn('minus','−','')+btn('set','Set A')+btn('plus','+','')+'</div>'+btn('undo','↶  Undo digit','text')+'</div>')
 function update(){
  all('.slots b').forEach((el,i)=>{el.textContent=entry[i]??'ABC'[i];el.className=i===entry.length?'active':''})
  $('#set').textContent='Set '+'ABC'[entry.length]
  $('#undo').disabled=!entry.length;$('#undo').style.opacity=entry.length?1:.4
 }
 function move(n){
  if(locked||!n)return
  rotation+=n;value=(rotation%12+12)%12
  $('.rotor').style.transform='rotate('+(-30*rotation)+'deg)'
  $('.read b').textContent=pad(value);fx(490,.06,.55)
 }
 $('#minus').onclick=()=>move(-1);$('#plus').onclick=()=>move(1)
 $('#undo').onclick=()=>{if(!locked){entry.pop();update();fx()}}
 $('#set').onclick=()=>{
  if(locked)return
  fx(215,.17,.25);entry.push(value);update()
  if(entry.length===3){
   $('#set').textContent='Set'
   if(entry.join()===plan.dial.join())pass()
   else{mistake('Combination rejected');entry=[];update()}
  }
 }
 update()
 let face=$('.dial'),last,carry
 function angle(e){let r=face.getBoundingClientRect();return Math.atan2(e.clientY-r.top-r.height/2,e.clientX-r.left-r.width/2)*180/Math.PI}
 face.onpointerdown=e=>{face.setPointerCapture(e.pointerId);last=angle(e);carry=0}
 face.onpointermove=e=>{
  if(!face.hasPointerCapture(e.pointerId))return
  let a=angle(e);carry+=(a-last+540)%360-180;last=a
  let n=Math.round(carry/30);carry-=30*n;move(-n)
 }
}
const colors=['#68ffe3','#ffb45b','#f990bf','#89b6ff','#c79cff','#f7eb73']
const symbols=['◆','▲','●','✚','★','☾']
function grid(){
 let ends=plan.wires.map(p=>[p[0],p.at(-1)]),paths=[[],[],[],[]],active=-1
 view(title('Circuit board','Join matching symbols with paths that fill every cell. No crossings or diagonals.')+
 '<div class="board face">'+list(16,n=>{
  let i=ends.findIndex(p=>p.includes(n))
  return '<div class="node">'+(i<0?'':'<span style="color:'+colors[i]+'">'+symbols[i]+'</span>')+'</div>'
 })+svg('')+'</div>'+micro('Drag from a symbol')+'<div class="action row">'+btn('reset','Clear','')+btn('check','Test')+'</div>')
 let board=$('.board')
 function draw(){
  $('.board svg').innerHTML=paths.map((p,i)=>'<polyline points="'+p.map(n=>(n%4*75+37.5)+','+(Math.floor(n/4)*75+37.5)).join(' ')+'" stroke="'+colors[i]+'" stroke-width="11" fill="none" stroke-linecap="round" stroke-linejoin="round" style="filter:drop-shadow(0 0 4px '+colors[i]+')"/>').join('')
  $('section>.micro').textContent=paths.filter((p,i)=>linked(ends[i],p)).length+' / 4 linked · '+paths.flat().length+' / 16 cells'
 }
 function visit(n,first){
  if(locked||n<0)return
  let i=ends.findIndex(w=>w.includes(n)),owner=paths.findIndex(p=>p.includes(n))
  if(first&&i>=0){active=i;paths[i]=[n]}
  else if(first&&owner>=0){active=owner;paths[owner].length=paths[owner].indexOf(n)+1}
  else{
   let p=paths[active];if(!p||!neighbors(p.at(-1)).includes(n))return
   if(p.at(-2)===n)p.pop()
   else if(owner<0&&(i<0||i===active)&&!linked(ends[active],p))p.push(n)
   else return
  }
  fx(335+active*110);draw()
 }
 function cell(e){let r=board.getBoundingClientRect(),x=Math.floor(4*(e.clientX-r.left-5)/(r.width-10)),y=Math.floor(4*(e.clientY-r.top-5)/(r.height-10));return x<0||x>3||y<0||y>3?-1:y*4+x}
 board.onpointerdown=e=>{board.setPointerCapture(e.pointerId);active=-1;visit(cell(e),true)}
 board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId)){for(let point of e.getCoalescedEvents?.()||[])visit(cell(point),false);visit(cell(e),false)}}
 $('#reset').onclick=()=>{if(!locked){paths=ends.map(()=>[]);draw();fx()}}
 $('#check').onclick=()=>{if(!locked)connected(plan.wires,paths)?pass():mistake('Link all pairs · Fill every cell')}
}
function echo(){
 let round=0,pos=0,busy=false,seq
 view(title('Pulse memory','Watch the lights, then repeat the pattern. Each round adds a pulse.')+
 '<div class="echo">'+list(6,i=>'<button style="--c:'+colors[i]+'">'+symbols[i]+'</button>')+'</div>'+micro('Round 1 / 3')+btn('play','Play sequence'))
 let buttons=all('.echo button')
 function flash(i){
  let el=buttons[i];el.classList.add('flash');fx(260+i*97,.29,.025)
  clearTimeout(el.off);el.off=setTimeout(()=>el.classList.remove('flash'),285)
 }
 function play(){
  if(busy||locked)return
  busy=true;pos=0;seq=plan.echo.slice(0,4+round)
  $('#play').textContent='Watch';$('#play').disabled=true
  $('section>.micro').textContent='Round '+(round+1)+' / 3'
  seq.forEach((v,i)=>later(()=>flash(v),350+i*565))
  later(()=>{busy=false;$('#play').textContent='Replay';$('#play').disabled=false;progress()},seq.length*565+270)
 }
 function progress(){$('section>.micro').textContent='Your turn · '+pos+' / '+seq.length}
 $('#play').onclick=play
 buttons.forEach((el,i)=>el.onclick=()=>{
  if(locked||busy||!seq)return
  flash(i)
  if(seq[pos]!==i){mistake('Miss · Watch again',true);busy=true;later(()=>{busy=false;play()},1100);return}
  pos++;progress()
  if(pos===seq.length){
   if(++round===3)return pass()
   busy=true;notice('Pattern matched',false,750);later(()=>{busy=false;play()},900)
  }
 })
}
function rings(){
 let r=plan.rings.slice(),angles=r.slice()
 view(title('Cipher rings','Match the top window from outside in. Each turn moves the next inner ring back.')+
 '<div class="slots">'+plan.target.map(v=>'<b>'+symbols[v]+'</b>').join('')+'</div><div class="face">'+list(3,i=>'<div class="ring">'+svg(around(6,j=>'<text x="150" y="'+[32,46,77][i]+'" text-anchor="middle" font-size="'+[25,35,55][i]+'">'+symbols[j]+'</text>'))+'</div>')+'<div class="hub" style="inset:44%"></div><div class="pointer"></div></div>'+micro('Turn a ring')+'<div class="row action">'+['Outer','Middle','Inner'].map((v,i)=>btn('r'+i,v,'')).join('')+'</div>')
 let els=all('.ring')
 function paint(){
  els.forEach((e,i)=>{e.style.transform='rotate('+(-60*angles[i])+'deg)';all('.slots b')[i].style.color=(r[i]%6+6)%6===plan.target[i]?'var(--ice)':'var(--gold)'})
 }
 function spin(i){
  if(locked)return
  fx(176,.23,.32);turn(r,i);angles[i]++;if(i<2)angles[i+1]--;paint()
  if(r.every((n,j)=>(n%6+6)%6===plan.target[j]))pass()
 }
 els.forEach((e,i)=>e.onclick=$('#r'+i).onclick=()=>spin(i));paint()
}
function finale(){
 let pos=0,phase=0,startTime,position
 view(title('Vault release','Tap the seals in ascending order, from I to IV.')+vault()+
 '<div class="action row keys">'+plan.keys.map((k,i)=>btn('key'+i,['I','II','III','IV'][k],'')).join('')+'</div>'+micro('Phase 1 / 3 · Arm seals'))
 all('.keys button').forEach((b,i)=>{
  b.style.setProperty('--c','var(--ice)')
  b.onclick=()=>{
   if(locked||phase)return
   if(plan.keys[i]!==pos){mistake('Seals reset');pos=0;all('.keys button').forEach(x=>x.className='');return}
   b.className='flash';pos++;fx(280+pos*80,.22)
   if(pos===4){phase=1;later(sync,400)}
  }
 })
 function sync(){
  $('section p').textContent='Stop the needle inside the green zone twice to release the bolts.'
  $('section h2').textContent='Bolt timing'
  $('.keys').outerHTML='<div class="action meter"><i></i><b></b></div>'
  $('section>.micro').outerHTML=btn('stop','Stop  ·  1 / 2')
  startTime=performance.now()
  function sweep(){
   if(locked||phase>2||!$('.meter'))return
   position=50-48*Math.cos((performance.now()-startTime)/(phase===1?510:410))
   $('.meter b').style.left=position+'%';$('.meter i').style.left=plan.zones[phase-1]-10+'%'
   requestAnimationFrame(sweep)
  }
  sweep()
  $('#stop').onclick=()=>{
   if(locked||phase>2)return
   if(Math.abs(position-plan.zones[phase-1])>10)return mistake('Outside zone · Retry')
   fx(126,.45,.4);phase++
   if(phase===2){$('#stop').textContent='Stop  ·  2 / 2';startTime=performance.now();position=2;$('.wheel').style.transform='rotate(60deg)'}
   else release()
  }
 }
 function release(){
  $('section p').textContent='Bolts aligned. Hold the brass control to turn the wheel.'
  $('.meter').outerHTML=micro('Phase 3 / 3 · Ready')
  $('section h2').textContent='Final turn'
  $('#stop').outerHTML=btn('hold','Hold to open')
  let b=$('#hold'),timer
  function hold(){
   if(locked||timer)return
   $('.wheel').style.transform='rotate(240deg)';fx(65,1,.23)
   b.textContent='Turning…'
   timer=setTimeout(()=>{if(!b.isConnected)return;b.textContent='Unlocked';$('.wheel').style.transform='';pass()},950)
  }
  function cancel(){if(locked)return;clearTimeout(timer);timer=null;$('.wheel').style.transform='rotate(60deg)';b.textContent='Hold to open'}
  b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);hold()}
  b.onpointerup=b.onpointercancel=cancel
  b.onkeydown=e=>{if(['Enter',' '].includes(e.key))hold()};b.onkeyup=cancel
  b.oncontextmenu=e=>e.preventDefault()
 }
}
