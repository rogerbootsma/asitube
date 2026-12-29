// Everything the menu has to know about the people. Small, because it is part of the first page.
// One line of text is one complete person: person:<body>:<outfit>:<colours>:<tone><finish><skin>
export type Person={body:string,outfit:string,seed:number,tone:'b'|'m',finish:'f'|'c'|'p',skin:'n'|'p'}
export type Sex='f'|'m'
const bodies:Record<Sex,string[]>={f:['04','05','06','07','08'],m:['01','02','03']}
export const outfits:Record<Sex,Record<string,string>>={
  f:{tea:'Tea dress',teamini:'Short tea dress',cocktail:'Short-sleeve cocktail dress',datemini:'Off-shoulder mini',slip:'Slip dress',skater:'Short flared dress',funnel:'Funnel-collar shift dress',gala:'Gala gown',galav:'Gala gown, deep neckline',slit:'Gown with a slit',evening:'Long-sleeve evening gown',wrap:'Wrap jacket and pleated skirt',miniskirt:'Knit top and short skirt',blazer:'Blazer and short skirt',crop:'Cropped jacket and skirt',coatdress:'Wrap coat dress',longcoat:'Long coat and wide trousers',jumpsuit:'Jumpsuit',suit:'Fitted trouser suit',bell:'Bell-sleeve jacket and trousers'},
  m:{peacoat:'Double-breasted jacket',trench:'Belted wrap coat',marigold:'Short jacket, pleated trousers',bomber:'Zip jacket',copper:'Suit with wide trousers',utility:'Work jacket',longcoat:'Long coat',track:'Track jacket',tunic:'Sharp-shoulder wrap jacket',tux:'Tuxedo',waistcoat:'Waistcoat and tie',rolled:'Shirt, rolled sleeves',tee:'T-shirt'},
}
const names:Record<Sex,string[]>={f:['Mira','Ava','Lena','Noor','Ines','Zuri','Pia','Yuki','Rosa','Elif','Sana','Cleo'],m:['Felix','Omar','Jonas','Kenji','Mateo','Tariq','Luca','Anton','Kofi','Emil']}
export const mostPeople=12
export const sexOf=(p:Person):Sex=>+p.body<4?'m':'f'
export function parsePerson(id:unknown):Person|null{
  const m=typeof id==='string'&&id.match(/^person:(0[1-8]):([a-z]{2,12}):([1-9]\d{0,4}):([bm])([fcp])([np])$/)
  if(!m)return null
  const p={body:m[1],outfit:m[2],seed:+m[3],tone:m[4],finish:m[5],skin:m[6]} as Person
  return Object.hasOwn(outfits[sexOf(p)],p.outfit)?p:null
}
export const personId=(p:Person)=>'person:'+[p.body,p.outfit,p.seed,p.tone+p.finish+p.skin].join(':')
export const isPerson=(id:string)=>!!parsePerson(id)
export function personName(id:string){
  const p=parsePerson(id)
  if(!p)return ''
  const list=names[sexOf(p)]
  return list[p.seed%list.length]+' · '+outfits[sexOf(p)][p.outfit]
}
// Other colours for the same person: 60 seeds further is the same name.
export const recolor=(p:Person,random=Math.random)=>personId({...p,seed:(p.seed%60||60)+60*Math.floor(random()*1600)})
// `like` keeps the tone, finish and skin somebody chose before.
export function randomPerson(sex:Sex,like?:Person|null,random=Math.random){
  const one=<T,>(list:T[])=>list[Math.floor(random()*list.length)]
  const p:Person={body:one(bodies[sex].filter(b=>b!==like?.body)),outfit:one(Object.keys(outfits[sex])),seed:1+Math.floor(random()*99999),
    tone:like?.tone??'b',finish:like?.finish??'f',skin:like?.skin??'n'}
  return personId(p)
}
