import http from 'node:http';
import fs from 'node:fs';
import {spawn} from 'node:child_process';
import {buildSync} from 'esbuild';
import path from 'node:path';
buildSync({entryPoints:['viewer.js'],bundle:true,minify:true,outfile:'site/player.js',format:'iife',target:'es2020',legalComments:'inline'});
const page=fs.readFileSync('template.html','utf8'),js='/*! '+fs.readFileSync('node_modules/three/LICENSE','utf8')+' */'+fs.readFileSync('site/player.js','utf8');
fs.writeFileSync('site/index.html',page.replace('/*PLAYER*/',()=>js).replace('/*ASSET*/',()=>fs.readFileSync('site/Warrior.glb').toString('base64')));
const check=process.argv.includes('--check');const video=process.argv.includes('--movie'),gpu=!process.argv.includes('--cpu');
const args=process.argv.slice(2).filter(s=>!s.startsWith('--')).map(Number);
let frames=video?Array.from({length:600},(_,j)=>j):args.length?args:[0,115,200,300,415,540];
let profile=path.resolve('build','chrome'+Date.now());
const start=Date.now();let next=0,proc,timeout;
function timer(){clearTimeout(timeout);timeout=setTimeout(()=>end(1,'Timeout'),90000)}
function end(code,message){console.log(message);proc?.kill();server.close();clearTimeout(timeout);setTimeout(()=>process.exit(code),450)}
let server=http.createServer(async(req,res)=>{
 if(req.url=='/'){
 res.setHeader('content-type','text/html');
 if(check)return res.end(fs.readFileSync("site/index.html","utf8").replace("</body>",`<script>
 setTimeout(async()=>{
 let c=document.querySelector('canvas'),p=document.getElementById('play'),t=document.getElementById('seek');
 p.click();t.value=10;t.dispatchEvent(new Event('input'));document.getElementById('reset').click();
 setTimeout(async()=>{let log=JSON.stringify([p.textContent,document.getElementById('clock').value,c.width,c.height]);await fetch('/log',{method:'POST',body:log});
 if(p.textContent==='Play'&&document.getElementById('clock').value==='0:10'){await fetch('/done',{method:'POST'})}
 },450)},1800)</script></body>`));
 return res.end(page.replace('/*PLAYER*/',()=> 'window.capture='+JSON.stringify({frames,width:video?1080:810,height:video?1620:1215})+';window.onerror=(msg,url,line,col,err)=>fetch("/log",{method:"POST",body:String(err?.stack||msg)});window.onunhandledrejection=e=>fetch("/log",{method:"POST",body:String(e.reason?.stack||e.reason)});'+js).replace('/*ASSET*/',''))}
 if(req.url=='/Warrior.glb'){res.setHeader('content-type','model/gltf-binary');return fs.createReadStream('site/Warrior.glb').pipe(res)}
 if(req.method!=='POST'||!['/log','/frame','/done'].includes(req.url)){res.writeHead(404);return res.end()}
 let data=[];for await(let c of req)data.push(c);let b=Buffer.concat(data);
 if(req.url==='/log')console.log(b.toString());
 if(req.url==='/frame'&&next<frames.length){
  timer();let f=frames[next++];fs.writeFileSync('build/'+(video?'frame':'test')+String(f).padStart(4,'0')+'.jpg',b);if(!video||next%30===0)console.log(f,b.length,((Date.now()-start)/1000).toFixed(2)+'s')
 }
 res.end('ok');if(req.url==='/done')end(0,'Done '+next);
});
server.listen(0,'127.0.0.1',()=>{
 let url='http://127.0.0.1:'+server.address().port+'/';
 proc=spawn('C:/Program Files/Google/Chrome/Application/chrome.exe',['--headless=new','--user-data-dir='+profile,'--disable-extensions','--disable-sync','--no-first-run','--no-default-browser-check','--disable-background-networking','--enable-unsafe-swiftshader',...(gpu?['--enable-gpu','--use-angle=d3d11']:['--use-angle=swiftshader']),url],{windowsHide:true,stdio:['ignore','ignore','pipe']});
 proc.stderr.on('data',x=>{if(/failed|error/i.test(x)&&!/registration|cloud|network/i.test(x))console.log(x.toString().slice(-300))});proc.on('exit',c=>{if(!check&&next<frames.length)end(1,'Chrome exit '+c)});timer()
});
