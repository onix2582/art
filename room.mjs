import fs from 'node:fs';
let s=fs.readFileSync('film.mjs','utf8');
let src=fs.readFileSync('museum.js','utf8').replace('run().catch',fs.readFileSync('complete.txt','utf8')+'\nrun().catch').replace("$('load').remove();","$('load').remove();return exportRoom(assets);");
fs.writeFileSync('studio/export.js',src);
s=s.replace("entryPoints:['museum.js']","entryPoints:['studio/export.js']").replaceAll('studio/museum.js','studio/export-bundle.js').replace(/^fs.writeFileSync\('gallery\/index.html'.+$/m,'').replace("['/log','/frame','/done']","['/log','/frame','/done','/glb']").replace("if(req.url==='/log')","if(req.url==='/glb')fs.writeFileSync('gallery/Gallery.glb',b);if(req.url==='/log')").replace('if(!check&&next<frames.length)','if(!check&&next<frames.length&&!fs.existsSync("gallery/Gallery.glb"))');
fs.writeFileSync('export.mjs',s);
