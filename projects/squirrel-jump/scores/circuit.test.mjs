import test from 'node:test'
import assert from 'node:assert/strict'
import {Run,pace,replayCircuit} from './engine.mjs'

test('transitions keep moving for exactly three seconds with scoring suspended',()=>{
 const r=new Run()
 for(let stage=1;stage<=8;stage++){
  r.score=stage*500
  r.transition()
  let previous=r.x,slow=Infinity
  for(let i=1;i<=360;i++){
   r.input(0);r.tick()
   assert.ok(r.x>previous)
   previous=r.x
   slow=Math.min(slow,r.speed)
   assert.equal(r.score,stage*500)
   assert.equal(r.rest,360-i)
  }
  assert.ok(r.speed>slow*5)
  assert.equal(r.mode,stage%4)
  assert.equal(r.buffer,0)
  assert.equal(r.y,r.mode===3?1.7:0)
 }
})

test('score always adds speed, including after the fourth circuit',()=>{
 for(let i=1;i<50000;i++)assert.ok(pace(i)>pace(i-1))
})

test('a ride needs repeated taps and cannot be cleared by holding',()=>{
 const r=new Run()
 r.stage=2;r.score=1500;r.transition()
 while(r.rest)r.tick()
 r.input(0)
 for(let i=0;i<180;i++)r.tick()
 assert.ok(r.reason)
})

test('a real input sequence clears two circuits and verifies at the exact ending tick',()=>{
 const r=new Run(),events=[]
 let lastFlap=-100
 function input(e){events.push(r.ticks*8+e);r.input(e)}
 while(!r.reason&&r.ticks<50000){
  if(!r.rest&&r.score<4500&&r.ticks%6===0){
   if(r.mode===3){
    const gate=r.parts.find(p=>p.hx>r.x-.6)
    const lead=(gate.hx-r.x)/r.speed
    if(r.ticks-lastFlap>16&&r.vy<1.4&&r.y<gate.y-.26&&!(lead<.06&&r.y>gate.y-.38)){
     input(0);input(1);lastFlap=r.ticks
    }
   }else if(r.ground){
    const h=r.parts.find(p=>p.hazard&&p.hx>r.x)
    if(h&&(h.hx-r.x)/r.speed<.379){
     if(h.air&&!r.ducking){input(2);input(3)}
     else if(!h.air){input(0);input(1)}
    }else if(r.mode!==2&&!r.ground.spring&&(r.ground.end-r.x)/r.speed<.137)input(0)
   }
  }
  r.tick()
 }
 assert.ok(r.score>=4500)
 assert.equal(replayCircuit(r.ticks,events),r.score)
 assert.equal(replayCircuit(r.ticks+1,events),null)
})
