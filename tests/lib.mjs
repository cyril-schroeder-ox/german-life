import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';import {fileURLToPath} from 'node:url';
export const {chromium,devices}=createRequire(import.meta.url)('playwright');
export const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const MIME={html:'text/html',js:'text/javascript',webmanifest:'application/manifest+json',png:'image/png',woff2:'font/woff2'};
export const serve=()=>new Promise(r=>{const s=http.createServer((q,a)=>{let p=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(p.endsWith('/'))p+='index.html';if(!p.startsWith(ROOT)||!fs.existsSync(p)){a.writeHead(404);return a.end()}a.writeHead(200,{'content-type':MIME[p.split('.').pop()]||'text/plain'});a.end(fs.readFileSync(p))}).listen(0,()=>r({url:`http://localhost:${s.address().port}/`,close:()=>s.close()}))});
