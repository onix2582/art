import * as T from 'three';
import {GLTFExporter} from 'three/addons/exporters/GLTFExporter.js';
import {mergeGeometries,mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import fs from 'node:fs';
import validator from 'gltf-validator';
globalThis.FileReader=class{async readAsArrayBuffer(blob){this.result=await blob.arrayBuffer();this.onloadend()}};
const V=(...a)=>new T.Vector3(...a),pi=Math.PI,S=Math.sin,C=Math.cos,tau=2*pi,sides=[-1,1],Y=V(0,1,0),Z=V(0,0,1);
const red=0xc51c35, scarlet=0xed3941, wine=0x631327,teal=0x07877f,jade=0x13b4a1,deep=0x063e47,iron=0x222334,black=0x0d0e19,steel=0x84919a,silver=0xe6d7b6,gold=0xffbb4e,brass=0xb56629,pale=0xffe399,ruby=0x900922,light=0xfff3ae,fire=0xff4711;
const alloys=new T.MeshStandardMaterial({name:'Hammered bronze and enamel',metalness:.65,roughness:.37,vertexColors:true});
const lamp=new T.MeshStandardMaterial({name:'Solar plasma',emissive:0xff9a32,emissiveIntensity:3.4,color:light});
const ember=new T.MeshStandardMaterial({name:'Ember',emissive:0xff2705,emissiveIntensity:1.55,color:fire});
const root=new T.Group();root.name='Warrior';let id=0;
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
function hub(p,x,y,z,r,m=red){
 disc(p,iron,x,y,z,r,22);disc(p,brass,x,y,z+12,r*.88,9);ring(p,gold,x,y,z+16,r*.79,r*.09,false,24);
 disc(p,m,x,y,z+19,r*.67,10,12);disc(p,black,x,y,z+25,r*.4,5,12);disc(p,pale,x,y,z+29,r*.29,8,6);
 for(let k=0;k<6;k++)disc(p,gold,x+.56*r*S(k*pi/3),y+.56*r*C(k*pi/3),z+25,.063*r,4,6)
}
function gear(p,r,n,m=gold,blade=false){
 ring(p,m,0,0,0,r*.78,r*.094,false,n*2);
 for(let i=0;i<n;i++){let a=i*tau/n,t=tau/n;
 plate(p,m,[[.78,0],[1,.13],[blade?1.13:1,blade?.28:.64],[.79,1]].map(([l,b])=>[l*r*S(a+b*t),l*r*C(a+b*t)]),6,12,1)}
 for(let i=0;i<6;i++)rod(p,brass,[0,0,0],[r*.78*S(i*pi/3),r*.78*C(i*pi/3),0],.09*r,.055*r,6);
 hub(p,0,0,0,r*.34,iron)
}
let motions=new Map();
function animate(g,fn,pos=false){motions.set(g,{fn,pos})}
function aim(o,a,b){o.position.copy(a);o.quaternion.setFromUnitVectors(Y,b.clone().sub(a).normalize())}
const hip=group(root,0,521,0,'Pelvis'), spine=group(hip,0,253,0,'Lumbar'),body=group(spine,0,934,0,'Thorax'),head=group(body,0,713,16,'Helm');
animate(hip,t=>{hip.position.set(31*S(2*t),521+24*S(4*t)+13*S(2*t),18*S(3*t));hip.rotation.y=.065*S(2*t)},true);
animate(spine,t=>spine.rotation.set(.041*S(3*t),.17*S(t)-.12*S(3*t),.036*S(2*t)));
animate(body,t=>body.rotation.set(-.04+.052*S(4*t),.14*S(t*2+.6),.046*C(3*t)));
animate(head,t=>head.rotation.set(.055+.11*C(4*t)+.06*S(7*t),.38*S(3*t-.6)-.11*C(2*t),.08*S(2*t)));
// Six independent three-link outriggers with planted toes
shell(hip,iron,[[-95,103],[-45,194],[120,176],[192,120]]);
shell(hip,red,[[-87,110],[-32,198],[28,210],[43,201]]);
shell(hip,teal,[[36,200],[52,216],[167,174],[185,153]],24,.8);
for(let [y,r,d,m] of [[-48,177,7,brass],[40,205,10,gold],[120,194,5,deep],[168,174,9,gold],[190,140,11,iron]])ring(hip,m,0,y,0,r,d,true);
for(let j=0;j<12;j++){
 let p=group(hip);p.rotation.y=j*pi/6;
 plate(p,j%2?red:wine,[[-36,156],[0,237],[36,156],[31,55],[0,23],[-31,55]],208,55,4);
 plate(p,gold,[[-19,162],[0,214],[19,162],[0,123]],214,7);hub(p,0,81,210,26,teal)
}
const legs=[];
for(let i of sides)for(let j=0;j<3;j++){
 let a=i*[.66,1.56,2.52][j], dir=V(S(a),0,C(a)),heel=dir.clone().multiplyScalar([840,910,849][j]),socket=dir.clone().multiplyScalar(167);socket.y=2;
 let mount=group(hip,...socket.toArray());mount.rotation.y=a;orb(mount,brass,0,0,0,72);hub(mount,0,0,48,54);
 let top=group(root,0,0,0,'Coxa'),mid=group(root,0,0,0,'Femur'),low=group(root,0,0,0,'Talon');
 let h=322,b=465,l=[541,478,571][j],ankle=heel.clone().addScaledVector(dir,-183);ankle.y=Math.sqrt(l*l-183*183);
 aim(low,heel,ankle);let claw=group(low);claw.rotation.y=a;
 shell(claw,teal,[[0,6,6],[66,28,30],[l*.47,52,59,0,0,-18],[l*.85,76,92,0,0,-17],[l,55,55]],16,.83);
 shell(claw,gold,[[0,4],[25,24],[90,36],[126,34]],12);
 shell(claw,red,[[l-119,74,89,30,0,-17],[l-98,86,103,30,0,-19],[l-27,86,87,0,0,-9],[l+17,53]],16);
 for(let s of sides){
 wire(claw,gold,6,[[s*17,51,0],[s*46,l*.41,-19],[s*70,l-123,-18],[s*59,l,0]]);
 wire(claw,brass,6,[[s*26,76,-2],[s*52,131,-22],[s*51,210,-64],[s*46,248,-42]]);
 }
 wire(claw,jade,7,[[0,109,38],[0,l*.6,54],[0,l-84,83]]);
 orb(claw,iron,0,l,0,68);hub(claw,0,l,44,55,teal);
 shell(top,red,[[0,54],[41,76],[67,74],[h-53,57],[h,43]],16,.77);
 shell(top,teal,[[53,80],[72,79],[h-60,61],[h-42,61]],16);
 for(let s of sides)rod(top,gold,[0,38,s*71],[0,h-27,s*50],9);
 orb(top,iron,0,h,0,62);
 for(let s of sides){let q=group(top);q.rotation.y=s*pi/2;hub(q,0,h,41,54,brass)}
 shell(mid,deep,[[0,39],[39,49],[b-35,40],[b,29]],12);
 shell(mid,teal,[[53,56],[84,53],[b-64,45],[b-42,44]],12);
 for(let s of sides){rod(mid,brass,[0,11,s*51],[0,b-29,s*42],9);rod(mid,silver,[0,30,s*51],[0,b*.43,s*49],11)}
 for(let y of [65,90,b-73])ring(mid,gold,0,y,0,y<100?54:46,5,true,16)
 legs.push(()=>{let o=socket.clone().applyQuaternion(hip.quaternion).add(hip.position),d=ankle.clone().sub(o),len=d.length();d.normalize();
 let side=Y.clone().addScaledVector(d,-d.y).normalize(),u=(h*h-b*b+len*len)/(2*len),knee=o.clone().addScaledVector(d,u).addScaledVector(side,-Math.sqrt(Math.max(0,h*h-u*u)));
 aim(top,o,knee);aim(mid,knee,ankle)});
 animate(top,()=>{},true);animate(mid,()=>{},true)
}
// Spine and overlapping articulated abdominal plates
shell(spine,black,[[-125,54],[525,121],[965,135]]);
for(let j=0;j<12;j++)ring(spine,j%3?brass:iron,0,j*69-49,0,77+j*6,14,true,20);
for(let [y,w,h,m] of [[8,84,86,teal],[82,103,87,red],[159,132,102,wine],[252,168,132,teal],[356,177,140,red],[470,157,115,teal],[561,205,160,red],[700,260,131,teal],[806,204,120,red]]){
 let d=w*.83,f=y+h;
 shell(spine,m,[[y,w*.8,d*.81,46],[y+20,w*.94,d*.94,47],[f-16,w,d,43],[f,w*.96,d*.96,40]],24,.78);
 profile(spine,gold,[[f-18,w+2,d+2,43],[f-10,w+1,d+1,43]],24,.78);
 for(let i=1;i<=3;i++)profile(spine,m===teal?deep:wine,[[y+i*h/5,w*(.94+.015*i)+2,d*(.94+.015*i)+2,45],[y+i*h/5+4,w*(.94+.015*i)+2,d*(.94+.015*i)+2,45]],24,.78);
 profile(spine,m===teal?red:teal,[[y,w*.81,d*.82+5,45],[y+24,w*.96,d*.96+5,45],[f-10,w+1,d+6,44]],8,.78,-.29,.29);
 for(let i of sides){
 let edge=w*.395;
 path(spine,brass,3,[[0,y-42,d*.82+8],[edge*i,y-27,d*.77+6],[edge*i,f-33,d*.94+7]]);
 path(spine,deep,3,[[0,f-64,d+6],[edge*i*.92,f-47,d*.96+4]]);
 }
 for(let i of sides)if(y<230||y===700)rod(spine,gold,[i*(w-10),f-29,0],[i*w*1.59,f+(y===700?37:-54),-12],25,1,6)
}
shell(body,wine,[[-145,144,133],[-80,206,175],[25,267,189],[238,437,237],[470,467,220],[605,375,191],[683,173,136]],36,.8);
shell(body,red,[[-60,213,167,48],[60,413,252,117],[307,523,306,63],[469,486,289,44],[542,350,240,30]],36,.77);
for(let j=0;j<4;j++){
 let y=97+j*54,w=438+j*19,d=282+j*13;
 shell(body,j===1?red:teal,[[y,w-4,d-4,106],[y+12,w+6,d+10,104],[y+61,w+24,d+22,92]],32,.8);
 profile(body,j===1?brass:deep,[[y+40,w+18,d+19,97],[y+45,w+20,d+20,96]],32,.8);
 profile(body,j===1?brass:deep,[[y+11,w+7,d+11,104],[y+19,w+10,d+14,102]],32,.8)
}
plate(body,brass,[[-181,9],[-137,65],[0,12],[137,65],[181,9],[120,-44],[141,-86],[0,-147],[-141,-86],[-120,-44]],257,86,8);
plate(body,gold,[[-160,8],[-135,45],[0,-5],[135,45],[160,8],[100,-42],[118,-77],[0,-126],[-118,-77],[-100,-42]],268,14,4);
for(let i of sides)for(let j=0;j<5;j++)orb(body,ruby,i*[34,72,115,80,40][j],[-21,-6,9,-66,-89][j],276,15,12,9,10);
hub(body,0,-57,270,35,red);
for(let i of sides){
 let p=group(body);p.scale.x=i;
 orb(p,iron,416,476,0,133,141,179);
 let shellP=group(p,350,467,0);shellP.rotation.z=-.29;
 shell(shellP,red,[[-117,157,195],[-64,201,235],[42,180,212],[136,127,178],[165,76,123]],24,.8);
 for(let [y,w,d,m] of [[-85,188,224,gold],[46,182,214,teal],[76,166,208,teal],[109,149,193,gold]])profile(shellP,m,[[y,w,d],[y+11,w-4,d-4]],24,.8)
 hub(shellP,71,-4,210,48,wine);
 let breast=group(p);breast.rotation.y=.23;
 plate(breast,wine,[[10,274],[88,528],[264,602],[420,551],[507,441],[449,357],[336,341],[225,254],[114,246]],337,184,15);
 plate(breast,red,[[20,301],[93,501],[262,586],[408,539],[486,441],[435,383],[340,376],[184,283],[115,273]],363,60,15);
 plate(breast,black,[[146,273],[212,287],[389,361],[299,268],[199,247]],356,26,4);
 plate(breast,fire,[[183,275],[346,342],[281,280],[221,266]],363,15,3);
 plate(breast,light,[[220,282],[319,324],[273,284]],366,14,2);
 for(let j=0;j<5;j++)wire(breast,j===0?gold:wine,j===0?5:2,[[68,297+j*21,382],[160,306+j*26,382],[301,380+j*25,382],[432-j*8,406+j*21,382]]);
 for(let j=0;j<3;j++)disc(breast,gold,405-j*35,468+j*23,382,7,7,8)
 for(let k=0;k<2;k++){
 let x=159+k*47,y=418+k*23;
 wire(breast,k?brass:gold,3.8,[[x-43,y-22,383],[x-8,y+7,383],[x+31,y+16,383],[x+24,y-6,383],[x+7,y-1,383],[x+15,y+6,383]]);
 }
 let lapel=group(p);lapel.rotation.y=.32;
 plate(lapel,teal,[[-60,480],[166,676],[281,651],[383,598],[281,551],[115,507],[44,432]],380,151,7);
 path(lapel,gold,7,[[-41,461,387],[176,645,387],[258,630,387],[345,600,387]]);
 plate(p,gold,[[0,282],[77,299],[47,384],[95,484],[73,503],[0,441]],411,122,6);
 plate(p,brass,[[9,302],[55,308],[29,390],[68,474],[14,436]],420,11,2);
 wire(p,pale,5,[[12,326,425],[35,316,425],[24,374,425],[25,426,425],[56,459,425],[53,437,425],[42,440,425]]);
 // side panels
 let guard=group(p,327,145,194);guard.rotation.y=.644;
 plate(guard,wine,[[-81,-115],[-42,12],[53,132],[151,183],[82,-28],[32,-82]],33,93,6);
 plate(guard,red,[[-62,-94],[-17,25],[60,119],[133,159],[69,-21],[18,-73]],45,33,4);
 path(guard,gold,5,[[-50,-79,51],[6,33,51],[96,125,51]]);
 for(let k=0;k<4;k++)path(guard,wine,3,[[-31+k*16,-68+k*7,53],[37+k*12,32-k*8,53],[94+k*6,101+k*7,53]]);
 for(let k=0;k<3;k++)disc(guard,gold,39+k*17,-28+k*30,58,8,7,8);
 // Vents, piston banks and trim on flanks
 let q=group(p,403,184,-64);q.rotation.z=-.37;q.rotation.y=1.44;
 for(let j=0;j<5;j++){let y=j*46;rod(q,iron,[-118,y,48],[112,y,48],16);rod(q,brass,[-101,y,60],[105,y,60],6)}
}
hub(body,0,379,419,29,teal);
shell(body,iron,[[511,226,210],[672,204,182],[746,113,111]]);
for(let j=0;j<4;j++){let y=527+41*j; shell(body,[teal,wine,red,red][j],[[y,255-14*j,333-19*j,130],[y+35,266-14*j,352-19*j,144],[y+65,248-14*j,338-19*j,136]],32,.84);
 profile(body,j===3?gold:brass,[[y+28,266-14*j,352-19*j,144],[y+37,267-14*j,353-19*j,144]],32,.84)}
for(let j=0;j<7;j++)ring(body,j%2?gold:iron,0,665+17*j,0,111,12,true,24);
let rear=group(body,0,313,-278);rear.rotation.y=pi;disc(rear,iron,0,0,0,222,140,40);ring(rear,teal,0,0,77,190,25);ring(rear,fire,0,0,82,150,9);
let engine=group(rear,0,0,103,'Flywheel');gear(engine,162,28);animate(engine,t=>engine.rotation.z=-3*t);
for(let i of sides){for(let j=0;j<4;j++)wire(rear,j%2?brass:teal,12,[[i*(128+j*24),-205,4],[i*(254+j*23),-13,-25],[i*(237+j*26),183,-6],[i*(94+j*27),272,6],[i*(70+j*25),326,-64]]);}
// Mask: articulated jaw, cathedral brows and branching solar diadem
shell(head,iron,[[51,62,81],[117,154,134],[270,187,172],[375,157,139],[435,96,101]],24,.74);
shell(head,brass,[[173,172,154],[205,182,168],[349,176,168],[410,133,117],[462,70,94]],24,.8);
let jaw=group(head,0,131,116,'Mandible');
animate(jaw,t=>jaw.rotation.x=.1+.095*C(6*t));
plate(jaw,iron,[[-105,50],[-90,-58],[-33,-107],[0,-133],[33,-107],[90,-58],[105,50]],56,92,7);
for(let i of sides){
 let p=group(head);p.scale.x=i;
 let j=group(jaw);j.scale.x=i;
 plate(j,gold,[[5,-24],[33,-9],[93,18],[70,-55],[13,-90]],63,27,3);
 path(j,black,4,[[13,-74,69],[44,-42,69],[76,-16,69]]);
 for(let k=0;k<4;k++)rod(j,pale,[16+k*17,-28+k*8,68],[9+k*17,-2+k*8,71],9,1,6);

 plate(p,wine,[[126,345],[197,302],[212,165],[135,91],[87,12],[82,285]],133,207,6);
 plate(p,brass,[[141,317],[169,300],[186,174],[113,92],[99,185]],145,63,4);
 plate(p,gold,[[2,313],[46,365],[115,377],[146,323],[115,240],[96,170],[43,140],[0,94]],193,80,5);
 plate(p,black,[[15,215],[64,284],[135,310],[106,228],[48,209]],202,18,4);
 plate(p,fire,[[34,226],[75,276],[116,289],[94,238]],208,10,3);
 plate(p,light,[[49,234],[79,267],[103,275],[88,242]],214,8,2);
 plate(p,brass,[[37,259],[89,357],[109,356],[114,315]],205,12,2);
 plate(p,iron,[[0,318],[58,369],[99,404],[154,367],[148,271],[132,230],[156,176],[125,147],[101,178],[112,222],[132,341],[101,370],[31,315]],220,82,5);
 path(p,silver,5,[[0,330,229],[54,372,229],[100,405,229],[151,363,229],[141,280,229],[126,229,229],[145,181,229],[128,164,229]]);
 path(p,gold,4,[[7,316,230],[101,382,230],[139,353,230],[116,220,230],[130,183,230]]);
 for(let k=0;k<8;k++)disc(p,pale,142-k*2.7,344-k*20,228,4,5,8);
 plate(p,black,[[92,186],[118,170],[72,39],[65,119]],214,35,3);
 plate(p,silver,[[91,177],[104,168],[72,59]],222,17,2);
 plate(p,wine,[[20,125],[45,156],[86,178],[74,148]],207,12,2);
 for(let k=0;k<3;k++)path(p,brass,3,[[46+k*13,211,205],[39+k*11,186,206],[21+k*10,158,206]]);
 let ear=group(p,203,244,6);ear.rotation.y=pi/2;
 hub(ear,0,0,9,83,teal);ring(ear,gold,0,0,27,71,6);
 for(let k=0;k<4;k++)rod(ear,brass,[-39+k*19,-34,24],[-60+k*25,-142,-21],8,3);
}
for(let i of sides){
 let p=group(head);p.scale.x=i;
 path(p,brass,4,[[155,157,154],[187,177,154],[175,252,154],[165,293,154]]);
 for(let j=0;j<4;j++)disc(p,pale,164+3*j,190+19*j,151,5,7,7);
 path(p,gold,3,[[46,256,217],[79,311,217],[94,357,217]]);
}
plate(head,deep,[[-17,322],[0,337],[17,322],[13,244],[37,188],[0,145],[-37,188],[-13,244]],222,55,4);
plate(head,teal,[[0,309],[9,219],[25,189],[0,178],[-25,189],[-9,219]],231,15,2);
mirror(head,gold,[[27,184],[15,153],[0,111],[47,158],[43,189]],220,28,2);
const crown=group(head,0,420,4,'Diadem');
function eye(p,x,y,z,w,hot=false){
 let q=group(p,x,y,z);q.scale.setScalar(w/100);
 let shape=[[-100,0],[-46,29],[0,43],[46,29],[100,0],[46,-31],[0,-40],[-46,-31]];
 plate(q,gold,shape,0,34,6);plate(q,black,shape.map(([x,y])=>[x*.95,y*.91]),9,15,2);
 orb(q,ruby,0,0,11,69,32,14);let iris=group(q,0,0,23,'Iris');
 animate(iris,t=>iris.position.x=12*S(4*t+x),true);
 orb(iris,hot?fire:red,0,0,0,31,32,11);plate(iris,hot?light:fire,[[0,29],[15,0],[0,-29],[-15,0]],13,4,1);
 plate(iris,black,[[0,24],[7,0],[0,-24],[-7,0]],16,4,1);
}
plate(crown,gold,[[-160,-84],[-185,-26],[-132,-8],[-152,55],[-89,32],[0,73],[89,32],[152,55],[132,-8],[185,-26],[160,-84],[97,-44],[0,-94],[-97,-44]],178,128,6);
eye(crown,0,8,201,87,true);
eye(crown,0,277,49,89);
plate(crown,gold,[[-104,362],[-46,445],[-17,514],[-35,538],[0,672],[35,538],[17,514],[46,445],[104,362],[0,407]],26,46,3);
plate(crown,brass,[[-48,403],[0,516],[48,403],[0,435]],32,8,2);
plate(crown,pale,[[-11,532],[0,634],[11,532],[0,514]],32,6,1);
for(let i of sides){
 let p=group(crown);p.scale.x=i;
 path(p,brass,3,[[599,318,82],[617,343,82],[620,422,82]]);
 path(p,pale,3,[[626,315,82],[632,341,82],[624,389,82]]);
 path(p,brass,3,[[1,39,77],[46,86,77],[143,168,77],[180,188,77]]);
 path(p,pale,3,[[15,34,77],[57,88,77],[146,157,77]]);
 path(p,brass,3,[[20,443,32],[1,511,32],[17,543,32],[0,646,32]]);
 
 plate(p,gold,[[0,34],[42,92],[139,174],[222,210],[188,181],[149,134],[37,52],[0,2]],71,57,3);
 plate(p,gold,[[98,14],[175,120],[146,211],[193,295],[190,415],[160,346],[123,375],[118,398],[69,397],[0,453],[0,379],[102,337],[141,289],[111,245],[137,187],[143,143],[121,115],[86,135],[110,82]],26,41,3);
 plate(p,brass,[[190,273],[283,345],[463,493],[371,356],[282,312],[213,239]],-3,36,3);
 plate(p,gold,[[188,296],[303,364],[456,485],[327,350],[204,255]],6,16,2);
 plate(p,gold,[[71,0],[196,77],[257,85],[218,128],[271,183],[255,281],[331,204],[310,346],[352,356],[387,461],[399,332],[365,202],[284,93],[352,108],[429,180],[411,104],[564,139],[647,177],[607,99],[431,51],[312,-11],[318,32],[226,19],[152,-19]],87,61,4);
 path(p,pale,4,[[107,7,93],[245,59,93],[385,75,93],[550,116,93],[616,144,93]]);
 path(p,brass,4,[[121,13,94],[218,69,94],[271,77,94],[255,116,94],[291,177,94]]);
 path(p,brass,4,[[279,95,94],[347,209,94],[380,313,94],[383,407,94]]);
 path(p,pale,3,[[290,96,94],[359,205,94],[394,323,94]]);
 path(p,brass,4,[[175,37,96],[290,54,96],[409,71,96],[551,104,96]]);
 for(let k=0;k<8;k++)disc(p,pale,182+21*k,50+3*k,98,4,5,7);
 plate(p,brass,[[258,98],[283,160],[335,211],[282,195],[314,145]],96,17,2);
 plate(p,gold,[[561,114],[576,184],[608,196],[596,264],[620,282],[631,182],[641,132]],72,45,2);
 plate(p,gold,[[585,314],[611,352],[620,476],[638,363],[653,322],[628,309]],77,39,2);
 eye(p,617,282,95,65);
 for(let j=0;j<2;j++)wire(p,j?brass:gold,4,[[369,325,8+j*22],[411,284,12+j*22],[423,228,17+j*22],[493,199,24+j*22],[510,139,38+j*22]]);
 wire(p,gold,4,[[315,380,0],[249,402,0],[234,454,0],[171,463,0],[110,491,0]]);
 for(let j=0;j<3;j++){orb(p,j?gold:light,109-j*14,492+j*15,0,6-j,6-j,6-j,8)}
 rod(p,gold,[42,256,26],[86,191,26],13,1,5);rod(p,gold,[47,301,26],[73,350,26],10,1,5);
 rod(p,gold,[5,248,26],[0,157,26],14,1,6);
 path(p,brass,3,[[1,405,34],[97,354,34],[134,306,34],[158,251,34],[181,304,34]]);
 rod(p,brass,[83,274,12],[171,288,12],6,9,7);
 rod(p,gold,[65,291,15],[122,342,15],4,6,6);
 rod(p,gold,[4,240,23],[0,159,23],7,1,6);
 orb(p,ruby,113,27,178,12,16,8,10);
 rod(p,brass,[620,295,60],[620,406,60],5,1,6);
}
// Industrial arms, chain wheel and rune lance
for(const i of sides){
 let frame=group(body);frame.scale.x=i;
 let arm=group(frame,459,478,0,'Shoulder'),elbow=group(arm,288,-467,0,'Elbow'),hand=group(elbow,0,-493,12,'Wrist');
 let wave=(t,a)=>Math.pow((1+C(t-a))*.5,12);
 animate(arm,t=>{let u=wave(t,i<0?2.45:4.29);arm.rotation.set(-.21-.105*S(t*3+i)-.54*u,.07*C(t*2)-.39*u,.08+.095*S(t*2+i)+.22*u)});
 animate(elbow,t=>{let u=wave(t,i<0?2.6:4.45);elbow.rotation.set(-.08-.15*C(3*t+i)-.63*u,.16*S(3*t+i),.02+.11*S(4*t+i)+.285*u)});
 animate(hand,t=>{hand.rotation.set(.16*S(4*t),.175*C(3*t+i),-.25+.073*S(t*2+i)+.17*wave(t,i<0?2.8:4.62));hand.rotateY(1.47*wave(t,i<0?2.54:4.32))});
 rod(arm,iron,[0,0,0],[288,-467,0],86,78);
 for(let s of sides){
 rod(arm,brass,[0,-46,s*56],[221,-377,s*56],28,20);rod(arm,silver,[0,-46,s*56],[162,-281,s*56],21);
 wire(arm,wine,29,[[18,-23,s*49],[142,-108,s*76],[239,-239,s*95],[277,-342,s*68]])}
 let upper=group(arm);upper.rotation.z=.55;
 shell(upper,red,[[-501,84,92],[-432,123,128],[-311,106,108],[-222,76,88],[-183,83,92],[-57,69,74],[5,65,58]],20,.8);
 for(let [y,r,d,m] of [[-467,111,118,gold],[-430,125,133,teal],[-401,124,130,teal],[-361,119,123,teal],[-227,86,99,brass],[-212,88,98,gold],[-115,81,87,wine]])profile(upper,m,[[y,r,d],[y+18,r-3,d-3]],20,.8);
 plate(arm,wine,[[190,-156],[362,-277],[459,-436],[312,-631],[230,-562],[249,-428]],143,164,9);
 plate(arm,red,[[205,-179],[359,-289],[433,-432],[310,-601],[251,-556],[270,-433]],160,27,6);
 plate(arm,teal,[[341,-293],[435,-427],[337,-549],[354,-435]],170,27,3);
 path(arm,gold,6,[[211,-184,170],[293,-324,170],[304,-449,170],[271,-557,170]]);
 for(let j=0;j<4;j++)path(arm,wine,3,[[249+j*14,-237-j*10,170],[313+j*13,-317-j*27,170],[324+j*8,-429,170],[301+j*7,-544,170]]);
 orb(elbow,iron,0,0,0,96);hub(elbow,-59,-21,81,84,teal);
 shell(elbow,teal,[[-516,60],[-414,75],[-199,92],[-87,80],[-14,62]],20,.88);
 for(let j=0;j<7;j++)ring(elbow,j%2?brass:iron,0,-120-j*52,0,91-j*3,9,true,16);
 for(let s of sides)wire(elbow,gold,9,[[s*46,-51,12],[s*101,-122,9],[s*103,-224,5],[s*69,-300,16],[s*52,-457,0]]);
 plate(elbow,red,[[-110,-76],[66,-34],[132,-119],[67,-268],[75,-426],[18,-519],[-54,-454],[-25,-268]],108,89,6);
 path(elbow,gold,5,[[109,-120,118],[47,-249,118],[48,-409,118],[16,-472,118]]);
 if(i<0){
 for(let j=0;j<2;j++){let g=group(elbow,-86,-42-j*165,129,'Gear');gear(g,91,16);animate(g,t=>g.rotation.z=(j?3:-3)*t+j*.2)}
 for(let j=0;j<2;j++){
 let t=group(elbow,76,-171-j*190,-6,'Instrument');animate(t,v=>t.rotation.z=.21*S(4*v+j));
 rod(t,red,[0,0,0],[100,-88,0],23,16);hub(t,102,-88,0,24);
 rod(t,teal,[105,-88,0],[68,-198,0],18,12);hub(t,68,-198,0,17);
 for(let k of sides)path(t,gold,7,[[69,-198,0],[67+k*33,-222,0],[63+k*16,-253,0]])}
 }else{
 for(let k=0;k<8;k++){let y=-118-k*39;path(elbow,light,4,[[-7,y+6,120],[21,y+12,120],[10,y-7,120],[-7,y-10,120]]);rod(elbow,light,[12,y-8,120],[25,y-15+(k%3)*15,120],3)}
 }
 orb(hand,iron,0,0,0,77);hub(hand,0,0,67,62);
 if(i<0){
 let saw=group(hand,0,-526,0,'Buzzsaw');gear(saw,204,36,gold,true);animate(saw,t=>saw.rotation.z=6*t);
 for(let s of sides){
 plate(hand,brass,[[-70,30],[70,30],[70,-532],[43,-584],[-43,-584],[-70,-532]],s*52+16,31,5);
 plate(hand,steel,[[-60,23],[60,23],[60,-526],[37,-572],[-37,-572],[-60,-526]],s*52+21,28,4);
 for(let k of sides)rod(hand,iron,[k*31,0,s*52+26],[k*31,-526,s*52+26],5)
 }
 for(let k of sides)for(let j=0;j<17;j++)plate(hand,gold,[[k*69,-j*32],[k*108,-j*32-19],[k*69,-j*32-32]],55,110,1);
 hub(hand,0,0,82,57);hub(hand,0,-526,82,55);rod(hand,wine,[0,0,80],[0,-526,80],9)
 }else{
 let blade=group(hand);
 let reverse=group(blade,0,0,-59);reverse.rotation.y=Math.PI;
 plate(reverse,brass,[[53,-35],[-69,10],[-39,-320],[0,-666]],6,10,2);
 plate(reverse,fire,[[43,-39],[-56,-5],[-29,-319],[0,-616]],10,7,2);
 for(let j=0;j<18;j++){let y=-52-j*24,w=1-j*.034;path(reverse,black,4,[[-23*w,y,17],[19*w,y-7,17],[7*w,y+6,17],[(-18+j%3*13)*w,y-11,17]])}
 plate(blade,gold,[[-158,51],[0,9],[97,44],[75,-256],[44,-372],[48,-412],[0,-760],[-58,-396],[-63,-192]],56,104,6);
 plate(blade,brass,[[-53,-35],[69,10],[39,-320],[0,-666]],65,23,2);
 plate(blade,light,[[-43,-39],[56,-5],[29,-319],[0,-616]],71,14,2);
 for(let j=0;j<18;j++){let y=-52-j*24,w=1-j*.034;path(blade,ruby,3,[[-23*w,y,78],[19*w,y-7,78],[7*w,y+6,78],[(-18+j%3*13)*w,y-11,78]])}
 for(let j=0;j<26;j++){let y=-166-j*20,x=-63+(j/26)*51;plate(blade,gold,[[x+6,y],[x-44+j,y-13],[x+10,y-19]],39,70,1)}
 for(let j=0;j<8;j++)disc(blade,ruby,53-j*3,-46-38*j,62,4,7,7);
 blade.updateMatrixWorld(true);
 blade.traverse(o=>{if(!o.isMesh)return;
 const mat=blade.matrixWorld.clone().invert().multiply(o.matrixWorld),inv=mat.clone().invert(),a=o.geometry.attributes.position;
 for(let k=0;k<a.count;k++){let v=V().fromBufferAttribute(a,k).applyMatrix4(mat);let f=Math.min(1,Math.max(.024,(v.y+767)/608));v.z*=f;v.applyMatrix4(inv);a.setXYZ(k,v.x,v.y,v.z)}o.geometry.computeVertexNormals()});
 for(let j=0;j<4;j++)rod(hand,gold,[-23,-j*54,0],[-192+j*24,62-j*55,0],29,1,6);
 for(let k of sides){
 path(hand,gold,9,[[k*45,-288,0],[k*100,-374,0],[k*99,-515,0]]);
 for(let j=0;j<5;j++)rod(hand,iron,[k*63,-451-j*12,0],[k*127,-451-j*12,0],5);
 }
 }
 // shoulder servitors
 for(let k=0;k<2;k++)wire(frame,gold,6,[[185,598,-106],[263,705,-131],[244+k*37,838,-126],[333,919,-144],[292,995,-141]]);
 orb(frame,gold,292,995,-141,11);orb(frame,light,291,1003,-141,6);
 let assist=group(frame,297,597,-93,'Servo'),clamp=group(assist,317,98,0,'Pincer');
 animate(assist,t=>assist.rotation.z=.13*S(4*t+i)-.035);
 animate(clamp,t=>clamp.rotation.z=.35*S(4*t+i)+.14*i);
 rod(assist,red,[0,0,0],[121,152,0],54,36,8);rod(assist,teal,[121,152,0],[317,98,0],35,29,8);
 wire(assist,steel,7,[[9,0,-3],[112,61,-4],[130,145,-6],[307,110,5]]);
 for(let [x,y] of [[121,152],[317,98]])hub(assist,x,y,22,41,brass);
 rod(clamp,red,[0,0,0],[92,146,0],27,18,8);hub(clamp,92,146,9,30);
 wire(clamp,steel,5,[[0,0,0],[14,79,0],[91,145,0]]);
 for(let k of sides){
 let digit=group(clamp,92,146,0,'Finger');animate(digit,t=>digit.rotation.z=k*(.22*S(8*t+i))-.35);
 rod(digit,i>0?red:gold,[0,0,0],[k*71,79,0],14,11,7);rod(digit,i>0?teal:brass,[k*71,79,0],[k*22,153,0],16,2,7);hub(digit,k*71,79,0,15,iron)}
}
// Bake static pieces together per joint and preserve animation pivots
const tracks=[],joints=[root,...motions.keys()];
function pose(t){for(const [g,{fn}] of motions)fn(t);for(let f of legs)f()}
const times=Array.from({length:241},(_,j)=>j/12);
for(let f of times){pose(f*pi/10);for(const [g,d] of motions){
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
 if(o.material===alloys){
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
let clip=new T.AnimationClip('Awakening',20,tracks).optimize();
let file=await new GLTFExporter().parseAsync(root,{binary:true,animations:[clip],trs:true});
fs.writeFileSync('site/Warrior.glb',Buffer.from(file));
let report=await validator.validateBytes(new Uint8Array(file));console.log(file.byteLength,report.issues.numErrors,report.issues.numWarnings,report.issues.messages.slice(0,3));
fs.writeFileSync('build/validate.json',JSON.stringify(report,null,2))

