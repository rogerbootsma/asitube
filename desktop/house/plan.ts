import * as T from 'three'
import stationSeats from '../station/prototypes/station/seats.json'

// The flying house, in metres. Everybody looks towards -Z, up is +Y, and 0,0,0 lies on the lowest floor.
// The three lower floors and all seats stand exactly as in the cinema of the Orbital Station; the bar lies one step higher.
export const floors=[{z:-2.95,y:0},{z:.95,y:.75},{z:4.15,y:1.5},{z:8.05,y:2.25}] as const
export const floorAt=(z:number)=>z<floors[1].z?0:z<floors[2].z?.75:z<floors[3].z?1.5:2.25
export const screen={half:4.2,high:2.3625,x:0,y:3.27,z:-7.35}
// Glass stands from `front` to `back`; the garden beside it begins further ahead, where the seats lie under the open sky.
export const wall={x:5.62,garden:-2.85,front:.20,back:12.75}
export const pool={z:-4.92,half:[4.25,1.18] as const,round:.52,water:.06}
export const hull={z:3.25,length:12.35,width:7.35,round:3.3}
export const roof={z:6.6,length:8.9,width:6.5,round:3.1,hole:{z:2.35,a:2.35,b:3.15}}
export const ring=(w:number,l:number,z:number,round:number,t:number):[number,number]=>{
  const q=(v:number)=>Math.sign(v)*Math.abs(v)**(2/round);return [w*q(Math.sin(t)),z+l*q(Math.cos(t))]
}
const smooth=(a:number,b:number,x:number)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t)}
// The edge of the hull climbs along with the floors, as on a yacht.
export const sheer=(z:number)=>2.25*smooth(-3.4,9.4,z)
export const soffit=(x:number,z:number)=>5.30-.62*Math.min(1,Math.abs(x)/roof.width)**3-.12*smooth(7,13,z)+.16*(1-smooth(-2.2,1.5,z))

export type Kind='chair'|'hanging'|'daybed'|'sack'|'stool'
export type Seat={id:number;label:string;kind:Kind;at:T.Vector3;turn:T.Quaternion;eye:T.Vector3;couple?:boolean}
const eyes:Record<Kind,[number,number,number]>={chair:[0,1.12,.02],hanging:[0,.40,.02],daybed:[0,1.02,.28],sack:[0,.52,.02],stool:[0,1.44,.02]}
type Raw={kind:string;name:string;at:number[];turn:number;couple?:boolean}
// The bar stools at the rail look over everybody at the film. Behind the bar stands the barkeeper, and two guests have their own stools.
export const railStools=[-3.3,-1.95,1.95,3.3].map(x=>({x,z:9.02}))
export const barStools=[[-2.2,10.02],[-1.1,9.86],[0,9.80],[1.1,9.86],[2.2,10.02]] as const
// Two of them would rather float in the pool, each in a ring of its own.
export const floats=[{x:-3.45,z:-4.55,turn:-.35},{x:3.5,z:-5.25,turn:.42}]
const own:Raw[]=[
  ...railStools.map(({x,z},i)=>({kind:'stool',name:'Bar stool '+(i+1),at:[x,-z,2.25],turn:x*.03})),
  {kind:'sack',name:'stool barkeeper',at:[.35,-11.62,3.27],turn:.03},
  {kind:'sack',name:'stool rail left',at:[-.62,-8.99,2.97],turn:-.05},
  {kind:'sack',name:'stool rail right',at:[.62,-8.99,2.97],turn:.05},
  ...floats.map((f,i)=>({kind:'sack',name:'stool pool '+(i?'right':'left'),at:[f.x,-f.z,.075],turn:f.turn})),
]
export const seats:Seat[]=[...stationSeats as Raw[],...own].map((s,id)=>({id,label:s.name,kind:s.kind as Kind,
  at:new T.Vector3(s.at[0],s.at[2],-s.at[1]),turn:new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),s.turn),
  eye:new T.Vector3(...eyes[s.kind as Kind]),...s.couple?{couple:true}:{}}))
export const cinemaSeats=seats.length
// What visitors can choose: the seats of the station, then the stools at the rail.
export const choices=seats.filter(s=>s.id<stationSeats.length+railStools.length)
export const front=Math.max(0,seats.findIndex(s=>s.label==='Chair B1 left'))

// The rooms that shiny things mirror: inside, and the terrace with the pool.
type V3=[number,number,number]
export const boxes:{at:V3;lo:V3;hi:V3;lamps:number}[]=[
  {at:[0,3.1,3.4],lo:[-wall.x,-.02,-2.95],hi:[wall.x,5.3,12.9],lamps:1},
  {at:[0,1.5,-4.9],lo:[-7.4,-.1,-8.9],hi:[7.4,5.4,-1.2],lamps:1},
]
export type Place={name:string;eye:V3;look:V3;fov:number}
export const places:Record<string,Place>={
  faces:{name:'Facing the creatures',eye:[0,1.55,-3.0],look:[0,1.05,2.2],fov:74},
  bar:{name:'The bar',eye:[-2.9,3.85,8.75],look:[1.0,3.25,12.6],fov:66},
  keeper:{name:'Behind the bar',eye:[2.3,3.95,12.15],look:[-1.4,3.05,4.5],fov:72},
  pool:{name:'By the pool',eye:[-5.1,1.55,-7.9],look:[1.2,1.7,2.2],fov:74},
  bow:{name:'At the bow, over the clouds',eye:[1.6,1.66,-8.35],look:[-14,-1.5,-40],fov:70},
  garden:{name:'Along the garden',eye:[8.5,2.95,8.2],look:[5.9,1.15,-3.2],fov:60},
  roof:{name:'Under the open roof',eye:[-.4,2.35,5.4],look:[.2,5.9,1.2],fov:84},
  clouds:{name:'Over the edge',eye:[7.9,1.9,-9.4],look:[-12,-3.4,-30],fov:62},
}

// For the small guests (station/guests.ts): more of the low seats stay free than in the station.
export const free=['sack ivory 5','nest 22','sack ivory 21']
export const lit:{lo:V3;hi:V3}={lo:[-4.4,.12,-2.4],hi:[4.4,4.1,12.1]}
export const ground=floorAt
