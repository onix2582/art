import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
const $=s=>document.getElementById(s),cap=window.capture,PI=Math.PI,TAU=PI*2,C=Math.cos,S=Math.sin;
let seed=361;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:!!cap,powerPreference:'high-performance'});
const canvas=renderer.domElement;document.body.appendChild(canvas);
function report(data){return fetch('/log',{method:'POST',body:String(data)})}
const gl=renderer.getContext();if(cap){let ext=gl.getExtension('WEBGL_debug_renderer_info');report(ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):'Unknown GPU')}
import {Reflector} from 'three/addons/objects/Reflector.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const names=['Antidote','Face','Warrior','Life','Ufo'],bays=[],mixes=[],pi=PI;
const D=JSON.parse($('data').textContent),V=(...v)=>new T.Vector3(...v);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(37,1,.05,95);
const controls=new OrbitControls(camera,canvas);
controls.minDistance=.79;controls.maxDistance=27;controls.maxPolarAngle=pi*.50;controls.enablePan=false;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
let pm=new T.PMREMGenerator(renderer);scene.environment=pm.fromScene(new RoomEnvironment(),.025).texture;scene.environmentIntensity=.54;pm.dispose();
scene.background=new T.Color(0x151619);
function sun(color,power,x,y,z){let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l);return l}
let key=sun(0xffebcf,2.68,-4,8,5);sun(0xc7e3ff,1.35,5,4,4);sun(0xffc18c,2.2,2,4,-3);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
key.castShadow=true;key.shadow.mapSize.setScalar(cap?2048:1024);key.shadow.normalBias=.006;key.shadow.bias=-.0002;scene.add(key.target);
function group(p,x=0,y=0,z=0){let a=new T.Group();a.position.set(x,y,z);p.add(a);return a}
function put(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);p.add(o);o.position.set(x,y,z);return o}
function box(p,m,x,y,z,w,h,d,r=0){return put(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),m,x,y,z)}
function cyl(p,m,x,y,z,r,h,k=72){return put(p,new T.CylinderGeometry(r,r,h,k),m,x,y,z)}
function plane(p,m,x,y,z,w,h){return put(p,new T.PlaneGeometry(w,h),m,x,y,z)}
function tube(p,m,r,path){return put(p,new T.TubeGeometry(new T.CatmullRomCurve3(path),path.length*2,r,6,false),m)}
function mat(color,metalness=0,roughness=.69){return new T.MeshStandardMaterial({color,metalness,roughness})}
function unlit(color,power=1){return new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(power)})}
function paint(w,h,fn,transparent=false){
 let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');fn(g,w,h);let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return new T.MeshBasicMaterial({map,transparent,depthWrite:!transparent})
}
function noise(g,w,h,amount=9){
 let d=g.getImageData(0,0,w,h);for(let i=0;i<d.data.length;i+=4){let a=amount*(rand()-.5);for(let j=0;j<3;j++)d.data[i+j]+=a}g.putImageData(d,0,0)
}
const brass=mat(0xc18a4a,.76,.32),bronze=mat(0x5a402a,.65),wood=mat(0x573628,.15),slate=mat(0x202428,.27,.39),sable=mat(0x121418,.42),plaster=mat(0xa48664,.1),light=unlit(0xffddaa,3.8),dim=unlit(0xfbbc72,1.14);
const wall=paint(1200,1200,(g,w,h)=>{
 let m=g.createLinearGradient(0,0,0,h);for(let [f,c] of [[0,'#1b1b20'],[.11,'#645447'],[.22,'#393637'],[.56,'#26282c'],[.9,'#171b21'],[1,'#0e1114']])m.addColorStop(f,c);
 g.fillStyle=m;g.fillRect(0,0,w,h);
 let a=g.createRadialGradient(284,346,10,284,500,435);a.addColorStop(0,'#dfba8d68');a.addColorStop(1,'#b17f4b00');g.fillStyle=a;g.fillRect(0,0,w,h);
 noise(g,w,h,7)
});
const alcove=paint(784,1080,(g,w,h)=>{
 const b=g.createRadialGradient(358,321,30,392,499,750);
 for(let [t,c] of [[0,'#fff5dc'],[.32,'#d7c4a8'],[.68,'#907d6c'],[1,'#39312a']])b.addColorStop(t,c);
 g.fillStyle=b;g.fillRect(0,0,w,h);
 for(let i=0;i<1200;i++){g.fillStyle='rgba(28,16,3,'+rand()*.044+')';g.fillRect(rand()*w,0,rand()*3,h)}
 noise(g,w,h,19)
});
const halo=paint(256,256,(g,w,h)=>{let b=g.createRadialGradient(128,128,0,128,128,128);b.addColorStop(0,'#000000fc');b.addColorStop(.51,'#000000a6');b.addColorStop(1,'#00000000');g.fillStyle=b;g.fillRect(0,0,w,h)},true);
function label(n,i){
 return paint(1200,190,(g,w,h)=>{
 g.fillStyle='#14171a';g.fillRect(0,0,w,h);g.fillStyle='#edbf87';g.font='49px Georgia';g.textAlign='center';g.fillText('0'+(i+1),119,111);
 g.fillRect(230,44,2,102);g.fillStyle='#faeacd';g.font='88px Georgia';g.letterSpacing='15px';g.fillText(n.toUpperCase(),700,126)
 })
}
function arch(p,x,y,z,r,top){
 let H=top-y,shape=new T.Shape();shape.moveTo(-r,0);shape.lineTo(-r,H);shape.absarc(0,H,r,pi,0,true);shape.lineTo(r,0);shape.closePath();
 let g=new T.ShapeGeometry(shape,48),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/(2*r)+.5,uv.getY(i)/(H+r));
 p.userData.arch=put(p,g,alcove.clone(),x,y,z);
 for(let [offset,rad,m] of [[.13,.052,bronze],[.058,.039,brass],[.009,.013,light],[-.074,.009,brass]]){
 let R=r+offset,pts=[V(x-R,y,z+.03),V(x-R,top-.12,z+.03)];
 for(let k=0;k<=60;k++)pts.push(V(x-R*C(k*pi/60),top+R*S(k*pi/60),z+.03));
 pts.push(V(x+R,top-.12,z+.03),V(x+R,y,z+.03));tube(p,m,rad,pts)
 }
}
function station(i,name,img,model){
 let a=(i-2)*.211,R=27.8,b=group(scene,R*S(a),0,R*(1-C(a)));b.rotation.y=-a;bays.push(b);
 let pos=.73,d=-1.98;
 plane(b,wall,0,3.16,d,6.36,6.32);
 for(let [y,h,dep,m] of [[.13,.26,.23,sable],[.286,.035,.23,brass],[.331,.018,.22,dim],[5.53,.1,.25,brass],[5.62,.06,.24,light],[5.85,.32,.49,slate],[6.06,.08,.51,bronze]])box(b,m,0,y,d,6.37,h,dep);
 for(let side of [-1,1]){
 let x=side*3.1;box(b,sable,x,2.95,d+.12,.29,5.9,.35);for(let j=-2;j<=2;j++)box(b,j===0?brass:wood,x+j*.046,2.91,d+.316,.028,5.24,.074);
 box(b,brass,x,5.44,d+.16,.39,.083,.46);box(b,brass,x,.343,d+.16,.39,.083,.46)}
 arch(b,pos,.345,d+.024,1.866,3.36);
 let A=img.image.width/img.image.height,H=2.18,W=H*A,X=-2.076,Y=2.644;
 box(b,sable,X,Y-.027,d+.063,W+.113,H+.13,.116,.016);box(b,brass,X,Y,d+.127,W+.069,H+.069,.05);
 box(b,sable,X,Y,d+.154,W+.038,H+.038,.039);
 const picture=plane(b,new T.MeshBasicMaterial({map:img,toneMapped:false}),X,Y,d+.177,W,H);
 b.userData.picture=picture; b.userData.back=plane(b,alcove.clone(),0,1,-7,.01,.01);b.userData.back.visible=false;
 let L=label(name,i);plane(b,L,X,Y-H*.5-.31,d+.09,1.43,.226);box(b,brass,X,Y-H*.5-.31,d+.064,1.45,.248,.041);
 box(b,brass,X,4.04,d+.217,W*.774,.052,.167,.018);box(b,light,X,4.012,d+.217,W*.73,.015,.14);
 const base=group(b,pos,0,0);
 for(let [r,h,y,m] of [[1.292,.12,.06,sable],[1.3,.018,.128,light],[1.354,.06,.166,brass],[1.343,.376,.377,slate],[1.36,.018,.574,brass],[1.36,.031,.6,sable],[1.32,.036,.634,plaster],[1.305,.009,.656,brass],[1.282,.016,.666,slate]]){
 let o=cyl(base,m,0,y,0,r,h,96);o.receiveShadow=true}
 for(let k=0;k<84;k++){let a=tau*k/84;if(C(a)>.8)continue;let p=group(base);p.rotation.y=a;box(p,bronze,0,.382,1.346,.012,.305,.012)}
 let plaque=put(base,new T.CylinderGeometry(1.346,1.346,.275,38,1,true,-.643,1.286),L,0,.381,0);
 plane(base,halo,0,.007,0,4.36,4.36).rotation.x=-pi/2;
 plane(base,halo,0,.678,0,2.35,2.35).rotation.x=-pi/2;
 b.userData.base=base;let statue=group(base,0,[.685,.685,.685,.76,.841][i],0);statue.scale.setScalar([1.13,1.17,1.02,1.12,1.155][i]);statue.add(model.scene);
 model.scene.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
 let mix=new T.AnimationMixer(model.scene);mix.clipAction(model.animations[0]).play();mixes.push(mix);
 // overhead gantry
 box(b,sable,0,5.86,1.3,5.7,.105,.15);
 for(let x of [-2.08,-.64,1.74]){
 let p=group(b,x,5.82,1.3);cyl(p,brass,0,-.091,0,.026,.23);let lens=group(p,0,-.23,0);
 lens.rotation.set(.43,0,(x===-2.08?0:x<0?.35:-.31));cyl(lens,sable,0,-.087,0,.141,.35);cyl(lens,brass,0,-.258,0,.139,.032);cyl(lens,light,0,-.279,0,.116,.016)
 }
}
const tau=2*PI;
function architecture(){
 box(scene,sable,0,6.42,12,34,.24,32);
 for(let j=0;j<59;j++){
 let x=(j-29)*.56;box(scene,j%3?slate:wood,x,6.254,12,.53,.092,32);
 }
 for(let z of [4,8,12,16,20,24]){
 box(scene,sable,0,6.146,z,32,.16,.53);box(scene,brass,0,6.063,z,32,.022,.34);
 box(scene,light,0,6.043,z,30,.022,.196)}
 for(let i of [-1,1]){
 let q=group(scene,i*15.25,0,13);q.rotation.y=-i*pi/2;
 box(q,slate,0,3.1,0,30,6.3,.3);for(let j=0;j<51;j++){let x=(j-25)*.56;box(q,j%8?wood:dim,x,3.1,.21,.091,6.2,.11)}
 box(q,brass,0,.25,.23,32,.032,.15);
 }
 box(scene,slate,0,3.1,28,33,6.3,.25);
 let shader={...Reflector.ReflectorShader};
 shader.vertexShader=shader.vertexShader.replace('varying vec4 vUv;','varying vec4 vUv; varying vec2 ground;').replace('vUv =','ground=position.xy;vUv =');
 shader.fragmentShader=`uniform sampler2D tDiffuse;varying vec4 vUv;varying vec2 ground;
 void main(){
 vec2 uv=vUv.xy/vUv.w;
 vec2 grid=abs(fract(ground/1.76)-.5);
 float f=smoothstep(.001,.0035,min(grid.x,grid.y));
 float grain=fract(52.982*fract(dot(ground,vec2(16.31241,3.4778))));
 vec3 m=vec3(0.);
 for(int j=-4;j<=4;j++){float x=float(j);m+=texture2D(tDiffuse,uv+vec2(.0015*sin(x*2.),x*.0027)*(grain*.38+.74)).rgb*(5.-abs(x))*.04;}
 vec3 base=vec3(.036,.038,.045)+grain*.004;
 gl_FragColor=vec4((base+.145*m)*(.63+.37*f),1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`;
 let floor=new Reflector(new T.PlaneGeometry(33,34),{textureWidth:cap?896:533,textureHeight:cap?504:300,multisample:0,clipBias:.001,shader});
 scene.add(floor);floor.position.set(0,0,12);floor.rotation.x=-PI/2;
}
const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:cap?4:2});
const composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,camera));composer.addPass(new UnrealBloomPass(new T.Vector2(1,1),.124,.35,1.58));composer.addPass(new OutputPass());
function resize(){
 let W=cap?.width||innerWidth,H=cap?.height||innerHeight;
 let dpr=cap?1:Math.min(1.75,devicePixelRatio,Math.sqrt(1610000/(W*H)));
 renderer.setPixelRatio(dpr);renderer.setSize(W,H);composer.setSize(Math.round(W*dpr),Math.round(H*dpr));camera.aspect=W/H;camera.updateProjectionMatrix()
}
resize();
function lighting(i){
 let x=i<0?V(0,2,1.1):bays[i].localToWorld(V(.73,2.4,0));
 bays.forEach((b,k)=>{let {picture,arch}=b.userData;picture.material.color.setScalar(i<0||i===k?1:.178);arch.material.color.setScalar(i<0||i===k?1:.19)});
 key.position.copy(x).add(V(-6,13,7));key.target.position.copy(x);
 let r=i<0?15.7:3.26;Object.assign(key.shadow.camera,{top:r,bottom:-r,left:-r,right:r,near:.2,far:36});key.shadow.camera.updateProjectionMatrix()
}
let manual=false,tour=!!cap,playing=true,t=0;
function view(i,u,still=false){
 let a=i<0?0:1,aspect= Math.max(1,(a?1.36:1.7778)/camera.aspect);
 let pos,focus;
 if(i<0){
 let q=still?.5:u;
 pos=V(-3.1+q*6.2,4.85-3.15*q,26.8-1.15*q);focus=V(-.02,2.51-.25*q,1.12);
 camera.fov=2*Math.atan(Math.tan(.374)*aspect)*180/pi
 }else{
 let h,turn,pitch,x,y,dist;
 let v=u*u*(3-2*u);
 let q=[v,1-v,v,1-v,v][i];turn=[.02,-.1,-.01,-.02,-.14][i]+q*[.31,-.48,.24,-.44,.436][i];
 pitch=.055+.129*S(u*PI*1.52+(i%3)*1.25);
 h=5.29-[1.43,2.62,2.57,1.43,1.345][i]*q;
 x=-.31+q*1.04;y=2.27+[.18,.52,.79,.146,.146][i]*q;
 if(still){x=.73;y=2.38;h=4.94;turn=-.12;pitch=.083}
 let wide=Math.min(aspect,1.96);camera.fov=2*Math.atan(.328*wide)*180/pi;
 dist=h/.656;
 focus=bays[i].localToWorld(V(x,y,0));
 pos=bays[i].localToWorld(V(x+S(turn)*dist*C(pitch),y+dist*S(pitch),dist*C(turn)*C(pitch)));
 }
 camera.updateProjectionMatrix();camera.position.copy(pos);camera.lookAt(focus);controls.target.copy(focus);lighting(i)
}
function limits(i){
 controls.minDistance=i<0?13:1.35;controls.maxDistance=i<0?26:8;
 controls.minPolarAngle=i<0?1.455:1.135;
 controls.maxPolarAngle=i<0?1.62:1.77;
 controls.minAzimuthAngle=i<0?-.395:-Infinity;controls.maxAzimuthAngle=i<0?.395:Infinity;
}
function restore(){for(let b of bays){b.visible=true;for(let o of b.children)if(o!==b.userData.back)o.visible=true}}
function select(i){restore();limits(i);manual=false;tour=false;$('tour').textContent='Start tour';$('work').selectedIndex=i+1;view(i,.5,true);controls.update()}
function timeText(v){return Math.floor(v/60)+':'+String(Math.floor(v)%60).padStart(2,'0')}
async function run(){
 const loader=new GLTFLoader(),textures=new T.TextureLoader();
 let assets=await Promise.all(names.map(async n=>{
 let m=await loader.parseAsync(Uint8Array.from(atob(D[n].mesh),c=>c.charCodeAt(0)).buffer,'');
 let jpg=await textures.loadAsync('data:image/jpeg;base64,'+D[n].pic);jpg.colorSpace=T.SRGBColorSpace;jpg.anisotropy=8;
 return [jpg,m]}));
 assets.forEach(([jpg,m],i)=>station(i,names[i],jpg,m));architecture();scene.updateMatrixWorld(true);
 $('load').remove();return exportRoom(assets);
 function draw(t){
 let i=Math.min(4,Math.floor(t/10)-1);
 if(tour){view(i,(t%10)/10);$('work').selectedIndex=i+1}
 else if(manual){controls.update();let b=bays[$('work').selectedIndex-1];
 if(b){let v=b.worldToLocal(camera.position.clone());for(let o of b.children)if(o!==b.userData.base&&o!==b.userData.back)o.visible=v.z> -1.32;
 for(let q of bays)if(q!==b)q.visible=Math.abs(v.x)<2.78&&v.z>-.85;
 }}
 mixes.forEach((m,k)=>m.setTime(t*(k===2?2:1)));composer.render()
 }
 if(cap){for(let f of cap.frames){
 draw(f/30);let blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.962));await fetch('/frame',{method:'POST',body:blob})
 }await fetch('/done',{method:'POST'});return}
 select(-1);let last=performance.now();
 function pause(b){playing=!b;$('play').textContent=playing?'Pause':'Play'}
 function follow(){restore();manual=false;tour=true;$('tour').textContent='Explore'}
 $('play').onclick=()=>pause(playing);
 $('tour').onclick=()=>{if(tour)select($('work').selectedIndex-1);else{t=10*$('work').selectedIndex;follow();pause(false)}};
 $('work').onchange=()=>select($('work').selectedIndex-1);
 $('reset').onclick=()=>select($('work').selectedIndex-1);
 $('seek').oninput=e=>{t=+e.target.value;follow()};
 controls.addEventListener('start',()=>{manual=true;tour=false;limits($('work').selectedIndex-1);$('tour').textContent='Start tour'});
 addEventListener('resize',()=>{resize();if(!tour)select($('work').selectedIndex-1)});
 renderer.setAnimationLoop(now=>{if(playing)t=(t+Math.min(.15,(now-last)/1000))%60;last=now;draw(t);$('seek').value=t;$('clock').value=timeText(t)})
}
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
async function exportRoom(assets){
 let tracks=[];
 camera.position.set(0,3.15,25.9);camera.fov=43;camera.aspect=16/9;camera.name='Gallery_Camera';camera.updateProjectionMatrix();camera.lookAt(0,2.4,1);scene.add(camera);
 const {mergeGeometries}=await import('three/addons/utils/BufferGeometryUtils.js');
 let batches=new Map();
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
 if(!o.isMesh||o.isReflector||o.material.map)return;
 let node=o;
 while(node){if(assets.some(pair=>pair[1].scene===node))return;node=node.parent}
 if(!batches.has(o.material))batches.set(o.material,[]);
 batches.get(o.material).push(o);
 });
 for(let [m,list] of batches){
 let gs=list.map(o=>{let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.deleteAttribute('uv');g.applyMatrix4(o.matrixWorld);o.removeFromParent();return g});
 if(m===light||m===dim){let p=Math.max(m.color.r,m.color.g,m.color.b);m=new T.MeshStandardMaterial({color:0x000000,emissive:m.color.clone().multiplyScalar(1/p),emissiveIntensity:p})}
 put(scene,mergeGeometries(gs),m);
 }
 function trim(o){for(let a of [...o.children]){trim(a);if(a.isGroup&&!a.children.length)a.removeFromParent()}}
 trim(scene);
 for(let [i,[pic,m]] of assets.entries()){
  bays[i].userData={};bays[i].name='Bay_'+names[i];m.scene.name=names[i]+'_sculpture';
  for(let track of m.animations[0].tracks){
   let binding=T.PropertyBinding.parseTrackName(track.name),node=T.PropertyBinding.findNode(m.scene,binding.nodeName);
   let a=track.clone();a.name=node.uuid+'.'+binding.propertyName;if(i===2)a.scale(.5);tracks.push(a)
  }
  pic.userData.mimeType='image/jpeg';
 }
 let nodes=scene.children.slice();
 for(let node of nodes)if(node.isLight||node.isReflector)scene.remove(node);
 let base=box(scene,mat(0x343338,.52,.33),0,-.076,12,33,.15,34);base.name='Polished_floor';base.geometry.deleteAttribute('uv');
 scene.name='Kinetic_Studies';
 let anim=new T.AnimationClip('Gallery',10,tracks);
 let asset=await new GLTFExporter().parseAsync(scene,{animations:[anim],binary:true,trs:true,maxTextureSize:1440});
 await report('Exported room with '+tracks.length+' channels and '+asset.byteLength+' bytes');
 await fetch('/glb',{method:'POST',body:asset});await fetch('/done',{method:'POST'});
}


run().catch(e=>{if(cap)report(e.stack);else if($('load'))$('load').textContent='Unable to open the models. '+e.message;console.error(e)})

