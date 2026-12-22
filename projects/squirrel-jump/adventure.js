import {pace} from './scores/engine.mjs'
// Extra scenery is built once. Each stage reuses the ten simulation slots.
import * as T from 'three'
export function adventure({scene,group,mesh,stone,ball,pole,bake,leaf,twig,cone,fern,leaves,prefabs,squirrel,water,camera,farBank,props}){
 const {sin,cos,PI,abs}=Math
 const root=group(scene),board=group(root),raft=group(root),trail=group(root),walls=group(root)
 const box=new T.BoxGeometry(),cream=0xffe899
 for(let i=-4;i<=4;i++){
  const w=.84-.032*i*i
  ball(board,i%2?0xffaf19:0xff6518,i*.265,.012*i*i,0,.43,.083,w)
  for(const sign of [-1,1])pole(board,cream,[i*.265,.09+.012*i*i,0],[i*.265+.23,.08+.012*i*i,sign*w*.8],.021)
 }
 pole(board,cream,[-1.62,.3,0],[1.19,.12,0],.046);bake(board)
 pole(raft,0x814127,[0,0,-1],[0,0,1],.47)
 for(let i=0;i<12;i++){
  const a=i*PI/6
  pole(raft,i%2?0x9a572a:0x592f27,[.43*cos(a),.43*sin(a),-.94],[.43*cos(a),.43*sin(a),.94],.065)
 }
 for(const s of [-1,1])for(let i=0;i<4;i++)ball(raft,i%2?0xae5821:cream,0,0,(1+i*.009)*s,.4-i*.1,.4-i*.1,.017)
 bake(raft)
 for(const s of [-1,1]){
  mesh(trail,box,0x83432b,0,-.26,1.28*s,72,.46,2.55)
  mesh(trail,box,0xffb730,0,0,2.51*s,72,.07,.08)
  pole(walls,0x6d3828,[s*4.32,-20,0],[s*4.32,24,0],1.87)
  for(let j=-3;j<=3;j++)pole(walls,j%2?0x925035:0x6b3023,[s*(4.15+.48*j),-20,1.51-.09*j*j],[s*(4.15+.48*j),24,1.51-.09*j*j],.32)
  for(let j=-6;j<12;j++){
   mesh(trail,leaf,j%2?0xffbe34:0xef6421,j*3,-.2,2.85*s,2,.48,.64)
   fern(walls,3.42*s,j*2,1.77,.77)
   stone(walls,j%2?0x6c9827:0x389044,3.36*s,j*2-.26,1.7,.64,.33,.47)
  }
 }
 for(let j=-10;j<=16;j++)mesh(trail,box,cream,j*2,.004,0,1,.04,.058)
 bake(walls);bake(trail)
 const stump=group(scene),rock=group(scene),spider=group(scene),branch=group(scene),vine=group(scene),bar=group(scene)
 mesh(stump,twig,0x713123,0,.75,0,.76,1.5,.76)
 ball(stump,cream,0,1.5,0,.59,.04,.59)
 for(let i=0;i<3;i++)mesh(stump,twig,i%2?0xffb632:0xe63219,0,.3+i*.32,0,.84,.25,.84)
 stone(rock,0x34485c,0,.1,0,.98,1.38,.94)
 stone(rock,0x677879,-.19,.71,.1,.69,.88,.66)
 for(let j=0;j<7;j++)ball(rock,0xbafffb,-.86,.01,(j-3)*.29,.23,.17,.28)
 ball(spider,0x321737,0,0,0,.64,.63,.55)
 for(const s of [-1,1]){
  ball(spider,0xff681a,s*.19,.11,.53,.16,.19,.09)
  ball(spider,0x111111,s*.19,.1,.61,.063,.09,.04)
  for(let j=-1;j<=1;j++){
   pole(spider,0x431532,[0,0,0],[s*.76,j*.51,.15],.094)
   pole(spider,0x431532,[s*.76,j*.51,.15],[s*.94,j*.58-.29,.22],.066)
  }
 }
 pole(branch,0x572520,[-.93,0,0],[.93,0,0],.29)
 for(let i=-2;i<=2;i++)mesh(branch,cone,0xff5424,i*.36,-.38,0,.16,.62,.16).rotation.z=PI
 pole(vine,0x704524,[0,0,0],[0,8,0],.124)
 leaves(vine,0,0,0,1.2,[0x2d7741,0x85bd30,0x00846e])
 for(let i=0;i<2;i++)pole(bar,i?0xff5713:cream,[0,i*.38+.23,-3],[0,i*.38+.23,3],.23)
 for(const o of [stump,rock,spider,branch,vine,bar]){bake(o);o.visible=false}
 const ramp=group(scene)
 for(const side of [-1,1]){
  pole(ramp,cream,[0,0,side*1.28],[0,.6,side*1.28],.32)
  ball(ramp,0xe13724,0,.62,side*1.28,1.12,.39,1.15)
  for(let j=-2;j<=2;j++)ball(ramp,cream,j*.32,.92,side*1.28,.14,.085,.15)
 }
 bake(ramp);ramp.visible=false
 const banks=group(root)
 for(const sign of [-1,1])for(let i=-6;i<19;i++){
  const a=i*2.27,b=i*3,z=sign*(5.2+.47*cos(a))
  stone(banks,0x26564e,b,-.7,z,2.8,2.6,1.86)
  stone(banks,i%2?0x527928:0x85a52c,b,1.02,z,2.73,1.13,1.74)
  stone(banks,0x527175,b,.01,z-sign*1.44,.81,.79,.58)
  fern(banks,b,1.34,z-sign*1.1,1.18)
  if(i%2===0){
   pole(banks,0x634135,[b,1,z],[b,12,z],.57)
   leaves(banks,b,7,z,2.76,[0x345e29,0x6d9c28,0xe19324])
  }
 }
 bake(banks)
 const goldRing=new T.MeshBasicMaterial({color:0xffc147})
 const litVine=new T.MeshBasicMaterial({color:0x65ff9f})
 const normalVine=new T.MeshBasicMaterial({color:0xbcd439})
 const readyRing=new T.MeshBasicMaterial({color:0x45ff8c})
 const slots=Array.from({length:10},()=>{
  const g=group(root)
  const objs=[stump,rock,rock,spider,branch,vine,bar,ramp].map(o=>{const a=o.clone();g.add(a);return a})
  const rope=mesh(g,twig,0x9fce30,0,0,0,.094,1,.094)
  const ring=mesh(g,new T.TorusGeometry(.35,.068,6,20),0xffca28,0,0,0)
  return {g,objs,rope,ring}
 })
 const owl=prefabs[1].clone();root.add(owl)
 const fire=new T.PointLight(0xffca54,14,7);root.add(fire)
 const wake=group(root)
 for(let i=0;i<50;i++){
  const a=i*2.4
  ball(wake,0xc7ffff,-i*.066,.05+sin(a)*.09,(i%2?1:-1)*(.8+i*.018+.17*cos(a)),.22,.05,.096)
 }
 bake(wake)
 const vertical=new T.Vector3(0,1,0),v=new T.Vector3()
 Object.assign(props,{trail,board,raft,wake,walls,banks,vines:slots.map(s=>s.g)})
 return function draw(r,t){
  const m=r.mode,{side,x,y,parts}=r,climb=m===5,river=m===6,surf=m===4,night=m===8
  root.visible=m>=4
  water.position.y=river?-.27:-4.4
  if(!root.visible)return
  board.visible=trail.visible=surf;walls.visible=climb;raft.visible=wake.visible=banks.visible=river
  owl.visible=fire.visible=night
  if(night){
   const h=parts.find(p=>p.air&&p.hazard&&p.hx>x-.7)
   const chase=h?Math.max(0,1-(h.hx-x)/r.speed):0
   owl.position.set(x-3.8+chase*2.65,3.2+.24*sin(t*6)-chase*1.58,.23)
   owl.rotation.y=PI;owl.scale.setScalar(1.58)
   for(let i=1;i<=2;i++)owl.children[i].rotation.x=(i===1?1:-1)*sin(t*17)*.84
   fire.position.set(x+.32,y+1.55,1.65)
   fire.intensity=10;fire.distance=4.3
   if(r.ground){
    const lead=(r.ground.end-x)/r.speed
    r.ground.g.children[1].visible=lead<.49-.11*r.pressure
   }
  }
  if(surf||river){
   const z=side*(river?1.95:1.28)
   squirrel.position.z=z
   squirrel.rotation.y=river?-.06:.15
   board.position.set(x,y+.035,z);board.rotation.x=.12*sin(t*6)+.37*(r.lane-side);board.rotation.z=r.vy*.03
   trail.position.y=banks.position.y=0
   trail.position.x=Math.floor(x/6)*6+6
   raft.position.set(x,-.17+.041*sin(t*9),z);raft.rotation.z=-x*1.9
   wake.position.set(x,-.25,z);wake.scale.z=1+.08*sin(t*13)
   squirrel.position.y+=river?.32:.17
   if(river){
    banks.position.x=Math.floor(x/6)*6
    scene.fog.color.setHex(0x80cfcb);scene.background.copy(scene.fog.color)
    water.material.uniforms.tint.value.setHex(0x007b83)
   }
   farBank.visible=river
   if(surf){
    // Look across both lanes, keeping the rider left of centre.
    const width=Math.min(23,Math.max(16,(r.rest?pace(r.score):r.speed)*1.38))
    const dist=Math.max(11,width/camera.aspect)
    const aim=x+width*.258
    camera.position.set(aim,dist*.64+1,dist*.77)
    camera.fov=53;camera.lookAt(aim,1,0)
    scene.fog.near=dist;scene.fog.far=dist+26
   }else{
    camera.position.set(x-7.7,5.8,z*.46)
    camera.fov=68;camera.lookAt(x+2.2,0,0)
    scene.fog.near=16;scene.fog.far=47
   }
   camera.updateProjectionMatrix()
  }
  if(climb){
   walls.position.set(x,-(x%4),0)
   squirrel.position.set(x+2.42*side,.13*sin(r.phase),1.94+1.35*(1-abs(side)))
   squirrel.rotation.set(0,(1-side)*PI/2,PI/2)
   camera.position.set(x,4,Math.max(15,8.6/camera.aspect));camera.lookAt(x,4,0)
   scene.fog.near=camera.position.z;scene.fog.far=scene.fog.near+31
  }
  if(m===7){
   squirrel.rotation.z=r.swing&&!r.rest?r.vineTip(r.anchor).angle*.42:0
   const aim=r.rest?x+5:r.launch+12*(r.lastHook+r.beat)+5
   camera.position.set(aim,3.1,Math.max(14,18/camera.aspect));camera.lookAt(aim,2.45,0)
  }
  for(const p of parts){
   const {g,objs,rope,ring}=slots[p.id],d=p.hx-x
   g.visible=(!r.rest||m===7)&&!night&&d> -9&&d<38
   if(!g.visible)continue
   for(const o of objs)o.visible=false
   rope.visible=ring.visible=m===7
   g.position.set(p.hx,0,0)
   if(m===7){
    const held=r.anchor===p
    objs[5].visible=true;objs[5].position.y=6.8
    const tip=r.vineTip(p)
    const dx=tip.x-p.hx,dy=tip.y+1.15
    const ready=held&&r.releaseOpen
    rope.material=ready?litVine:normalVine
    ring.material=ready?readyRing:goldRing
    ring.scale.setScalar(ready?1.82:1.05)
    ring.position.set(dx,dy,.45)
    rope.position.set(dx*.5,(dy+6.8)*.5,0)
    v.set(-dx,6.8-dy,0);rope.scale.y=v.length();rope.quaternion.setFromUnitVectors(vertical,v.normalize())
    if(p.i<r.lastHook-1)rope.visible=ring.visible=false
   }else if(climb){
    g.position.set(x-2.04*p.safe,d,1.9)
    objs[p.i%2?3:4].visible=true
    p.n.position.set(x+1.94*p.safe,d,2)
   }else if(p.jump){
    objs[6].visible=true
    if(p.ramp){
     objs[7].visible=true;objs[7].position.x=-.39*r.speed
    }
    p.n.position.z=side*1.5
   }else if(surf){
    objs[0].visible=true;objs[0].position.z=-p.safe*1.28
    p.n.position.z=p.safe*1.28
   }else if(river){
    let k=1
    for(let l=-1;l<=1;l++)if(l!==p.safe){
     const o=objs[k++];o.visible=true;o.position.z=l*1.95
    }
    p.n.position.z=p.safe*1.95
   }
  }
 }
}
