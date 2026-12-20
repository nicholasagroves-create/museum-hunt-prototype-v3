import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
const $=s=>document.getElementById(s), V=T.Vector3, pi=Math.PI,{sin,cos,abs,exp,min,max}=Math
const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'})
document.body.prepend(renderer.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.04,105)
scene.background=new T.Color(0xffe3a4)
scene.fog=new T.Fog(0xffedbd,4,30)
const ambient=new T.HemisphereLight(0xfff6df,0xaaa3bc,2.02),sun=new T.DirectionalLight(0xffe2ac,2.5)
scene.add(ambient,sun,sun.target)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-10,right:10,top:11,bottom:-9,near:1,far:45})
sun.shadow.mapSize.set(1024,1024)
sun.shadow.normalBias=.022
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFShadowMap
const group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent.add(g);g.position.set(x,y,z);return g}
let seed=174
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const pick=a=>a[Math.floor(rand()*a.length)]
const round=new T.SphereGeometry(1,18,12),rock=new T.DodecahedronGeometry(1,0),twig=new T.CylinderGeometry(.78,1,1,9),leaf=new T.OctahedronGeometry(1),mats=new Map()
function mesh(p,geo,c,x,y,z,w=1,h=1,d=1){
 if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.83}))
 let o=new T.Mesh(geo,mats.get(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;p.add(o);return o
}
const ball=(p,...a)=>mesh(p,round,...a),stone=(p,...a)=>mesh(p,rock,...a)
function pole(p,c,a,b,r,d=r){
 let start=new V(...a),end=new V(...b),v=end.clone().sub(start)
 let o=mesh(p,twig,c,...start.lerp(end,.5).toArray(),r,v.length(),d)
 o.quaternion.setFromUnitVectors(new V(0,1,0),v.normalize());return o
}
// Bake static components into one draw per independently moving part.
const matte=new T.MeshLambertMaterial({vertexColors:true})
function bake(p){
 p.updateWorldMatrix(true,true)
 let inv=p.matrixWorld.clone().invert(),parts=[]
 p.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
  g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld))
  g.deleteAttribute('uv')
  let colors=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g)
 })
 p.clear()
 const obj=new T.Mesh(mergeGeometries(parts),matte);obj.castShadow=obj.receiveShadow=true;p.add(obj);return obj
}
const squirrel=group(scene),body=group(squirrel),head=group(body,.3,.94),brush=group(body,-.28,.47)
const fur=0xc75017,ginger=0xed772b,cream=0xffe1ac,dark=0x582821,black=0x23151b
ball(body,fur,-.08,.56,0,.42,.48,.33).rotation.z=-.42
ball(body,cream,.09,.53,0,.31,.39,.316)
ball(head,ginger,.04,.1,0,.47,.434,.44)
ball(head,cream,.305,-.035,0,.287,.187,.32)
for(const side of [-1,1]){
 ball(head,0xed9662,.379,-.071,.323*side,.068,.034,.049)
 pole(head,dark,[.588,-.036,0],[.59,-.095,0],.011)
 pole(head,dark,[.59,-.095,0],[.575,-.116,.058*side],.012)
 pole(head,dark,[.575,-.116,.058*side],[.561,-.084,.115*side],.012)
}
ball(head,black,.57,.035,0,.072,.058,.082)
const eyes=[],legs=[],arms=[]
for(const side of [-1,1]){
 ball(head,cream,.205,-.07,.21*side,.23,.152,.207)
 ball(head,fur,-.14,.449,.251*side,.13,.244,.122).rotation.z=.24
 ball(head,0xffad87,-.061,.459,.258*side,.073,.163,.087).rotation.z=.24
 mesh(head,leaf,dark,-.2,.64,.26*side,.06,.155,.043).rotation.z=.35
 const eye=group(head,.332,.173,.306*side)
 ball(eye,black,0,0,0,.087,.119,.083)
 ball(eye,0xffffff,.061,.048,.04*side,.027,.029,.026)
 eyes.push(eye)
 ball(head,dark,.269,.32,.29*side,.074,.019,.031).rotation.z=-.22
 const foot=group(squirrel,-.21,.36,.245*side)
 ball(foot,fur,-.035,-.06,0,.214,.226,.146)
 ball(foot,dark,.05,-.279,0,.222,.082,.105)
 legs.push(foot)
 const arm=group(body,.16,.693,.273*side)
 ball(arm,ginger,.034,-.124,0,.102,.196,.09).rotation.z=.33
 ball(arm,dark,.125,-.268,0,.102,.085,.08)
 arms.push(arm)
}
const scarf=0x008287
ball(body,scarf,.14,.828,0,.384,.136,.392).rotation.z=-.29
const ribbon=group(body,-.18,.81,.18)
ball(ribbon,scarf,-.294,0,0,.366,.05,.114)
ball(ribbon,0x00ad9c,-.199,-.093,.046,.26,.046,.09).rotation.z=.36
// Curved, tapering plume with a pale tip and layered tufts.
let spline=new T.CatmullRomCurve3([[0,0,0],[-.49,.16,0],[-.74,.69,0],[-.9,1.11,0],[-1.27,1.26,0],[-1.57,1.04,0]].map(a=>new V(...a)))
function plume(){
 const pos=[],idx=[],colors=[]
 for(let i=0;i<=36;i++){
 const u=i/36,p=spline.getPoint(u),a=spline.getTangent(u),r=.013+.36*sin(pi*u)**.55
 for(let j=0;j<16;j++){
 let v=j*pi/8,w=r*(1+.024*cos(v*8))
 pos.push(p.x+w*a.y*cos(v),p.y-w*a.x*cos(v),p.z+w*.85*sin(v))
 const c=new T.Color(u>.78+.034*sin(5*v)?cream:u>.54+.05*sin(4*v)?ginger:fur)
 c.multiplyScalar(.96+.06*sin(6*v)).toArray(colors,colors.length)
 let k=i*16+j,l=i*16+(j+1)%16
 if(i>0)idx.push(k-16,l-16,k,l-16,l,k)
 }
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals()
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const m=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true}))
 m.castShadow=true;brush.add(m)
}
plume()
function acorn(parent,gold){
 const n=group(parent)
 ball(n,gold?0xffcb26:0xe88624,0,0,0,.185,.23,.185)
 ball(n,gold?0xffec80:0x723213,0,.134,0,.221,.119,.222)
 pole(n,dark,[0,.19,0],[.065,.33,0],.037)
 ball(n,0xffefa1,.067,0,.157,.034,.078,.026)
 bake(n);return n
}
const greens=[0x477125,0x77a422,0xabc939,0xe3db50],crown=[0x12594a,0x398637,0x85b82c,0xf9b327,0xed6321]
function leaves(o,x,y,z,r,colors){
 for(let j=0;j<8;j++){
 let a=j*2.4,s=r*(.4+rand()*.55)
 stone(o,pick(colors),x+cos(a)*r*.74,y+rand()*r*.58,z+sin(a)*r*.68,s,s*.76,s).rotation.y=a
 for(let k=0;k<4;k++){
 let b=a+k*.41
 let m=mesh(o,leaf,pick(colors),x+cos(b)*r*1.1,y+rand()*r*.53-r*.28,z+sin(b)*r*1.12,r*.21,r*.09,r*.124)
 m.rotation.set(rand(),b,rand()*1.6-.8)
 }
 }
}
function fern(o,x,y,z,r){
 for(let j=0;j<10;j++){
 let a=j*2.4,l=r*(.42+rand()*.56)
 let m=mesh(o,leaf,pick(greens),x+cos(a)*l*.41,y+l*.38,z+sin(a)*l*.41,l*.16,l*.72,l*.07)
 m.rotation.order='YXZ';m.rotation.y=-a;m.rotation.z=-.84
 }
}
function tree(o,x,y,z,r,h){
 const bark=[0x503036,0x653c31,0x834629,0x9c5932]
 pole(o,bark[1],[x,y,z],[x,y+h,z],r)
 for(let j=0;j<13;j++){
 let a=j*2*pi/13,c=cos(a)*r,s=sin(a)*r
 pole(o,pick(bark),[x+c*.91,y,z+s*.91],[x+c*.74,y+h,z+s*.74],r*(.13+rand()*.075))
 if(j%3===0)pole(o,bark[1],[x+2*c,y,z+2*s],[x+c*.54,y+2.9,z+s*.54],r*.46)
 }
 for(let j=0;j<14;j++){
 let a=rand()*pi,x0=x+cos(a)*r*.87,z0=z+sin(a)*r*.87,y0=y+rand()*h*.74
 mesh(o,leaf,pick(bark),x0,y0,z0,r*.112,r*(.32+rand()),r*.112).rotation.z=rand()*.18-.09
 }
 for(let j of [-1,1]){
 let end=x+j*r*3.2
 pole(o,bark[1],[x,y+h*.61,z],[end,y+h*.88,z-.4],r*.43)
 leaves(o,end,y+h*.87,z-.4,r*2.55,crown)
 }
 leaves(o,x,y+h,z,r*3,crown)
}
const tiles=[],platforms=[]
function bank(x){
 const g=group(scene,x,0,0)
 for(let i=0;i<10;i++){
 let z=-13-rand()*20,w=1.1+rand()*1.6,h=14+rand()*17
 let u=rand()*12
 stone(g,0x316860,u,-4.65,z,6,3.2,6)
 pole(g,0x255154,[u,-6,z],[u,h,z],w*.31)
 for(let j=0;j<4;j++)mesh(g,twig,pick([0x13524b,0x24625b,0x477d63]),u,j*2.4,z,w*(1-j*.19),6,w*(1-j*.19)).geometry=cone
 }
 for(let i=0;i<3;i++){
 let u=i*4+rand()*2
 tree(g,u,-5,-8-rand()*5,.68+rand()*.61,11+rand()*8)
 stone(g,0x35614b,u,-5,-8,5,2.2,6)
 leaves(g,u,-3.76,-6,1.44,crown.slice(0,3))
 }
 for(let j=0;j<24;j++){
 let u=rand()*12,z=-3-rand()*3,r=.33+rand()*1.3
 stone(g,pick([0x39565b,0x647667,0x325055]),u,-4.59,z,r,r*.79,r)
 if(j%2===0)fern(g,u,-4.26+r*.49,z,.88)
 }
 bake(g).castShadow=false;tiles.push(g)
}
const cone=new T.ConeGeometry(1,1,8)
function platform(i,start,len,y){
 let g=group(scene,start,y,0),u=.65+rand()*(len-1.3),z=-2.24
 tree(g,u,-5.8-y,z,.54+rand()*.21,13+rand()*5)
 pole(g,0x603325,[u,-2.15,z],[u,-.34,0],.48)
 for(let dir of [-1,1])pole(g,0x6b3a28,[u,-1.45,-.5],[dir<0?.31:len-.31,-.32,0],.234)
 pole(g,0x663322,[0,-.52,0],[len,-.52,0],.58,.84)
 for(let j=0;j<8;j++){
 let a=2*pi*j/8
 pole(g,pick([0x633127,0x904523,0x9d572e]),[0,-.53+sin(a)*.42,.69*cos(a)],[len,-.53+sin(a)*.376,.63*cos(a)],.145)
 }
 pole(g,0x76a626,[0,-.123,0],[len,-.123,0],.176,.87)
 for(let j=0;j<len*6;j++){
 let x=rand()*len
 stone(g,pick(greens),x,-.154,.61,.245,.14+rand()*.09,.227)
 if(j%4===0)fern(g,x,-.05,-.63,.42+rand()*.42)
 if(j%6===0){
 let l=.54+rand()*.9
 pole(g,0x356429,[x,-.21,.7],[x-.07,-l,.78],.017)
 for(let k=.32;k<l;k+=.15)mesh(g,leaf,pick(greens),x+.09*sin(k*20),-k,.78,.073,.142,.042).rotation.z=sin(k*20)
 }
 }
 for(let j=0;j<3;j++){
 let x=u+j*.24-.26,r=.098+rand()*.116
 pole(g,cream,[x,-.05,-.56],[x,r*1.51,-.56],r*.35)
 stone(g,0xef411e,x,r*1.45,-.56,r,r*.78,r)
 stone(g,cream,x,r*1.95,-.5,r*.21,r*.18,r*.19)
 }
 // Amber launch marker
 for(let j of [-1,1])pole(g,0xffdd70,[len-.76,.053,j*.34],[len-.43,.054,0],.048)
 bake(g)
 const rim=mesh(g,new T.BoxGeometry(.13,.095,1.54),0xffb220,len-.14,.03,0)
 rim.material.emissive.setHex(0xff8c0a)
 const gold=i%5===0,n=acorn(scene,gold)
 platforms.push({g,i,start,end:start+len,y,n,gold})
 if(n)n.position.set(start+.91,y+.76,0)
}
const mirror=new T.PerspectiveCamera(),rt=new T.WebGLRenderTarget(256,384)
const water=new T.Mesh(new T.PlaneGeometry(110,85),new T.ShaderMaterial({
 uniforms:{ref:{value:rt.texture},time:{value:0},tint:{value:new T.Color(0x138b90)}},
 vertexShader:`varying vec4 clip;varying vec3 w;
 void main(){w=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position=clip;}`,
 fragmentShader:`varying vec4 clip;varying vec3 w;uniform sampler2D ref;uniform float time;uniform vec3 tint;
 void main(){
 vec2 uv=clip.xy/clip.w*.5+.5;
 float a=sin(w.z*18.+time*2.+sin(w.x*3.))+sin(w.z*33.-time*1.7+w.x)*.65+sin(w.x*7.+w.z*6.+time)*.32;
 vec3 r=texture2D(ref,vec2(uv.x,1.-uv.y)+a*vec2(.005,.018)).rgb;
 gl_FragColor=vec4(mix(tint,r,.45)+a*.016+smoothstep(1.72,1.94,a)*.7,1.);
 #include <colorspace_fragment>
 }`
}))
water.rotation.x=-pi/2;water.position.y=-4.4;scene.add(water)
function spriteMap(){
 const c=document.createElement('canvas');c.width=c.height=128
 const ctx=c.getContext('2d'),gr=ctx.createRadialGradient(64,64,0,64,64,64)
 for(let [p,a] of [[0,1],[.16,.72],[.42,.24],[1,0]])gr.addColorStop(p,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=gr;ctx.fillRect(0,0,128,128);return new T.CanvasTexture(c)
}
const glow=spriteMap()
mats.set(0xb2ffff,new T.MeshBasicMaterial({color:0xb2ffff}))
const glint=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xffe594,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
glint.scale.set(8,8,1);scene.add(glint)
const shadow=new T.Mesh(new T.PlaneGeometry(2.25,1.45),new T.MeshBasicMaterial({map:glow,color:0x271729,transparent:true,depthWrite:false}))
shadow.rotation.x=-pi/2;scene.add(shadow)
const pollen=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({map:glow,size:.18,color:0xffed99,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
let dots=new Float32Array(420)
pollen.geometry.setAttribute('position',new T.BufferAttribute(dots,3));pollen.frustumCulled=false;scene.add(pollen)
const floaters=Array.from({length:23},(_,i)=>mesh(scene,leaf,pick([0xffa323,0xf96b1b,0xffda49,0x9cc23e]),0,0,0,.064,.132,.018))
const sparks=Array.from({length:22},()=>mesh(scene,leaf,0xffc541,0,0,0,.05,.12,.04))
let cursor=0
function burst(count,c){
 for(let j=0;j<count;j++){
 let o=sparks[cursor++%sparks.length];o.position.set(x,y+.14,0);o.v=new V(rand()*4-2,rand()*4,rand()*3-1.5);o.life=.32+rand()*.23;o.material=mats.get(c)||o.material
 }
}
const spring=group(scene)
ball(spring,cream,0,.115,0,.138,.15,.138)
ball(spring,0xf0431e,0,.25,0,.41,.207,.37)
for(let j=0;j<7;j++)ball(spring,cream,cos(j*2.4)*.27,.397,sin(j*2.4)*.238,.053,.039,.053)
bake(spring)
const wrap=(v,n)=>((v%n)+n)%n
function particles(t,dt){
 for(let i=0;i<dots.length;i+=3){
 dots[i]=x+wrap(i*17.41-x+sin(t+i),23)-10
 dots[i+1]=wrap(i*3.41+t*.31,15)-5;dots[i+2]=wrap(i*.77,12)-8
 }
 pollen.geometry.attributes.position.needsUpdate=true
 floaters.forEach((o,i)=>{
 o.position.set(x+wrap(i*13.21-x-t*.43+sin(i+t),26)-10,wrap(i*4.16-t*.79,15)-5,i*7%11-8)
 o.rotation.set(t+i,t*1.6+i,sin(t+i))
 })
 for(let o of sparks){
 o.visible=o.life>0;if(!o.visible)continue
 o.life-=dt;o.v.y-=9*dt;o.position.addScaledVector(o.v,dt);o.rotation.z+=dt*11;o.scale.setScalar(max(0,o.life)*.2)
 }
}
let audio,muted=false
function tone(f,h,d=.12,delay=0){
 if(!audio||muted)return
 let a=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime+delay
 a.type='sine';a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(h,t+d)
 gain.gain.setValueAtTime(.064,t);gain.gain.exponentialRampToValueAtTime(.0001,t+d)
 a.connect(gain).connect(audio.destination);a.start(t);a.stop(t+d)
}
let state='title',x=0,y=0,vy=0,hold=false,coyote=0,buffer=0,ground,score=0,acorns=0,speed=4,age=0,land=0,phase=0,day,record,high=0,camY=0
const today=()=>new Date().toLocaleDateString('sv-SE')
function readBest(){
 day=today();try{high=+(localStorage.getItem('sj2-'+day)||0)}catch{high=0}
}
function showBest(){$('best').textContent='★  Today’s best  ·  '+high}
readBest();showBest()
function populate(){
 seed=381
 for(let i=-2;i<=3;i++)bank(i*12)
 platform(0,-4,10,0)
 for(let i=1;i<=9;i++){
 let prev=platforms.at(-1)
 platform(i,prev.end+2,4.3+rand()*1.8,0)
 }
}
function place(p,prev,i){
 const len=p.end-p.start
 p.i=i;p.start=prev.end+min(3.68,1.83+i*.049+rand()*.36);if(i===1)p.start=prev.end+1.58;p.end=p.start+len
 p.y=max(-.68,min(.76,prev.y+(rand()-.47)*.94))
 p.g.position.set(p.start,p.y,0)
 if(p.n){p.n.visible=true;p.n.position.set(p.start+.91,p.y+.76,0)}
}
function reset(){
 x=y=vy=buffer=coyote=score=acorns=age=land=phase=camY=0;speed=4;hold=false;record=false
 readBest()
 platforms.sort((a,b)=>a.id-b.id);seed=190
 ground=platforms[0];ground.n.visible=false;ground.start=-4;ground.end=6;ground.y=0;ground.g.position.set(-4,0,0)
 for(let i=1;i<platforms.length;i++)place(platforms[i],platforms[i-1],i)
 for(let i=0;i<tiles.length;i++)tiles[i].position.x=(i-2)*12
 for(let o of sparks)o.life=0
}
populate()
platforms.forEach((p,i)=>p.id=i)
reset()
function overlay(mode){
 state=mode;hold=false;buffer=0
 document.body.className='end';$('screen').hidden=false;$('hud').hidden=$('pause').hidden=$('cue').hidden=$('logo').hidden=true
 $('result').hidden=false
 const dead=mode==='over'
 $('result').innerHTML=(dead?record?'New daily best!':'Run complete':'Paused')+'<strong>'+score+' pts</strong>'
 $('help').textContent=Math.floor(x)+' m  ·  '+acorns+' acorn'+(acorns===1?'':'s')
 $('play').textContent=dead?'Tap to Retry':'Resume'
 showBest()
}
function start(){
 if(state==='run')return
 if(!document.fullscreenElement)document.documentElement.requestFullscreen?.({navigationUI:'hide'})?.catch(()=>{})
 if(!audio&&window.AudioContext)audio=new AudioContext()
 audio?.resume().catch(()=>{})
 if(state!=='paused')reset()
 state='run';document.body.className='';$('screen').hidden=true;$('pause').hidden=$('hud').hidden=false
 tone(330,660);tone(660,880,.15,.09)
}
function press(){
 if(state!=='run'){start();return}
 hold=true;buffer=.145
}
window.addEventListener('pointerdown',e=>{if(e.isPrimary&&!e.target.closest('button'))press()})
for(let event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{if(e.isPrimary)hold=false})
window.onkeydown=e=>{
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)press()}
 if(e.code==='KeyP'&&!e.repeat){if(state==='run')overlay('paused');else if(state==='paused')start()}
}
window.onkeyup=e=>{if(e.code==='Space')hold=false}
$('play').onclick=start
$('pause').onclick=()=>overlay('paused')
$('sound').onclick=()=>{muted=!muted;$('wave').style.opacity=muted?0:1;tone(620,840)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='run')overlay('paused')})
function step(dt){
 age+=dt;speed=min(7.4,4+x*.012)
 if(buffer>0&&(ground||coyote>0)){
 vy=8.75;ground=null;buffer=coyote=0;tone(315,840,.21);burst(6,0xabc939)
 }
 const previous=Math.floor(x);x+=speed*dt;phase+=speed*dt*3.65;buffer-=dt;coyote-=dt;land-=dt
 if(ground&&x>ground.end+.075){ground=null;coyote=.117}
 if(ground&&ground.i%7===6&&ground.end-x<.68){
 ground=null;vy=10.46;coyote=0;buffer=0;burst(14,0xffc541);tone(234,1160,.36)
 }
 const old=y
 if(!ground){
 vy-=(hold&&vy>0?17:23)*dt;y+=vy*dt
 for(let p of platforms){
 if(vy<=0&&old>=p.y&&y<=p.y&&x>=p.start-.14&&x<p.end+.08){
 ground=p;y=p.y;vy=0;land=.155;burst(9,0xabc939);tone(156,65,.087);break
 }
 }
 }
 for(let p of platforms){
 if(p.n?.visible&&abs(p.n.position.x-x)<.54&&abs(y+.68-p.n.position.y)<.86){
 p.n.visible=false;acorns++;score+=p.gold?50:10;tone(940,1210);tone(1360,1580,.14,.08);burst(14,0xffc541)
 }
 }
 score+=Math.floor(x)-previous
 if(score>high){
 high=score;record=true
 try{localStorage.setItem('sj2-'+day,high)}catch{}
 }
 if(y< -4.14){burst(20,0xb2ffff);tone(330,52,.36);overlay('over');return}
 if(platforms[0].end<x-13){
 let p=platforms.shift(),prev=platforms.at(-1)
 place(p,prev,prev.i+1);platforms.push(p)
 }
 for(let tile of tiles)if(tile.position.x<x-31)tile.position.x+=72
}
function animate(t,dt){
 const dusk=(1-cos(x*.026))*.5
 scene.fog.color.setHex(0xffedbd).lerp(new T.Color(0x8497cf),dusk)
 scene.background.copy(scene.fog.color)
 ambient.color.setHex(0xfff6df).lerp(new T.Color(0x9dbbff),dusk)
 sun.color.setHex(0xffe2ac).lerp(new T.Color(0xffae99),dusk)
 sun.intensity=2.5-1.03*dusk
 water.material.uniforms.tint.value.setHex(0x087885).lerp(new T.Color(0x123869),dusk)
 const title=state==='title',running=state==='run',hop=!ground
 let cycle=running?sin(phase):0,bounce=hop?0:abs(cycle)*.089
 squirrel.position.set(x,y+bounce,0)
 squirrel.rotation.y=title?-.91+.11*sin(t*.9):-.09
 body.rotation.z=title?.03*sin(2*t):hop?vy*.038:-.24
 body.position.y=title?.023*sin(t*2.9):-.08*max(0,land/.155)
 brush.rotation.z=title?sin(t*2)*.085:hop?.52:.19+cycle*.135
 brush.rotation.y=.11*sin(t*2.1)
 head.rotation.y=title?-.29+.14*cos(t*1.6):-.08
 head.rotation.z=title?.08*sin(t*1.41):.14
 ribbon.rotation.z=.2*sin(t*10)+.09
 for(let j=0;j<2;j++){
 const sign=j?1:-1
 eyes[j].scale.y=sin(t*2.4)>.993?.09:1
 legs[j].rotation.z=hop?-.99:cycle*sign*.84
 arms[j].rotation.z=title?.24:hop?1.37:.56-cycle*sign*.94
 }
 shadow.visible=false;spring.visible=false
 for(let p of platforms){
 if(x>=p.start&&x<=p.end&&y>=p.y-.08){
 shadow.visible=true;shadow.position.set(x,p.y+.08,0);shadow.material.opacity=.83/(1+max(0,y-p.y))
 }
 if(p.i%7===6&&p.end>x-2&&p.end<x+11){spring.visible=true;spring.position.set(p.end-.41,p.y+.016,0)}
 p.g.visible=p.end>x-10&&p.start<x+13
 p.g.children[1].material.emissiveIntensity=1+.46*sin(t*6)
 if(p.n){p.n.rotation.y=t*2;p.n.rotation.z=.25*sin(t*3);p.n.position.y=p.y+.76+sin(t*3+p.i)*.091}
 }
 const aspect=camera.aspect,dist=title?max(3.82,2.56/aspect):max(10.3,10.95/aspect)
 camY+=((ground?ground.y:min(y*.18,.55))-camY)*(1-exp(-dt*4))
 scene.fog.near=dist*.99;scene.fog.far=dist+24
 const aim=title?-.18:x+2.54, level=title?.93:camY+dist*.11
 const tilt=title?.123:.29,pan=title?.2+.075*sin(t*.47):.13+.018*sin(x*.14)
 camera.position.set(aim+dist*sin(pan),level+dist*tilt,cos(pan)*dist)
 camera.lookAt(aim,level,0)
 glint.position.set(x-3+sin(.12*x)*4,4.2,-6);glint.material.opacity=.48-dusk*.33
 sun.position.set(x+6,14,5);sun.target.position.x=x
 particles(t,dt)
 water.position.x=x;water.material.uniforms.time.value=t
 if(running){
 if(total%120===0&&today()!==day){readBest();record=false}
 $('meters').textContent=score+' pts'
 $('nuts').textContent='🌰 × '+acorns
 $('cue').hidden=!(ground&&ground.i===0&&x>4.66)
 }
}
let ratio=1,quality=2,frames=0,last=performance.now(),elapsed=0,t=0,total=0
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 ratio=min(devicePixelRatio,[1,1.4,2][quality],Math.sqrt(1550000/innerWidth/innerHeight))
 renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false)
 renderer.shadowMap.autoUpdate=quality!==0
 renderer.shadowMap.enabled=quality>0
}
window.onresize=resize;resize()
function frame(now){
 requestAnimationFrame(frame)
 let raw=(now-last)/1000,dt=min(.08,raw);last=now
 if(state==='paused')return
 t+=dt
 for(let d=dt;d>0&&state==='run';d-=1/120)step(min(d,1/120))
 animate(t,dt)
 if(total++%[6,3,2][quality]===0){
 mirror.copy(camera);mirror.position.y=-8.8-camera.position.y
 mirror.rotation.order='YXZ';mirror.rotation.setFromQuaternion(camera.quaternion,'YXZ');mirror.rotation.x*=-1
 water.visible=false;renderer.setRenderTarget(rt);renderer.shadowMap.autoUpdate=false;renderer.render(scene,mirror);renderer.shadowMap.autoUpdate=quality>0;renderer.setRenderTarget(null);water.visible=true
 }
 renderer.render(scene,camera)
 elapsed+=raw
 if(++frames>=26){
 const fps=frames/elapsed,prev=quality
 if(fps<49&&quality>0)quality--
 else if(fps>58&&quality<2&&frames>175)quality++
 if(prev!==quality)resize();if(prev!==quality||frames>180)frames=elapsed=0
 }
}
requestAnimationFrame(frame)
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{})
