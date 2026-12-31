/* Build the game: node src/build.mjs [-v]
   Reads src/content/*.txt, works out every form of every word, checks that each word in each text has an entry, and writes the page. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {fileURLToPath} from 'node:url';
import {readContent,wordKey} from './content.mjs';import {conjugate,finite,verbForms,usesSein,nounForms,adjForms} from './forms.mjs';
const SRC=path.dirname(fileURLToPath(import.meta.url)),OUT=path.dirname(SRC),rd=p=>fs.readFileSync(path.join(SRC,p),'utf8'),verbose=process.argv.includes('-v');
const C=readContent(path.join(SRC,'content')),DICT={},FORMS={},SEP={},soft=[],problems=[];

/* ---------- entries ---------- */
/* DICT: {en, pic, g gender, pl plural, weak, v: verb forms, ref: reflexive, ex: [sentence, English]} */
const claim=(form,k)=>{if(FORMS[form]==null)FORMS[form]=k;else if(verbose&&FORMS[form]!=k&&later.used?.has(form))console.log(`form ${form}: ${FORMS[form]}, not ${k}`)};
const later=[];
function entry(src,en,pic,ex,forms,where){const k=wordKey(src),[head,pl,weak]=src.split(',').map(x=>x.trim()),noun=/^(der|die|das) (.+)/.exec(head);
 if(DICT[k]){if(ex)problems.push(`${where}: ${k} is there twice`);if(pic)DICT[k].pic??=pic;return}
 const e=DICT[k]={en};if(pic)e.pic=pic;if(ex)e.ex=ex;FORMS[k]??=k;
 if(noun){e.g=noun[1];if(pl=='pl')e.only=1;else{e.pl=pl&&pl!='-'?pl:'';if(weak)e.weak=weak.slice(1)}later.push(()=>nounForms(k,e.only?k:e.pl,e.g,weak).forEach(f=>claim(f,k)))}
 else if(/^to /.test(en)&&/^(sich )?[\p{Ll}·]+n$/u.test(head)){const [pre,base]=head.replace('sich ','').includes('·')?head.replace('sich ','').split('·'):['',head.replace('sich ','')],v=conjugate(base,pre);if(/^sich /.test(head))e.ref=1;
  e.v=[v.pre,...v.pres,v.past,v.pp,usesSein(v)?1:0];if(pre)for(const f of finite(v)){(SEP[f]??={})[pre]=k;if(forms?.includes(f))problems.push(`${where}: ${k}: ${f} alone belongs to the verb without ${pre}`)}later.push(()=>verbForms(v).forEach(f=>claim(f,k)))}
 else if(!/[ ]/.test(k))soft.push(k);
 for(const f of forms||[])FORMS[f]=k}
/* The glossary comes first: its listed forms win over derived ones. */
for(const [src,en,...r] of C.gloss){const where=r.pop();entry(src,en,'',null,(r[0]||'').split(' ').filter(Boolean),where)}
for(const w of Object.values(C.words)){const g=DICT[wordKey(w.src)];if(g){delete DICT[wordKey(w.src)]}entry(w.src,w.en,w.pic,w.ex,null,w.where)}
/* Words of one region: known to the dictionary, but nothing to be learned with the words of the stages. */
for(const x of C.gegend)for(const v of x.v)if(/^(der|die|das) \S+(,|$)/.test(v.src)&&!DICT[wordKey(v.src)])entry(v.src,x.en+' (local word)','',null,null,'gegend');
for(const [src,en,pic,where] of C.extra)entry(src,en,pic,null,null,where);


/* ---------- every German text must be readable ---------- */
const {parseDe}=new Function('FORMS','SEP',rd('js/02-german.js')+';return {parseDe}')(FORMS,SEP);
const T=[],de=(s,where)=>T.push([s.replaceAll('{n}','Socke'),where]);
for(const s of C.stages){de(s.de,s.k);for(const l of Object.values(s.lines))de(l.length>2?l[1]:l[0],s.k);for(const [k,p] of Object.entries({...s.place,mile:s.mile||{}})){if(p.de)de(p.de,s.k);for(const x of ['ask','bye','start'])if(p[x])de(p[x][1],`${s.k} ${k}`);for(const x of ['pass','fail','title'])if(p[x])de(p[x][0],`${s.k} ${k}`);for(const g of p.g||[])if(!s.words[g])problems.push(`${s.k} ${k}: no words ${g}`);if(p.note&&!C.note[p.note])problems.push(`no note ${p.note}`)}
 const used=new Set(Object.values(s.place).flatMap(p=>p.g));if(Object.keys(s.place).length)for(const g in s.words)if(!used.has(g))problems.push(`${s.k}: words ${g} belong to no place`)}
for(const w of Object.values(C.words))de(w.ex[0],w.where);
for(const [k,s] of Object.entries(C.shop)){de(s.hi[0],'shop '+k);for(const i of s.items){de(i.w,'shop '+k);de(i.pl,'shop '+k)}}
for(const [k,s] of Object.entries(C.menu)){de(s.name,'menu '+k);for(const i of s.items)de(i.de,'menu '+k)}
for(const t of C.trash)de(t[0],'trash');for(const d of C.dusie){de(d[1],'dusie');de(d[3],'dusie');de(d[4],'dusie')}
for(const [k,L] of Object.entries(C.cases))for(const c of L)de(c[0].replace(/[[\]]/g,''),k);
for(const [o,v] of C.tenses){de(o,'tenses');de(v,'tenses');if(!DICT[v]?.v)problems.push('tenses: no verb '+v)}
for(const L of Object.values(C.bau))for(const b of L){de(b.P.map(p=>p.t).join(' ')+b.end,'bau');de(b.cue.replace(/ \(Perfekt\)/,''),'bau')}
/* Parts of words: [as written, entry or nothing, English where there is no entry]. */
const capital=s=>s[0].toUpperCase()+s.slice(1);
for(const k in C.mehr)if(!DICT[k])problems.push(`more about: no entry ${k}`);
for(const [k,L] of Object.entries(C.klein)){if(!DICT[k])problems.push(`small word: no entry ${k}`);for(const [info,s] of L){de(s,'klein '+k);for(const x of info.matchAll(/„([^“]+)“/g))de(x[1].replace(/…/g,' '),'klein '+k)}}
for(const [k,P] of Object.entries(C.teile)){if(!DICT[k])problems.push(`parts: no entry ${k}`);C.teile[k]=P.map(([x,by],i)=>{if(!by&&i==P.length-1&&C.affix['-'+x])return [x,'',C.affix['-'+x],'-'+x];const e=by?DICT[by]&&by:[capital(x),x.toLowerCase()].find(w=>DICT[w]);if(!e&&!by)problems.push(`parts: ${k}: no meaning for ${x}`);return e?[x,e]:[x,'',by]})}
for(const k of C.ganz)if(!DICT[k])problems.push(`parts: no entry ${k}`);
for(const k in DICT)if(DICT[k].v?.[0]&&!C.prefix[DICT[k].v[0]])problems.push(`parts: no meaning for the prefix of ${k}`);
for(const o of C.schatz){if(!DICT[o.k]?.g)problems.push(`treasure hunt: no noun ${o.k}`);for(const x of o.L)de(x[0],'schatz')}
for(const x of C.gegend){de(x.k,'gegend');for(const y of x.info.matchAll(/_([^_]+)_/g))if(y[1][0]!='-')de(y[1],'gegend '+x.k)}
for(const o of C.akzent)for(const x of o.L)for(const s of [x[1],...x.slice(4)])de(s,'akzent');
for(const k of C.saga){if(k.P.length!=7)throw Error(`saga ${k.de}: seven pages expected`);de(k.de,'saga');for(const p of k.P)de(p[1],'saga')}
for(const d of C.dialog){for(const x of d.L)de(x[0].slice(1),'dialog');for(const q of d.q)for(const x of [q[0],...q.slice(2)])de(x,'dialog')}
for(const f of C.families)for(const v of f.v)if(!DICT[v]?.v)problems.push('families: no verb '+v);
for(const [k,L] of Object.entries(C.order))for(const c of L)de(c[0].replace(/\*/g,''),'order '+k);for(const [k,L] of Object.entries(C.signs))for(const c of L)de(c[0],'signs '+k);
for(const L of Object.values(C.train))for(const x of L)for(const c of x.cars)de(c.k,'train');
for(const [k,L] of Object.entries(C.read))for(const r of L){de(r.t,'read '+k);for(const q of r.q){de(q[0],'read '+k);for(const a of q.slice(2))de(a,'read '+k)}}
for(const o of [C.chat,C.reply])for(const [k,L] of Object.entries(o))for(const l of L){de(l.de,k);if(l.a.length<3)problems.push(`${k}: too few answers`);for(const a of l.a)de(a[0],k)}
for(const [k,s] of Object.entries(C.song)){de(s.de,'song '+k);for(const l of s.lines)de(l[0],'song '+k)}for(const [k,s] of Object.entries(C.cook)){de(s.de,'cook '+k);for(const l of s.steps)de(l[0],'cook '+k)}for(const [k,n] of Object.entries(C.note)){de(n.de,'note');if(n.text.length<60)problems.push(`note ${k}: no text`);for(const m of n.text.matchAll(/„([^“]+)“/g))de(m[1],'note '+k)}
for(const g of C.guide){de(g.de,'guide '+g.k);for(const l of g.lines){if((l.match(/_/g)||[]).length%2)problems.push(`guide ${g.k}: _ without its pair: ${l}`);for(const m of l.matchAll(/_([^_]+)_/g))de(m[1],'guide '+g.k)}}
for(const [k,L] of Object.entries(C.riddle))for(const r of L){if(r.pic&&DICT[r.w])DICT[r.w].pic??=r.pic;delete r.pic;if(!DICT[r.w]?.pic)problems.push(`riddle ${k}: no picture for ${r.w}`);for(const c of r.clues)de(c[0],'riddle '+r.w)}
for(const f of C.file){de(f.de,'file');de(f.crime[0],'file '+f.k);de(f.end[1],'file '+f.k);for(const w of f.who)de(w[2],'file '+f.k);for(const c of f.clues)de(c[0],'file '+f.k);if(!f.who.some(w=>w[0]==f.end[0]))problems.push(`file ${f.k}: ${f.end[0]} is no suspect`)}
for(const f of C.fest){de(f.de,'fest');de(f.date,'fest '+f.k);de(f.say[1],'fest '+f.k);for(const k of f.words)if(!DICT[k])problems.push(`fest ${f.k}: no word ${k}`);for(const q of f.q)for(const a of [q[0],...q.slice(2)])de(a,'fest '+f.k)}
{const all=C.custom.flatMap(c=>c.notes);for(const k of all)if(!C.note[k])problems.push(`custom: no note ${k}`);for(const k in C.note)if(!all.includes(k)&&!/^fest/.test(k)&&!['taschengeld','fsk','apotheke','bar','tatort','markt','grimm','zoo'].includes(k))console.log(`note ${k} is in no chapter of customs`);
 for(const c of C.custom){de(c.de,'custom');for(const x of c.L){for(const s of [x.de,...x.a])de(s,'custom '+c.k);for(const m of x.why.matchAll(/„([^“]+)“/g))de(m[1],'custom '+c.k)}}}
for(const f of C.tour){const at='tour '+f.k;de(f.de,at);de(f.say[0],at);for(const x of f.facts)de(x[0],at);for(const q of f.q)for(const a of [q[0],...q.slice(2)])de(a,at);for(const x of f.w)de(x[1],at);
 for(const x of f.L)for(const s of [x.de,...x.a])de(s,at)}
for(const r of C.autobahn){de(r[0],'autobahn');de(r[2],'autobahn')}for(const r of C.spuren)de(r[0],'autobahn');
for(const g of C.gruppe){const at='gruppe '+g.k;de(g.de,at);for(const m of g.M)de(m[1],at);for(const q of g.Q)for(const x of [q[0],...q.slice(2)])de(x,at)}
for(const r of C.ansage){de(r.q,'ansage');for(const [v] of r.V){de(r.de.replace('{}',v),'ansage');de(r.A.replace('{}',v),'ansage')}}
for(const r of C.umgang)for(const x of [r[0],r[1],...r.slice(4)])de(x,'umgang');
for(const f of C.folge){const at='folge '+f.k;de(f.de,at);let d=0;for(const l of f.L){if(l.de)de(l.de,at);for(const x of l.A||[])de(x,at);for(const o of l.O||[]){de(o.de,at);if(o.re)de(o.re,at)}d+=l.k=='('?1:l.k==')'?-1:0;if(l.A&&new Set(l.A).size<l.A.length)problems.push(at+': the same answer twice: '+l.de)}if(d)problems.push(at+': a condition is not closed')}
for(const k in C.satz)for(const s of C.satz[k])de(s[0].replace('{}','Kaffee'),'satz '+k);
for(const x of C.text){const w='text '+x.de;de(x.de,w);for(const p of x.P)de(p[0],w);for(const [q,,...A] of x.q)for(const s of [q,...A])de(s,w);for(const s of x.o||[])de(s,w);de(x.own[0],w)}
for(const x of C.eigen){const w='eigen '+x.de;de(x.de,w);de(x.own.q,w);de(x.own.de,w);for(const h of x.own.help)de(h.replace(/…/g,' '),w)}
for(const x of C.klemme){const w='klemme '+x.k;de(x.de,w);de(x.sit[0],w);for(const t of x.S){de(t.de,w);for(const a of t.a){de(a[0],w);de(a[2],w);for(const m of (a[4]||'').matchAll(/_([^_]+)_/g))de(m[1].replace(/…/g,' '),w)}}de(x.own.q,w);de(x.own.de,w);for(const h of x.own.help)de(h.replace(/…/g,' '),w)}
for(const w of C.derb)de(w.mild,'derb');for(const k of C.derbwort)if(!DICT[k])problems.push('derbwort: '+k);for(const w of [...C.wendung,...C.derb]){de(w.L[0].replace(/[[\]]/g,''),'wendung');for(const x of w.L[2])de(x,'wendung');de(w.sit,'wendung');for(const x of w.info.matchAll(/_([^_]+)_/g))de(x[1].replace(/…/g,' '),'wendung')}
for(const m of C.muster){de(m.de.replace(/[-…]/g,' '),'muster '+m.k);for(const [s,,A] of m.L){de(s.replace(/[[\]]/g,''),'muster '+m.k);de(A[0],'muster '+m.k)}for(const x of m.info.matchAll(/_([^_]+)_/g))de(x[1].replace(/…/g,' '),'muster '+m.k)}
for(const r of C.tier){for(const x of [r[2],r[4],...r.slice(6,9)])de(x,'tier')}for(const r of C.bedarf)for(const x of [r[1],...r.slice(3,7)])de(x,'bedarf');for(const r of C.befehl)for(const x of r.slice(1,3))de(x,'befehl');for(const r of C.versteck)de(r[1],'versteck');
for(const x of C.krank){for(const [s] of Object.values(x.a))de(s,'krank '+x.w);de(x.m+' '+x.h,'krank '+x.w)}
for(const h of C.hinweis)de(h.de,'hinweis '+h.k);for(const z of C.zettel)de(z[1],'zettel '+z[0]);for(const m of C.mail)for(const i of [1,3,4,5,6,7,8])de(m[i],'mail');for(const m of C.meldung)for(const i of [0,2,3,4])de(m[i],'meldung');for(const g of C.geruecht){de(g[0],'geruecht');if(!/^(un)?sicher$/.test(g[2]))problems.push('geruecht: '+g[0])}
for(const h of C.heft){de(h.s,'heft');de(h.bad,'heft');for(const x of h.why.matchAll(/_([^_]+)_/g))de(x[1],'heft')}for(const e of C.erklaer){de(e[0],'erklaer');de(e[1],'erklaer')};for(const e of C.klasse)for(const x of [e[0],e[2],e[4],e[5]])de(x,'klasse');
for(const r of C.gast)for(const x of [r[0],...r.slice(2)])de(x,'gast');
for(const r of C.antwort)for(const x of r.slice(2))de(x,'antwort');
for(const a of C.app){const at='app '+a.k;for(const x of [a.de,a.goal[0],...a.S.flat()])de(x,at)}
for(const x of C.ausflug)for(const i of [1,3,4,6,7,8,9])de(x[i],'ausflug');
for(const b of C.brief){const at='brief '+b.de;for(const x of [b.at,b.de,...b.L.flatMap(l=>[l[0],l[1]]),...[...b.Q,b.A].flatMap(q=>[q[0],...q.slice(2)])])de(x,at)}
for(const d of C.tag)for(const x of [d.de,...d.L.map(l=>l[0]),d.Q[0],...d.Q.slice(2)])de(x,'tag '+d.h);
for(const x of C.flohmarkt){de(x.w,'flohmarkt');de(x.de,'flohmarkt');for(const a of x.a)de(a[0],'flohmarkt')}
for(const c of C.cv){de(c[0],'cv');de(c[2],'cv')}
/* German in the code is written W('…'), its changing parts as ${…}. */
const js=fs.readdirSync(path.join(SRC,'js')).filter(f=>f.endsWith('.js')).sort().map(f=>rd('js/'+f)).join('\n');
for(const m of js.matchAll(/\bW\((['`])((?:\\.|(?!\1).)*)\1/g))de(m[2].replace(/\$\{[^}]*\}/g,' '),'code');
for(const s of C.stages)for(const k of s.meals)if(!DICT[k])problems.push(`${s.k}: no meal ${k}`);
for(const m of js.matchAll(/\{w:'([^']+)',(?:go|x):/g))if(!DICT[m[1]])problems.push(`home: no entry ${m[1]}`);
/* Endings of adjectives: only those the texts use. */
const seen=new Set(T.flatMap(([s])=>s.match(/[\p{L}][\p{L}’'-]*/gu)||[]));for(const t of [...seen])seen.add(t.toLowerCase());
later.used=seen;for(const f of later)f();for(const k of soft)for(const f of adjForms(k))if(seen.has(f))claim(f,k);
for(const [k,w] of Object.entries(C.words)){if(!k.includes(' ')&&!parseDe(w.ex[0]).some(x=>x.w==k))problems.push(`${w.where}: “${w.ex[0]}” does not contain ${k}`);if(k.includes(' ')&&!w.ex[0].includes(k))problems.push(`${w.where}: phrase not in its sentence`)}
for(const s of C.stages)for(const p of Object.values(s.place))for(const x of p.play)if(!new RegExp(`(^|[ {,]|async )${x.split(' ')[0]}[(:]`,'m').test(js))problems.push(`${s.k}: no game ${x}`);
const miss=new Map();for(const [s,w] of T)for(const x of parseDe(s))if(x.word&&(!x.w||x.w[0]!='#'&&!DICT[x.w]))miss.set(x.t,`${w}: ${s}`);
if(miss.size){console.error(`No entry for ${miss.size} words:`);for(const [t,s] of miss)console.error(`  ${t}   (${s})`)}
for(const p of problems)console.error(p);if(miss.size||problems.length)process.exit(1);

/* ---------- where long words are divided ----------
   src/trennung.txt, written by src/trennung.mjs: = between the parts of a compound, - at the other places. */
const cutsOf=k=>{const tr=Object.values(C.train).flat().find(x=>x.cars.at(-1).k==k);if(tr)return tr.cars.map((c,i)=>(i?c.x.toLowerCase():c.x)+c.j);const P=C.teile[k]||(C.ganz.includes(k)?null:HALF(k)),L=[];for(const [x,e] of P||[])if(L.length&&(!e||x.length<3))L[L.length-1]+=x;else L.push(x);return L};
const HALF=k=>{const g=w=>DICT[w]?.g;if(DICT[k]?.v?.[0])return [[DICT[k].v[0],''],[k.slice(DICT[k].v[0].length),'x']];if(!g(k)||k.length<7)return null;for(let i=3;i<=k.length-3;i++){const b=capital(k.slice(i));if(!g(b))continue;const h=k.slice(0,i);for(const c of [h,h.replace(/(es|s|en|n|e)$/,''),h+'e',h+'en',h.replace(/s$/,'en')])for(const x of [c,c.toLowerCase()])if(c.length>2&&x!=k&&(DICT[x]||FORMS[x]&&DICT[FORMS[x]]))return [[h,'x'],[k.slice(i),'x']]}return null};
const LANG=[...new Set([...T.flatMap(([s])=>s.match(/[\p{L}]+/gu)||[]),...Object.keys(DICT),...Object.values(DICT).map(e=>e.pl||''),...Object.values(C.train).flat().flatMap(x=>x.cars.map(c=>c.k))].flatMap(s=>s.match(/\p{L}{9,}/gu)||[]))].sort();
const HY=fs.readFileSync(path.join(SRC,'trennung.txt'),'utf8').split('\n').filter(Boolean),hyHas=new Set(HY.map(l=>l.replace(/[-=]/g,''))),hyNo=LANG.filter(w=>!hyHas.has(w));
if(process.argv.includes('-t')){const seams={};for(const w of LANG){const k=DICT[w]?w:FORMS[w];if(!k||!DICT[k])continue;const L=cutsOf(k);if(L.length<2)continue;const n=L.slice(0,-1).join('').length;if(w.slice(0,n).toLowerCase()==k.slice(0,n).toLowerCase()&&w.length-n>2){const out=[];let i=0;for(const x of L.slice(0,-1)){out.push(w.slice(i,i+=x.length))}out.push(w.slice(n));seams[w]=out}}fs.writeFileSync('/tmp/trennung.json',JSON.stringify({words:LANG,seams}))}
if(hyNo.length){console.error(`src/trennung.txt lacks ${hyNo.length} words, see src/trennung.mjs: ${hyNo.slice(0,8).join(', ')}`);process.exit(1)}

/* ---------- new words of the day ----------
   Words outside the lists of the stages: the stage where each first stands in a text, and the shortest good sentence from there with its English. */
const NEU={};{const O=C.stages.map(s=>s.k),at={},low=(k,i)=>{at[k]=Math.min(at[k]??99,i)};C.stages.forEach((s,i)=>{for(const p of Object.values(s.place)){for(const x of p.play){const a=x.split(' ')[1];if(a)low(a,i)}if(p.note)low(p.note,i)}});
 const DEF={saga:1,fest:1,riddle:1,tier:1,bedarf:1,befehl:1,versteck:1,train:1,schatz:2,dusie:2,trash:3,umgang:3,autobahn:4,spuren:4,tag:4,gegend:4,ausflug:4,flohmarkt:4,app:3,brief:7,gast:7},FOL=[[/^tier/,1],[/^probe/,2],[/^dorf/,4],[/^haus/,8],[/^besuch/,9]],pure=s=>s.replace(/[[\]*]/g,'').replace(/^[♀♂]/,'');
 const first={},put=(s,en,i)=>{s=pure(s);for(const x of parseDe(s))if(x.w)first[x.w]=Math.min(first[x.w]??99,i);if(!en)return;const cut=t=>t.split(/(?<=[.!?]) (?=[„A-ZÄÖÜ“"'])/),A=cut(s),B=cut(en);if(A.length>1&&A.length==B.length)A.forEach((a,j)=>one(a,B[j],i));one(s,en,i)},one=(s,en,i)=>{if(!/[.!?]$/.test(s)||/[{…]|\d{3}/.test(s))return;const P=parseDe(s),n=P.filter(x=>x.word).length;if(n<3||n>16)return;for(const x of P)if(x.w&&DICT[x.w]&&!C.words[x.w]){const v=i*100+Math.abs(n-6)*4,o=NEU[x.w];if(!o||v<o[0])NEU[x.w]=[v,i,s,en]}};
 const said=new Set(T.map(x=>x[0])),isEn=s=>typeof s=='string'&&/[a-z]{2}/i.test(s)&&!said.has(pure(s)),walk=(x,i)=>{if(!x||typeof x!='object')return;if(Array.isArray(x)){x.forEach((s,j)=>{if(typeof s=='string'){if(said.has(pure(s)))put(s,isEn(x[j+1])?x[j+1]:'',i)}else walk(s,i)});return}
  if(typeof x.de=='string')put(x.de,isEn(x.en)?x.en:'',i);for(const [k,v] of Object.entries(x))if(typeof v=='string'){if(k!='de'&&said.has(pure(v)))put(v,k=='t'&&isEn(x.en)?x.en:'',i)}else if(v)walk(k=='a'&&Array.isArray(v)?v.slice(0,1):v,i)};
 const stageAt=(top,k,x)=>{const s=[x?.s,x?.st,k].find(y=>O.includes(y));if(s)return O.indexOf(s);if(top=='folge')return FOL.find(f=>f[0].test(k))?.[1]??6;if(top=='saga')return Math.min(9,1+(k/3|0));return at[k]??at[x?.k]??DEF[top]??5};
 for(const w of Object.values(C.words))put(w.ex[0],w.ex[1],Math.max(0,C.stages.findIndex(s=>Object.values(s.words).flat().some(k=>C.words[k]==w))));
 for(const top of Object.keys(C)){if(['words','stages','heft','umgang','note','guide','mehr','klein','teile','song'].includes(top))continue;const o=C[top];if(o&&typeof o=='object')for(const [k,x] of Object.entries(o))walk(x,stageAt(top,Array.isArray(o)&&x?.k||k,x))}
 /* Names need no lesson, nor do words that stand in no sentence with English; those come last. */
 for(const k in DICT)if(!C.words[k]){if(!NEU[k])NEU[k]=[0,Math.min(9,first[k]??9)];NEU[k]=NEU[k].slice(1)}
 const NO=/^a (sur)?name\b|name$|^a word in the dialect|dialect\)|local word|^the letter|as someone says|reported speech|quick speech|said when|^the \p{L}+s, a family|surname|in advertisements|\(English\)|\(in long words\)/u,NOT=new Set('der die das den dem des ein Schillerplatz Bahnhofstraße Bergstraße Goethestraße Gartenstraße Hafenstraße Lindenschule Adlerhütte Donaudampf Donaudampfschiff Donaudampfschifffahrt Donaudampfschifffahrtsgesellschaft Donaudampfschifffahrtsgesellschaftskapitän Möhnesee Klosmann Ruh Höh Prof Dr Langs Petersens Emmas Pst Pssst Hm aaah äh gack quak piep tuuut hä klick biiitte plumps hoppe gehl Kölle Alaaf Kamelle nimmermehr Hänschen Lichtlein Entchen Elysium Manitu Brandenburger Schwarzwälder Neuschwanstein Loreley Seeblick OV OmU Hin- Bristol Krümel Bello Gutenberg Wagner Mimi Momo wau fünfzigtausend vierzigtausend achtzigtausend dreihunderttausend hundertzwanzig dreiundzwanzigste zoologisch botanisch'.split(' '));
 for(const k in NEU)if(DICT[k].en==k||DICT[k].en?.startsWith(k+' (')||DICT[k].en?.startsWith(k+', ')||NO.test(DICT[k].en)||NOT.has(k))delete NEU[k]}
if(process.argv.includes('-n'))fs.writeFileSync('/tmp/neu.json',JSON.stringify(NEU));

/* ---------- the page ---------- */
const lit=o=>JSON.stringify(o).replace(/</g,'\\u003c');
const DATA={trenn:HY.filter(l=>/[-=]/.test(l)).join(' '),neu:NEU,mail:C.mail,hinweis:C.hinweis,zettel:C.zettel,meldung:C.meldung,geruecht:C.geruecht,wendung:C.wendung,derb:C.derb,derbwort:C.derbwort,families:C.families,bau:C.bau,dialog:C.dialog,saga:C.saga,schatz:C.schatz,akzent:C.akzent,gegend:C.gegend,teile:C.teile,mehr:C.mehr,klein:C.klein,prefix:C.prefix,ganz:C.ganz,train:C.train,riddle:C.riddle,file:C.file,fest:C.fest,cv:C.cv,custom:C.custom,tour:C.tour,autobahn:C.autobahn,spuren:C.spuren,stages:C.stages,shop:C.shop,menu:C.menu,trash:C.trash,cases:C.cases,order:C.order,compounds:C.compounds,dusie:C.dusie,signs:C.signs,read:C.read,chat:C.chat,reply:C.reply,song:C.song,cook:C.cook,note:C.note,guide:C.guide,tenses:C.tenses,gruppe:C.gruppe,ansage:C.ansage,umgang:C.umgang,flohmarkt:C.flohmarkt,folge:C.folge,satz:C.satz,krank:C.krank,heft:C.heft,erklaer:C.erklaer,klasse:C.klasse,gast:C.gast,muster:C.muster,text:C.text,klemme:C.klemme,eigen:C.eigen,adj:[...soft].filter(k=>C.words[k]),tier:C.tier,bedarf:C.bedarf,befehl:C.befehl,versteck:C.versteck,antwort:C.antwort,app:C.app,ausflug:C.ausflug,brief:C.brief,tag:C.tag};
let html=rd('index.src.html').replace(/^@@include (\S+)\n/gm,(m,p)=>rd(p).replace(/^\/\*[^]*?\*\/\n/gm,'')).replace('__DICT__',()=>lit(DICT)).replace('__FORMS__',()=>lit(FORMS)).replace('__SEP__',()=>lit(SEP)).replace('__DATA__',()=>lit(DATA));
const VER=crypto.createHash('sha1').update(html).digest('hex').slice(0,7);html=html.replace('@@VER',VER);
const assets=fs.readdirSync(path.join(SRC,'assets')).sort(),put=(d,f,x)=>{fs.mkdirSync(path.dirname(path.join(d,f)),{recursive:true});fs.writeFileSync(path.join(d,f),x)};
const fonts=assets.filter(f=>f.endsWith('.woff2')),pngs=assets.filter(f=>f.endsWith('.png')),asset=f=>fs.readFileSync(path.join(SRC,'assets',f));
/* Claude artifact: one file, fonts inside. */
put(path.join(OUT,'dist/claude'),'index.html',html.replace(/url\(fonts\/([^)]+)\)/g,(m,f)=>`url(data:font/woff2;base64,${asset(f).toString('base64')})`));
const head=`<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#ffcc00">\n<link rel="icon" href="any-192.png">\n<link rel="apple-touch-icon" href="icon-192.png">\n<meta name="mobile-web-app-capable" content="yes">\n`;
/* A new version is looked for on open and on return, and shown at once when the page was just opened or is hidden. */
const reg=`<script>if("serviceWorker" in navigator){const sw=navigator.serviceWorker,t0=Date.now(),had=!!sw.controller;let pend=false;/* never in the middle of a game: then the new version waits until the player is back in the street */const busy=()=>!!document.querySelector("#scene.on,#pop.on,#sheet.on"),go=()=>{if(busy()){pend=true;return}if(Date.now()-(+sessionStorage.up||0)<15000)return;sessionStorage.up=Date.now();location.reload()};
sw.register("sw.js",{updateViaCache:"none"}).then(r=>{const up=()=>r?.update().catch(()=>{});setTimeout(up,4e3);setInterval(up,18e5);document.addEventListener("visibilitychange",()=>{if(document.visibilityState!="visible")return;if(pend)go();else up()})}).catch(()=>{});
sw.addEventListener("controllerchange",()=>{if(!had)return;if(Date.now()-t0<20000||document.visibilityState!="visible")go();else pend=true})}</script>\n</body>`;
put(OUT,'index.html',html.replace('<title>',()=>head+'<title>').replace('</body>',()=>reg));
for(const f of fonts)put(OUT,'fonts/'+f,asset(f));for(const f of pngs)put(OUT,f,asset(f));
const ic=(n,s,p)=>({src:n,sizes:s,type:'image/png',purpose:p});
put(OUT,'manifest.webmanifest',JSON.stringify({id:'/german-life/',name:'Lebenslauf',short_name:'Lebenslauf',start_url:'./',scope:'./',display:'standalone',orientation:'portrait',background_color:'#ffcc00',theme_color:'#ffcc00',icons:[ic('any-192.png','192x192','any'),ic('any-512.png','512x512','any'),ic('icon-192.png','192x192','maskable'),ic('icon-512.png','512x512','maskable')]}));
const files=['index.html','manifest.webmanifest',...fonts.map(f=>'fonts/'+f),...pngs],h=crypto.createHash('sha1');for(const f of files)h.update(fs.readFileSync(path.join(OUT,f)));const V='leben-'+h.digest('hex').slice(0,10);
/* Right after a release the server may still hand out the old page beside the new sw.js. Then this version is not installed yet; the next look for updates tries again. */
put(OUT,'sw.js',`const V='${V}',CORE=${JSON.stringify(['./',...files])};
const fill=()=>caches.open(V).then(c=>c.addAll(CORE.map(u=>new Request(u,{cache:'reload'}))).then(()=>Promise.all(CORE.slice(0,2).map(u=>c.match(u).then(r=>r.text())))).then(L=>{if(!L.every(s=>s.includes('${VER}')))return caches.delete(V).then(()=>{throw 0})}));
self.addEventListener('install',e=>e.waitUntil(fill().then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('leben-')&&x!=V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET'||u.origin!=location.origin||!u.href.startsWith(self.registration.scope))return;
 e.respondWith(caches.open(V).then(async c=>{const hit=await c.match(r,{ignoreSearch:true});if(hit)return hit;const x=await fetch(r);if(x.ok)await c.put(r,x.clone());return x}))});
`);
console.log(`built ${V}: ${Object.keys(C.words).length} words to learn, ${Object.keys(DICT).length} entries, ${Object.keys(FORMS).length} forms, ${T.length} texts, ${html.length/1024|0} KB`);
