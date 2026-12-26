import * as T from 'three'

// A walk through the whole station that needs no hands: from the cinema to the
// restaurant, down the stairs, past a hotel room to the observatory, and once
// round the outside. Each stop: place of the eyes, what they look at, seconds of rest.
type Stop=[number,number,number,number,number,number,number?]
const stops:Stop[]=[
  [0,3.12,6.5,0,2.4,-6,3.5],[.05,3.12,7.0,4,2.5,3],[.05,3.12,7.7,3,2.3,14],[0,3.12,8.9,0,1.9,16],[0,1.72,13.5,0,1.5,24],[0,1.62,15.8,0,1.6,27,.6],[-.5,1.62,17.9,-3.2,1.35,15.2,1.8],[.3,1.6,19.1,-.4,1.1,24],
  [1.1,1.6,20.5,2.6,.9,25,1.2],[1.8,1.6,20.5,1.9,.1,14],[1.8,-.1,16.9,1.8,-2.1,10.5],[1.75,-2.16,13.2,.2,-2.6,9.4,.8],[.5,-2.17,12.7,-.4,-2.5,19],[0,-2.17,14.8,0,-2.3,25],[0,-2.17,21.2,-1.2,-2.35,23.4],[-.55,-2.17,22.2,-3,-2.5,21.7],
  [-1.5,-2.15,22.0,-4.4,-2.9,20.8,2],[-.45,-2.17,22.1,.3,-2.3,18],[0,-2.17,20.6,0,-2.35,10],[0,-2.17,13,0,-2.4,0],[0,-2.17,8.3,0,-2.5,-3,1.2],[.9,-2.17,7.55,1.2,-2.6,0],[1.95,-2.15,6.0,.8,-2.9,-1],[1.95,-2.1,2.2,-.1,-3.9,-.9,3],
]
const pace=1.25,outsideFor=16
const eyes=stops.map(s=>new T.Vector3(s[0],s[1],s[2])),aims=stops.map(s=>new T.Vector3(s[3],s[4],s[5]))
// When each stop is reached and left.
const at:number[]=[],off:number[]=[];{let t=0;stops.forEach((s,i)=>{if(i){const turn=eyes[i].clone().sub(aims[i]).angleTo(eyes[i-1].clone().sub(aims[i-1]));t+=Math.max(eyes[i].distanceTo(eyes[i-1])/pace,turn*1.35,.5)}at.push(t);t+=s[6]??0;off.push(t)})}
export const walkTime=off[off.length-1],tourTime=walkTime+outsideFor
// Smooth through all stops, standing still where there is a rest.
function between(list:T.Vector3[],i:number,t:number,out:T.Vector3){
  const a=list[i],b=list[i+1],d=at[i+1]-off[i]
  const slope=(k:number,o:T.Vector3)=>{if(k<=0||k>=list.length-1||off[k]>at[k])return o.set(0,0,0);return o.copy(list[k+1]).sub(list[k-1]).divideScalar(at[k+1]-off[k-1])}
  const m0=slope(i,new T.Vector3()),m1=slope(i+1,new T.Vector3()),s=t,s2=s*s,s3=s2*s
  return out.set(0,0,0).addScaledVector(a,2*s3-3*s2+1).addScaledVector(m0,(s3-2*s2+s)*d).addScaledVector(b,-2*s3+3*s2).addScaledVector(m1,(s3-s2)*d)
}
// Where the eyes are after so many seconds. Returns false for the part outside.
export function along(t:number,eye:T.Vector3,aim:T.Vector3){
  if(t>=walkTime)return false
  let i=0;while(i<stops.length-1&&t>at[i+1])i++
  if(t<=off[i]||i===stops.length-1){eye.copy(eyes[i]);aim.copy(aims[i]);return true}
  const k=(t-off[i])/(at[i+1]-off[i]);between(eyes,i,k,eye);between(aims,i,k,aim);return true
}
