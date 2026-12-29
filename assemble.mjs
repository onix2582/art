import fs from 'node:fs';
let src=fs.readFileSync('warrior.mjs','utf8');
let start=src.slice(0,src.indexOf('function hub')).replace("root.name='Warrior'","const name=process.argv[2];root.name=name").replace('metalness:.65,roughness:.37','metalness:.39,roughness:.315');
let finish=src.slice(src.indexOf('// Bake static')).replace('for(let f of legs)f()','').replace('length:241','length:121').replace('f*pi/10','f*pi/5').replace("'Awakening',20","name,10").replace("'site/Warrior.glb'","'gallery/'+name+'.glb'").replace("'build/validate.json'","'studio/'+name+'.json'").replace('if(o.material===alloys){','if(o.material===alloys && !g.attributes.color){');
fs.writeFileSync('sculpt.mjs',start+fs.readFileSync('curves.txt','utf8')+fs.readFileSync('works.txt','utf8')+'\n;({Antidote,Face,Life,Ufo})[name]();\n'+finish);
