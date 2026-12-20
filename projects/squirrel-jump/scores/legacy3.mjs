// Browser and score verifier use the same 120 Hz simulation.
const {min,max,sin,abs,floor}=Math
const dt=1/120
export const smooth=u=>{u=min(1,max(0,u));return u*u*(3-2*u)}
export const pace=points=>5.1+3.5*Math.log1p(points/650)+points*.00033
// Integral of the slow-in, cruise, launch speed profile. Keep the track
// continuous across the three seconds, without awarding automatic points.
function travel(t){
 const a=min(t,.4),b=max(0,t-2.4)
 return .19*t+.81*(a-a*a/.8+b*b/1.2)
}
export class Run{
 constructor(parts,emit=()=>{}){
  this.parts=parts||Array.from({length:10},(_,id)=>({id,gold:id%5===0,n:{}}))
  this.emit=emit
  this.reset()
 }
 reset(){
  this.stage=this.score=this.acorns=this.x=this.y=this.phase=this.ticks=this.rest=0
  this.reason='';this.startX=0;this.startY=0;this.speed=pace(0)
  this.course()
 }
 get mode(){return this.stage%4}
 get ducking(){return !!this.ground&&(this.duckHeld||this.duckTime>0)}
 get pressure(){return 1-Math.exp(-this.score/3100)}
 clear(){this.duckHeld=this.hold=false;this.duckTime=this.buffer=0}
 input(code){
  if(this.rest)return
  switch(code){
   case 0:this.hold=true;this.buffer=.125;break
   case 1:this.hold=false;break
   case 2:if(this.mode!==3){this.hold=false;this.buffer=0;this.duckHeld=true;this.duckTime=.69}break
   case 3:this.duckHeld=false;break
   case 4:this.clear();break
  }
 }
 course(){
  this.clear()
  this.vy=this.age=this.coyote=this.land=this.flap=0
  this.parts.sort((a,b)=>a.id-b.id)
  this.parts.forEach((p,i)=>this.place(p,this.parts[i-1],i))
  this.ground=this.mode===3?null:this.parts[0]
 }
 place(p,prev,i){
  const rush=this.mode===2,flight=this.mode===3,v=pace(this.score),q=this.pressure
  p.i=i;p.mode=this.mode;p.flight=flight;p.spring=false;p.hazard=false;p.air=false;p.high=false
  p.n.visible=flight||i>0
  if(flight){
   const pitch=1.05-.29*q+.064*sin(i*2.33)
   p.hx=i?prev.hx+v*pitch:this.launch+v*1.32
   p.start=p.hx-.53;p.end=p.hx+.53
   p.y=1.65+(1.55+.47*q)*sin(i*1.54+this.stage*.97)
   p.room=1.48-.68*q
   p.nx=p.hx;p.ny=p.y+.25
  }else{
   const danger=i>0&&(rush||i%3===2||i%9===7||(this.stage>=4&&i%9===1))
   const gap=rush?0:i===1?v*.405:v*(.485+.115*(.5+.5*sin(i*3.78+this.stage))+.097*q)
   const width=i===0?v*(this.stage?1.13:1.46):rush?v*(1.18+.104*sin(i*2.23)-.29*q-.072*((this.score%500)/500)):v*(danger?2.22-.45*q:.985+.11*sin(i*2.1)-.182*q)
   p.start=i?prev.end+gap:this.startX-1.4
   p.end=i?p.start+width:this.launch+width
   p.y=!i||rush?0:.34*sin(i*1.61)
   p.spring=!rush&&i%9===3
   p.air=rush?[0,1,0,0,1,1,0,1,0,1,1,0][(i-1)%12]===1:((i+1)%6===0||i%9===7)
   p.hazard=danger;p.hx=p.start+(rush?.49:.48)*width
   p.high=i>0&&(danger?!p.air:i%3===0||i%5===0)
   p.nx=danger?p.hx:p.high?prev.end+v*.33:p.start+v*.27
   p.ny=p.high?(danger?p.y:prev.y)+3.01:p.y+(p.air&&danger?.38:.81)
  }
  this.emit('place',p)
 }
 get launch(){return this.startX+(this.stage?pace(this.scoreAtStart)*travel(3):0)}
 transition(){
  this.startX=this.x;this.startY=this.y;this.scoreAtStart=this.score
  this.stage++;this.rest=360;this.course();this.emit('stage')
 }
 glide(){
  this.rest--
  const t=(360-this.rest)*dt
  const old=this.x
  this.x=this.startX+pace(this.score)*travel(t)
  this.speed=(this.x-old)/dt
  this.phase+=(this.x-old)*3.65
  const from=this.startY
  if(this.mode===3){
   const leap=smooth((t-.32)/1.57)
   this.y=from*(1-smooth(t/.36))+1.7*leap+1.86*sin(Math.PI*leap)
  }else if(this.mode===0){
   const drop=smooth((t-.55)/1.83)
   this.y=(from+(2.55-from)*smooth(t/.65))*(1-drop)+1.45*sin(Math.PI*drop)
  }else this.y=from*(1-smooth(t/.67))
  if(this.rest===0){
   this.y=this.mode===3?1.7:0
   this.vy=this.mode===3?4.9:0
   this.emit('go')
  }
 }
 tick(){
  if(this.reason)return
  this.ticks++
  if(this.rest){this.glide();return}
  const flight=this.mode===3
  this.age+=dt;this.speed=pace(this.score);this.duckTime=max(0,this.duckTime-dt)
  if(flight){
   if(this.buffer>0){
    this.vy=6.18;this.buffer=0;this.flap=this.age;this.emit('flap')
   }
   this.vy=max(-10,this.vy-20.4*dt)
   this.y+=this.vy*dt
  }else if(this.buffer>0&&(this.ground||this.coyote>0)){
   this.vy=8.75;this.ground=null;this.buffer=this.coyote=this.duckTime=0;this.duckHeld=false;this.emit('jump')
  }
  const previous=floor(this.x)
  this.x+=this.speed*dt;this.phase+=this.speed*dt*3.65
  this.buffer-=dt;this.coyote-=dt;this.land-=dt
  if(!flight)this.run()
  else if(this.y< -2.96||this.y>6.4){this.reason=this.y<0?'Tap to stay aloft':'Let the bird glide';return}
  for(const p of this.parts){
   if(flight){
    if(abs(p.hx-this.x)<.67&&abs(this.y-p.y)>p.room){this.reason='Fly between the thorns';return}
   }else if(p.hazard&&abs(p.hx-this.x)<.56&&(p.air?!this.ducking:this.y-p.y<.78)){
    this.reason=p.air?'Duck under '+(this.mode===2?'teal gates':'owls'):'Jump over '+(this.mode===2?'orange barriers':'beetles')
    return
   }
   const reach=flight?.25:this.ducking?.38:.84
   if(p.n.visible&&abs(p.nx-this.x)<(p.high?.476:.58)&&abs(this.y+reach-p.ny)<(flight?.57:p.high?.376:.78)){
    p.n.visible=false;this.acorns++;this.score+=p.gold?50:10;this.emit('nut')
   }
  }
  this.score+=floor(this.x)-previous
  if(this.score>=(this.stage+1)*500){this.transition();return}
  if(this.y< -4.14){this.reason='Missed the branch';return}
  if(this.parts[0].end<this.x-13){
   const p=this.parts.shift(),prev=this.parts.at(-1)
   this.place(p,prev,prev.i+1);this.parts.push(p)
  }
 }
 run(){
  if(this.ground&&this.x>this.ground.end+.075){
   if(this.mode===2)this.ground=this.parts.find(p=>this.x>=p.start&&this.x<p.end)
   else{this.ground=null;this.coyote=.092-.043*this.pressure}
  }
  if(this.ground?.spring&&this.ground.end-this.x<.68){
   this.ground=null;this.vy=10.46;this.coyote=this.buffer=0;this.emit('spring')
  }
  if(this.ground)return
  const old=this.y
  this.vy-=(this.hold&&this.vy>0?17:23)*dt;this.y+=this.vy*dt
  for(const p of this.parts){
   if(this.vy<=0&&old>=p.y&&this.y<=p.y&&this.x>=p.start-.14&&this.x<p.end+.08){
    this.ground=p;this.y=p.y;this.vy=0;this.land=.155;this.emit('land');break
   }
  }
 }
}
export function replayCircuit(ticks,events){
 if(!Number.isInteger(ticks)||ticks<1||ticks>432000||!Array.isArray(events)||events.length>12000)return null
 const run=new Run()
 let j=0
 while(run.ticks<ticks&&!run.reason){
  while(j<events.length&&floor(events[j]/8)===run.ticks){
   const e=events[j++]
   if(!Number.isInteger(e)||e%8>4)return null
   run.input(e%8)
  }
  run.tick()
 }
 return run.reason&&run.ticks===ticks&&j===events.length?run.score:null
}
