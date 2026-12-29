import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import fs from 'node:fs';
import validator from 'gltf-validator';
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}};
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,S=Math.sin,C=Math.cos,tau=2*pi,sides=[-1,1],Y=V(0,1,0),Z=V(0,0,1);
const red=0xc51c35, scarlet=0xed3941, wine=0x631327,teal=0x07877f,jade=0x13b4a1,deep=0x063e47,iron=0x222334,black=0x0d0e19,steel=0x84919a,silver=0xe6d7b6,gold=0xffbb4e,brass=0xb56629,pale=0xffe399,ruby=0x900922,light=0xfff3ae,fire=0xff4711;
const alloys=new T.MeshStandardMaterial({name:'Hammered bronze and enamel',metalness:.39,roughness:.315,vertexColors:true});
const lamp=new T.MeshStandardMaterial({name:'Solar plasma',emissive:0xff9a32,emissiveIntensity:3.4,color:light});
const ember=new T.MeshStandardMaterial({name:'Ember',emissive:0xff2705,emissiveIntensity:1.55,color:fire});
const root=new T.Group();const name=process.argv[2];root.name=name;let id=0;
function group(p,x=0,y=0,z=0,n='piece'){let g=new T.Group();p.add(g);g.position.set(x,y,z);g.name=n+'_'+(++id);return g}
function geo(p,g,m,x=0,y=0,z=0){
 let a=new T.Mesh(g,m===light?lamp:m===fire?ember:alloys);a.userData.color=m;p.add(a);a.position.set(x,y,z);return a
}
function orb(p,m,x,y,z,a,b=a,c=a,k=16){let o=geo(p,new T.SphereGeometry(1,k,Math.max(6,k/2)),m,x,y,z);o.scale.set(a,b,c);return o}
function rod(p,m,a,b,r,r2=r,n=12){let v=V(...a),u=V(...b),d=u.clone().sub(v);let o=geo(p,new T.CylinderGeometry(r2,r,d.length(),n),m,...v.lerp(u,.5).toArray());o.quaternion.setFromUnitVectors(Y,d.normalize());return o}
function disc(p,m,x,y,z,r,h,n=24){return rod(p,m,[x,y,z-h/2],[x,y,z+h/2],r,r,n)}
function ring(p,m,x,y,z,r,d,flat=false,n=40){let o=geo(p,new T.TorusGeometry(r,d,6,n),m,x,y,z);if(flat)o.rotation.x=-pi/2;return o}
function wire(p,m,r,a,steps=0){return geo(p,new T.TubeGeometry(new T.CatmullRomCurve3(a.map(b=>V(...b))),steps||a.length*3,r,6,false),m)}
function path(p,m,r,a){for(let i=1;i<a.length;i++)rod(p,m,a[i-1],a[i],r,r,7)}
function plate(p,m,points,z,h=12,b=2){let s=new T.Shape(points.map(a=>new T.Vector2(...a)));return geo(p,new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:b>0,bevelSize:b,bevelThickness:b,bevelSegments:1}),m,0,0,z-h)}
function mirror(p,m,points,z,h,b){for(const i of sides)plate(p,m,points.map(([x,y])=>[i*x,y]),z,h,b)}
function profile(p,m,rows,n=28,pow=1,start=-pi,end=pi){
 const pos=[],idx=[],sp=v=>Math.sign(v)*Math.pow(Math.abs(v),pow);
 for(let j=0;j<rows.length;j++){
  const [y,rx,rz=rx,dip=0,x=0,z=0]=rows[j];
  for(let i=0;i<=n;i++){let a=start+(end-start)*i/n,u=sp(S(a)),w=sp(C(a));pos.push(x+rx*u,y-dip*(1-Math.abs(u)),z+rz*w);
    if(i&&j){let k=j*(n+1)+i;idx.push(k-n-2,k-n-1,k,k-n-2,k,k-1)}
  }
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();return geo(p,g,m)
}
function shell(p,m,rows,n=28,pow=1){
 const cap=a=>[a[0],.01,.01,0,a[4]||0,a[5]||0];return profile(p,m,[cap(rows[0]),...rows,cap(rows.at(-1))],n,pow)
}
let seed=802;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const ink=0x14131c,pearl=0xfff9ec,bone=0xe3dfd8,gun=0x33303c,rose=0xef1044,claret=0x821031,sky=0x86dced,blue=0x007dc4,lilac=0xeec1e3,mint=0x78ed91,lemon=0xffc829,amber=0xec8328;
const motions=new Map();
function animate(g,fn,pos=false){motions.set(g,{fn,pos})}
const samples=(n,f)=>Array.from({length:n},(_,i)=>f(i/(n-1),i));
function surface(p,m,n,k,f){
 const pos=[],idx=[],col=[];
 for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){
 let t=j/n,u=i/k;pos.push(...f(t,u));if(typeof m==='function')col.push(...new T.Color(m(t,u)).toArray());
 if(i&&j){let h=j*(k+1)+i;idx.push(h-k-2,h-k-1,h,h-k-2,h,h-1)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();if(col.length)g.setAttribute('color',new T.Float32BufferAttribute(col,3));return geo(p,g,typeof m==='function'?pearl:m)
}
// Twisted hollow-ground ribbons and tapered brush marks
function sweep(p,m,points,w,d=w,tw=0,phase=0,n=20,k=8,edge=false){
 let curve=new T.CatmullRomCurve3(points.map(q=>V(...q))),centers=[],axes=[];
 for(let j=0;j<=n;j++){
 let t=j/n,v=curve.getTangent(t),a=V().crossVectors(Z,v);if(a.length()<.05)a=V().crossVectors(Y,v);
 a.normalize().applyAxisAngle(v,phase+tw*t);let b=V().crossVectors(v,a).normalize();
 let r=.004+.996*S(pi*t)**.73;centers.push(curve.getPoint(t));axes.push([a.multiplyScalar(typeof w==='function'?w(t):r*w),b.multiplyScalar(typeof d==='function'?d(t):r*d)])}
 function f(t,u){let j=Math.round(n*t);return centers[j].clone().addScaledVector(axes[j][0],C(u*tau)).addScaledVector(axes[j][1],S(u*tau)).toArray()}
 let obj=surface(p,m,n,k,f);
 if(edge)for(let q of [0,.5])wire(p,ink,edge,samples(n+1,t=>f(t,q)),n);
 return obj
}
function line(p,m,r,a,n=15){return sweep(p,m,a,r,r,0,0,n,5)}
function circle(p,m,r,rx,ry,z=0){let a=ring(p,m,0,0,z,rx,r,false,72);a.scale.y=ry/rx;return a}
function stroke(p,m,pts,w,tw=0,phase=0){return sweep(p,m,pts,w,w*.32,tw,phase,26,10,5)}
function bud(p,x,y,z,r,m=pearl){
 orb(p,ink,x,y,z,r,r,r,10);orb(p,m,x,y,z+r*.37,r*.77,r*.77,r*.76,10)
}
function star(p,x,y,z,r,n=10){
 let q=group(p,x,y,z);
 for(let i=0;i<n;i++){let a=tau*i/n;let petal=group(q);petal.rotation.z=a;
 sweep(petal,i%2?pearl:bone,[[0,0,0],[-.12*r,.58*r,r*.12],[.19*r,r,-r*.09]],.186*r,.12*r,.58,0,9,6,3)}
 orb(q,ink,0,0,5,r*.36);orb(q,pearl,0,0,r*.3,r*.16);
 return q
}
function Antidote(){
 const plant=group(root,0,1490,0,'Stem');animate(plant,t=>plant.rotation.set(.035*S(t),.28*S(t),.037*C(t)));
 let stem=[[0,-1490,0],[183,-1215,-9],[-30,-813,43],[150,-361,2],[-107,2,-20],[230,438,5],[234,674,85],[448,1083,7],[764,1252,-9],[866,1010,-59],[760,810,7]];
 sweep(plant,ink,stem,t=>12+76*(1-t),t=>15+65*(1-t),0,0,60,10);
 for(let k=0;k<4;k++)wire(plant,k%2?bone:gun,8,stem.map(([x,y,z],i)=>[x+60*S(i*3+k*1.52),y,z+60*C(i*3+k*1.52)]),58);
 for(let [x,y,z,r] of [[-378,292,123,137],[36,-37,189,167],[289,350,113,119],[97,-514,49,99],[771,802,0,87],[-61,-993,120,88]]){
 let a=star(plant,x,y,z,r);animate(a,t=>a.rotation.z=(y<0?1:-1)*t)}
 function fern(x,y,z,angle,size,k){
 let g=group(plant,x,y,z,'Frond');g.scale.setScalar(size);if(k===2||k===4)g.scale.x*=-1;
 animate(g,t=>g.rotation.set(.25*S(2*t+k),.39*C(t+k),angle+.085*S(2*t+k)));
 let f=t=>[t*897,450*S(pi*t)**.89-105*t,127*S(pi*t*2)];
 let pathA=samples(20,f);
 sweep(g,ink,pathA,55,49,0,0,32,8);
 for(let side of sides){
 let edge=samples(25,t=>{let [x,y,z]=f(t);return [x+side*66*S(pi*tau*t),y+side*(153+38*S(t*pi*8))*S(pi*t),z+33]});
 wire(g,ink,8,edge,33);
 for(let i=1;i<=8;i++){
 let t=(i+1)/12,[x,y,z]=f(t),[X,H,D]=f(t+.16);
 let tip=[X,H+side*178*S(pi*t),D+7];
 sweep(g,i%3===0?bone:pearl,[[x,y,z],[x+36,y+side*88,z],[...tip]],65,27,.64,0,12,8,5);
 line(g,ink,29,[[x,y,z+22],[x+57,y+side*82,z+38],[X,H+side*126*S(pi*t),D+39]],10);
 for(let j=0;j<3;j++)line(g,ink,9,[[x+j*13,y+side*14,z+31],[x+21+j*14,y+side*62,z+32],[x+97+j*11,y+side*(92-j*13),z+38]],6)
 }
 }
 let end=f(1);bud(g,...end,46);for(let i=0;i<8;i++){let a=i*tau/8;line(g,ink,10,[end,[920+55*C(a),-168,44*S(a)],[925+107*C(a),-202,116*S(a)]],7)}
 }
 fern(158,397,-55,.32,.94,0);fern(101,285,-95,-.35,.94,2);fern(53,-350,17,-.16,1.04,4);fern(-50,-840,48,-.41,.89,1);
 for(let s of sides)wire(plant,ink,12,[[40,10,0],[410*s,300,17],[774*s,425,40],[916*s,735,0]]);
 for(let j=0;j<3;j++){
 let o=group(root,0,1530,0,'Seeds');o.rotation.x=[.62,-.48,.13][j];
 let wheel=group(o);animate(wheel,t=>wheel.rotation.z=(j===1?-1:1)*t);
 let n=[24,19,30][j];
 for(let k=0;k<n;k++){
 let a=tau*k/n,R=[1150,995,1320][j],q=group(wheel,R*C(a),R*S(a),74*S(4*a));q.rotation.z=a; q.scale.setScalar(.78+rand()*.32);
 if(j===0){
 for(let side of sides)wire(q,ink,6,[[0,-63,0],[side*31,-8,0],[side*35,57,0],[0,38,0]],8);
 line(q,ink,7,[[0,-66,0],[8,0,0],[0,41,0]],6)
 }else if(j===1){
 for(let side of sides){sweep(q,ink,[[0,0,0],[side*23,side*33,0],[side*4,side*61,0]],22,12,0,0,8,6);
 wire(q,ink,5,[[0,0,0],[-side*32,side*29,0],[-side*25,side*46,0],[0,side*54,0]],8)}
 }else{
 sweep(q,ink,[[0,-75,0],[5,18,0],[0,75,0]],35,26,.4,0,9,6);for(let h=0;h<3;h++)orb(q,pearl,4+10*C(h*3),-27+h*23,21,6,7,6,6)}
 }
 }
}

function Face(){
 // An anamorphic enamel portrait. Horizontal anatomical sections are displaced along the nose, cheeks and lips.
 const bust=group(root,0,1680,0,'Profile');animate(bust,t=>bust.rotation.set(-.09+.057*S(2*t),-.58+.36*S(t),.13+.072*S(t)));
 const rows=[[-808,5,16,226],[-779,140,146,224],[-685,271,283,162],[-570,364,378,81],[-413,452,454,27],[-271,520,516,8],[-104,567,568,5],[38,584,566,0],[183,588,573,0],[298,588,621,-6],[450,580,609,-36],[574,536,569,-56],[711,417,462,-66],[830,271,313,-74],[888,104,161,-70],[902,3,6,-73]];
 let G=(x,s)=>Math.exp(-((x/s)**2));
 function section(y){let j=0;while(j<rows.length-2&&rows[j+1][0]<y)j++;let a=rows[j],b=rows[j+1],u=(y-a[0])/(b[0]-a[0]);return a.map((v,k)=>v*(1-u)+b[k]*u)}
 function delta(x,y){let u=Math.abs(x);
 return 85*G(x,77)*G(y-65,236)+169*G(x,101)*G(y+137,103)+74*G(u-88,57)*G(y+172,45)
 -90*G(u-247,128)*G(y-70,92)+31*G(u-259,178)*G(y-208,58)+60*G(u-336,128)*G(y+84,117)
 +30*G(x,201)*G(y+340,138)+40*G(x,150)*G(y+625,95)}
 function coords(x,y,d=0){let [,r,h,z]=section(y);return [x,y,z+h*Math.sqrt(Math.max(0,1-(x/r)**2))+delta(x,y)+d]}
 let mask=surface(bust,(t,u)=>{let y=-808+1710*t,a=(u-.5)*tau;
 if(Math.abs(a)>2.1)return claret;
 if(y<-190&&y>-682&&Math.abs(a)<1.76)return ((y+697)%92<33)?rose:pearl;
 if(a<-.4&&y>95)return mint;
 if(a>.72)return y>130?rose:lilac;
 return a<-.19?sky:pearl
 },112,72,(t,u)=>{let y=-808+1710*t,a=(u-.5)*tau,[,r,h,z]=section(y),x=r*S(a);return [x,y,z+h*C(a)+delta(x,y)*Math.max(0,C(a))]});
 for(let s of sides){
 let A=(pts,m,w)=>sweep(bust,m,pts.map(([x,y,d])=>coords(x*s,y,d)),w,w*.39,0,0,23,8);
 A([[65,206,16],[203,285,24],[329,293,23],[486,194,12]],ink,54);
 A([[68,51,13],[230,7,30],[350,43,33],[493,160,1]],ink,21);
 A([[77,66,8],[219,93,15],[371,91,21],[427,119,22]],claret,12);
 for(let j=0;j<12;j++){let v=j/12;A([[153+221*v,18+v*39,24],[187+221*v,-14+v*44,51],[217+226*v,-38+v*51,81]],ink,6)}
 A([[4,-153,20],[72,-203,6],[129,-181,8],[149,-128,1]],ink,13);
 A([[35,191,21],[53,44,10],[75,-71,9],[132,-165,13]],ink,7);
 A([[82,266,16],[148,438,21],[331,540,14],[424,687,0]],ink,8);
 A([[82,-189,5],[214,-270,6],[286,-374,4],[283,-527,3]],ink,6);
 for(let j=0;j<3;j++)A([[275+j*31,-107,11],[362+j*29,-164,14],[462+j*23,-123,12],[509+j*17,20,11]],j===1?rose:ink,6);
 orb(bust,ink,s*566,-68,-72,88,189,105);orb(bust,mint,s*594,-67,-17,73,137,97);
 for(let j=0;j<6;j++){
 let p=group(bust,s*447,-177,-97,'Plume');let a=j*.34-.64;animate(p,t=>p.rotation.z=s*(a+.11*S(t*2+j)));
 stroke(p,[mint,rose,claret,sky,lilac,rose][j],[[0,0,0],[s*178,287,-105],[s*(287+j*17),610,-32],[s*(308+j*36),907,148],[s*381,1196-j*45,75]],153,j*.23,.21);
 }
 }
 // Fine black bristles at the temples and lacquered crest
 for(let side of sides){
 for(let j=0;j<20;j++){
 let t=j/20,g=group(bust,side*436,151,-179);
 let a=side*(-.66+t*1.38);g.rotation.z=a;
 let b=side*(130+124*rand());
 sweep(g,j%4?ink:rose,[[0,86,0],[b,304,0],[b+side*75,564,95],[b+side*(120+rand()*151),804+237*rand(),170]],j%4?8:17,8,1,j,16,5)
 }
 for(let k=0;k<8;k++){
 let x=side*(142+35*k);let a=coords(x,255+37*S(k*.4),36);
 line(bust,ink,8,[a,[a[0]+side*58,a[1]+52,a[2]-14],[a[0]+side*(123+k*6),a[1]+27+rand()*84,a[2]-71]],8)
 }
 }
 // Lip contours
 for(let j=0;j<4;j++)sweep(bust,[ink,rose,claret,rose][j],samples(17,t=>{let x=(t-.5)*452;return coords(x,-367+S(t*pi)*[0,33,1,-45][j]+(j===1?18*G(Math.abs(x)-62,42):0),[34,54,74,45][j])}),[66,36,9,47][j],[31,42,19,45][j],0,0,28,10);
 for(let j=0;j<16;j++){
 let a=j*tau/16,q=group(bust);q.rotation.y=a;
 let R=618+rand()*133;
 let pts=[[0,382,409],[32,724,456],[-103,919,R*.48],[-117,830,-94],[93,479,-378]];
 stroke(q,[ink,rose,mint,rose,pearl][j%5],pts,105,1.2,a);
 }
 for(let j=0;j<9;j++){
 let a=j*tau/9,q=group(root);q.rotation.y=a;
 stroke(q,[mint,rose,sky,lilac,pearl][j%5],[[0,0,39],[50,326,297],[-127,534,490],[126,838,465],[94,1352,367]],191,1.8,a)
 }
 for(let j=0;j<6;j++){
 let q=group(root,(j-2.5)*169,518+127*C(j*1.6),486+60*S(j),'Thistle');
 animate(q,t=>q.rotation.z=.27*S(t+j));orb(q,ink,0,0,0,118,101,108);
 for(let h=0;h<23;h++){let a=tau*h/23,r=142+rand()*132;line(q,ink,14,[[0,0,0],[109*C(a),109*S(a),42],[r*C(a+.25),r*S(a+.25),91]],6)}
 bud(q,0,0,89,37,mint);orb(q,ink,0,0,125,13)
 }
}
function Life(){
 let world=group(root,0,1440,0,'Current');animate(world,t=>world.rotation.set(.13*S(t),.48*C(t),.134*S(t)));
 const paths=[
 [[-994,-150,-92],[-711,550,100],[-241,995,117],[383,1109,80],[813,963,-36]],
 [[-1220,-744,-140],[-630,-463,134],[-259,60,27],[259,504,102],[1162,802,-55]],
 [[-1057,-310,27],[-386,-70,190],[48,-114,367],[421,-273,319],[993,-294,-103]],
 [[-1020,-1043,0],[-510,-928,280],[0,-810,343],[484,-453,203],[1003,288,-65]],
 [[-771,-1330,12],[-423,-1039,73],[209,-787,36],[720,-177,-70],[1141,-113,51]]
 ];
 for(let j=0;j<paths.length;j++){
 let p=group(world,0,0,0,'Stream');animate(p,t=>{p.rotation.y=.18*S(t*2+j*1.3);p.position.y=50*C(t*2+j)},true);
 let colors=[[lemon,amber,lemon,claret],[ink,claret,blue,rose],[lemon,rose,bone,sky],[blue,sky,rose,ink],[amber,lemon,claret,lemon]][j];
 let pts=paths[j],curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)));
 for(let l=0;l<8;l++){
 let a=l*tau/8;
 let P=samples(18,t=>{let h=t*pi*2.7+a,r=(j===0?166:139)*S(t*pi)**.66;
 return curve.getPoint(t).add(V(34*S(h),r*C(h),r*S(h))).toArray()});
 stroke(p,colors[l%4],P,69,2.1,a*.35);
 }
 for(let h=0;h<17;h++){
 let a=h*tau/17;
 let P=samples(24,t=>{let r=(225+27*S(9*t+h))*S(t*pi)**.67;return curve.getPoint(t).add(V(36*S(21*t+a),r*C(a+8*t),r*S(a+8*t))).toArray()});
 line(p,h%5===0?gold:ink,10,P,31)}
 for(let i=0;i<31;i++){
 let t=(1+i)/34,v=curve.getPoint(t),a=i*2.41,u=V(0,C(a),S(a)),f=S(pi*t)**.5;
 let q=v.clone().addScaledVector(u,143*f),end=q.clone().add(V(-208,0,0)).addScaledVector(u,106*f);
 sweep(p,i%4===0?ink:colors[i%4],[q.toArray(),q.clone().addScaledVector(u,64*f).add(V(-77,0,0)).toArray(),end.toArray()],34,17,1,a,9,6,3)
 }
 }
 let orbiter=group(world,0,0,-203,'Weave');animate(orbiter,t=>orbiter.rotation.y=-t);
 for(let j=0;j<8;j++){
 let q=group(orbiter);q.rotation.y=j*pi/4;
 stroke(q,[sky,lilac,pearl,rose,blue,pearl,lemon,sky][j],[[0,-885,0],[91,-492,430],[102,103,647],[-67,589,455],[0,855,0]],157,2.43,.2);
 }
 let axis=group(world);axis.rotation.z=-.49;
 for(let j=0;j<5;j++){
 let p=group(axis);p.rotation.y=j*1.26;
 let h=samples(33,t=>[720*S(t*7),t*2400-1200,727*C(t*7)-90]);
 sweep(p,[rose,sky,lilac,lemon,ink][j],h,52,22,4,j,38,7,6)
 }
 for(let k=0;k<4;k++){
 let p=group(world);p.rotation.z=k*pi/2+.34;
 let a=group(p,972,66,-61,'Seedhead');animate(a,t=>a.rotation.z=t*(k%2?1:-1));
 for(let j=0;j<14;j++){let b=group(a);b.rotation.z=j*tau/14;
 sweep(b,[blue,pearl,sky,rose,ink,lemon][j%6],[[0,0,0],[87,119,89],[173,233,-58]],43,23,1.7,j,10,6,4)}
 orb(a,claret,0,0,66,83);
 }
}
function Ufo(){
 const craft=group(root,0,1330,0,'Vessel');animate(craft,t=>{craft.position.y=1330+81*S(2*t);craft.rotation.set(.16+.13*S(t),.27*C(t),-.13+.12*S(2*t))},true);
 // scalloped ink hull
 let disk=group(craft,0,-98,0,'Hull');animate(disk,t=>disk.rotation.y=t);
 let hull=(u,a)=>{let r=.06+805*(1+.10*S(a*7)+.032*C(a*17))*S(pi*u)**.76;return [r*S(a),-495*C(u*pi)+75*S(a*7)*S(u*pi),r*C(a)]};
 surface(disk,(u,v)=>u>.46&&u<.55?ink:pearl,30,96,(u,v)=>hull(u,v*tau));
 for(let j=0;j<28;j++){
 let a=j*tau/28;
 wire(disk,ink,j%4?6:14,samples(20,u=>hull(u,a)),22);
 let p=group(disk);p.rotation.y=a;
 if(j%2===0){let pos=hull(.51,a);let r=Math.hypot(pos[0],pos[2]);
 orb(p,ink,0,pos[1],r,82,91,51);orb(p,bone,0,pos[1],r+32,66,79,51);orb(p,ink,0,pos[1],r+76,35,55,18);orb(p,pearl,-7,pos[1]+13,r+92,11)}
 }
 for(let j=0;j<100;j++){
 let a=j*tau/100;line(disk,ink,4,samples(6,t=>hull(.573+.121*t,a+.04*t)),6);
 line(disk,ink,4,samples(6,t=>hull(.301+.124*t,a+.05*t)),6)}
 for(let u of [.22,.39,.45,.56,.63,.77])wire(disk,ink,12,samples(101,v=>hull(u,v*tau)),110);
 // little winged sentinels in a loose procession
 let flock=group(craft,0,65,0,'Dancers');animate(flock,t=>flock.rotation.y=-t);
 for(let j=0;j<9;j++){
 let a=j*tau/9,q=group(flock);q.rotation.y=a;
 let p=group(q,0,92*C(4*a),1003,'Wings');animate(p,t=>p.rotation.z=.27*S(t*3+a));
 for(let s of sides){
 sweep(p,pearl,[[0,0,0],[s*116,90,0],[s*199,173,0]],68,26,.7*s,0,13,7,6);
 for(let k=0;k<6;k++)line(p,ink,4,[[s*46,64,28],[s*(71+k*16),109,29],[s*(94+k*18),111+11*k,22]],7)}
 orb(p,ink,0,0,15,84,86,42);orb(p,pearl,0,0,41,74,78,40);orb(p,gun,0,0,78,21,30,17);
 wire(p,ink,8,[[4,-62,0],[42,-143,-10],[-5,-201,32],[-50,-296,60]],12);
 for(let k=0;k<3;k++)wire(p,ink,4,[[-7,-87,-7],[k*37,-124,0],[66+k*42,-173,-71]],8)
 }
 let stems=group(craft,0,262,0,'Arcs');animate(stems,t=>stems.rotation.y=.4*S(t));
 for(let j=0;j<8;j++){
 let p=group(stems);p.rotation.y=j*pi/4;
 let R=920+j%3*95,h=855+111*S(4*j);
 let P=[[0,0,0],[0,397,184],[0,h-82,566],[0,h,R]];
 sweep(p,ink,P,t=>10+20*(1-t),t=>15+13*(1-t),0,0,23,8);
 let c=new T.CatmullRomCurve3(P.map(q=>V(...q)));
 for(let k=0;k<28;k++){
 let t=rand(),v=c.getPoint(t),r=24+rand()*74;
 rod(p,ink,v.toArray(),v.clone().add(V(0,r,-27)).toArray(),6,.3,4)}
 let q=group(p,0,h,R,'Spore');animate(q,t=>q.rotation.z=.45*S(t*2+j));
 q.scale.setScalar(j%2?.69:1);
 for(let k=0;k<15;k++){let a=tau*k/15;
 orb(q,pearl,133*C(a),77*S(a),0,55,53,71,9);
 line(q,ink,5,[[91*C(a),56*S(a),78],[173*C(a),113*S(a),31],[158*C(a),99*S(a),-25]],8)}
 orb(q,bone,0,0,0,141,96,98);
 wire(q,ink,7,samples(61,t=>[(211+6*S(15*t*tau))*C(t*tau),(148+9*S(15*t*tau))*S(t*tau),0]),69);
 orb(q,ink,0,0,100,14);line(q,ink,6,[[10,2,35],[52,-170,56],[84,-277,82]],9)
 }
 for(let j=0;j<7;j++){
 let p=group(craft);p.rotation.y=j*tau/7;
 let trail=group(p,0,-375,355,'Tendril');animate(trail,t=>trail.rotation.z=.22*S(2*t+j));
 let P=samples(37,t=>[89*S(t*10+j),-t*(498+124*S(j)),251*t+41*S(t*13)]);
 wire(trail,ink,13,P,39);
 for(let k=0;k<13;k++){let [x,y,z]=P[k*3];orb(trail,k%2?ink:bone,x,y,z,24,31,23,7)}
 let r=group(trail,...P[36]);circle(r,ink,23,121,125);
 for(let k=0;k<12;k++){let a=tau*k/12;orb(r,bone,121*C(a),125*S(a),5,27,31,31,8)}
 rod(r,ink,[0,-120,0],[11,-193,21],9,1,6)
 }
}


;({Antidote,Face,Life,Ufo})[name]();
// Bake static pieces together per joint and preserve animation pivots
const tracks=[],joints=[root,...motions.keys()];
function pose(t){for(const [g,{fn}] of motions)fn(t);}
const times=Array.from({length:121},(_,j)=>j/12);
for(let f of times){pose(f*pi/5);for(const [g,d] of motions){
 let q=g.quaternion.clone();if(d.prev&&q.dot(d.prev)<0)q.fromArray(q.toArray().map(x=>-x));d.prev=q;
 (d.q??=[]).push(...q.toArray());(d.p??=[]).push(...g.position.toArray())}}
for(const [g,d] of motions){
 if(d.q.some((x,i)=>Math.abs(x-d.q[i%4])>.000001))tracks.push(new T.QuaternionKeyframeTrack(g.name+'.quaternion',times,d.q));
 if(d.pos)tracks.push(new T.VectorKeyframeTrack(g.name+'.position',times,d.p))
}
pose(0);root.updateMatrixWorld(true);
const batches=new Map(),output=[];
root.traverse(o=>{
 if(!o.isMesh)return;let p=o.parent;while(!joints.includes(p))p=p.parent;
 const key=p.name+o.material.name;
 if(!batches.has(key))batches.set(key,{p,m:o.material,geos:[]});
 let g=o.geometry;if(g.index)g=g.toNonIndexed();
 g.deleteAttribute('uv');
 let mat=p.matrixWorld.clone().invert().multiply(o.matrixWorld);g.applyMatrix4(mat);
 if(mat.determinant()<0)for(let a of Object.values(g.attributes)){let v=a.array;for(let j=0;j<v.length;j+=9)for(let k=0;k<3;k++)[v[j+k],v[j+3+k]]=[v[j+3+k],v[j+k]]}
 if(o.material===alloys && !g.attributes.color){
 let n=g.attributes.position.count,colors=new Float32Array(n*3),c=new T.Color(o.userData.color);
 for(let j=0;j<n;j++)c.toArray(colors,3*j);
 g.setAttribute('color',new T.BufferAttribute(colors,3))}
 batches.get(key).geos.push(g);
});
function prune(g){for(let o of [...g.children]){if(!o.isMesh)prune(o);if(!motions.has(o) && !o.children.length)g.remove(o)}}prune(root);
for(let {p,m,geos} of batches.values()){
 let g=mergeVertices(mergeGeometries(geos),.0001);
 let a=g.attributes.normal;for(let i=0;i<a.count;i++){if(a.getX(i)**2+a.getY(i)**2+a.getZ(i)**2<.01)a.setXYZ(i,0,1,0)}
 let o=new T.Mesh(g,m);p.add(o);o.name=p.name+'_'+m.name.split(' ')[0];output.push(o);
}
root.updateMatrixWorld(true);
console.log('Mesh count',output.length,'triangles',output.reduce((s,o)=>s+o.geometry.index.count/3,0),'tracks',tracks.length);
if(!process.argv.includes('--fast'))await (await import('./occlusion.mjs')).bake(output);
for(let o of output){let g=o.geometry,a=g.attributes.color;if(a){g.setAttribute('color',new T.BufferAttribute(Uint8Array.from(a.array,f=>Math.max(1,Math.min(255,Math.round(f*255)))),3,true))}}
root.scale.setScalar(.001);
let clip=new T.AnimationClip(name,10,tracks).optimize();
let file=await new GLTFExporter().parseAsync(root,{binary:true,animations:[clip],trs:true});
fs.writeFileSync('gallery/'+name+'.glb',Buffer.from(file));
let report=await validator.validateBytes(new Uint8Array(file));console.log(file.byteLength,report.issues.numErrors,report.issues.numWarnings,report.issues.messages.slice(0,3));
fs.writeFileSync('studio/'+name+'.json',JSON.stringify(report,null,2))

