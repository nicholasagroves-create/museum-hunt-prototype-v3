// The Gauntlet sends a fixed four-digit fragment, never player credentials or a name.
export function appearance(hash){
 const code=/^#gauntlet=([0-3][0-2][01][0-4])$/.exec(hash)?.[1]
 const [coat,hat,shades,neck]=code?Array.from(code,Number):[0,0,0,-1]
 const [fur,ginger,cream,dark]=[
  [0xc75017,0xed772b,0xffe1ac,0x582821],
  [0x676b82,0x939bb2,0xf2f5ff,0x343549],
  [0xcf9252,0xedbd7a,0xffedc6,0x6c412d],
  [0x25212c,0x3b3541,0xa99a9a,0x140f1a]
 ][coat]
 return {fur,ginger,cream,dark,hat,shades,neck}
}

export function dress({head,body,group,ball,pole,mesh,leaf,bake},{hat,shades,neck}){
 const gold=0xffbf49
 const top=group(head),chest=group(body),ribbon=group(body,-.18,.81,.18)
 if(hat===1){
  ball(top,gold,.075,.51,0,.31,.085,.292)
  for(let i=0;i<7;i++){
   const a=i*Math.PI*2/7,x=.075+.242*Math.cos(a),z=.234*Math.sin(a)
   mesh(top,leaf,gold,x,.522,z,.138,.206,.138)
   ball(top,gold,x,.723,z,.034,.034,.034)
  }
  ball(top,0xbe1943,.452,.532,0,.037,.058,.053)
 }else if(hat===2){
  ball(top,0x366539,.047,.513,0,.371,.173,.36)
  ball(top,0x123c29,.088,.474,0,.448,.052,.404).rotation.z=.07
  ball(top,0x86a43b,.109,.507,0,.406,.043,.4).rotation.z=.1
  mesh(top,leaf,0xe64521,-.187,.676,.3,.082,.272,.051).rotation.z=.91
  pole(top,gold,[-.02,.52,.339],[-.348,.804,.31],.013)
  ball(top,gold,-.019,.534,.367,.055,.055,.034)
 }
 if(shades){
  for(const side of [-1,1]){
   const frame=group(top,.399,.185,.301*side)
   frame.rotation.y=-side*.76
   ball(frame,gold,0,0,0,.053,.159,.196)
   ball(frame,0x111425,.016,0,0,.059,.144,.181)
   ball(frame,0x788ca6,.07,.055,-.032,.009,.013,.062).rotation.x=.32*side
   pole(top,gold,[.295,.21,.431*side],[-.12,.27,.416*side],.018)
  }
  pole(top,gold,[.52,.22,-.196],[.52,.22,.196],.022)
 }
 if(neck===-1||neck===1||neck===2){
  const [base,trim]=neck===-1?[0x008287,0x00ad9c]:neck===1?[0x294530,0x4d693a]:[0x9d1135,0xd41c43]
  ball(chest,base,.14,.828,0,.384,.136,.392).rotation.z=-.29
  ball(ribbon,base,-.294,0,0,.366,.05,.114)
  ball(ribbon,trim,-.199,-.093,.046,.26,.046,.09).rotation.z=.36
  if(neck!==-1){
   const pin=group(chest,.411,.764,.246);pin.rotation.y=-.75
   ball(pin,gold,0,0,0,.045,.099,.099)
   ball(pin,0xb86918,.039,0,0,.016,.068,.068)
   mesh(pin,leaf,gold,.054,0,0,.014,.056,.033)
  }
 }else if(neck===3){
  for(const s of [-1,1])ball(chest,0xc81e36,.491,.697,.133*s,.065,.099,.115).rotation.x=s*.23
  ball(chest,gold,.536,.699,0,.06,.061,.061)
 }else if(neck===4){
  for(const s of [-1,1]){
   pole(chest,gold,[.13,.84,.341*s],[.377,.659,.241*s],.017)
   pole(chest,gold,[.377,.659,.241*s],[.455,.549,0],.017)
  }
  ball(chest,gold,.457,.538,0,.044,.116,.098)
  mesh(chest,leaf,0x1d64ee,.489,.54,0,.054,.102,.084)
 }
 if(top.children.length)bake(top)
 if(chest.children.length)bake(chest)
 return ribbon
}
