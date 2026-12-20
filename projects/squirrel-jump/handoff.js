import * as T from 'three'
import {smooth} from './scores/engine.mjs'

// Interpolate the rider in camera space as the course turns underneath.
// Keeping its projected location continuous also handles a vertical trunk exit.
export function handoff({scene,camera,squirrel,body,brush,arms,legs,platforms,props,sun,ambient,water}){
 const outgoing=new T.Group()
 scene.add(outgoing)
 const joints=[squirrel,body,brush,...arms,...legs]
 const colors=[scene.background,scene.fog.color,sun.color,ambient.color,water.material.uniforms.tint.value]
 let saved
 function clear(){
  outgoing.clear()
  saved=null
 }
 function begin(r){
  clear()
  const old=r.previous
  // First person already has a dedicated orbit through the squirrel's eyes.
  if(old===1||r.mode===1)return
  camera.updateMatrixWorld()
  const pos=squirrel.position.clone()
  saved={
   x:r.startX,offset:pos.clone().sub(new T.Vector3(r.startX,0,0)),
   eye:camera.worldToLocal(pos),rotation:camera.quaternion.clone(),
   fov:camera.fov,near:scene.fog.near,far:scene.fog.far,
   joints:joints.map(o=>o.quaternion.clone()),scale:squirrel.scale.y,
   colors:colors.map(c=>c.clone()),power:sun.intensity,waterY:water.position.y,
   darkness:water.material.uniforms.darkness.value
  }
  // Keep the actual departing surfaces while the simulation reuses its slots.
  const retain=o=>{if(o?.visible)outgoing.add(o.clone())}
  if((old===2&&r.mode===4)||old===8){
   for(const p of platforms)if(p.start<r.startX+6&&p.end>r.startX-16)retain(p.g)
  }
  if(old===4){retain(props.trail);retain(props.board)}
  if(old===5)retain(props.walls)
  if(old===6){retain(props.raft);retain(props.wake)}
  if(old===7)for(const g of props.vines)if(Math.abs(g.position.x-r.startX)<10)retain(g)
  outgoing.position.set(0,0,0)
 }
 const mix=T.MathUtils.lerp
 function update(r){
  if(!saved)return
  if(!r.rest){clear();return}
  const a=saved,t=1-r.rest/(120*r.duration),u=smooth(t/.85),v=smooth(t/.76)
  const m=r.mode,old=r.previous
  const drift=r.x-a.x
  outgoing.position.y=old===5?-drift-32*smooth(t/.74):-8*smooth((t-.12)/.61)
  outgoing.position.x=old===5?drift:-drift*.35
  outgoing.visible=t<.74
  if(old===7)outgoing.position.y=26*smooth(t/.73)
  camera.updateMatrixWorld()
  const local=camera.worldToLocal(squirrel.position.clone())
  const lift=(m===3||old===3?0:2.35)*Math.sin(Math.PI*v)
  squirrel.position.x=mix(r.x+a.offset.x,squirrel.position.x,v)
  squirrel.position.z=mix(a.offset.z,squirrel.position.z,v)+(old===5?lift:0)
  squirrel.position.y=mix(a.offset.y,squirrel.position.y,v)+lift
  for(let i=0;i<joints.length;i++)joints[i].quaternion.slerp(a.joints[i],1-v)
  squirrel.scale.y=mix(a.scale,squirrel.scale.y,v)
  if(lift>0){
   for(const arm of arms)arm.rotation.z+=lift*.39
   for(const leg of legs)leg.rotation.z-=lift*.24
   brush.rotation.z+=lift*.14
  }
  camera.quaternion.slerp(a.rotation,1-u)
  camera.fov=mix(a.fov,camera.fov,u)
  camera.updateProjectionMatrix()
  // Blend angles rather than raw distances so the rider stays in the frame
  // even between the chase camera and the wide side camera.
  const z=mix(a.eye.z,local.z,u)
  local.x=z*mix(a.eye.x/a.eye.z,local.x/local.z,u)
  local.y=z*mix(a.eye.y/a.eye.z,local.y/local.z,u)+lift*.8
  local.z=z
  camera.position.copy(squirrel.position).sub(local.applyQuaternion(camera.quaternion))
  camera.updateMatrixWorld()
  scene.fog.near=mix(a.near,scene.fog.near,u)
  scene.fog.far=mix(a.far,scene.fog.far,u)
  for(let i=0;i<colors.length;i++)colors[i].lerp(a.colors[i],1-u)
  sun.intensity=mix(a.power,sun.intensity,u)
  water.position.y=mix(a.waterY,water.position.y,u)
  const w=water.material.uniforms.darkness
  w.value=mix(a.darkness,w.value,u)
  const arrival=1-smooth((t-.16)/.60)
  if(m===4){
   props.board.position.x+=arrival*6
   props.board.position.y-=arrival*3
   props.trail.position.y=-arrival*6
  }
  if(m===5)props.walls.position.y-=arrival*28
  if(m===6){
   props.raft.position.x+=arrival*8
   props.wake.position.x+=arrival*8
   props.banks.position.y-=arrival*9
  }
  if(m===7)for(const g of props.vines)g.position.y+=arrival*8
 }
 return {begin,clear,update}
}
