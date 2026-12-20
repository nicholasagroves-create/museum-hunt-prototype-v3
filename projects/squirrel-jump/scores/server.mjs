import {replayCircuit as replay5} from './legacy5.mjs'
import {replayCircuit as replay4} from './legacy4.mjs'
import {replayCircuit as replay3} from './legacy3.mjs'
import {replayCircuit} from './engine.mjs'
import http from 'node:http'
import {createHash} from 'node:crypto'
import Redis from 'ioredis'
import {replay} from './replay.mjs'
const origin=process.env.GAME_ORIGIN||'https://curiosity-squirrel-jump.onrender.com'
const db=new Redis(process.env.REDIS_URL,{connectTimeout:3500,maxRetriesPerRequest:1,commandTimeout:5000})
db.on('error',e=>console.warn('Score store unavailable',e.code))
const eastern=new Intl.DateTimeFormat('sv-SE',{timeZone:'America/New_York'})
const digest=s=>createHash('sha256').update(s).digest('hex')
// Atomically reserve the nickname and keep a single personal best per day.
const upsert=`
local rows,names=KEYS[1],KEYS[2]
local id,alias=ARGV[1],ARGV[2]
local owner=redis.call('HGET',names,alias)
if owner and owner~=id then return -1 end
local old=redis.call('HGET',rows,id)
if old then
 local entry=cjson.decode(old)
 if entry.score>=tonumber(ARGV[3]) then return 0 end
 redis.call('HDEL',names,entry.alias)
elseif redis.call('HLEN',rows)>=5000 then return -2 end
redis.call('HSET',names,alias,id)
redis.call('HSET',rows,id,ARGV[4])
redis.call('EXPIRE',rows,100800)
redis.call('EXPIRE',names,100800)
return 1`
const limits=new Map()
setInterval(()=>limits.clear(),60000).unref()
function allowed(req){
 const address=String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',').at(-1).trim()
 const key=digest(address)
 const hits=(limits.get(key)||0)+1
 limits.set(key,hits)
 return hits<=150
}
const server=http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Type','application/json')
 res.setHeader('Access-Control-Allow-Origin',origin)
 res.setHeader('Access-Control-Allow-Headers','content-type')
 res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS')
 res.setHeader('Access-Control-Max-Age','3600')
 const send=(code,data)=>{res.writeHead(code);res.end(JSON.stringify(data))}
 try{
  if(req.url==='/health')return send(200,{rules:6,ready:await db.ping()==='PONG'})
  if(req.url!=='/daily'||req.headers.origin!==origin)return send(403,{})
  if(req.method==='OPTIONS')return send(204,{})
  if(req.method!=='POST'||req.headers['content-type']!=='application/json')return send(400,{})
  if(!allowed(req))return send(429,{error:'Too many requests. Try again in a minute.'})
  let raw=''
  req.setEncoding('utf8')
  for await(const chunk of req){
   raw+=chunk
   if(raw.length>110000)return send(413,{error:'Run too long to post.'})
  }
  const body=JSON.parse(raw),day=eastern.format(new Date())
  if(!body||typeof body.token!=='string'||!/^([a-f0-9]{2}){32}$/.test(body.token))return send(400,{})
  const id=digest(day+body.token),key='sj:daily:'+day
  let changed
  if(body.run){
   const {points,ticks,events,date}=body.run
   if(date!==day)return send(409,{error:'The board reset at midnight Eastern. Play a new run.'})
   const name=typeof body.name==='string'?body.name.normalize('NFKC').trim().replace(/ +/g,' '):''
   if(!/^[\p{L}\p{N}][\p{L}\p{N} ._-]{0,15}$/u.test(name))return send(400,{error:'Use 1–16 letters, numbers, spaces, dots, _ or -.'})
   if(!Number.isInteger(points)||points<1||(body.run.rules===6?replayCircuit:body.run.rules===5?replay5:body.run.rules===4?replay4:body.run.rules===3?replay3:replay)(ticks,events)!==points)return send(422,{error:'Could not verify the run. Reload and try another run.'})
   const alias=name.toLowerCase()
   const code=await db.eval(upsert,2,key,key+':names',id,alias,points,JSON.stringify({name,alias,score:points,time:Date.now()}))
   if(code===-1)return send(409,{error:'That nickname is taken today. Try another.'})
   if(code===-2)return send(409,{error:'Today’s board is full.'})
   changed=code===1
  }
  const all=Object.entries(await db.hgetall(key)).map(([who,value])=>({...JSON.parse(value),mine:who===id}))
  all.sort((a,b)=>b.score-a.score||a.time-b.time||a.alias.localeCompare(b.alias))
  const rows=all.map(({name,score,mine},i)=>({rank:i+1,name,score,mine}))
  send(200,{day,changed,rows:rows.slice(0,100),total:rows.length,me:rows.find(r=>r.mine)})
 }catch(e){
  if(e instanceof SyntaxError)return send(400,{})
  console.warn('Leaderboard unavailable',e.code)
  send(503,{error:'Board unavailable. Please retry.'})
 }
})
server.listen(Number(process.env.PORT||10000),'0.0.0.0')
