// Weather presets. Everything here can be blended, so one sea slowly becomes the next.
export type State=Record<string,number>
const base:State={wind:6,direction:-17,fetch:14,height:1,swell:.3,swellFrom:12,swellLength:46,chop:1.05,ripples:1,whitecaps:0,
 depth:60,light:1,sparkle:.6,sun:30,azimuth:-18,mist:.18,ev:0,cover:.35,towers:.25,cirrus:.6,drift:1,rain:0,snow:0,bolts:0,glow:0,aurora:0,spouts:0,spoutSize:1,dare:.7,island:0,shore:15,side:-14,along:-30,wr:.0032,wg:.0225,wb:.0520,deck:0,cloudy:.5,sown:7,galaxy:1,moon:1.6,seat:0,fire:1}
const tropic={wr:.0030,wg:.0420,wb:.0620},north={wr:.0060,wg:.0250,wb:.0300},ink={wr:.0024,wg:.0130,wb:.0300}
const set=(name:string,s:State):[string,State]=>[name,{...base,...s}]
export const presets:Record<string,[string,State]>={
 lagoon:set('Clear lagoon',{sown:18,deck:2,...tropic,wind:4.6,fetch:5,height:1,swell:.10,swellLength:24,ripples:.95,chop:1,depth:2.3,light:1.15,ev:.3,sun:46,azimuth:-58,cover:.30,towers:.18,cirrus:.7,sparkle:.8}),
 glass:set('Glass',{sown:12,deck:2,...tropic,wind:1.5,fetch:4,height:.5,swell:.07,swellLength:34,ripples:.34,chop:.8,sun:24,azimuth:-24,cover:.34,cirrus:1.1,towers:.35,depth:5.5,ev:.2,wg:.034,wb:.060}),
 island:set('Tropical island',{sown:23,deck:2,...tropic,wind:4.4,fetch:7,height:.9,swell:.16,swellLength:30,ripples:.9,depth:3.4,light:1.1,ev:.62,sun:50,azimuth:-122,cover:.32,towers:.46,cirrus:.5,mist:.10,sparkle:.8,island:1,along:62,side:34}),
 beach:set('Tropical beach',{sown:27,deck:2,...tropic,wind:4.4,fetch:7,height:.9,swell:.16,swellLength:30,ripples:.9,depth:3.4,light:1.1,ev:.62,sun:50,azimuth:-122,towers:.46,cirrus:.5,mist:.10,sparkle:.8,island:1,cover:.28}),
 camp:set('Night on the beach',{sown:12,deck:2,...tropic,wind:4.2,fetch:7,height:.9,swell:.14,swellLength:30,ripples:.8,depth:3.4,sun:-17,azimuth:33,cover:.16,towers:.2,cirrus:.25,mist:.06,sparkle:.9,glow:.8,ev:-.4,island:1,seat:1,side:180,shore:-13,along:-22}),
 lounge:set('Beach chairs',{sown:27,deck:2,...tropic,wind:4.4,fetch:7,height:.9,swell:.16,swellLength:30,ripples:.9,depth:3.4,light:1.1,ev:.5,sun:38,azimuth:-62,towers:.46,cirrus:.5,mist:.10,sparkle:.8,cover:.28,island:1,seat:1,side:180,shore:-13,along:-22,fire:0}),
 noon:set('Tropical noon',{sown:9,deck:1,...tropic,wind:5.6,fetch:9,height:1,swell:.22,depth:4.2,light:1.1,ev:.25,sun:70,azimuth:-24,cover:.42,towers:.42,cirrus:.3}),
 golden:set('Golden hour',{sown:31,deck:2,wind:4.8,fetch:14,height:.95,swell:.35,sun:7.5,azimuth:-9,cover:.36,towers:.3,cirrus:1.3,mist:.35,sparkle:.9,wg:.024,wb:.040}),
 sunset:set('Last light',{sown:5,deck:4,wind:5.4,fetch:15,height:1.05,swell:.40,sun:1.4,azimuth:-10,cover:.34,towers:.22,cirrus:1.5,mist:.42,ev:-.08,sparkle:.9,...ink}),
 wind:set('Wind swell',{sown:16,deck:3,wind:9.2,fetch:40,direction:24,swellFrom:8,height:1,swell:.75,swellLength:58,ripples:1.15,chop:1.15,whitecaps:.34,sun:36,azimuth:42,cover:.42,towers:.2,cirrus:.8}),
 rain:set('Summer rain',{...north,wind:5.2,fetch:14,height:.85,swell:.22,sun:42,azimuth:25,cover:.90,towers:.45,mist:.95,rain:.75,ripples:.8,cirrus:0,wg:.034,wb:.040}),
 mist:set('Sea mist',{deck:0,...north,wind:2.6,fetch:12,height:.8,swell:.28,sun:13,azimuth:8,mist:2.6,cover:.45,towers:.1,cirrus:0,ripples:.7}),
 gale:set('Gale',{sown:3,deck:5,...north,wind:13.5,fetch:55,direction:30,swellFrom:14,height:.92,swell:1.15,swellLength:70,ripples:1.2,chop:1.15,whitecaps:.62,sun:27,azimuth:38,cover:.66,towers:.4,mist:.5,wg:.036,wb:.050}),
 storm:set('Wild storm',{...north,wind:17,fetch:75,direction:-26,swellFrom:-8,height:1.0,swell:2,swellLength:76,ripples:1.2,chop:1.22,whitecaps:.92,sun:31,azimuth:20,cover:.93,towers:.8,cirrus:0,mist:.9,rain:.5,ev:-.25,wg:.050,wb:.056}),
 thunder:set('Thunderstorm',{...north,wind:12,fetch:40,direction:-20,swellFrom:-4,height:.9,swell:.9,swellLength:66,whitecaps:.55,sun:4,azimuth:120,cover:.95,towers:1,cirrus:0,mist:.8,rain:.9,bolts:1,ev:-1.0,wg:.022,wb:.030}),
 spouts:set('Waterspouts',{...tropic,wind:5.6,fetch:20,height:.9,swell:.35,direction:-20,sun:13,azimuth:-34,cover:.52,towers:.62,cirrus:.5,mist:.45,sparkle:.8,spouts:3,spoutSize:.75,dare:.8,ev:.1,wg:.034,wb:.052}),
 tornado:set('Tornado',{...north,wind:14,fetch:45,direction:-22,swellFrom:-6,height:.95,swell:1.0,swellLength:62,chop:1.18,whitecaps:.68,sun:8,azimuth:-62,cover:.94,towers:.95,cirrus:0,mist:.55,rain:.22,bolts:.5,spouts:1,spoutSize:2.4,dare:1,ev:-.25,wg:.034,wb:.040}),
 snow:set('Snowfall',{...ink,wind:3.4,fetch:9,height:.8,swell:.2,sun:16,azimuth:-22,cover:.88,towers:.1,mist:1.25,snow:.85,cirrus:0,ripples:.75,wg:.021,wb:.028}),
 night:set('Moonlit night',{sown:44,deck:2,...ink,wind:4.6,fetch:14,height:.95,swell:.35,sun:-14,azimuth:17,cover:.30,towers:.2,cirrus:.5,ev:-.05,sparkle:.9,glow:.3}),
 plankton:set('Glowing plankton',{...ink,wind:3,fetch:7,height:.7,swell:.14,sun:-44,azimuth:150,cover:.12,towers:.1,cirrus:.2,glow:1,ev:-.7}),
 aurora:set('Northern lights',{...ink,wind:2.4,fetch:7,height:.65,swell:.15,sun:-40,azimuth:165,cover:.10,towers:.1,cirrus:0,aurora:1,ripples:.6,ev:.05}),
}

// What visitors choose: where the gang is, whether there is an island, the time of day and the weather. All four combine freely.
export type Choice={place:string,island:boolean,time:string,preset:string}
export const places:[string,string][]=[['beach','On the beach'],['shallow','In shallow water'],['deep','In deep water']]
// clear: only while the sky is open. Rain and storm keep their own clouds and haze.
export const times:Record<string,[string,State,State]>={
 morning:['Morning',{sun:17,azimuth:-64,ev:.35},{sown:27,mist:.26,cirrus:.9,cover:.28}],
 day:['Midday',{sun:50,azimuth:-122,ev:.55},{}],
 golden:['Golden hour',{sun:7.5,azimuth:-9,ev:0},{sown:31,deck:2,cover:.36,towers:.3,cirrus:1.3,mist:.35}],
 sunset:['Sunset',{sun:1.4,azimuth:-10,ev:-.08},{sown:5,deck:4,cover:.34,towers:.22,cirrus:1.5,mist:.42}],
 night:['Night',{sun:-17,azimuth:33,ev:-.4},{sown:12,deck:2,cover:.16,towers:.2,cirrus:.25,mist:.06,glow:.8}],
}
export const weathers:[string,string][]=[['lagoon','Clear'],['glass','Calm and glassy'],['noon','Fair, with clouds'],['wind','Wind swell'],['rain','Summer rain'],['mist','Sea mist'],['gale','Gale'],['storm','Wild storm'],['thunder','Thunderstorm'],['spouts','Waterspouts'],['tornado','Tornado'],['snow','Snowfall'],['aurora','Northern lights']]
// Names from before, still in somebody's browser or in a link.
export const old:Record<string,Partial<Choice>>={golden:{preset:'lagoon',time:'golden'},sunset:{preset:'lagoon',time:'sunset'},night:{preset:'lagoon',time:'night'},plankton:{preset:'lagoon',time:'night'},island:{preset:'lagoon',place:'shallow',island:true,time:'day'},beach:{preset:'lagoon',place:'shallow',island:true,time:'day'},lounge:{preset:'lagoon',place:'beach',time:'day'},camp:{preset:'lagoon',place:'beach',time:'night'}}
export function compose({place,island,time,preset}:Choice):State{
 const w=presets[preset][1],[,light,open]=times[time],s={...w,...light},clear=w.cover<.6&&w.rain+w.snow+w.bolts+w.spouts+w.aurora===0&&w.mist<1
 if(clear&&preset!=='noon')Object.assign(s,open)
 else{s.ev=light.ev*(w.cover>.8?.4:1)+Math.max(-.6,w.ev<0?w.ev:0);if(clear)s.glow=light.sun<-3?.8:0}
 if(light.sun<-3&&!clear)s.glow=.3
 const land=island||place==='beach',near=place!=='deep',calm=w.wind<7
 s.island=+land;s.seat=+(place==='beach')
 // The chairs look out to sea, the floats look along the beach, and from the deep water the whole island is in view.
 Object.assign(s,place==='beach'?{side:180,shore:-13,along:-22}:near?{side:-14,shore:15,along:-30}:{side:22,shore:230,along:20})
 if(near){
   if(calm&&clear)Object.assign(s,{fetch:Math.min(w.fetch,7),height:Math.min(w.height,.9),swell:Math.min(w.swell,.16),swellLength:30})
   // Without a coast this is a sandbank: big waves need more water under them, and get smaller on it.
   if(land)s.depth=Math.min(w.depth,3.4)
   else{s.swell=Math.min(s.swell,.9);s.height=s.height*(w.wind>9?.7:1);s.depth=1.7+1.6*s.swell+.09*Math.max(0,w.wind-5)}
 }else{
   s.depth=60
   if(w.wr===tropic.wr)Object.assign(s,{wr:base.wr,wg:base.wg,wb:base.wb})
   if(calm&&clear&&preset!=='glass')Object.assign(s,{fetch:14,height:1,swell:Math.max(w.swell,.3),swellLength:46})
 }
 s.fire=light.sun<5&&w.rain<.3?1:0
 return s
}
