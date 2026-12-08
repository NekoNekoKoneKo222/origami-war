'use strict';
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const online = require('./server/online.cjs');
const root = fs.realpathSync(__dirname);
const port = Number(process.env.PORT || process.env.PV_PORT || 3035);
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.bin':'application/octet-stream','.wasm':'application/wasm','.ttf':'font/ttf','.woff':'font/woff','.woff2':'font/woff2','.ogg':'audio/ogg','.mp3':'audio/mpeg','.wav':'audio/wav','.mp4':'video/mp4','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8'};
const entryFiles = new Set(['index.html','styles.css','style.css','favicon.ico','manifest.json','LICENSES.txt']);
const assetDirs = new Set(['assets','dist']);
function reply(res, code, body, method='GET') {res.writeHead(code, {'Content-Type':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(method==='HEAD'?undefined:body);}
function request(req,res) {
  if (!['GET','HEAD'].includes(req.method)) return reply(res,405,'Method not allowed',req.method);
  let url;
  try {url=decodeURIComponent(String(req.url).split('?')[0]);}catch{return reply(res,400,'Bad request',req.method);}
  if (!url.startsWith('/') || /[\\\x00-\x1f]/.test(url)) return reply(res,400,'Bad request',req.method);
  if (url==='/WW') {res.writeHead(308,{'Location':'/WW/','Cache-Control':'no-store'});return res.end();}
  // Tailscale may strip the mount path; accept either form locally.
  if (url.startsWith('/WW/')) url=url.slice(3);
  if (url==='/healthz') {res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});return res.end(req.method==='HEAD'?undefined:JSON.stringify({ok:true,multiplayer:true,protocol:online.PROTOCOL,transport:['websocket'],flow:'latest-state-stream'}));}
  if (url==='/') url='/index.html';
  const parts=url.slice(1).split('/');
  if (parts.some(p=>!p||p.startsWith('.')||p.includes(':'))) return reply(res,404,'Not found',req.method);
  const ext=path.extname(url).toLowerCase();
  if (!(parts.length===1&&entryFiles.has(parts[0])) && !(parts.length>1&&assetDirs.has(parts[0])&&mime[ext])) return reply(res,404,'Not found',req.method);
  const target=path.join(root,...parts);
  fs.realpath(target,(err,real)=>{
    if(err||!real.startsWith(root+path.sep)) return reply(res,404,'Not found',req.method);
    fs.stat(real,(err,stat)=>{
      if(err||!stat.isFile()) return reply(res,404,'Not found',req.method);
      const etag='W/\"'+stat.size.toString(16)+'-'+Math.floor(stat.mtimeMs).toString(16)+'\"';
      const headers={'Content-Type':mime[ext]||'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-cache','ETag':etag,'Vary':'Accept-Encoding','X-Content-Type-Options':'nosniff'};
      if(req.headers['if-none-match']===etag){delete headers['Content-Length'];res.writeHead(304,headers);return res.end();}
      const deliver=(file)=>{if(req.method==='HEAD'){res.writeHead(200,headers);return res.end();}const stream=fs.createReadStream(file);stream.on('error',()=>{if(!res.headersSent)reply(res,500,'Read error');else res.destroy();});stream.once('open',()=>{res.writeHead(200,headers);stream.pipe(res);});res.on('close',()=>stream.destroy());};
      if(['.js','.css','.html'].includes(ext)&&/(?:^|,|\s)gzip(?:,|;|\s|$)/i.test(req.headers['accept-encoding']||'')){fs.stat(real+'.gz',(err,gz)=>{if(!err&&gz.isFile()&&gz.mtimeMs>=stat.mtimeMs){headers['Content-Encoding']='gzip';headers['Content-Length']=gz.size;deliver(real+'.gz');}else deliver(real);});}else deliver(real);
    });
  });
}
const server=http.createServer(request);
online.attach(server);
if(!fs.existsSync(path.join(root,'index.html'))){console.error('index.html not found. Copy the hosting kit beside index.html.');process.exit(1);}
server.on('error',err=>{console.error(err.message);process.exitCode=1;});
server.listen(port,process.env.PORT?'0.0.0.0':'127.0.0.1',()=>console.log('PHANTOM VESSEL: http://localhost:'+port+' (online multiplayer)'));
