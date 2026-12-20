import test from 'node:test'
import assert from 'node:assert/strict'
import {Run,pace,replayCircuit,startOf,LAP} from './engine.mjs'

test('transitions keep moving for 1.4 seconds with scoring suspended',()=>{
 const r=new Run()
 for(let stage=1;stage<=10;stage++){
  r.score=startOf(stage)
  if(stage===10)r.section=4
  r.transition()
  let previous=r.x,slow=Infinity
  for(let i=1;i<=168;i++){
   r.input(0);r.tick()
   assert.ok(r.x>previous)
   previous=r.x
   slow=Math.min(slow,r.speed)
   assert.equal(r.score,startOf(stage))
   assert.equal(r.rest,168-i)
  }
  assert.ok(slow>pace(r.score)*.61&&r.speed>slow*1.5)
  assert.equal(r.level,stage%10)
  assert.equal(r.buffer,0)
  assert.equal(r.y,r.mode===3?1.7:r.mode===7?r.vineTip(r.anchor).y:0)
 }
})

test('score always adds speed, including after the fourth circuit',()=>{
 for(let i=1;i<50000;i++)assert.ok(pace(i)>pace(i-1))
})

test('a ride needs repeated taps and cannot be cleared by holding',()=>{
 const r=new Run()
 r.stage=2;r.score=startOf(3);r.transition()
 while(r.rest)r.tick()
 r.input(0)
 for(let i=0;i<180;i++)r.tick()
 assert.ok(r.reason)
})

test('a real input sequence clears two circuits and verifies at the exact ending tick',()=>{
const r=new Run(),events=[]
let lastFlap=-100
function input(e){events.push(r.ticks*8+e);r.input(e)}
while(!r.reason&&r.ticks<160000){
 if(!r.rest&&r.score<2*LAP+750&&r.ticks%6===0){
  const h=r.parts.find(p=>p.hazard&&p.hx>r.x)
  if(r.mode===7){
   if(r.releaseOpen&&r.beat>.46)input(0)
  }else if(r.special){
   if(h&&(h.hx-r.x)/r.speed<.43){
    if(h.jump&&!r.y)input(r.mode===6?0:2)
    else if(!h.jump&&r.lane!==h.safe)input(r.mode===6?h.safe+6:0)
   }
  }else if(r.mode===3){
   const gate=r.parts.find(p=>p.hx>r.x-.6)
   const lead=(gate.hx-r.x)/r.speed
   if(r.ticks-lastFlap>16&&r.vy<1.4&&r.y<gate.y-.26&&!(lead<.06&&r.y>gate.y-.38)){
    input(0);input(1);lastFlap=r.ticks
   }
  }else if(r.ground){
   if(h&&(h.hx-r.x)/r.speed<.379){
    if(h.air&&!r.ducking){input(2);input(3)}
    else if(!h.air){input(0);input(1)}
   }else if(r.mode!==2&&!r.ground.spring&&(r.ground.end-r.x)/r.speed<.137)input(0)
  }
 }
 r.tick()

}
 assert.ok(r.score>=2*LAP+750)
 assert.equal(replayCircuit(r.ticks,events),r.score)
 assert.equal(replayCircuit(r.ticks+1,events),null)
})
test('practice ends at its boundary and cannot advance the stage',()=>{
 for(let i=0;i<10;i++){
  const r=new Run()
  r.reset(i)
  assert.equal(r.score,startOf(i))
  while(r.rest)r.tick()
  r.score=startOf(i+1)
  if(i===9)r.section=4
  r.tick()
  assert.equal(r.reason,'Stage mastered')
  assert.equal(r.stage,i)
  assert.equal(replayCircuit(r.ticks,[]),null)
 }
})
test('all new modes punish inaction',()=>{
 for(let i=4;i<=9;i++){
  const r=new Run()
  r.reset(i)
  while(!r.reason&&r.ticks<2400)r.tick()
  assert.ok(r.reason&&r.reason!=='Stage mastered',String(i))
 }
})

test('one tap per swing clears the canyon across the entire green window',()=>{
 for(const when of [.30,.42,.52,.67]){
  const r=new Run()
  r.reset(7)
  while(r.rest)r.tick()
  let taps=0
  while(!r.reason&&r.ticks<10000){
   if(r.swing&&r.beat>=when){
    assert.ok(r.releaseOpen)
    r.input(0);taps++
    assert.ok(!r.swing)
   }
   r.tick()
   if(r.swing){
    const tip=r.vineTip(r.anchor)
    assert.ok(Math.abs(r.y-tip.y)<1e-6&&Math.abs(r.x-tip.x)<1e-6)
   }
  }
  assert.equal(r.reason,'Stage mastered')
  assert.equal(taps,r.lastHook+(r.swing?0:1))
 }
})

test('all frenzy changes and the lap boundary provide clear approaches',()=>{
 const r=new Run()
 r.stage=8
 for(const [index,m] of [2,4,5,7,3,0].entries()){
  r.score=r.target
  r.transition()
  assert.equal(r.mode,m)
  assert.equal(r.score,6750+250*index)
  const initial=r.score
  for(let i=0;i<168;i++){
   r.input(0);r.input(2);r.tick()
   assert.equal(r.score,initial)
   assert.equal(r.reason,'')
  }
  assert.equal(r.rest,0)
  assert.ok(Math.abs(r.x-r.launch)<.0001)
  if(m===7)assert.ok(r.swing)
  else if(m===0)assert.ok(r.ground.end-r.x>r.speed*1.3)
  else assert.ok(r.parts.find(p=>p.hazard||p.flight).hx-r.x>r.speed*1.3)
  for(let i=0;i<90;i++)r.tick()
  assert.equal(r.reason,'')
 }
})
