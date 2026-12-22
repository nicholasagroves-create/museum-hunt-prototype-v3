import {appearance,dress} from './avatar.js'
import {today,finish,warm} from './leaderboard.js'
import {adventure} from './adventure.js'
let practice=-1,unlocked=0
try{unlocked=Math.min(9,Number(localStorage.getItem('sj-unlocked'))||0)}catch{}
let ticks=0,events=[],fraction=0
import {handoff} from './handoff.js'
import {Run,pace,smooth,startOf} from './scores/engine.mjs'
function logInput(code){
 if(state!=='run')return
 if(practice<0&&events.length<=12000)events.push(ticks*8+code)
 run.input(code)
}
function releaseJump(){if(run.hold)logInput(1)}
function releaseDuck(){if(run.duckHeld)logInput(3)}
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
const outfit=appearance(location.hash),{fur,ginger,cream,dark}=outfit,black=0x23151b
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
const ribbon=dress({head,body,group,ball,pole,mesh,leaf,bake},outfit)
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
 uniforms:{darkness:{value:0},ref:{value:rt.texture},time:{value:0},tint:{value:new T.Color(0x138b90)}},
 vertexShader:`varying vec4 clip;varying vec3 w;
 void main(){w=(modelMatrix*vec4(position,1.)).xyz;clip=projectionMatrix*viewMatrix*vec4(w,1.);gl_Position=clip;}`,
 fragmentShader:`varying vec4 clip;varying vec3 w;uniform sampler2D ref;uniform float time;uniform float darkness;uniform vec3 tint;
 void main(){
 vec2 uv=clip.xy/clip.w*.5+.5;
 float a=sin(w.z*18.+time*2.+sin(w.x*3.))+sin(w.z*33.-time*1.7+w.x)*.65+sin(w.x*7.+w.z*6.+time)*.32;
 vec3 r=texture2D(ref,vec2(uv.x,1.-uv.y)+a*vec2(.005,.018)).rgb;
 gl_FragColor=vec4(mix(tint,r,w.y > -1.0 ? 0.19 : 0.45)+a*.016+smoothstep(1.72,1.94,a)*.7,1.);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*vec3(.023,.05,.14),darkness);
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
let state='title',x=0,y=0,vy=0,ground,score=0,acorns=0,speed=4,age=0,land=0,phase=0,day,record,high=0,camY=0

function readBest(){
 day=today();try{high=+(localStorage.getItem('sj2-r7-'+day)||0)}catch{high=0}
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
// Each obstacle is built once, then shared by all recycled sections.
function creature(air){
 const root=group(scene),torso=group(root)
 if(air){
  ball(torso,0x492154,0,0,0,.39,.41,.4)
  ball(torso,0xd49067,-.09,-.12,0,.31,.29,.345)
  for(const side of [-1,1]){
   mesh(torso,cone,0x482448,.04,.33,.25*side,.128,.32,.135).rotation.x=side*.49
   ball(torso,cream,-.243,.067,.18*side,.198,.198,.195)
   ball(torso,0xff990c,-.346,.07,.235*side,.123,.124,.124)
   ball(torso,black,-.401,.063,.267*side,.074,.083,.082)
   ball(torso,0xffffff,-.446,.097,.31*side,.026,.026,.024)
   ball(torso,0x45203d,-.332,.2,.222*side,.116,.044,.203).rotation.x=-side*.4
   ball(torso,0xffb51e,-.12,-.37,.14*side,.106,.069,.075)
   const wing=group(root,.06,.03,.28*side)
   for(let j=0;j<5;j++)ball(wing,j%2?0x63326c:0x47204e,-.18+j*.11,0,side*(.26+j*.033),.13,.071,.44-j*.018)
   bake(wing)
  }
  mesh(torso,cone,0xffad15,-.448,-.032,0,.083,.204,.08).rotation.z=2.61
 }else{
  ball(torso,0x451e37,0,.28,0,.51,.27,.38)
  ball(torso,0xe83320,.09,.428,0,.415,.32,.385)
  ball(torso,0x30162a,-.32,.357,0,.294,.262,.31)
  for(const side of [-1,1]){
   ball(torso,0xffe746,-.516,.39,side*.171,.075,.079,.085)
   ball(torso,black,-.566,.394,side*.184,.039,.056,.045)
   pole(torso,black,[-.45,.55,side*.14],[-.65,.78,side*.27],.026)
   ball(torso,0xff5221,-.65,.78,side*.27,.055,.055,.055)
   for(let j=0;j<3;j++){
    ball(torso,black,j*.22-.13,.51,.328*side,.057,.075,.062)
    pole(torso,0x401e37,[j*.25-.32,.245,.2*side],[j*.29-.4,.064,.44*side],.054)
   }
  }
 }
 bake(torso);root.visible=false;return root
}
function gate(air){
 const g=group(scene),color=air?0x00dfcd:0xff5521
 for(const z of [-.74,.74]){
  pole(g,0x48252d,[0,air?.92:0,z],[0,air?3.32:.89,z],.107)
  ball(g,color,0,air?1:.85,z,.123,.123,.123)
 }
 for(let i=0;i<(air?5:2);i++){
  const h=(air?1.17:.245)+i*.371
  pole(g,i%2?0x502933:color,[0,h,-.78],[0,h,.78],.212)
 }
 for(const side of [-1,1]){
  const h=air?1.21:.69
  pole(g,0xfff4c5,[-.237,h,0],[-.237,h+(air?.32:-.32),side*.46],.069)
  pole(g,0xfff4c5,[0,h,.822],[side*.25,h+(air?.27:-.27),.822],.057)
 }
 const h=air?1.39:.5
 // Double chevrons face the side camera even when the gate is edge-on.
 mesh(g,new T.BoxGeometry(.96,.87,.15),0x142037,0,h,.86)
 mesh(g,new T.BoxGeometry(.85,.77,.16),color,0,h,.88)
 for(const dir of [-1,1]){
  pole(g,0xfffedc,[0,h+(air?-.18:.18),.98],[dir*.30,h+(air?.13:-.13),.98],.077)
 }
 if(air)for(let j=0;j<3;j++)mesh(g,new T.BoxGeometry(.68,.15,.19),color,0,2.14+j*.46,.81)
 bake(g);g.visible=false;return g
}
const prefabs=[creature(false),creature(true),gate(false),gate(true)]
const farBank=group(scene)
const streaks=group(scene)
for(let j=0;j<32;j++){
 const l=.28+rand()*1.8
 mesh(streaks,new T.BoxGeometry(l,.018,.02),0xffedaf,rand()*21,rand()*11-4,rand()*3+1)
}
// A blue jay with independently hinged wings and layered flight feathers.
const jay=group(scene),plumage=group(jay),wings=[]
ball(plumage,0x087492,0,0,0,.94,.48,.49)
ball(plumage,0xffefd2,.17,-.147,0,.76,.36,.47)
ball(plumage,0x104063,.62,.19,0,.445,.44,.428)
ball(plumage,0x159bce,.78,.39,0,.49,.475,.457)
for(let j=0;j<3;j++){
 const h=mesh(plumage,cone,j===0?0x193963:0x088bc7,.42+j*.074,.77-j*.05,0,.158,.67,.16)
 h.rotation.z=.99
 ball(plumage,j===1?0x207daa:0x133865,-1.06,-.04,(j-1)*.147,.77,.089,.135).rotation.z=-.18+j*.083
}
for(const side of [-1,1]){
 ball(plumage,cream,.91,.329,.244*side,.34,.271,.227)
 ball(plumage,0x162745,.996,.442,.394*side,.142,.145,.087)
 ball(plumage,0xffffff,1.063,.49,.451*side,.039,.042,.036)
 const wing=group(jay,.24,.084,side*.35)
 for(let j=0;j<7;j++){
  const length=.71-.033*j
  const o=ball(wing,[0x004374,0x157bb5,0x1ba2d7,0x184a88][j%4],-.76+.136*j,0,side*(.54-j*.021),.17,.077,length)
  o.rotation.y=side*(-.69+j*.1)
 }
 ball(wing,0x218fc1,-.23,.047,side*.24,.60,.147,.39)
 ball(wing,0x9defff,-.32,.115,side*.39,.45,.061,.22)
 bake(wing);wings.push(wing)
}
mesh(plumage,cone,0xffad28,1.344,.293,0,.17,.55,.16).rotation.z=-1.65
bake(plumage)
const thorn=group(scene)
pole(thorn,0x4b2734,[0,-39,0],[0,-.45,0],.72)
for(let i=0;i<7;i++){
 const a=i*2*Math.PI/7
 pole(thorn,i%2?0x853739:0x552436,[.51*sin(a),-39,.51*cos(a)],[.41*sin(a),-.36,.41*cos(a)],.18)
}
for(let j=0;j<10;j++){
 const a=j*2.39
 stone(thorn,j%2?0x175849:0x4c9a46,.52*cos(a),-.58-.13*j,.54*sin(a),.47,.34,.43)
}
ball(thorn,0xef5734,0,-.49,0,.81,.19,.73)
for(let i=-2;i<=2;i++)mesh(thorn,cone,0xffcd6e,i*.29,-.222,.22,.148,.45,.16).rotation.z=-i*.14
for(let j=0;j<21;j++){
 const a=j*1.7, h=-2-j*.43
 pole(thorn,0x285b37,[sin(a)*.68,h,cos(a)*.68],[sin(a+1.7)*.68,h-.48,cos(a+1.7)*.68],.074)
 mesh(thorn,leaf,j%2?0x7fac28:0x498036,sin(a)*.73,h,cos(a)*.73,.23,.38,.13).rotation.z=sin(a)
}
bake(thorn);thorn.visible=false
function obstacle(p){
 if(p.enemy)scene.remove(p.enemy)
 p.enemy=null
 p.n.scale.setScalar(p.high||p.flight?1.29:1)
 p.n.position.set(p.nx,p.ny,0)
 if(p.mode>=4&&p.mode<=7)return
 if(p.flight){
  if(!p.thorns){
   p.thorns=[thorn.clone(),thorn.clone()]
   p.thorns[1].rotation.z=pi
   scene.add(...p.thorns)
  }
  p.thorns[0].position.set(p.hx,p.y-p.room-.77,0)
  p.thorns[1].position.set(p.hx,p.y+p.room+1.25,0)
  return
 }
 const rush=p.mode===2
 p.g.position.set(p.start,p.y,0)
 p.g.scale.x=(p.end-p.start)/p.len
 p.g.children[1].visible=!rush
 if(!p.hazard)return
 const k=(rush?2:0)+(p.air?1:0)
 p.enemy=p.pool[k]??=prefabs[k].clone()
 scene.add(p.enemy);p.enemy.visible=true;p.enemy.rotation.y=rush||p.mode===1?0:p.air?.73:.31
 p.enemy.position.set(p.hx,p.y+(p.air&&!rush?1.48:0),0)
}
function fly(t){
 const flight=mode()===3,leaving=run.previous===3&&rest>0
 jay.visible=flight||leaving
 if(!jay.visible)return
 const s=rest?3-3*rest/run.duration:3
 const depart=leaving?smooth((s-.65)/2.05):0
 const arrive=flight&&rest?1-smooth(s/1.62):0
 const ride=flight?1-arrive:1-smooth((s-.55)/1.36)
 const by=leaving?run.startY+(2.55-run.startY)*smooth(s/.65)+depart*5:
  rest?1.7-arrive*2.75:y
 jay.position.set(x-.08+depart*10-arrive*6.8,by-.407,0)
 jay.rotation.z=leaving?.39*depart:rest?.21*arrive:max(-.39,min(.32,vy*.048))
 const beat=rest?sin(t*9)*.91:sin(14*(age-run.flap)+1.25)*.58+.56*exp(-7*(age-run.flap))
 wings.forEach((w,i)=>w.rotation.x=(i===0?1:-1)*beat)
 body.rotation.z=-.34*ride
 brush.rotation.z=.57*ride
 legs.forEach(l=>l.rotation.z=-.82*ride)
 arms.forEach(a=>a.rotation.z=.85*ride)
 squirrel.position.y=y+ride*.025
}
const names=['Branch Run','Squirrel Vision','Timber Rush','Sky Ride','Leaf Racers','Tree Climber','River Rapids','Spider Canyon','Midnight Escape','Forest Frenzy']
const tips=['Hold to leap · Duck under owls','Hold at the amber edge','Jump orange · Duck under teal','Tap to flap · Glide through the gaps','↑ ↓ Pick a lane · Jump over logs','Tap to switch trunks','← → Change lanes · Jump over logs','','Watch the fireflies · Hold to leap']
const props={}
const drawAdventure=adventure({props,scene,group,mesh,stone,ball,pole,bake,leaf,twig,cone,fern,leaves,prefabs,squirrel,water,camera,farBank})
const transfer=handoff({scene,camera,squirrel,body,brush,arms,legs,platforms,props,sun,ambient,water})
function announce(){
 const m=mode()
 $('next').textContent=(run.level===9?'Frenzy · ':'')+names[m]
 $('tip').textContent=tips[m]
 $('complete').textContent=practice>=0?'PRACTICE  ·  '+names[practice].toUpperCase():run.section?'FOREST FRENZY  ·  '+(run.section+1)+' / 5':'STAGE '+stage+' CLEAR  ·  '+score+' PTS'
}
let stage=0,rest=0,restFrom=0,duckPose=0,reason='',view=0
const mode=()=>run.mode
const crouching=()=>run.ducking
function duck(){
 if(state==='run'&&!rest&&mode()!==3)logInput(2)
}
function controls(){
 const active=state==='run'
 $('riverPad').hidden=!active||!!rest||mode()!==6
 $('leafPad').hidden=!active||!!rest||mode()!==4
 $('track').hidden=$('hud').hidden=!active||!!rest
 $('duck').hidden=!active||!!rest||mode()===3||run.special
 $('rest').hidden=!active||!rest
 $('rest').style.opacity='1'
 $('cue').hidden=true
}
function sync(){
 ;({x,y,vy,ground,score,acorns,speed,age,land,phase,reason,stage,ticks}=run)
 rest=run.rest/120
}
function effect(event,p){
 if(event==='place')return obstacle(p)
 if(event==='depart')return transfer.begin(run)
 sync()
 switch(event){
  case 'stage':
   restFrom=run.previous===1?1:0
   if(practice<0&&stage>unlocked){
    unlocked=min(9,stage)
    try{localStorage.setItem('sj-unlocked',unlocked)}catch{}
   }
   announce()
   controls();burst(24,0xffc541)
   ;[523,659,784,1046].forEach((f,j)=>tone(f,f,.35,j*.105))
   break
  case 'go':controls();tone(784,1200);burst(10,0xffc541);break
  case 'flap':tone(440,810,.118);burst(4,0xb2ffff);break
  case 'catch':tone(570,740,.12);burst(6,0xffc541);break
  case 'switch':tone(410,610,.085);break
  case 'jump':tone(315,840,.21);burst(6,0xabc939);break
  case 'nut':tone(940,1210);tone(1360,1580,.14,.08);burst(14,0xffc541);break
  case 'land':burst(9,0xabc939);tone(156,65,.087);break
  case 'spring':burst(14,0xffc541);tone(234,1160,.36);break
 }
}
function reset(){
 transfer.clear()
 ticks=fraction=camY=duckPose=view=0;events=[];record=false
 readBest();restFrom=0;run.reset(practice);sync();if(practice>=0)announce()
 for(let i=0;i<tiles.length;i++)tiles[i].position.x=(i-2)*12
 for(const o of sparks)o.life=0
}
populate()
platforms.forEach((p,i)=>{p.id=i;p.len=p.end-p.start;p.pool=[]})
for(const tile of tiles){
 const copy=tile.clone();copy.scale.z=-1;farBank.add(copy)
}
const runway=platforms[0].g.clone()
runway.children[1].visible=false;scene.add(runway)
const run=new Run(platforms,effect)
reset()
function overlay(mode){
 if(mode==='paused')logInput(4)
 state=mode;run.clear();controls()
 finish(mode==='over'&&practice<0?{rules:7,ticks,events,points:score,date:today()}:null)
 document.body.className='end';$('screen').hidden=false;$('hud').hidden=$('pause').hidden=$('cue').hidden=$('logo').hidden=true
 $('result').hidden=false
 const dead=mode==='over'
 const label=document.createElement('small')
 label.textContent=(practice>=0?'PRACTICE · ':'STAGE '+(stage+1)+' · ')+names[run.level].toUpperCase()+' · v2.5.6'
 $('result').innerHTML=(dead?practice>=0?reason==='Stage mastered'?'Stage cleared!':'Practice complete':record?'New daily best!':'Run complete':'Paused')+'<strong>'+(practice>=0?min(startOf(practice+1)-startOf(practice),score-startOf(practice)):score)+' pts</strong>'
 $('result').prepend(label)
 $('help').textContent=(reason?reason+' · ':'')+Math.floor(x)+' m  ·  '+acorns+' acorn'+(acorns===1?'':'s')
 $('play').textContent=dead?'Tap to Retry':'Resume'
 $('best').hidden=practice>=0
 $('ranked').hidden=practice<0
 showBest()
}
function start(){
 if(state==='run')return
 if(!document.fullscreenElement)document.documentElement.requestFullscreen?.({navigationUI:'hide'})?.catch(()=>{})
 if(!audio&&window.AudioContext)audio=new AudioContext()
 audio?.resume().catch(()=>{})
 if(state!=='paused'){reset();if(practice<0)warm()}
 finish(null)
 state='run';document.body.className='';$('screen').hidden=true;$('pause').hidden=$('hud').hidden=false
 controls();tone(330,660);tone(660,880,.15,.09)
}
function press(){
 if(state!=='run'){start();return}
 if(!rest)logInput(0)
}
function choose(i){
 practice=i;state='title';$('practiceMenu').hidden=true;start()
}
$('ranked').onclick=()=>choose(-1)
$('practice').onclick=()=>{
 const openPractice=new URLSearchParams(location.search).get('practice')==='all'
 if(openPractice)document.querySelector('#practiceMenu p').textContent='Choose any stage. Practice scores stay off the leaderboard.'
 const list=$('levels');list.replaceChildren()
 for(const [i,name] of names.entries()){
  const btn=document.createElement('button')
  btn.disabled=!openPractice&&i>unlocked
  btn.textContent=(i+1)+'  ·  '+name
  const tag=document.createElement('span')
  tag.textContent=btn.disabled?startOf(i)+' pts':'Play  ›'
  btn.append(tag);btn.onclick=()=>choose(i);list.append(btn)
 }
 $('practiceMenu').hidden=false
}
$('back').onclick=()=>$('practiceMenu').hidden=true
// Resolve absolute lane choices into the existing replay event.
function leafLane(lane){
 if(state==='run'&&!rest&&mode()===4&&run.lane!==lane)logInput(0)
}
const lanes=$('lanes')
function selectLane(e){
 const box=lanes.getBoundingClientRect()
 leafLane(e.clientY<box.top+box.height/2?-1:1)
}
lanes.onpointerdown=e=>{
 e.preventDefault()
 lanes.setPointerCapture(e.pointerId)
 selectLane(e)
}
lanes.onpointermove=e=>{
 if(lanes.hasPointerCapture(e.pointerId))selectLane(e)
}
$('leafJump').onpointerdown=e=>{
 e.preventDefault()
 if(mode()===4&&!rest)logInput(2)
}
function riverStep(delta){
 if(state!=='run'||rest||mode()!==6)return
 // Use the destination so rapid presses count even mid-crossing.
 const lane=run.lane+delta
 if(lane>=-1&&lane<=1)logInput(6+lane)
}
for(const [id,delta] of [['riverLeft',-1],['riverRight',1],['riverJump',0]]){
 $(id).onpointerdown=e=>{
  e.preventDefault()
  if(state!=='run'||rest||mode()!==6)return
  if(delta)riverStep(delta)
  else logInput(0)
 }
}
// Gameplay uses pointer events. Cancel Safari's text selection and long-press
// defaults only on play surfaces, leaving native form and menu gestures intact.
for(const surface of [renderer.domElement,$('duck'),$('leafPad'),$('riverPad')]){
 surface.addEventListener('touchstart',e=>{
  if(e.cancelable)e.preventDefault()
 },{passive:false})
}
for(const type of ['selectstart','contextmenu','dragstart']){
 document.addEventListener(type,e=>{
  if(!e.target.closest?.('input,textarea,[contenteditable=true]'))e.preventDefault()
 },true)
}
window.addEventListener('pointerdown',e=>{
 if(!e.isPrimary||!$('board').hidden||!$('practiceMenu').hidden||e.target.closest('button,form,#board,#practiceMenu,#leafPad,#riverPad'))return
 if(e.cancelable)e.preventDefault()
 if(state==='run'&&(mode()===4||mode()===6))return
 press()
})
for(let event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{
 if(e.isPrimary)releaseJump()
})
window.onkeydown=e=>{
 if(!$('practiceMenu').hidden||!$('board').hidden||e.target.tagName==='INPUT')return
 if(mode()===6&&['ArrowLeft','ArrowRight'].includes(e.code)&&!e.repeat)riverStep(e.code==='ArrowLeft'?-1:1)
 if(state==='run'&&mode()===4&&['ArrowUp','ArrowDown','KeyW','KeyS','Space'].includes(e.code)){
  e.preventDefault()
  if(!e.repeat&&!rest){
   if(e.code==='Space')logInput(2)
   else leafLane(['ArrowUp','KeyW'].includes(e.code)?-1:1)
  }
  return
 }
 if(['ArrowDown','KeyS'].includes(e.code)){e.preventDefault();if(!e.repeat)duck()}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)press()}
 if(e.code==='KeyP'&&!e.repeat){if(state==='run')overlay('paused');else if(state==='paused')start()}
}
window.onkeyup=e=>{if(e.code==='Space')releaseJump();if(['ArrowDown','KeyS'].includes(e.code))releaseDuck()}
$('duck').onpointerdown=e=>{e.preventDefault();$('duck').setPointerCapture(e.pointerId);duck()}
$('duck').onlostpointercapture=releaseDuck
$('play').onclick=start
$('pause').onclick=()=>overlay('paused')
$('sound').onclick=()=>{muted=!muted;$('wave').style.opacity=muted?0:1;tone(620,840)}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='run')overlay('paused')})
function step(){
 if(mode()===8&&!run.rest&&ticks%55===0){
  tone(87,48,.17);tone(75,44,.14,.105)
 }
 run.tick();sync()
 for(const tile of tiles)if(tile.position.x<x-31)tile.position.x+=72
 if(practice<0&&score>high){
  high=score;record=true
  try{localStorage.setItem('sj2-r7-'+day,high)}catch{}
 }
 if(reason==='Stage mastered'){burst(24,0xffc541);tone(530,1200,.36);overlay('over')}
 else if(reason){burst(20,y< -2?0xb2ffff:0xff5221);tone(255,46,.31);overlay('over')}
}
function hud(){
 if(rest){
  $('rest').style.opacity=String(smooth(rest/.3))
  return
 }
 $('meters').textContent=(practice>=0?score-startOf(practice):score)+' pts'
 $('nuts').textContent='🌰 × '+acorns
 $('stage').textContent=(practice>=0?'PRACTICE':run.level===9?'FRENZY':stage+1)+' · '+names[mode()].toUpperCase()
 $('goal').textContent=run.target-startOf(max(0,practice))
 $('fill').style.transform='scaleX('+((score-run.target+run.span)/run.span)+')'
 $('duck').classList.toggle('down',crouching())
 const next=platforms.find(p=>p.hazard&&p.hx>x-.12)
 const time=next?(next.hx-x)/speed:Infinity
 let hint=''
 if(mode()===4){
  $('laneUp').classList.toggle('chosen',run.lane===-1)
  $('laneDown').classList.toggle('chosen',run.lane===1)
  if(time<.69){
   if(next.ramp)hint='Mushroom boost!'
   else if(next.jump)hint=time<.52&&y===0?'Jump!':''
   else if(run.lane!==next.safe)hint=next.safe===-1?'↑ Up':'↓ Down'
  }else if(age<1.1)hint=tips[4]
 }else if(mode()===5){
  if(time<.62)hint=run.lane!==next.safe?'Switch!':''
  else if(age<1.1)hint=tips[5]
 }else if(mode()===6){
  if(time<.62)hint=next.jump?'Jump!':['← Left','Center','Right →'][next.safe+1]
 }
 else if(mode()===3&&age<1.6)hint="Tap to flap"
 else if(ground&&time<.51-.18*run.pressure&&!crouching())hint=next.air?'↓  Duck':'↑  Jump'
 else if(ground&&mode()!==2&&!ground.spring&&(ground.end-x)/speed<(view>.9?.374:.29))hint=ground.i===0?'Tap now to jump':view>.9?'↑  Hold to leap':''
 $('cue').hidden=!hint
 $('cue').className=mode()===5?'climbing':hint.includes('Duck')?'air':''
 $('cue').firstElementChild.textContent=hint
}
// The fireflies illuminate the actual takeoff and landing positions.
const lanterns=Array.from({length:2},()=>{
 const light=new T.PointLight(0xffde68,0,4.8)
 const motes=Array.from({length:8},()=>{
  const dot=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xfff697,depthWrite:false,transparent:true,blending:T.AdditiveBlending}))
  light.add(dot);return dot
 })
 scene.add(light);light.visible=false
 return {light,motes}
})
function nightLights(t){
 const edge=platforms.find(p=>p.end>=x-speed*.78)
 const landing=edge&&platforms.find(p=>p.i===edge.i+1)
 const lead=edge?(edge.end-x)/speed:Infinity
 const warning=.49-.11*run.pressure
 const flash=rest?0:smooth((warning-lead)/.057)*smooth((lead+.77)/.21)
 for(const [i,{light,motes}] of lanterns.entries()){
  const p=i?landing:edge
  light.intensity=p?flash*(i?12:19):0
  light.visible=light.intensity>0
  if(!light.visible)continue
  light.position.set(i?p.start+.24:p.end-.22,p.y+1.15,.41)
  motes.forEach((o,j)=>{
   o.position.set(.58*cos(j*3+t*3),-.72+.32*sin(j*2+t*5),.72*sin(j*3+t))
   o.scale.setScalar((.43+.16*cos(t*7+j))*flash)
  })
 }
}
function animate(t,dt){
 const flight=mode()===3
 const seconds=rest?3-3*rest/run.duration:3,blend=smooth(seconds/2.45)
 const sky=flight?blend:run.previous===3&&rest?1-blend:0
 const rush=mode()===2?blend:flight?1-blend:0
 const dusk=T.MathUtils.lerp((1-cos(x*.026))*.5,.9,rush)*(1-sky)
 scene.fog.color.setHex(0xffedbd).lerp(new T.Color(0x8497cf),dusk)
 scene.fog.color.lerp(new T.Color(0xffb27b),sky);scene.background.copy(scene.fog.color)
 ambient.color.setHex(0xfff6df).lerp(new T.Color(0x9dbbff),dusk)
 sun.color.setHex(0xffe2ac).lerp(new T.Color(0xffae99),dusk)
 sun.intensity=2.5-1.03*dusk
 water.material.uniforms.tint.value.setHex(0x087885).lerp(new T.Color(0x123869),dusk)
 if(mode()===8){
  scene.background.setHex(0x030719);scene.fog.color.setHex(0x080e28)
  ambient.color.setHex(0x1c2751);sun.color.setHex(0x5065be);sun.intensity=.28
  water.material.uniforms.tint.value.setHex(0x02061b)
 }
 const title=state==='title',running=state==='run',hop=!ground
 duckPose+=((crouching()?1:0)-duckPose)*(1-exp(-dt*31))
 squirrel.scale.y=1-duckPose*.43
 let cycle=running?sin(phase):0,bounce=hop?0:abs(cycle)*.089
 squirrel.position.set(x,y+bounce,0)
 // A quaternion handoff can leave a half turn on X after a trunk exit.
 // Build the entire target pose before applying this frame's transition.
 squirrel.rotation.set(0,title?-.91+.11*sin(t*.9):-.09,0)
 body.rotation.z=title?.03*sin(2*t):hop?vy*.038:-.24-duckPose*.43
 body.position.y=title?.023*sin(t*2.9):-.08*max(0,land/.155)-.035*duckPose
 brush.rotation.z=title?sin(t*2)*.085:hop?.52:.19+cycle*.135+duckPose*.55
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
 fly(t)
 runway.visible=flight&&!!rest&&run.previous===2
 if(runway.visible){
  runway.position.set(run.startX-11,0,0)
  runway.scale.x=(11+pace(score)*.275)/platforms.find(p=>p.id===0).len
 }
 shadow.visible=false;spring.visible=false
 if(mode()===4){shadow.visible=true;shadow.position.set(x,.06,run.side*1.28);shadow.material.opacity=.92/(1+.12*y)}
 for(let p of platforms){
 if(p.thorns)for(const o of p.thorns)o.visible=flight&&!rest&&abs(p.hx-x)<27
 p.g.visible=!run.special&&!flight&&p.end>x-14&&p.start<x+38
 p.n.scale.setScalar((p.high||p.flight?1.29:1)*(rest?0:smooth(age/.15)))
 p.n.rotation.y=t*2;p.n.rotation.z=.25*sin(t*3+p.i);p.n.position.y=p.ny+sin(t*3+p.i)*.091
 if(flight||run.special)continue
 if(x>=p.start&&x<=p.end&&y>=p.y-.08){
 shadow.visible=true;shadow.position.set(x,p.y+.08,0);shadow.material.opacity=.83/(1+max(0,y-p.y))
 }
 if(p.spring&&p.end>x-2&&p.end<x+11){spring.visible=true;spring.position.set(p.end-.41,p.y+.016,0)}

 if(p.enemy){
   p.enemy.visible=!rest&&p.hx>x-7&&p.hx<x+31
   if(mode()!==2){
    p.enemy.position.y=p.y+(p.air?1.48+.082*sin(6*t):abs(sin(13*t))*.048)
    if(p.air)for(let j=1;j<=2;j++)p.enemy.children[j].rotation.x=(j===1?1:-1)*sin(t*19)*.71
    else p.enemy.rotation.z=.07*sin(t*15)
   }
  }
  p.g.children[1].material.emissiveIntensity=mode()===8?0:1+.46*sin(t*6)
 if(p.n){p.n.rotation.y=t*2;p.n.rotation.z=.25*sin(t*3);p.n.position.y=p.ny+sin(t*3+p.i)*.091}
 }
 const v=pace(score),swoop=rest?sin(pi*seconds/3):0
 const width=10.95+min(11,(v-5)*.92)+sky*1.2
 const aspect=camera.aspect,dist=title?max(outfit.neck>=0&&aspect>1?4.95:3.82,2.56/aspect):max(10.3,width*(1-.31*swoop)/aspect)
 camY+=((ground?ground.y:min(y*.18,.55))-camY)*(1-exp(-dt*4))
 scene.fog.near=dist*.99;scene.fog.far=dist+24
 const aim=title?(outfit.neck>=0&&aspect>1?.42:-.18):x+width*(.239-.187*swoop), level=title?.93:T.MathUtils.lerp(camY+dist*.11,2.4,sky)
 const tilt=title?.123:.29-.18*sky-.1*swoop,pan=title?.2+.075*sin(t*.47):.13+.018*sin(x*.14)+.41*swoop
 camera.position.set(aim+dist*sin(pan),level+dist*tilt,cos(pan)*dist)
  const u=min(1,max(0,(seconds-.15)/2.55)),ease=u*u*(3-2*u)
 view=rest?restFrom+((mode()===1?1:0)-restFrom)*ease:mode()===1?1:0
 squirrel.visible=view<.965
 farBank.visible=view>.83
 tiles.forEach((tile,i)=>farBank.children[i].position.x=tile.position.x)
 if(view>0){
  const orbit=pan*(1-view)-view*1.571
  const radius=dist*(1-view)
  const eye=y+1.31-.72*duckPose+(hop?0:.025*sin(phase))
  camera.position.set(x+(aim-x)*(1-view)+radius*sin(orbit),T.MathUtils.lerp(level+dist*tilt,eye,view),radius*cos(orbit))

  scene.fog.near=T.MathUtils.lerp(dist*.99,4,view);scene.fog.far=scene.fog.near+25
 }
 camera.fov=53+view*29;camera.updateProjectionMatrix()
 camera.lookAt(T.MathUtils.lerp(aim,x+4,view),T.MathUtils.lerp(level,y+.39-.3*duckPose,view),0)
 streaks.visible=(mode()===2&&!rest)||(stage>0&&rest<.29&&age<.44)
 if(streaks.visible)streaks.children.forEach((o,i)=>o.position.x=x+wrap(3.77*i-x*1.63,21)-7)

 glint.visible=mode()!==8;pollen.material.opacity=mode()===8?.38:1
 glint.position.set(x-3+sin(.12*x)*4,4.2,-6);glint.material.opacity=.48-dusk*.33
 sun.position.set(x+6,14,5);sun.target.position.x=x
 particles(t,dt)
 drawAdventure(run,t)
 if(mode()===8)nightLights(t)
 else for(const l of lanterns)l.light.visible=false
 water.material.uniforms.darkness.value=mode()===8?1:0;water.position.x=x;water.material.uniforms.time.value=t
 transfer.update(run)
 if(running){
 if(total%120===0&&today()!==day){readBest();record=false}
 hud()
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
 if(state==='run'){
  fraction+=dt*120
  while(fraction>=1&&state==='run'){fraction--;step()}
 }
 animate(t,dt)
 if(total++%[6,3,2][quality]===0){
 mirror.copy(camera);mirror.position.y=2*water.position.y-camera.position.y
 mirror.rotation.order='YXZ';mirror.rotation.setFromQuaternion(camera.quaternion,'YXZ');mirror.rotation.x*=-1
 if(mode()===6)mirror.lookAt(x+2.2,2*water.position.y,0)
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
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
