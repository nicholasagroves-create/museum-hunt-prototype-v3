import test from 'node:test'
import assert from 'node:assert/strict'
import {replay} from './replay.mjs'

test('running off the first branch ends at tick 258',()=>{
 assert.equal(replay(258,[]),9)
 assert.equal(replay(257,[]),null)
 assert.equal(replay(259,[]),null)
})
test('reject malformed events and oversized runs',()=>{
 for(const events of [[-1],[5],[2.5],[3000],['1'],Array(12001).fill(0)])assert.equal(replay(258,events),null)
 assert.equal(replay(432001,[]),null)
})
