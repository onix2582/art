// Object-space ambient occlusion from hemispherical depth samples
import * as T from 'three';
export function bake(objects){
 let N=objects.reduce((s,o)=>s+o.geometry.attributes.position.count,0),P=new Float32Array(N*3),F=new Float32Array(N*3),I=[],n=0;
 for(let o of objects){
 let g=o.geometry.clone().applyMatrix4(o.matrixWorld);P.set(g.attributes.position.array,n*3);F.set(g.attributes.normal.array,n*3);
 for(let i of g.index.array)I.push(i+n);n+=g.attributes.position.count}
 I=Uint32Array.from(I);
 let X=new Float32Array(N),Y=new Float32Array(N),Z=new Float32Array(N),sum=new Float32Array(N),vis=new Float32Array(N),W=1536,buf=new Float32Array(W*W);
 for(let r=0;r<80;r++){
 let a=r*2.39996323,y=(r+.5)/40-1,d=Math.sqrt(1-y*y),c=Math.cos(a),s=Math.sin(a);
 buf.fill(-3000);
 for(let i=0,j=0;i<N;i++,j+=3){let x=P[j],h=P[j+1]-1750,z=P[j+2],f=x*s+z*c;
 X[i]=768+.35*(x*c-z*s);Y[i]=768+.35*(h*d-y*f);Z[i]=h*y+f*d}
 for(let k=0;k<I.length;k+=3){
 let i=I[k],j=I[k+1],l=I[k+2],x=X[i],u=Y[i],ax=X[j]-x,ay=Y[j]-u,bx=X[l]-x,by=Y[l]-u,D=ax*by-bx*ay;
 if(D<.00001)continue;
 let x0=Math.ceil(Math.min(x,X[j],X[l])),x1=Math.max(x,X[j],X[l]),y0=Math.ceil(Math.min(u,Y[j],Y[l])),y1=Math.max(u,Y[j],Y[l]),z=Z[i],za=(Z[j]-z)/D,zb=(Z[l]-z)/D;
 for(let row=y0;row<=y1;row++)for(let col=x0;col<=x1;col++){let m=(col-x)*by-(row-u)*bx,b=(row-u)*ax-(col-x)*ay;
 if(m>=0&&b>=0&&m+b<=D){let off=row*W+col;buf[off]=Math.max(buf[off],z+m*za+b*zb)}}
 }
 for(let i=0,j=0;i<N;i++,j+=3){
 let dot=F[j+1]*y+(F[j]*s+F[j+2]*c)*d;if(dot<=0)continue;
 let gap=buf[Math.round(X[i])+Math.round(Y[i])*W]-Z[i];sum[i]+=dot;
 vis[i]+=dot*(gap<4?1:Math.min(.74,gap*.0025))}
 }
 n=0;for(let o of objects){let g=o.geometry,a=g.attributes.color;
 for(let j=0;j<g.attributes.position.count;j++,n++)if(a){let k=.21+.88*(vis[n]/(sum[n]||1))**1.55;a.setXYZ(j,a.getX(j)*k,a.getY(j)*k,a.getZ(j)*k)}}
}
