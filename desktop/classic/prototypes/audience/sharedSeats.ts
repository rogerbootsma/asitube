import * as T from 'three'
import type {makeAnimal} from '../../../cinema/seatAnimals'

const engine={Group:T.Group,Mesh:T.Mesh,LineSegments:T.LineSegments,BufferGeometry:T.BufferGeometry,
  BufferAttribute:T.BufferAttribute,RawShaderMaterial:T.RawShaderMaterial,Texture:T.Texture,
  Vector3:T.Vector3,DoubleSide:T.DoubleSide,GLSL3:T.GLSL3,SRGBColorSpace:T.SRGBColorSpace,
  Color:T.Color,Vector2:T.Vector2,DataTexture:T.DataTexture,FloatType:T.FloatType,RGBAFormat:T.RGBAFormat,
  DynamicDrawUsage:T.DynamicDrawUsage} as const
export type RoomContext={T:typeof engine;root:T.Group;shade?:T.Scene;lighting:string;uniforms:Record<string,T.IUniform>;own?:boolean}
export type Position={id:number;x:number;y:number;z:number;turn:number;chair?:{x:number;y:number;z:number}}
type Animal=Awaited<ReturnType<typeof makeAnimal>>
export type Plan={seats:Record<number,string>; crowd:boolean; you?:string; load:(id:string,context:RoomContext)=>Promise<Animal>}

// User reservations supersede the generated audience. Keep the original cast
// for undo and never leave a second copy of a manually selected character.
export function arrange(plan:Plan, ids:number[], codes:string[], original:number[], order:number[], limit:number) {
  const reserved=new Set(Object.values(plan.seats))
  const result=ids.map(id=>codes.indexOf(plan.seats[id]))
  if(!plan.crowd)return result
  let spare=limit-Object.values(plan.seats).filter(Boolean).length
  for(const i of order){
    const who=original[i]
    if(spare>0 && !Object.hasOwn(plan.seats,ids[i]) && who>=0 && !reserved.has(codes[who])){
      result[i]=who
      spare--
    }
  }
  return result
}

export function animals(context:Omit<RoomContext,'T'>,position:(i:number)=>Position,refresh:()=>void,fail:()=>void){
  const active=new Map<string,Animal>(),pending=new Set<string>()
  let target=new Map<string,number>(),closed=false,clock=0
  // Your own body follows the seat you look from. It is no companion and takes no place from one.
  let you:Animal|undefined,wanted='',at=-1
  function own(plan:Plan){
    const id=plan.you||''
    if(id===wanted)return
    wanted=id;you?.dispose();you=undefined;at=-1
    if(id)plan.load(id,{...context,T:engine,own:true}).then(body=>{
      if(closed||wanted!==id){body.dispose();return}
      you=body;refresh()
    },()=>{if(!closed&&wanted===id){wanted='';fail()}})
  }
  function sync(plan:Plan){
    own(plan)
    target=new Map(Object.entries(plan.seats).filter(([,id])=>id&&!id.startsWith('produce:')).map(([seat,id])=>[id,+seat]))
    for(const [id,animal] of active)if(!target.has(id)){animal.dispose();active.delete(id)}
    for(const [id,seat] of target){
      const guest=active.get(id)
      if(guest){guest.move(position(seat));continue}
      if(pending.has(id))continue
      pending.add(id)
      plan.load(id,{...context,T:engine}).then(animal=>{
        pending.delete(id)
        if(closed||!target.has(id)){animal.dispose();return}
        animal.move(position(target.get(id)!));active.set(id,animal);refresh()
      },()=>{pending.delete(id);if(!closed&&target.has(id))fail()})
    }
  }
  return {sync,has:(seat:number)=>[...target.values()].includes(seat),get count(){return active.size+(you?1:0)},
    update(dt:number,sitting:number){
      clock+=dt
      if(you){
        if(sitting>=0&&sitting!==at)you.move(position(at=sitting))
        you.update(clock,sitting)
      }
      for(const animal of active.values())animal.update(clock,sitting)},
    dispose(){closed=true;you?.dispose();you=undefined;for(const a of active.values())a.dispose();active.clear()}}
}
