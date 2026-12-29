import fs from 'node:fs';
import validator from 'gltf-validator';
for(let n of ['Gallery','Face','Ufo','Antidote','Life','Warrior']){
let file=fs.readFileSync('gallery/'+n+'.glb'),d=JSON.parse(file.subarray(20,20+file.readUInt32LE(12)).toString());
let r=await validator.validateBytes(new Uint8Array(file));fs.writeFileSync('studio/'+n+'.json',JSON.stringify(r,null,2));
console.log(n, r.issues.numErrors,r.issues.numWarnings,r.issues.numInfos,r.info.totalTriangleCount,d.animations[0].channels.length,Math.max(...d.animations[0].samplers.map(s=>d.accessors[s.input].max[0])),d.images?.length)
if(r.issues.numErrors||r.issues.numWarnings)console.log(r.issues.messages.slice(0,4))
}
