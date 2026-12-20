// Browser and score verifier use the same 120 Hz simulation.
const {min,max,sin,abs,floor}=Math
const dt=1/120
export const smooth=u=>{u=min(1,max(0,u));return u*u*(3-2*u)}
export const STAGE=750,SECTION=250,LAP=9*STAGE+5*SECTION
export const startOf=stage=>floor(stage/10)*LAP+(stage%10)*STAGE
export const pace=points=>{
 const distance=points*5000/LAP
 return 5.1+3.5*Math.log1p(distance/650)+distance*.00033
}
const handoff=168
// Continuous forward movement, easing to 62% speed and back.
function travel(t){
 return .81*t+.19*Math.sin(2*Math.PI*t)/(2*Math.PI)
}
// Vines move on the same clock as the player, including during replays.
const radius=5.65,amplitude=.84,spacing=12,sweep=.68
const offset=radius*sin(amplitude),height=radius*(1-Math.cos(amplitude))
export class Run{
 constructor(parts,emit=()=>{}){
  this.parts=parts||Array.from({length:10},(_,id)=>({id,gold:id%5===0,n:{}}))
  this.emit=emit
  this.reset()
 }
 reset(practice=-1){
  this.stage=this.score=this.acorns=this.x=this.y=this.phase=this.ticks=this.rest=0
  this.reason='';this.startX=0;this.startY=0;this.speed=pace(0)
  this.practice=practice
  this.section=0
  this.stage=max(0,practice)
  this.score=this.scoreAtStart=startOf(this.stage)
  if(practice>=0)this.rest=handoff
  this.duration=this.rest/120;this.previous=-1
  this.course()
 }
 get level(){return this.stage%10}
 get mode(){return this.level===9?[2,4,5,7,3][this.section]:this.level}
 get special(){return this.mode>=4&&this.mode<=7}
 get span(){return this.level===9?SECTION:STAGE}
 get target(){return startOf(this.stage)+this.span*(1+this.section)}
 get swing(){return this.mode===7&&this.anchor!=null}
 get beat(){return this.vineTick/this.period}
 get releaseOpen(){return this.swing&&!this.rest&&this.beat>=.30&&this.beat<=sweep}
 vineTip(p){
  const phase=this.lastHook+this.beat-p.i
  const angle=-amplitude*Math.cos(Math.PI*(phase>sweep&&phase<=.72?sweep:phase)/sweep)
  return {x:p.hx+radius*sin(angle),y:radius*(1-Math.cos(angle)),angle}
 }
 get ducking(){return !!this.ground&&(this.duckHeld||this.duckTime>0)}
 get pressure(){return 1-Math.exp(-this.score/4960)}
 clear(){this.duckHeld=this.hold=false;this.duckTime=this.buffer=0}
 input(code){
  if(this.rest||this.reason)return
  if(this.special){
   if(code===4){this.clear();return}
   if(this.mode===7){
    // A short grace period on either side of the lit window.
    if(code===0&&this.swing){
     if(this.beat<.23){this.reason='Too early';return}
     this.depart={x:this.x,y:this.y,beat:this.beat}
     this.anchor=null;this.emit('jump')
    }
   }else if(this.mode===6){
    if(code===0)this.buffer=.13
    if(code>=5)this.lane=code-6
   }else if(code===0){
    this.lane=-this.lane;this.emit('switch')
   }else if(code===2&&this.mode===4)this.buffer=.12
   return
  }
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
  this.anchor=null;this.lastHook=-1;this.vineTick=0
  this.period=max(112,Math.round(204*pace(startOf(7))/pace(this.score)))
  this.side=this.lane=this.mode===6?0:-1
  this.vy=this.age=this.coyote=this.land=this.flap=0
  this.parts.sort((a,b)=>a.id-b.id)
  this.parts.forEach((p,i)=>this.place(p,this.parts[i-1],i))
  this.ground=this.mode===3||this.special?null:this.parts[0]
  if(this.mode===7){this.anchor=this.parts[0];this.lastHook=0}
 }
 place(p,prev,i){
  const rush=this.mode===2,flight=this.mode===3,v=pace(this.score),q=this.pressure
  p.i=i;p.mode=this.mode;p.flight=flight;p.spring=false;p.hazard=false;p.air=false;p.high=false
  p.n.visible=flight||i>0||this.special
  if(this.special){
   const m=this.mode,river=m===6,vine=m===7
   const jump=m===4&&i%6===3||river&&i%4===2
   const interval=jump||i&&prev?.jump?1.12:river?1.02-.24*q:m===5?.91-.31*q:.84-.32*q
   p.hx=vine?this.launch+offset+spacing*i:i?prev.hx+v*(interval+.055*sin(i*2.2)):this.launch+v*1.55
   p.start=p.hx-.55;p.end=p.hx+.55;p.jump=jump;p.ramp=m===4&&i%12===9
   p.safe=river?[1,0,-1,-1,0,1,1,0,-1,0][i%10]:[1,-1,1,1,-1,1,-1,-1,1,-1,-1,1][i%12]
   p.y=0;p.nx=p.hx;p.ny=vine?.83:jump?2.15:.78
   p.hazard=!vine
   this.emit('place',p);return
  }
  if(flight){
   const pitch=1.05-.29*q+.064*sin(i*2.33)
   p.hx=i?prev.hx+v*pitch:this.launch+v*1.48
   p.start=p.hx-.53;p.end=p.hx+.53
   p.y=1.65+(1.55+.47*q)*sin(i*1.54+this.stage*.97)
   p.room=1.48-.68*q
   p.nx=p.hx;p.ny=p.y+.25
  }else{
   const danger=i>0&&(this.mode===8||rush||i%3===2||i%9===7||(this.stage>=4&&i%9===1))
   const gap=rush?0:i===1?v*.405:v*(.485+.115*(.5+.5*sin(i*3.78+this.stage))+.097*q)
   const width=i===0?v*(this.stage?1.42:1.46):rush?v*(1.18+.104*sin(i*2.23)-.29*q-.072*((this.score%this.span)/this.span)):v*(danger?2.22-.45*q:.985+.11*sin(i*2.1)-.182*q)
   p.start=i?prev.end+gap:this.startX-1.4
   p.end=i?p.start+width:this.launch+width
   p.y=!i||rush?0:.34*sin(i*1.61)
   p.spring=!rush&&i%9===3
   p.air=this.mode===8?i%3!==0:rush?[0,1,0,0,1,1,0,1,0,1,1,0][(i-1)%12]===1:((i+1)%6===0||i%9===7)
   p.hazard=danger;p.hx=p.start+(rush?.49:.48)*width
   p.high=i>0&&(danger?!p.air:i%3===0||i%5===0)
   p.nx=danger?p.hx:p.high?prev.end+v*.33:p.start+v*.27
   p.ny=p.high?(danger?p.y:prev.y)+3.01:p.y+(p.air&&danger?.38:.81)
  }
  this.emit('place',p)
 }
 get launch(){return this.startX+pace(this.scoreAtStart)*travel(1)*this.duration}
 transition(){
  this.startX=this.x;this.startY=this.y;this.scoreAtStart=this.score
  this.previous=this.mode
  if(this.level===9&&this.section<4){
   this.section++;this.rest=handoff
  }else{
   if(this.practice>=0){this.reason='Stage mastered';return}
   this.section=0;this.stage++;this.rest=handoff
  }
  this.emit('depart');this.duration=this.rest/120;this.course();this.emit('stage')
 }
 glide(){
  this.rest--
  const elapsed=this.duration-this.rest*dt,t=elapsed*3/this.duration
  const old=this.x
  this.x=this.startX+pace(this.score)*travel(t/3)*this.duration
  this.speed=(this.x-old)/dt
  this.phase+=(this.x-old)*3.65
  const from=this.startY
  if(this.mode===3){
   const leap=smooth((t-.32)/1.57)
   this.y=from*(1-smooth(t/.36))+1.7*leap+1.86*sin(Math.PI*leap)
  }else if(this.previous===3){
   const drop=smooth((t-.55)/1.83)
   this.y=(from+(2.55-from)*smooth(t/.65))*(1-drop)+1.45*sin(Math.PI*drop)
  }else this.y=from*(1-smooth(t/.67))
  if(this.mode===7)this.y+=height*smooth((t-1.5)/1.5)
  if(this.rest===0){
   this.y=this.mode===3?1.7:this.mode===7?height:0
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
  const previous=floor(this.x)
  if(this.special)this.challenge()
  else if(flight){
   if(this.buffer>0){
    this.vy=6.18;this.buffer=0;this.flap=this.age;this.emit('flap')
   }
   this.vy=max(-10,this.vy-20.4*dt)
   this.y+=this.vy*dt
  }else if(this.buffer>0&&(this.ground||this.coyote>0)){
   this.vy=8.75;this.ground=null;this.buffer=this.coyote=this.duckTime=0;this.duckHeld=false;this.emit('jump')
  }
  if(this.reason)return
  if(this.mode!==7)this.x+=this.speed*dt
  this.phase+=this.speed*dt*3.65
  this.buffer-=dt;this.coyote-=dt;this.land-=dt
  if(!flight&&!this.special)this.run()
  else if(flight&&(this.y< -2.96||this.y>6.4)){this.reason=this.y<0?'Tap to stay aloft':'Let the bird glide';return}
  for(const p of this.parts){
   if(this.special){
    if(this.mode!==7&&abs(p.hx-this.x)<.52&&(p.jump?this.y<.85:abs(p.safe-this.side)>.5)){
     this.reason=p.jump?'Jump the barrier':this.mode===5?'Switch trunks sooner':this.mode===6?'Steer into the opening':'Switch lanes';return
    }
    if(!p.jump&&this.mode!==7&&abs(p.safe-this.side)>.5)continue
   }else if(flight){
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
  if(this.score>=this.target){this.transition();return}
  if(this.y< -4.14){this.reason='Missed the branch';return}
  if(this.parts[0].end<this.x-13){
   const p=this.parts.shift(),prev=this.parts.at(-1)
   this.place(p,prev,prev.i+1);this.parts.push(p)
  }
 }
 challenge(){
  if(this.mode===7){
   this.vineTick++
   if(this.swing){
    if(this.beat>.72){this.reason='Too late';return}
    const tip=this.vineTip(this.anchor)
    this.x=tip.x;this.y=tip.y
   }else{
    const a=this.depart,u=(this.beat-a.beat)/(1-a.beat)
    const end=this.launch+spacing*(this.lastHook+1)
    const lift=1.25+2*(sweep-a.beat)
    this.x=a.x+(end-a.x)*u
    this.y=a.y+(height-a.y)*u+4*lift*u*(1-u)
    this.vy=(height-a.y+4*lift*(1-2*u))/((1-a.beat)*this.period*dt)
    if(this.vineTick>=this.period){
     this.lastHook++;this.vineTick=0;this.vy=0
     this.anchor=this.parts.find(p=>p.i===this.lastHook)
     this.emit('catch')
    }
   }
   return
  }
  const delta=dt*(this.mode===6?6:10)
  this.side+=max(-delta,min(delta,this.lane-this.side))
  const ramp=this.mode===4&&this.parts.find(p=>p.ramp&&p.hx>this.x&&p.hx-this.x<=this.speed*.39)
  if(ramp&&!this.y){
   this.vy=11;this.buffer=0;this.emit('spring')
  }else if(this.buffer>0&&this.y===0){
   this.vy=9;this.buffer=0;this.emit('jump')
  }
  this.vy-=22*dt;this.y=max(0,this.y+this.vy*dt)
  if(!this.y)this.vy=0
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
   if(!Number.isInteger(e)||e<0)return null
   run.input(e%8)
  }
  run.tick()
 }
 return run.reason&&run.ticks===ticks&&j===events.length?run.score:null
}
