// Fixed 120 Hz replay. Only jump, release, duck and pause events cross the wire.
// The server derives the score independently and discards events after validation.
export function replay(ticks,events){
 if(!Number.isInteger(ticks)||ticks<1||ticks>432000||!Array.isArray(events)||events.length>12000)return null
 const {sin,max,min,abs}=Math
 let state='run',stage=0,score=0,rest=0,acorns=0,age=0,phase=0,land=0,x,y,vy,speed,ground,buffer,coyote,hold,duckTime,duckHeld
 const platforms=Array.from({length:10},(_,id)=>({id,gold:id%5===0,n:{}}))
 function clear(){hold=duckHeld=false;duckTime=buffer=0}
 function course(){
  clear();x=y=vy=coyote=0
  platforms.sort((a,b)=>a.id-b.id)
  platforms.forEach((p,i)=>place(p,platforms[i-1],i))
  ground=platforms[0]
 }
 function breathe(){stage++;rest=3.5;course()}
const mode=()=>stage%3
const pace=()=>[4.35,5.45,7.2][mode()]*(1+min(4,Math.floor(stage/3))*.064)
const velocity=()=>pace()*(1+.42*min(1,max(0,score-stage*500)/500))
const crouching=()=>!!ground&&(duckHeld||duckTime>0)
function place(p,prev,i){
 const rush=mode()===2
 const v=velocity(),initial=!prev
 const danger=!initial&&(rush||i%3===2||i%9===7)
 const air=rush?[0,1,0,0,1,1,0,1,0,1,1,0][(i-1)%12]===1:((i+1)%6===0||i%9===7)
 const gap=rush?0:i===1?v*.381:v*(.443+.125*(.5+.5*sin(i*3.78+stage)))
 const width=initial?v*1.54:rush?v*(1.34+.17*sin(i*2.23)-.31*((score%500)/500)):v*(danger?2.49:1.09+.12*sin(i*2.1))
 p.start=initial?-1:prev.end+gap
 p.end=initial?width:p.start+width
 p.y=initial||rush?0:.31*sin(i*1.61)
 p.i=i;p.spring=!rush&&i%9===3
 p.air=air;p.hazard=danger;p.hx=p.start+(rush?.49:.48)*width
 p.high=!initial&&(danger?!air:i%3===0||i%5===0)
 p.n.visible=!initial
 p.nx=danger?p.hx:p.high?prev.end+v*.33:p.start+v*.27
 p.ny=p.high?(danger?p.y:prev.y)+3.01:p.y+(air&&danger?.38:.81)
}
function step(dt){
 if(rest){
  rest=max(0,rest-dt)
  return
 }
 age+=dt;speed=velocity();duckTime=max(0,duckTime-dt)
 if(buffer>0&&(ground||coyote>0)){
  vy=8.75;ground=null;buffer=coyote=duckTime=0;duckHeld=false;
 }
 const previous=Math.floor(x);x+=speed*dt;phase+=speed*dt*3.65;buffer-=dt;coyote-=dt;land-=dt
 if(ground&&x>ground.end+.075){
  if(mode()===2)ground=platforms.find(p=>x>=p.start&&x<p.end)
  else{ground=null;coyote=.105}
 }
 if(ground?.spring&&ground.end-x<.68){
  ground=null;vy=10.46;coyote=0;buffer=0;
 }
 const old=y
 if(!ground){
  vy-=(hold&&vy>0?17:23)*dt;y+=vy*dt
  for(let p of platforms){
   if(vy<=0&&old>=p.y&&y<=p.y&&x>=p.start-.14&&x<p.end+.08){
    ground=p;y=p.y;vy=0;land=.155;break
   }
  }
 }
 for(const p of platforms){
  if(p.hazard&&abs(p.hx-x)<(mode()===2?.56:.54)&&(p.air?!crouching():y-p.y<.78)){
   return true
  }
  const reach=crouching()?.38:.84
  if(p.n.visible&&abs(p.nx-x)<(p.high?.476:.58)&&abs(y+reach-p.ny)<(p.high?.376:.78)){
   p.n.visible=false;acorns++;score+=p.gold?50:10;
  }
 }
 score+=Math.floor(x)-previous
 if(score>=(stage+1)*500){breathe();return}
 if(y< -4.14)return true
 if(platforms[0].end<x-13){
  const p=platforms.shift(),prev=platforms.at(-1)
  place(p,prev,prev.i+1);platforms.push(p)
 }
}
 course()
 let j=0
 for(let t=0;t<ticks;t++){
  while(j<events.length&&Math.floor(events[j]/8)===t){
   const e=events[j++]
   if(!Number.isInteger(e))return null
   switch(e%8){
    case 0:if(!rest){hold=true;buffer=.125}break
    case 1:hold=false;break
    case 2:if(!rest){hold=false;buffer=0;duckHeld=true;duckTime=.72}break
    case 3:duckHeld=false;break
    case 4:clear();break
    default:return null
   }
  }
  if(step(1/120))return t===ticks-1&&j===events.length?score:null
 }
 return null
}
