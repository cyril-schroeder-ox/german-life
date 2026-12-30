/* Where long German words may be divided: writes src/trennung.txt, one word a line, an = between the parts of a compound and a - at the other places that the
   spelling rules allow. Run it when the build names words that are missing there:
     npm pack hyphen, unpack it somewhere, then: node src/build.mjs -t && node src/trennung.mjs <folder of the package>
   Words already in the file keep their line, so corrections made by hand stay. */
import fs from 'node:fs';import path from 'node:path';import {createRequire} from 'node:module';
const F=new URL('trennung.txt',import.meta.url).pathname,pack=path.resolve(process.argv[2]||'.'),{hyphenateSync}=createRequire(import.meta.url)(path.join(pack,'de-1996/index.js'));
const {words,seams}=JSON.parse(fs.readFileSync('/tmp/trennung.json','utf8')),old=fs.existsSync(F)?fs.readFileSync(F,'utf8').split('\n').filter(Boolean):[],have=new Map(old.map(l=>[l.replace(/[-=]/g,''),l]));
for(const w of words){if(have.has(w))continue;const parts=seams[w]||[w];have.set(w,parts.map(p=>hyphenateSync(p,{hyphenChar:'-',minWordLength:5}).split('-').reduce((L,s,i,A)=>{/* never a single letter alone, and at least three on the new line at the end */if(L.length&&(L.at(-1).length<2||s.length<2||i==A.length-1&&s.length<3))L[L.length-1]+=s;else L.push(s);return L},[]).join('-')).join('='))}
fs.writeFileSync(F,[...have.values()].sort((a,b)=>a.localeCompare(b,'de')).join('\n')+'\n');console.log(have.size+' words');
