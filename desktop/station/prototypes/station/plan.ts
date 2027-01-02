import * as T from 'three'
import places_ from './seats.json'

// Where things are, in metres. The cinema seats look towards -Z, up is +Y, and
// 0,0,0 lies on the lowest cinema floor. The restaurant lies behind the cinema,
// at +Z, turned round; the hotel and the observatory lie under both.
// Everything here matches the Blender model.
export const screen={half:2.45,high:1.378,x:0,y:2.738,z:-2.6954}
export type Seat={id:number;label:string;kind:'chair'|'hanging'|'daybed'|'sack';at:T.Vector3;turn:T.Quaternion;eye:T.Vector3;couple?:boolean}
// The seats of the cinema come out of the Blender model (seats.json, written by sttest.py): chairs in pairs, hanging seats, daybeds and
// the low leather sacks for the small guests. A sack for two gives two seats, one after the other, with `couple` set.
const eyes:Record<Seat['kind'],[number,number,number]>={chair:[0,1.12,.02],hanging:[0,.40,.02],daybed:[0,1.02,.28],sack:[0,.52,.02]}
export const seats:Seat[]=(places_ as {kind:string;name:string;at:number[];turn:number;couple?:boolean}[]).map((s,id)=>({id,label:s.name,kind:s.kind as Seat['kind'],at:new T.Vector3(s.at[0],s.at[2],-s.at[1]),turn:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),s.turn),eye:new T.Vector3(...eyes[s.kind as Seat['kind']]),couple:s.couple}))
export const cinemaSeats=seats.length
export const front=Math.max(0,seats.findIndex(s=>s.label==='Chair B1 left'))     // the chair to start in: middle row, left

// ---- rooms. The numbers are those of the reflection pictures in light.ts.
export const zones=['cinema','passage','restaurant','hall','hotel','observatory','room','outside'] as const
export type Zone=number
type V3=[number,number,number]
export const boxes:{at:V3;lo:V3;hi:V3;lamps:number}[]=[
  {at:[0,2.7,1.9],lo:[-5.57,-.02,-5.57],hi:[5.57,5.26,8.62],lamps:1},
  {at:[0,2.35,11.6],lo:[-1.35,-.02,8.9],hi:[1.35,3.75,14.1],lamps:.8},
  {at:[0,2.0,20.6],lo:[-5.57,-.02,14.4],hi:[5.57,5.26,28.57],lamps:1.2},
  {at:[0,-2.3,11.5],lo:[-2.55,-3.8,8.86],hi:[2.55,-.9,14.2],lamps:.42},
  {at:[0,-2.3,19.5],lo:[-.8,-3.8,14.2],hi:[.8,-1.22,24.3],lamps:.50},
  {at:[0,-2.2,2.4],lo:[-4.5,-3.8,-4.4],hi:[4.5,-.95,8.7],lamps:.55},
  {at:[2.4,-2.2,20.8],lo:[.8,-3.8,18.65],hi:[4.4,-.95,23],lamps:.45},
]
// The six hotel rooms: side, from, to (z).
export const rooms:{side:number;lo:number;hi:number}[]=[]
for(const [lo,hi] of [[14.4,18.65],[18.65,23],[23,27.5]])for(const s of [1,-1])rooms.push({side:s,lo,hi})
export function zoneAt(p:T.Vector3):Zone{
  const x=Math.abs(p.x)
  if(p.y>5.7||p.y<-3.95||x>5.7||p.z<-5.7||p.z>28.7)return 7
  if(p.y>-.35)return p.z<8.85?0:p.z<14.05?(x<1.6?1:7):2
  if(p.z<8.78)return 5
  if(p.z<14.2)return x<2.6?3:7
  if(p.x>1.15&&p.x<2.6&&p.z<19.6&&p.y>-3.3)return 4   // on the stairs
  return x<.86?4:6
}
// ---- walking: a grid of heights, worked out by sending someone through the model.
export type Ground={shape:[number,number,number];x0:number;y0:number;cell:number;h:Uint16Array}
export class Floor{
  constructor(private g:Ground){}
  // The floor under a spot, nearest to the height you come from.
  at(x:number,z:number,from:number){
    const {shape:[,ny,nx],x0,y0,cell,h}=this.g,i=Math.round((x-x0)/cell),j=Math.round((-z-y0)/cell)
    if(i<0||j<0||i>=nx||j>=ny)return null
    let best:number|null=null
    for(let k=0;k<2;k++){const v=h[(k*ny+j)*nx+i];if(!v)continue;const y=v/1000-5;if(Math.abs(y-from)<.42&&(best===null||Math.abs(y-from)<Math.abs(best-from)))best=y}
    return best
  }
  near(x:number,z:number,from:number){
    for(let r=0;r<2.4;r+=.08)for(let a=0;a<6.28;a+=r?.08/r:7){const X=x+r*Math.cos(a),Z=z+r*Math.sin(a),y=this.at(X,Z,from);if(y!==null)return new T.Vector3(X,y,Z)}
    return null
  }
}
// ---- places to go to at once. eye, look at, opening angle
export type Place={name:string;eye:V3;look:V3;fov:number}
export const places:Record<string,Place>={
  faces:{name:'Facing the creatures',eye:[0,1.72,-2.42],look:[0,.62,1.1],fov:70},
  door:{name:'Restaurant entrance',eye:[0,1.66,14.7],look:[0,1.5,23.6],fov:66},
  bar:{name:'The bar',eye:[-.3,1.6,18.7],look:[-3.3,1.45,15.3],fov:62},
  window:{name:'Table at the window',eye:[-1.2,1.35,24.3],look:[.6,1.25,17.4],fov:66},
  sofa:{name:'Round sofa',eye:[-2.4,1.45,26],look:[-.5,.95,22.6],fov:60},
  stairs:{name:'Stairs down',eye:[1.8,1.66,20.3],look:[1.8,-1.9,14.6],fov:64},
  hall:{name:'Docking hall',eye:[0,-2.15,14.05],look:[.3,-2.55,8.9],fov:72},
  corridor:{name:'Hotel corridor',eye:[0,-2.15,24.2],look:[0,-2.35,15],fov:62},
  room1:{name:'Room 1',eye:[3.3,-2.15,15.6],look:[1.9,-3,17.8],fov:70},
  room2:{name:'Room 2',eye:[-3.4,-1.95,15.5],look:[-1.5,-2.9,18.3],fov:72},
  room3:{name:'Room 3',eye:[3.4,-1.95,20],look:[1.3,-2.9,22.9],fov:72},
  room4:{name:'Room 4',eye:[-3.4,-1.95,20],look:[-1.3,-2.9,22.9],fov:72},
  room5:{name:'Room 5',eye:[1.75,-1.95,24.1],look:[1.9,-2.75,26.6],fov:72},
  room6:{name:'Room 6',eye:[-1.75,-1.95,24.1],look:[-1.9,-2.75,26.6],fov:72},
  observatory:{name:'Observatory',eye:[0,-2.15,8.4],look:[0,-2.75,-2],fov:70},
  glass:{name:'Window in the floor',eye:[-1.95,-2.1,1.4],look:[.2,-3.9,-.9],fov:66},
}

// For the small guests (guests.ts): the seats that stay free, where the light is worked out for them, and the steps of the cinema.
export const free=['sack ivory 5','nest 22']
export const lit:{lo:[number,number,number];hi:[number,number,number]}={lo:[-4.4,.12,-2.4],hi:[4.4,2.7,6]}
export const ground=(z:number)=>z<.95?0:z<4.15?.75:1.5
