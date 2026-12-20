const endpoint='https://curiosity-squirrel-scores.onrender.com'
const $=id=>document.getElementById(id)
const dateFormat=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'})
export const today=()=>dateFormat.format(new Date())
let pending=null,request=0,warmed=0
export function warm(){
 if(Date.now()-warmed<600000)return
 warmed=Date.now()
 fetch(endpoint+'/health',{cache:'no-store',credentials:'omit'}).catch(()=>{})
}
function player(){
 let key=localStorage.getItem('sj-player-v1')
 if(!key){
  key=Array.from(crypto.getRandomValues(new Uint8Array(32)),b=>b.toString(16).padStart(2,'0')).join('')
  localStorage.setItem('sj-player-v1',key)
 }
 return key
}
export function finish(run){
 pending=run;request++
 $('enter').hidden=!run
 $('post').disabled=false;$('post').textContent='Post score'
 $('feedback').textContent='Optional · Nickname and score will be public'
 try{$('nickname').value=localStorage.getItem('sj-nickname')||''}catch{}
}
function draw(data){
 const rows=$('standings')
 rows.replaceChildren()
 const label=data.changed===true?'Score posted!':data.changed===false?'Your higher or equal score stays.':''
 $('summary').textContent=[label,data.me?'You’re #'+data.me.rank+' of '+data.total:data.total?data.total+' playing today':'Be the first to post a score.'].filter(Boolean).join('  ·  ')
 const list=data.rows.slice()
 if(data.me?.rank>100)list.push(data.me)
 for(const r of list){
  const row=document.createElement('li')
  if(r.mine)row.className='mine'
  const name=document.createElement('span'),points=document.createElement('strong')
  name.textContent=r.name+(r.mine?' · You':'')
  points.textContent=r.score.toLocaleString('en-US')
  row.append('#'+r.rank,name,points);rows.append(row)
 }
 rows.scrollTop=0
}
async function board(submit=false){
 const seq=++request,run=submit?pending:null
 if(submit&&!run)return
 const status=submit?$('feedback'):$('summary')
 if(submit){$('post').disabled=true;$('nickname').blur()}
 else{$('board').hidden=false;$('standings').replaceChildren()}
 status.textContent=submit?'Checking your run…':'Loading today’s scores…'
 const slow=setTimeout(()=>{if(seq===request)status.textContent='Waking up the leaderboard…'},3000)
 try{
  let token
  try{token=navigator.locks?await navigator.locks.request('sj-player',player):player()}
  catch{throw Error('Allow site storage to use the leaderboard.')}
  const name=$('nickname').value.trim()
  const res=await fetch(endpoint+'/daily',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(submit?{token,name,run}:{token}),signal:AbortSignal.timeout(80000)})
  const data=await res.json()
  if(seq!==request)return
  if(!res.ok){status.textContent=data.error||'Please try again.';return}
  if(submit){
   try{localStorage.setItem('sj-nickname',data.me.name)}catch{}
   $('post').textContent='Posted ✓'
   pending=null
   status.textContent='Today’s best · '+data.me.name+' · '+data.me.score+' pts'
  }
  $('board').hidden=false;draw(data)
 }catch(e){
  if(seq===request)status.textContent=e.message.startsWith('Allow site')?e.message:'Can’t reach the board. Check your connection and retry.'
 }finally{
  clearTimeout(slow)
  if(submit&&seq===request)$('post').disabled=!pending
 }
}
$('enter').onsubmit=e=>{e.preventDefault();board(true)}
$('leaders').onclick=()=>board()
$('refresh').onclick=()=>board()
$('closeBoard').onclick=()=>{request++;$('board').hidden=true}
