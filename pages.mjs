// Titles, link previews and canonical addresses for the static entry pages.
// Uses no dependencies, because the Pages validator renders the same text again.
const site='https://asitube.com/'
const escape=s=>s.replace(/\s+/g,' ').trim().replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const card={image:site+'brand/social-card-1200x630.png',width:1200,height:630}
const about='Explore AI films in ASITube’s virtual cinemas. On desktop, connect your YouTube channel to read and post comments while watching.'
const rooms={
  'station/':['Orbital Station','Watch AI films from a space station above Earth.'],
  'clouds/':['Cloud House','Watch AI films in a house that flies above the clouds, with a pool under the screen and a bar at the back.'],
  'cinema/':['Classic Cinema','Watch AI films in a red velvet cinema with an animated audience.'],
  'sea/':['Open Sea','Watch AI films afloat, with a tropical island and changing weather.'],
  'cadillac/':['Cadillac in Space','Watch AI films from the back seat of a Cadillac among the stars.'],
}
export function entryPages(films){
  return ['','cinema/','station/','clouds/','sea/','cadillac/','@ASITube/flow/',...films.map(f=>'watch/yt/'+f.id+'/')]
}
export function pageHead(path,films){
  const id=path.match(/^watch\/yt\/([\w-]{11})\/$/)?.[1]
  const film=id&&films.find(f=>f.id===id)
  if(id&&!film)throw Error('Unknown film page '+path)
  const room=rooms[path]
  const title=film?film.title+' — ASITube':room?room[0]+' — ASITube':'ASITube — Video Flow'
  const text=film?'Watch this '+film.theme+' film by '+film.creator+' in ASITube’s virtual cinemas.':room?room[1]:about
  const image=film?{image:site+'thumbnails/'+id+'-large.jpg',width:1280,height:720}:card
  // The former channel address opens the homepage.
  const url=site+(path==='@ASITube/flow/'?'':path)
  return [
    '<title>'+escape(title)+'</title>',
    '<meta name="description" content="'+escape(text)+'">',
    '<meta property="og:site_name" content="ASITube">',
    '<meta property="og:type" content="website">',
    '<meta property="og:title" content="'+escape(film?film.title:title)+'">',
    '<meta property="og:description" content="'+escape(text)+'">',
    '<meta property="og:url" content="'+url+'">',
    '<meta property="og:image" content="'+image.image+'">',
    '<meta property="og:image:width" content="'+image.width+'">',
    '<meta property="og:image:height" content="'+image.height+'">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:site" content="@ASI_Tube">',
    '<link rel="canonical" href="'+url+'">',
  ].join('\n')
}
export function sitemap(films){
  const paths=['','identity.html','privacy.html','legal.html','about.html',...Object.keys(rooms),...films.map(f=>'watch/yt/'+f.id+'/')]
  return '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+
    paths.map(p=>'<url><loc>'+site+p+'</loc></url>').join('')+'</urlset>\n'
}
