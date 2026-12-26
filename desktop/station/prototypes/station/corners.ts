// Unpacks lists of triangles that were packed with meshoptimizer's index codec (version 1).
// The format is described in its meshopt_decoder_reference.js, MIT licence, © 2016-2024 Arseny Kapoulkine.
// Same result as that file, but the two short memories go round in a ring, which makes it some ten times faster.
export function corners(source:Uint8Array,count:number){
  const out=new Uint32Array(count),n=count/3,tail=source.length-16,E=new Uint32Array(32),V=new Uint32Array(16)
  let data=1+n,next=0,last=0,e=0,v=0,o=0
  const far=()=>{let k=0,b=128;for(let i=0;b>127;i+=7){b=source[data++];k|=(b&127)<<i}return last=last+(k>>>1^-(k&1))>>>0}
  for(let i=1;i<=n;i++){
    const code=source[i],h=code>>4,l=code&15
    if(h<15){
      const a=E[e-1-h*2&31],b=E[e-2-h*2&31];let c:number
      if(!l)c=V[v++&15]=next++
      else if(l<13)c=V[v-1-l&15]
      else c=V[v++&15]=l===13?--last:l===14?++last:far()
      E[e++&31]=b;E[e++&31]=c;E[e++&31]=c;E[e++&31]=a
      out[o++]=a;out[o++]=b;out[o++]=c
    }else{
      const own=l>13,q=own?source[data++]:source[tail+l],z=q>>4,w=q&15;if(own&&!q)next=0
      const a=l===15?far():next++,b=!z?next++:own&&z===15?far():V[v-z&15],c=!w?next++:own&&w===15?far():V[v-w&15]
      V[v++&15]=a;if(!z||own&&z===15)V[v++&15]=b;if(!w||own&&w===15)V[v++&15]=c
      E[e++&31]=a;E[e++&31]=b;E[e++&31]=b;E[e++&31]=c;E[e++&31]=c;E[e++&31]=a
      out[o++]=a;out[o++]=b;out[o++]=c
    }
  }
  return out
}
