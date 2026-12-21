import assert from 'node:assert/strict'
import {appearance} from './avatar.js'
for(let coat=0;coat<4;coat++)for(let hat=0;hat<3;hat++)for(let shades=0;shades<2;shades++)for(let neck=0;neck<5;neck++){
 const data=appearance('#gauntlet='+[coat,hat,shades,neck].join(''))
 assert.equal(data.fur,[0xc75017,0x676b82,0xcf9252,0x25212c][coat])
 assert.deepEqual([data.hat,data.shades,data.neck],[hat,shades,neck])
}
for(const hash of ['','#gauntlet=9999','#gauntlet=0123','#gauntlet=0012x'])assert.equal(appearance(hash).neck,-1)
