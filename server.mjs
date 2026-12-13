import http from 'node:http'
import {readFileSync} from 'node:fs'
const files={'/':'index.html','/app.js':'app.js','/keycloak.js':'node_modules/keycloak-js/lib/keycloak.js'}
for(const port of [3001,3002]){
 http.createServer((req,res)=>{
  const path=req.url.split('?')[0]
  if(!Object.hasOwn(files,path)){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':(path==='/'?'text/html':'text/javascript')+'; charset=utf-8','Cache-Control':'no-store','Referrer-Policy':'no-referrer'})
  res.end(readFileSync(files[path]))
 }).listen(port,'127.0.0.1',()=>console.log('http://localhost:'+port))
}
