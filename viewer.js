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
const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.05,60);
const controls=new OrbitControls(camera,canvas);controls.enableDamping=true;controls.dampingFactor=.075;controls.minDistance=1.1;controls.maxDistance=20;controls.maxPolarAngle=PI*.495;controls.zoomToCursor=true;controls.maxTargetRadius=4.5;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.04;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
let pm=new T.PMREMGenerator(renderer);
scene.environment=pm.fromScene(new RoomEnvironment(),.025).texture;scene.environmentIntensity=.52;
pm.dispose();
scene.fog=new T.FogExp2(0x140e11,.021);
function sun(color,power,x,y,z){let l=new T.DirectionalLight(color,power);l.position.set(x,y,z);l.target.position.y=1.8;scene.add(l,l.target);return l}
let key=sun(0xffe6c6,2.52,3.8,7.3,4);key.castShadow=true;key.shadow.mapSize.setScalar(cap?2048:1024);Object.assign(key.shadow.camera,{top:2.9,bottom:-2.9,left:-2.9,right:2.9,near:.2,far:15});key.shadow.normalBias=.006;key.shadow.bias=-.00015;
sun(0x93dfff,2.04,-4,4,-3);sun(0xff974a,2.4,1,4,-4);sun(0xffdfca,1.27,-4,1,5);
const hot=new T.PointLight(0xff6622,2,4,2);hot.position.set(.35,2.5,-1);scene.add(hot);
const backdrop=new T.Group();scene.add(backdrop);
const plane=(p,mat,w,h,z)=>{let o=new T.Mesh(new T.PlaneGeometry(w,h),mat);p.add(o);o.position.z=z;return o}
let bg=plane(backdrop,new T.ShaderMaterial({depthWrite:false,vertexShader:'varying vec2 v;void main(){v=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec2 v;
float hash(vec2 p){return fract(sin(dot(mod(p,1024.),vec2(17.551,25.61)))*43758.54);}
float noise(vec2 p){vec2 f=fract(p);f=f*f*(3.-2.*f);vec2 i=floor(p);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
vec2 p=v+vec2(0,-.43);
float n=.35*noise(p*2.)+.26*noise(p*4.)+.19*noise(p*9.)+.13*noise(p*17.)+.07*noise(p*41.);
float d=length(p*vec2(1.,.88))+.53*(n-.5);
vec3 color=mix(vec3(.002,.003,.009),vec3(.035,.068,.084),exp(-d*d*.33));
color+=vec3(.32,.132,.034)*exp(-d*d*.87)*(.4+n);
color*=.7+.6*n;
gl_FragColor=vec4(color,1.);
}`}),60,60,-2.3);bg.renderOrder=-5;
function sigil(size,floor=false){
 let c=document.createElement('canvas');c.width=c.height=size;let ctx=c.getContext('2d');ctx.translate(size/2,size/2);ctx.scale(size/2000,size/2000);
 function stroke(w,a){ctx.lineWidth=w;ctx.strokeStyle='rgba(255,182,89,'+a+')';ctx.stroke()}
 function circle(r,w,a,x=0,y=0){ctx.beginPath();ctx.arc(x,y,r,0,TAU);stroke(w,a)}
 for(let [r,w,a] of [[963,1.3,.57],[945,2,.75],[905,3,.75],[899,1,.7],[877,1.6,.6],[806,1.8,.4],[800,5,.3],[710,1.5,.4]])circle(r,w,a);
 for(let j=0;j<288;j++){
 ctx.rotate(TAU/288);let l=j%12===0?36:j%3===0?22:9;
 ctx.beginPath();ctx.moveTo(0,907);ctx.lineTo(0,907+l);stroke(j%3?1.5:3,.65);
 if(j%12===0){circle(10,2,.85,0,856);circle(19,1,.8,0,856);
 ctx.beginPath();ctx.moveTo(0,950);ctx.lineTo(-14,969);ctx.lineTo(0,995);ctx.lineTo(14,969);ctx.closePath();stroke(2,.76);
 ctx.beginPath();ctx.moveTo(-29,801);ctx.lineTo(0,743);ctx.lineTo(29,801);stroke(2,.69)}
 if(j%24===0){ctx.beginPath();ctx.arc(0,0,817,j/288*TAU,j/288*TAU+.32);stroke(6,.48)}
 }
 if(floor)for(let k=1;k<7;k++)circle(k*97,2,.36);
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
let halo=plane(backdrop,new T.MeshBasicMaterial({transparent:true,map:sigil(2048),opacity:.7,depthWrite:false,blending:T.AdditiveBlending}),4.4,4.4,-2.15);
const floor=new T.Mesh(new T.CircleGeometry(2.15,128),new T.MeshStandardMaterial({color:0x141923,metalness:.28,roughness:.86,envMapIntensity:.12}));floor.material.onBeforeCompile=shader=>{shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight*=.45; #include <opaque_fragment>'.replace('; #',';\n#'))};floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor);
let dial=plane(scene,new T.MeshBasicMaterial({map:sigil(2048,true),depthWrite:false,transparent:true,opacity:.66}),3.65,3.65,0);dial.rotation.x=-PI/2;dial.position.y=.002;
function texGlow(){let c=document.createElement('canvas');c.width=c.height=128;let x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(let [r,a] of [[0,1],[.12,.84],[.36,.28],[.72,.05],[1,0]])g.addColorStop(r,'rgba(255,255,255,'+a+')');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)}
let blob=texGlow();
for(let j of [-1,1])for(let k=0;k<3;k++){
 let a=j*[.66,1.56,2.52][k],r=[.84,.91,.849][k],shadow=plane(scene,new T.MeshBasicMaterial({map:blob,color:0x000000,transparent:true,depthWrite:false}),.54,.56,0);
 shadow.position.set(r*S(a),.004,r*C(a));shadow.rotation.x=-PI/2;shadow.renderOrder=1}
const motes=new T.Group();scene.add(motes);let stars=[],sizes=[];
for(let j=0;j<950;j++){let a=TAU*rand(),r=.89+rand()*2.13;stars.push(r*C(a),rand()*4.6,r*S(a));sizes.push(.006+rand()**4*.027)}
let particles=new T.BufferGeometry();particles.setAttribute('position',new T.Float32BufferAttribute(stars,3));particles.setAttribute('size',new T.Float32BufferAttribute(sizes,1));
let ash=new T.ShaderMaterial({uniforms:{time:{value:0},resolution:{value:1000}},vertexShader:`
uniform float time,resolution;attribute float size;varying float alpha;
void main(){
 vec3 p=position;p.y=mod(p.y+time*4.6,4.6);p.x+=.1*sin(6.283*time+position.y*7.);
 vec4 q=modelViewMatrix*vec4(p,1.);alpha=(.51+.46*sin(time*25.132+position.x*11.))*smoothstep(0.,.5,p.y)*smoothstep(0.,.5,4.6-p.y);
 gl_PointSize=clamp(size*resolution/-q.z*2.,1.,18.);gl_Position=projectionMatrix*q;
}`,fragmentShader:`varying float alpha;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(3.,1.24,.23,alpha*pow(max(0.,1.-d*2.),2.));}`,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
motes.add(new T.Points(particles,ash));
let rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,samples:Math.min(cap?4:2,gl.getParameter(gl.MAX_SAMPLES))});
const composer=new EffectComposer(renderer,rt);composer.addPass(new RenderPass(scene,camera));let bloom=new UnrealBloomPass(new T.Vector2(1,1),.235,.41,1.49);composer.addPass(bloom);composer.addPass(new OutputPass());
function resize(){
 let W=cap?.width||innerWidth,H=cap?.height||innerHeight;
 let dpr=cap?1:Math.min(1.75,devicePixelRatio,Math.sqrt(1570000/(W*H)));
 renderer.setPixelRatio(dpr);renderer.setSize(W,H);composer.setSize(Math.round(W*dpr),Math.round(H*dpr));camera.aspect=W/H;camera.updateProjectionMatrix();ash.uniforms.resolution.value=H*dpr
}
resize();
function setView(a,y,h,pitch=0,x=0,z=0){let d=h/(2*Math.tan(camera.fov*PI/360));camera.position.set(x+S(a)*d*C(pitch),y+d*S(pitch),z+C(a)*d*C(pitch));camera.lookAt(x,y,z)}
function reset(){controls.target.set(0,1.69,0);setView(-.105,1.69,Math.max(4.37,2.91/camera.aspect),.078);controls.update()}
reset();addEventListener('resize',()=>{if(!cap){resize();reset()}});
function director(t){
 if(t<5){let v=t/5;setView(-.08+.66*v,1.725+.04*v*v,4.24-.13*v*v,.07+.03*v*v)}
 else if(t<9){let v=(t-5)/4;setView(-.41-.65*v,1.54+.54*(.5-.5*C(PI*v)),2.55-.31*v,.14+.11*v,-.62,.55+.19*v)}
 else if(t<11.9){let v=(t-9)/2.9;setView(.55-.98*v,2.57+.065*v,1.81-.24*v,.03-.09*v)}
 else if(t<16.5){let v=(t-11.9)/4.6;setView(.92-.93*v,1.59+.54*S(PI*v)**2,2.96+1.01*v,.18-.15*v,.46-.27*v,.73)}
 else{let v=(t-16.5)/3.5;setView(-.95+1.28*v-.41*v*v,1.72+.005*v,4.24,.07-.112*(1-v)**2)}
}
async function run(){
 const loader=new GLTFLoader(),data=$('data').textContent;
 let model=cap?await loader.loadAsync('Warrior.glb'):await loader.parseAsync(Uint8Array.from(atob(data),c=>c.charCodeAt(0)).buffer,'');
 scene.add(model.scene);model.scene.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
 let mix=new T.AnimationMixer(model.scene);mix.clipAction(model.animations[0]).play();
 function draw(t){
 mix.setTime(t);if(cap)director(t);else controls.update();
 let a=Math.atan2(camera.position.x,camera.position.z);
 backdrop.position.y=1.77;backdrop.rotation.y=a;halo.rotation.z=.13*S(t*PI/10);ash.uniforms.time.value=t/20;hot.intensity=2.2+1.1*S(t*PI*.6);
 composer.render()
 }
 if(cap){for(let f of cap.frames){
 draw(f/30);let blob=await new Promise(r=>canvas.toBlob(r,'image/jpeg',.974));await fetch('/frame',{method:'POST',body:blob})
 }await fetch('/done',{method:'POST'});return}
 let t=0,last=performance.now(),playing=true;
 $('play').onclick=()=>{playing=!playing;$('play').textContent=playing?'Pause':'Play'};$('reset').onclick=reset;$('seek').oninput=e=>{t=+e.target.value};
 setTimeout(()=>$('hint').style.opacity=0,4500);
 renderer.setAnimationLoop(now=>{if(playing)t=(t+Math.min(.1,(now-last)/1000))%20;last=now;draw(t);$('seek').value=t;$('clock').value='0:'+Math.floor(t).toString().padStart(2,'0')})
}
run()
