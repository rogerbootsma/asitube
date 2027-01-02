import http from 'node:http'
import {readFile} from 'node:fs/promises'
import {resolve,extname,sep} from 'node:path'
import {readManifest,stagePath} from './desktop/classic-delivery.mjs'
import ride from './desktop/asset-manifest.json' with {type:'json'}
const root=resolve('dist')
const classic=await readManifest()
import station from './desktop/station-manifest.json' with {type:'json'}
const stage=resolve('qa/station-assets')
const assets=new Set([ride.filename,...Object.values(station.files).map(f=>f.path),...Object.values(classic.files).map(f=>f.filename)])
const port=Number(process.argv[2]||4179)
const mime={'.webmanifest':'application/manifest+json','.ico':'image/x-icon','.webp':'image/webp','.json':'application/json','.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.txt':'text/plain; charset=utf-8','.xml':'application/xml'}
http.createServer(async(req,res)=>{
  try{
    if(req.headers.host!=='127.0.0.1:'+port || !['GET','HEAD'].includes(req.method)){
      res.writeHead(403).end()
      return
    }
    const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if(/^\/(station|clouds|cinema|sea|cadillac)$/.test(pathname)){
      res.writeHead(301,{Location:pathname+'/'+new URL(req.url,'http://localhost').search}).end()
      return
    }
    const name=pathname.slice(1)
    const asset=assets.has(name)
    const file=asset?resolve(stage,name):resolve(root,'.'+(pathname.endsWith('/')?pathname+'index.html':pathname))
    if(!asset&&!file.startsWith(root+sep)){res.writeHead(403).end();return}
    const data=await readFile(file)
    res.writeHead(200,{'Content-Type':asset?'application/octet-stream':mime[extname(file)]||'application/octet-stream',
      'Content-Length':data.length,'Cache-Control':asset?'public,max-age=31536000,immutable':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(data)
  }catch{res.writeHead(404).end('Not found')}
}).listen(port,'127.0.0.1',()=>console.log('ASITube preview: http://127.0.0.1:'+port))
