// Use the same revision as the neighbouring VINDEX3 site. No build-time network dependency.
import {readFileSync,writeFileSync,copyFileSync,readdirSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {modeScript} from '../../hause-design/hause/mode.ts';
const lock=JSON.parse(readFileSync('../vindex3-site/hause.lock.json'));
const files={};
for(const file of ['tokens.css','exhibition.css','exhibition-media.css','mode.ts']){
  const bytes=readFileSync('../hause-design/hause/'+file);
  files[file]=createHash('sha256').update(bytes).digest('hex');
  if(files[file]!==lock.files[file])throw Error('HAUSE revision mismatch for '+file);
  if(file.endsWith('.css'))writeFileSync('public/'+file,bytes);
}
writeFileSync('public/mode.js',modeScript()+';\n');
const path='../vindex3-site/.open-next/assets/_next/static/media/';
mkdirSync('public/fonts',{recursive:true});
for (const [name,id] of Object.entries({Fraunces:'03bda585a99c6450',Inter:'83afe278b6a6bb3c',GeistMono:'797e433ab948586e'})){
  const file=readdirSync(path).find(f=>f.startsWith(id)&&f.endsWith('.woff2'));
  if(!file)throw Error('Review the VINDEX3 font build before refreshing '+name);
  copyFileSync(path+file,'public/fonts/'+name+'.woff2');
  files[name]=createHash('sha256').update(readFileSync(path+file)).digest('hex');
}
writeFileSync('hause.lock.json', JSON.stringify({revision:lock.revision,files},null,2)+'\n');
