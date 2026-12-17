// Four deterministic prints. No external fonts, images or thumbnail requests.
export function print(film,index){
  const c=document.createElement('canvas'),g=c.getContext('2d')
  c.width=960;c.height=540
  let seed=812+index
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  function circle(x,y,r,fill){
    g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill()
  }
  function aura(x,y,r,colors){
    const fill=g.createRadialGradient(x,y,0,x,y,r)
    colors.forEach((v,i)=>fill.addColorStop(i/(colors.length-1),v))
    circle(x,y,r,fill)
  }
  g.fillStyle='#05091a';g.fillRect(0,0,960,540)
  const x=640,y=207,hue=film.color
  aura(x,y,620,['#ffdec6',hue,'#232239','#070d1d'])
  for(let i=0;i<1800;i++)circle(rand()*960,rand()*540,rand()*1.35,'#ffffff77')
  if(index<2){
    circle(x,y,143,'#ffecbc')
    for(let i=0;i<25;i++){
      g.fillStyle=hue+'55';g.fillRect(480,y+i*6,315,i*.15)
    }
    for(let j=0;j<4;j++)for(let a=-10;a<960;){
      const w=9+rand()*53,b=120+j*78+rand()*160+115*Math.sin(a/138+3)
      g.fillStyle=['#a0444e66','#622a45aa','#241932','#090c1e'][j]
      g.fillRect(a,b,w,540-b);g.fillRect(a+w*.3,b-rand()*45,2,50)
      for(let u=a+3;u<a+w-3;u+=6)for(let v=b+4;v<540;v+=8){
        if(rand()<.24){g.fillStyle=rand()<.8?'#ffd79699':'#7acaff77';g.fillRect(u,v,2,3)}
      }
      a+=w+rand()*8
    }
    if(!index){
      g.shadowBlur=14;g.shadowColor=hue;g.strokeStyle='#ffde9e';g.lineWidth=4
      g.beginPath()
      for(let i=0;i<54;i++)g.lineTo(i*19,47+6*i+rand()*62+Math.sin(i*.49)*31)
      g.stroke()
    }else{
      for(let k=0;k<3;k++){
        g.save();g.translate(672+(k-1)*164,k===1?150:230);g.scale(k===1?1:.6,k===1?1:.6)
        g.fillStyle='#0c1123';g.fillRect(-34,105,68,95)
        for(const [w,h,b] of [[169,167,0],[330,260,184]]){
          g.beginPath();g.roundRect(-w/2,b,w,h,54);g.fill();g.strokeStyle='#ffb978';g.lineWidth=4;g.stroke()
        }
        g.fillStyle='#ff5a47';g.fillRect(-58,70,116,7)
        g.restore()
      }
    }
  }else{
    circle(x,y,164,'#ddffff')
    aura(x,y,161,['#050722','#07122b','#171735',hue])
    for(let j=0;j<45;j++){
      g.beginPath();g.ellipse(x,y,182+j*4,25+j*1.6,index===2?j*.069:-.35,0,7)
      g.strokeStyle=j%4===0?'#ffffffbb':hue+'77';g.lineWidth=rand()*2;g.stroke()
    }
    if(index===2)for(let i=0;i<110;i++){
      let a=rand()*6.28,r=rand()*154
      circle(x+Math.cos(a)*r,y+Math.sin(a)*r,rand()*4,'#a4ffff')
    }
    aura(790,129,104,['#fff','#ffedb166','#ffeeb000'])
  }
  const pixels=g.getImageData(0,0,960,540)
  for(let i=0;i<pixels.data.length;i+=4){
    const d=rand()*17-8
    for(let j=0;j<3;j++)pixels.data[i+j]+=d
  }
  g.putImageData(pixels,0,0)
  return c.toDataURL('image/jpeg',.84)
}
