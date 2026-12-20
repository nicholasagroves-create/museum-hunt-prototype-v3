import {today,finish,warm} from './leaderboard.js'
let ticks=0,events=[],fraction=0
function logInput(code){if(state==='run'&&events.length<=12000)events.push(ticks*8+code)}
function releaseJump(){if(hold){logInput(1);hold=false}}
function releaseDuck(){if(duckHeld){logInput(3);duckHeld=false}}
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
const names=['Branch Run','Squirrel Vision','Timber Rush']
let stage=0,rest=0,restFrom=0,distDone=0,duckTime=0,duckHeld=false,duckPose=0,reason='',view=0
const mode=()=>stage%3
const pace=()=>[4.35,5.45,7.2][mode()]*(1+min(4,Math.floor(stage/3))*.064)
const velocity=()=>pace()*(1+.42*min(1,max(0,score-stage*500)/500))
const crouching=()=>!!ground&&(duckHeld||duckTime>0)
function duck(){
 if(state!=='run'||rest)return
 logInput(2);hold=false;buffer=0;duckHeld=true;duckTime=.72
}
function clearKeys(){duckTime=0;duckHeld=hold=false;buffer=0}
function controls(){
 const active=state==='run'
 $('track').hidden=$('duck').hidden=$('hud').hidden=!active||!!rest
 $('rest').hidden=!active||!rest
 $('cue').hidden=true
}
function breathe(){
 restFrom=mode()===1?1:0
 distDone+=x;stage++;rest=3.5
 clearKeys();course()
 $('complete').textContent='STAGE '+stage+' COMPLETE  ·  '+score+' PTS'
 $('next').textContent=names[mode()]
 $('tip').textContent=['Back to the branches. Watch for beetles.','First person. Hold at the amber edge.','Jump orange barriers. Duck under teal gates.'][mode()]
 controls()
 ;[523,659,784,1046].forEach((f,j)=>tone(f,f,.35,j*.105))
}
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
 p.g.position.set(p.start,p.y,0)
 p.g.scale.x=(p.end-p.start)/p.len
 p.g.children[1].visible=!rush
 p.i=i;p.spring=!rush&&i%9===3
 p.air=air;p.hazard=danger;p.hx=p.start+(rush?.49:.48)*width
 if(p.enemy)scene.remove(p.enemy)
 p.enemy=null
 if(danger){
  const k=(rush?2:0)+(air?1:0)
  p.enemy=p.pool[k]??=prefabs[k].clone()
  scene.add(p.enemy);p.enemy.visible=true;p.enemy.rotation.y=rush||mode()===1?0:air?.73:.31
  p.enemy.position.set(p.hx,p.y+(air&&!rush?1.48:0),0)
 }
 p.high=!initial&&(danger?!air:i%3===0||i%5===0)
 p.n.visible=!initial
 p.n.scale.setScalar(p.high?1.27:1)
 p.nx=danger?p.hx:p.high?prev.end+v*.33:p.start+v*.27
 p.ny=p.high?(danger?p.y:prev.y)+3.01:p.y+(air&&danger?.38:.81)
 p.n.position.set(p.nx,p.ny,0)
}
function course(){
 x=y=vy=buffer=coyote=age=land=phase=camY=duckPose=0
 speed=velocity();clearKeys()
 platforms.sort((a,b)=>a.id-b.id)
 platforms.forEach((p,i)=>place(p,platforms[i-1],i))
 ground=platforms[0]
 for(let i=0;i<tiles.length;i++)tiles[i].position.x=(i-2)*12
 for(let o of sparks)o.life=0
}
function reset(){
 ticks=fraction=0;events=[]
 score=acorns=stage=rest=distDone=view=0;record=false;reason=''
 readBest();course()
}
populate()
platforms.forEach((p,i)=>{p.id=i;p.len=p.end-p.start;p.pool=[]})
for(const tile of tiles){
 const copy=tile.clone();copy.scale.z=-1;farBank.add(copy)
}
reset()
function overlay(mode){
 if(mode==='paused')logInput(4)
 state=mode;clearKeys();controls()
 finish(mode==='over'?{ticks,events,points:score,date:today()}:null)
 document.body.className='end';$('screen').hidden=false;$('hud').hidden=$('pause').hidden=$('cue').hidden=$('logo').hidden=true
 $('result').hidden=false
 const dead=mode==='over'
 const label=document.createElement('small')
 label.textContent='STAGE '+(stage+1)+' · '+names[stage%3].toUpperCase()+' · v2.2.0'
 $('result').innerHTML=(dead?record?'New daily best!':'Run complete':'Paused')+'<strong>'+score+' pts</strong>'
 $('result').prepend(label)
 $('help').textContent=(reason?reason+' · ':'')+Math.floor(distDone+x)+' m  ·  '+acorns+' acorn'+(acorns===1?'':'s')
 $('play').textContent=dead?'Tap to Retry':'Resume'
 showBest()
}
function start(){
 if(state==='run')return
 if(!document.fullscreenElement)document.documentElement.requestFullscreen?.({navigationUI:'hide'})?.catch(()=>{})
 if(!audio&&window.AudioContext)audio=new AudioContext()
 audio?.resume().catch(()=>{})
 if(state!=='paused'){reset();warm()}
 finish(null)
 state='run';document.body.className='';$('screen').hidden=true;$('pause').hidden=$('hud').hidden=false
 controls();tone(330,660);tone(660,880,.15,.09)
}
function press(){
 if(state!=='run'){start();return}
 if(!rest){logInput(0);hold=true;buffer=.125}
}
window.addEventListener('pointerdown',e=>{if(e.isPrimary&&$('board').hidden&&!e.target.closest('button,form,#board'))press()})
for(let event of ['pointerup','pointercancel'])window.addEventListener(event,e=>{if(e.isPrimary)releaseJump()})
window.onkeydown=e=>{
 if(!$('board').hidden||e.target.tagName==='INPUT')return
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
function step(dt){
 if(rest){
  rest=max(0,rest-dt)
  if(!rest){controls();tone(784,1046)}
  return
 }
 age+=dt;speed=velocity();duckTime=max(0,duckTime-dt)
 if(buffer>0&&(ground||coyote>0)){
  vy=8.75;ground=null;buffer=coyote=duckTime=0;duckHeld=false;tone(315,840,.21);burst(6,0xabc939)
 }
 const previous=Math.floor(x);x+=speed*dt;phase+=speed*dt*3.65;buffer-=dt;coyote-=dt;land-=dt
 if(ground&&x>ground.end+.075){
  if(mode()===2)ground=platforms.find(p=>x>=p.start&&x<p.end)
  else{ground=null;coyote=.105}
 }
 if(ground?.spring&&ground.end-x<.68){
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
 for(const p of platforms){
  if(p.hazard&&abs(p.hx-x)<(mode()===2?.56:.54)&&(p.air?!crouching():y-p.y<.78)){
   reason=p.air?'Duck under '+(mode()===2?'teal gates':'owls'):'Jump over '+(mode()===2?'orange barriers':'beetles')
   burst(20,0xff5221);tone(195,46,.28);overlay('over');return
  }
  const reach=crouching()?.38:.84
  if(p.n.visible&&abs(p.nx-x)<(p.high?.476:.58)&&abs(y+reach-p.ny)<(p.high?.376:.78)){
   p.n.visible=false;acorns++;score+=p.gold?50:10;tone(940,1210);tone(1360,1580,.14,.08);burst(14,0xffc541)
  }
 }
 score+=Math.floor(x)-previous
 if(score>high){
  high=score;record=true
  try{localStorage.setItem('sj2-'+day,high)}catch{}
 }
 if(score>=(stage+1)*500){breathe();return}
 if(y< -4.14){reason='Missed the branch';burst(20,0xb2ffff);tone(330,52,.36);overlay('over');return}
 if(platforms[0].end<x-13){
  const p=platforms.shift(),prev=platforms.at(-1)
  place(p,prev,prev.i+1);platforms.push(p)
 }
 for(const tile of tiles)if(tile.position.x<x-31)tile.position.x+=72
}
function hud(){
 if(rest){
  $('count').textContent=Math.ceil(min(3,rest))
  return
 }
 $('meters').textContent=score+' pts'
 $('nuts').textContent='🌰 × '+acorns
 $('stage').textContent=(stage+1)+'  ·  '+names[mode()].toUpperCase()
 $('goal').textContent=(stage+1)*500
 $('fill').style.transform='scaleX('+((score%500)/500)+')'
 $('duck').classList.toggle('down',crouching())
 const next=platforms.find(p=>p.hazard&&p.hx>x-.12)
 const time=next?(next.hx-x)/speed:Infinity
 let hint=''
 if(ground&&time<.51&&!crouching())hint=next.air?'↓  Duck':'↑  Jump'
 else if(ground&&mode()!==2&&!ground.spring&&(ground.end-x)/speed<(view>.9?.374:.29))hint=ground.i===0?'Tap now to jump':view>.9?'↑  Hold to leap':''
 $('cue').hidden=!hint
 $('cue').className=hint.includes('Duck')?'air':''
 $('cue').firstElementChild.textContent=hint
}
function animate(t,dt){
 const dusk=mode()===2?.82+.18*sin(x*.06):(1-cos(x*.026))*.5
 scene.fog.color.setHex(0xffedbd).lerp(new T.Color(0x8497cf),dusk)
 scene.background.copy(scene.fog.color)
 ambient.color.setHex(0xfff6df).lerp(new T.Color(0x9dbbff),dusk)
 sun.color.setHex(0xffe2ac).lerp(new T.Color(0xffae99),dusk)
 sun.intensity=2.5-1.03*dusk
 water.material.uniforms.tint.value.setHex(0x087885).lerp(new T.Color(0x123869),dusk)
 const title=state==='title',running=state==='run',hop=!ground
 duckPose+=((crouching()?1:0)-duckPose)*(1-exp(-dt*31))
 squirrel.scale.y=1-duckPose*.43
 let cycle=running&&!rest?sin(phase):0,bounce=hop?0:abs(cycle)*.089
 squirrel.position.set(x,y+bounce,0)
 squirrel.rotation.y=title?-.91+.11*sin(t*.9):-.09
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
 shadow.visible=false;spring.visible=false
 for(let p of platforms){
 if(x>=p.start&&x<=p.end&&y>=p.y-.08){
 shadow.visible=true;shadow.position.set(x,p.y+.08,0);shadow.material.opacity=.83/(1+max(0,y-p.y))
 }
 if(p.spring&&p.end>x-2&&p.end<x+11){spring.visible=true;spring.position.set(p.end-.41,p.y+.016,0)}
 p.g.visible=p.end>x-10&&p.start<x+38
 if(p.enemy){
   p.enemy.visible=p.hx>x-7&&p.hx<x+31
   if(mode()!==2){
    p.enemy.position.y=p.y+(p.air?1.48+.082*sin(6*t):abs(sin(13*t))*.048)
    if(p.air)for(let j=1;j<=2;j++)p.enemy.children[j].rotation.x=(j===1?1:-1)*sin(t*19)*.71
    else p.enemy.rotation.z=.07*sin(t*15)
   }
  }
  p.g.children[1].material.emissiveIntensity=1+.46*sin(t*6)
 if(p.n){p.n.rotation.y=t*2;p.n.rotation.z=.25*sin(t*3);p.n.position.y=p.ny+sin(t*3+p.i)*.091}
 }
 const aspect=camera.aspect,dist=title?max(3.82,2.56/aspect):max(10.3,(10.95+max(0,speed-5)*1.51)/aspect)
 camY+=((ground?ground.y:min(y*.18,.55))-camY)*(1-exp(-dt*4))
 scene.fog.near=dist*.99;scene.fog.far=dist+24
 const aim=title?-.18:x+2.54+max(0,speed-5)*.42, level=title?.93:camY+dist*.11
 const tilt=title?.123:.29,pan=title?.2+.075*sin(t*.47):.13+.018*sin(x*.14)
 camera.position.set(aim+dist*sin(pan),level+dist*tilt,cos(pan)*dist)
  const u=min(1,max(0,(3.5-rest-.25)/2.7)),ease=u*u*(3-2*u)
 view=rest?restFrom+((mode()===1?1:0)-restFrom)*ease:mode()===1?1:0
 squirrel.visible=view<.965
 farBank.visible=view>.025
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
 streaks.visible=mode()===2&&!rest
 if(streaks.visible)streaks.children.forEach((o,i)=>o.position.x=x+wrap(3.77*i-t*speed*1.63,21)-7)

 glint.position.set(x-3+sin(.12*x)*4,4.2,-6);glint.material.opacity=.48-dusk*.33
 sun.position.set(x+6,14,5);sun.target.position.x=x
 particles(t,dt)
 water.position.x=x;water.material.uniforms.time.value=t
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
  while(fraction>=1&&state==='run'){fraction--;ticks++;step(1/120)}
 }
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
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{})
