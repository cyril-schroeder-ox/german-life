/* Reads src/content/*.txt into one object. The format is described in README.md. */
import fs from 'node:fs';import path from 'node:path';
const cut=l=>l.split('|').map(x=>x.trim());
export function readContent(dir){
 const C={mail:[],stages:[],words:{},extra:[],shop:{},menu:{},trash:[],cases:{},order:{},compounds:{},dusie:[],signs:{},read:{},chat:{},reply:{},song:{},cook:{},note:{},guide:[],tenses:[],families:[],bau:{},dialog:[],saga:[],schatz:[],akzent:[],gegend:[],teile:{},mehr:{},klein:{},affix:{},prefix:{},ganz:[],derb:[],derbwort:[],train:{},riddle:{},file:[],fest:[],cv:[],custom:[],tour:[],autobahn:[],spuren:[],gloss:[],gruppe:[],ansage:[],umgang:[],flohmarkt:[],folge:[],krank:[],heft:[],erklaer:[],klasse:[],hinweis:[],zettel:[],meldung:[],geruecht:[],satz:{},gast:[],antwort:[],muster:[],wendung:[],text:[],klemme:[],eigen:[],tier:[],bedarf:[],befehl:[],versteck:[],app:[],ausflug:[],brief:[],tag:[]},GAPS=['cases','adjectives','past','aux','kein','modal','mich','wohin','mein','sich','falsch','because','imperative','polite'];
 let S=null,P=null,add=null;
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.txt')).sort())for(const [n,raw] of fs.readFileSync(path.join(dir,f),'utf8').split('\n').entries()){
  const l=raw.trim(),where=`${f}:${n+1}`;if(!l||l[0]=='#')continue;const fail=m=>{throw new Error(`${where}: ${m}: ${l}`)};
  const need=(a,k)=>a.length<k?fail(`${k} columns expected`):a;
  const m=/^([a-z]+)(?: ([a-z0-9_]+))?(?: \|(.*))?$/.exec(l),[,cmd,key,rest]=m||[],R=rest!=null?cut(rest):[];
  /* section heads */
  if(cmd=='stage'&&key){S={k:key,de:R[0],en:R[1],pic:R[2],lines:{},meals:[],place:{},mile:null,words:{},group:{}};C.stages.push(S);P=null;add=null;continue}
  if(S&&add==null||cmd&&S&&['hello','home','eat','sleep','work','few','recall','meal','place','mile'].includes(cmd)&&(rest!=null)){
   if(cmd=='meal'){S.meals.push(wordKey(R[0]));C.extra.push([...need(R,3),where]);continue}
   if(cmd=='hello'||cmd=='recall'){S.lines[cmd]=need(R,2);continue}
   if(['home','eat','sleep','work','few'].includes(cmd)&&key){S.lines[cmd]=[key,...need(R,2)];continue}
   if(cmd=='place'){need(R,5);P=S.place[key]={de:R[0],pic:R[1],g:R[2].split(','),play:R[3].split(','),note:R[4]};continue}
   if(cmd=='mile'){P=S.mile={at:key,title:need(R,2)};continue}
   if(P&&['ask','bye','start'].includes(cmd)){P[cmd]=[key,...need(R,2)];continue}
   if(P&&['pass','fail'].includes(cmd)&&rest!=null){P[cmd]=need(R,2);continue}}
  if(cmd=='words'&&key&&S){const L=S.words[key]=[];S.group[key]=R[0];add=a=>{need(a,5);L.push(wordKey(a[0]));C.words[wordKey(a[0])]={src:a[0],en:a[1],pic:a[2],ex:[a[3],a[4]],where}};continue}
  if(cmd=='shop'&&key){const L=[];C.shop[key]={hi:R.slice(0,2),who:R[2],items:L};add=a=>{need(a,4);const [g,...w]=a[0].split(',')[0].split(' ');L.push({g,w:w.join(' '),pl:a[0].split(',')[1].trim(),en:a[1],pic:a[2],eur:+a[3]});if(w.length==1&&a[0].split(',')[1].trim().split(' ').length==1)C.extra.push([a[0],a[1],a[2],where])};continue}
  if(cmd=='menu'&&key&&rest!=null){const L=[];C.menu[key]={who:R[0],name:R[1],items:L};add=a=>{need(a,4);L.push({de:a[0],en:a[1],pic:a[2],eur:+a[3],f:a[4]||''})};continue}
  if(l=='trash'){add=a=>C.trash.push(need(a,4));continue}
  if(l=='tenses'){add=a=>C.tenses.push(need(a,5));continue}
  if(cmd=='bau'&&key&&rest==null&&!l.includes('|')){const L=C.bau[key]=[];add=a=>{need(a,3);const end=/[.!?]$/.exec(a[0])?.[0];if(!end)fail('no full stop');const P=a[0].slice(0,-1).split(' /').map(x=>x.trim()).map(x=>x[0]=='*'?{t:x.slice(1,-1),v:1}:x[0]==','?{t:x.slice(1).trim(),tail:1}:{t:x});if(!P[1].v||P[0].v)fail('the verb must be second');L.push({P,end,cue:a[1],en:a[2]})};continue}
  if(cmd=='dialog'&&key&&rest!=null){const D={k:key,pic:need(R,3)[0],who:R.slice(1,3),L:[],q:[]};C.dialog.push(D);add=a=>{if(a[0][0]=='?')D.q.push([a[0].slice(1).trim(),...need(a,5).slice(1)]);else{if(!/^[♀♂]/.test(a[0]))fail('♀, ♂ or ? expected');D.L.push([a[0].replace(/^(.) /,'$1'),need(a,2)[1]])}};continue}
  if(l.startsWith('ort ')){const [k,pic]=need(cut(l.slice(4)),2),O={k,pic,L:[]};C.schatz.push(O);add=a=>O.L.push(need(a,2));continue}
  if(cmd=='akzent'&&key){const O={k:key,de:R[0],at:need(R,2)[1].split(' ').map(Number),L:[]};C.akzent.push(O);add=a=>O.L.push(need(a,7));continue}
  if(l=='gegend'){add=a=>{need(a,5);C.gegend.push({k:a[0],pic:a[1],en:a[3],info:a[4],v:a[2].split(';').map(x=>{const m=/^([a-z,]+)(?:\(([a-z,]+)\))? (.+)$/.exec(x.trim());if(!m)fail('where and what');for(const o of (m[1]+(m[2]?','+m[2]:'')).split(','))if(!/^(n|hh|be|o|w|he|sw|by|a|ch)$/.test(o))fail('no such place: '+o);return {o:m[1].split(','),x:m[2]?m[2].split(','):[],src:m[3],de:m[3].split(',')[0]}})})};continue}
  if(cmd=='saga'){const K={pic:need(R,3)[0],de:R[1],en:R[2],P:[]};C.saga.push(K);add=a=>K.P.push(need(a,3));continue}
  if(l=='affix'||l=='prefix'){const O=C[l];add=a=>{O[need(a,2)[0]]=a[1]};continue}
  if(l=='ganz'){add=a=>C.ganz.push(...a[0].split(' '));continue}
  if(l=='teile'){add=a=>{const P=a[0].split('·').map(x=>/^([^(]+)(?:\((.+)\))?$/.exec(x)?.slice(1)||fail('not understood')),k=P.map(p=>p[0]).join('');if(C.teile[k])fail('there twice');C.teile[k]=P};continue}
  if(l=='mehr'){add=a=>{if(C.mehr[need(a,2)[0]])fail('there twice');C.mehr[a[0]]=a[1]};continue}
  if(l=='families'){add=a=>C.families.push({p:need(a,2)[0],v:a[1].split(',').map(x=>x.trim())});continue}
  if(l=='dusie'){add=a=>C.dusie.push(need(a,6));continue}
  if(l=='glossary'){add=a=>C.gloss.push([...need(a,2),where]);continue}
  if(GAPS.includes(l)){const L=C.cases[l]=[];add=a=>{need(a,4);if(!/\[.+\]/.test(a[0]))fail('no [gap]');L.push([a[0],a[1],a[2].split(',').map(x=>x.trim()),a[3]])};continue}
  if(['order','compounds','signs'].includes(cmd)&&key&&rest==null&&!l.includes('|')){const L=C[cmd][key]=[],k=cmd=='order'?2:cmd=='signs'?5:4;add=a=>{if(cmd=='order'&&!/\*/.test(a[0]))fail('no *verb*');L.push(need(a,k))};continue}
  if(cmd=='train'&&key&&rest==null){const L=C.train[key]=[];add=a=>{need(a,4);const parts=a[0].split(' ').map(x=>x.split('·')),steps=a[1].split(';').map(x=>x.trim()),en=a[2].split(';').map(x=>x.trim());let w='';
    if(steps.length!=parts.length||en.length!=parts.length)fail('one word and one meaning for each part');
    L.push({pic:a[3],cars:parts.map(([x,j=''],i)=>{w+=i?x.toLowerCase():x;const k=wordKey(steps[i]);if(i&&k!=w)fail(`the parts make ${w}, not ${k}`);w+=j;if(i)C.extra.push([steps[i],en[i],i==parts.length-1?a[3]:'',where]);return {x,j,k,en:en[i]}})})};continue}
  if(l=='autobahn'||l=='spuren'){const L=C[l];add=a=>L.push(need(a,l=='spuren'?3:4));continue}
  if(cmd=='gruppe'&&key){const O={k:key,de:R[0],en:R[1],st:need(R,3)[2],M:[],Q:[]};C.gruppe.push(O);add=a=>{if(a[0][0]=='?')O.Q.push([a[0].slice(1).trim(),...need(a,5).slice(1)]);else O.M.push(need(a,3))};continue}
  if(cmd=='ansage'&&key){add=a=>{need(a,6);if(!a[0].includes('{}')||!a[5].includes('{}'))fail('{} expected');C.ansage.push({k:key,de:a[0],en:a[1],V:a[2].split(' ; ').map(x=>x.split('=').map(y=>y.trim())),q:a[3],qen:a[4],A:a[5]})};continue}
  if(cmd=='app'&&key){const O={k:key,de:need(R,2)[0],pic:R[1],goal:null,S:[]};C.app.push(O);add=a=>{if(a[0][0]=='!')O.goal=[a[0].slice(1).trim(),need(a,2)[1]];else O.S.push(need(a,4))};continue}
  if(l=='ausflug'){add=a=>C.ausflug.push(need(a,11));continue}
  if(l.startsWith('brief ')){const [at,de,en]=need(cut(l.slice(6)),3),O={at,de,en,L:[],Q:[]};C.brief.push(O);add=a=>{const m=a[0][0],x=a[0].slice(1).trim();if(m=='>')O.L.push([x,...need(a,3).slice(1)]);else if(m=='?')O.Q.push([x,...need(a,5).slice(1)]);else if(m=='!')O.A=[x,...need(a,5).slice(1)];else fail('>, ? or ! expected')};continue}
  if(cmd=='tag'&&key){const O={h:+key,pic:R[0],de:need(R,2)[1],L:[]};C.tag.push(O);add=a=>{if(a[0][0]=='?')O.Q=[a[0].slice(1).trim(),...need(a,5).slice(1)];else O.L.push(need(a,2))};continue}
  if(l.startsWith('satz ')){const m2=/^satz (\S+) \| (.*)$/.exec(l);if(!m2)fail('satz key | German | English');(C.satz[m2[1]]=C.satz[m2[1]]||[]).push(need(cut(m2[2]),2));continue}
  /* Longer texts, conversations when something goes wrong, and things to say in one's own words. */
  if(/^(text|klemme|eigen)$/.test(cmd)&&key){const own=(a,x)=>{need(a,5);return {q:x,qe:a[1],de:a[2],en:a[3],help:a[4].split(',').map(s=>s.trim())}},on=s=>C.stages.some(x=>x.k==s)||fail('stage '+s);
   if(cmd=='text'){on(key);need(R,3);const T={s:key,pic:R[0],de:R[1],en:R[2],P:[],q:[],o:null,own:null};C.text.push(T);add=a=>{const h=/^[?>=] /.exec(a[0])?.[0][0],x=h?a[0].slice(2):a[0];if(h=='?')T.q.push([x,...need(a,5).slice(1)]);else if(h=='>')T.o=[x,...a.slice(1)];else if(h=='=')T.own=[x,need(a,2)[1]];else T.P.push(need(a,2))}}
   else if(cmd=='eigen'){on(key);need(R,3);const E={s:key,de:R[0],en:R[1],pics:R[2].split(' '),own:null};C.eigen.push(E);add=a=>{E.own=own(a,a[0])}}
   else{need(R,6);on(R[0]);const K={k:key,s:R[0],pic:R[1],who:R[2],de:R[3],en:R[4],tel:R[5]=='phone',sit:null,S:[],own:null};C.klemme.push(K);
    add=a=>{const h=a[0][0],x=a[0].slice(2);if(h=='*')K.sit=[x,need(a,2)[1]];else if(h=='@')K.S.push({de:x,en:need(a,2)[1],a:[]});else if(h=='+'||h=='-'){need(a,h=='+'?4:5);if((h=='+')!=!K.S.at(-1).a.length)fail('the right one first');K.S.at(-1).a.push([x,...a.slice(1)])}else if(h=='=')K.own=own(a,x);else fail('not understood')}}continue}
  if(/^klein \S+$/.test(l)){const k=l.slice(6);if(C.klein[k])fail('there twice');const K=C.klein[k]=[];add=a=>{need(a,3);K.push(a)};continue}
  if(cmd=='muster'&&key){const M={k:key,s:R[0],typ:R[1],de:R[2],en:R[3],info:need(R,5)[4],L:[]};if(!/^(klein|praep|binde|gram)$/.test(M.typ)||!C.stages.some(s=>s.k==M.s))fail('stage and type');C.muster.push(M);add=a=>{need(a,3);if(!/\[.+\]/.test(a[0]))fail('no [gap]');const A=a[2].split(',').map(x=>x.trim());if(a[0].match(/\[(.+)\]/)[1]!=A[0]||new Set(A).size!=3)fail('the gap comes first, then two others');M.L.push([a[0],a[1],A])};continue}
  if(cmd=='derb'){add=a=>{need(a,9);const A=a[2].split(',').map(x=>x.trim()),x=a[8].split(' / ');if(a[0].match(/\[(.+)\]/)?.[1]!=A[0]||new Set(A).size!=3)fail('the gap comes first, then two others');if(!/^[123]$/.test(a[6]))fail('strength');if(new Set([a[1],...x].map(x=>x.at(-1))).size!=1||x.length!=2)fail('two wrong meanings that end like the right one');C.derb.push({s:'kind',g:'c',L:[a[0],a[1],A],sit:a[3],sen:a[4],info:a[5],st:+a[6],mild:a[7],x})};continue}
  if(cmd=='derbwort'){add=a=>C.derbwort.push(...a[0].split(' '));continue}
  if(cmd=='wendung'&&key){if(!C.stages.some(s=>s.k==key))fail('stage');add=a=>{need(a,8);const A=a[2].split(',').map(x=>x.trim());if(a[0].match(/\[(.+)\]/)?.[1]!=A[0]||new Set(A).size!=3)fail('the gap comes first, then two others');if(!/^[hgjniw]$/.test(a[6]))fail('group');if(new Set([a[1],...a[7].split(' / ')].map(x=>x.at(-1))).size!=1||a[7].split(' / ').length!=2)fail('two wrong meanings that end like the right one');C.wendung.push({s:key,L:[a[0],a[1],A],sit:a[3],sen:a[4],info:a[5],g:a[6],x:a[7].split(' / ')})};continue}
  if(/^(tier|bedarf|befehl|versteck)$/.test(l)){const k=l,n={tier:9,bedarf:8,befehl:5,versteck:3}[l];add=a=>C[k].push(need(a,n));continue}
  if(l=='gast'||l=='antwort'){const k=l;add=a=>C[k].push(need(a,5));continue}
  if(cmd=='folge'&&key){const O={k:key,pic:R[0],de:R[1],en:need(R,3)[2],L:[]};C.folge.push(O);let ch=null;add=a=>{const r=a.join(' | '),h=r[0];
    if(r.startsWith('bild ')){const [e,...x]=a[0].slice(5).split(' '),who=a[1]||'';O.L.push(e=='room'?{k:'bild',art:e,e:x,who}:{k:'bild',art:e,e:x,who});return}
    if(h=='('){O.L.push({k:'(',c:r.slice(1).trim()});return}if(r==')'){O.L.push({k:')'});return}
    if(h=='='){O.L.push({k:'=',w:r.slice(1).trim()});return}
    const c=[a[0].slice(1).trim(),...a.slice(1)];
    if(h=='>'){need(a,2);O.L.push({k:'>',de:c[0],en:c[1]});return}
    if(h=='?'){need(a,5);O.L.push({k:'?',de:c[0],en:c[1],A:c.slice(2)});return}
    if(h=='!'){need(a,2);ch={k:'!',de:c[0],en:c[1],O:[]};O.L.push(ch);return}
    if(h=='-'){need(a,3);ch.O.push({de:c[0],en:c[1],fx:c[2],...(c[3]?{re:c[3],ren:c[4]||fail('English of the reaction')}:{})});return}
    const m=/^(\*|[a-z]+): (.*)$/.exec(a[0]);if(!m)fail('not understood');need(a,2);O.L.push({k:'say',who:m[1],de:m[2],en:a[1],...(a[2]?{fx:a[2]}:{})})};continue}
  /* The doctor's and the teacher's work, 48-beruf.txt. */
  if(l.startsWith('krankheit ')){const [n,en,m,z,h]=need(cut(l.slice(10)),5),O={w:wordKey(n),de:n,en,m,n:+z,h,a:{}};C.krank.push(O);add=a=>{need(a,3);O.a[a[0]]=a.slice(1)};continue}
  if(l=='heft'){add=a=>{const m=/\[(.+)>(.+)\]/.exec(a[0]);need(a,2);C.heft.push({s:a[0].replace(/\[(.+)>(.+)\]/,'$2'),bad:m?m[1]:'',i:m?a[0].slice(0,m.index).split(' ').length-1:-1,en:a[1],why:a[2]||''})};continue}
  if(cmd=='hinweis'){need(R,3);C.hinweis.push({k:key,de:R[0],en:R[1],who:R[2],art:R[3]||'',stark:R[4]=='stark'?1:0});add=null;continue}
  if(cmd=='zettel'){C.zettel.push([key,...need(R,2)]);add=null;continue}
  if(l=='mail'){add=a=>C.mail.push(need(a,9));continue}
  if(l=='meldung'){add=a=>C.meldung.push(need(a,5));continue}
  if(l=='geruecht'){add=a=>C.geruecht.push(need(a,4));continue}
  if(l=='erklaer'){add=a=>C.erklaer.push(need(a,3));continue}
  if(l=='klasse'){add=a=>C.klasse.push(need(a,6));continue}
  if(l=='umgang'){add=a=>C.umgang.push(need(a,6));continue}
  if(l=='flohmarkt'){add=a=>{need(a,11);C.flohmarkt.push({w:wordKey(a[0]),pic:a[1],eur:+a[2],de:a[3],en:a[4],a:[a.slice(5,7),a.slice(7,9),a.slice(9,11)]})};continue}
  if(l=='cv'){add=a=>C.cv.push(need(a,3));continue}
  if(cmd=='custom'&&key){const K={k:key,de:R[0],en:R[1],pic:R[2],notes:need(R,4)[3].split(','),L:[]};C.custom.push(K);add=a=>{need(a,7);K.L.push({pic:a[0],de:a[1],en:a[2],a:a.slice(3,6),why:a[6]})};continue}
  if(cmd=='tour'&&key){const F={k:key,de:R[0],en:R[1],pic:R[2],flag:R[3].split(' '),view:need(R,5)[4].split(' '),say:null,facts:[],q:[],w:[],L:[]};C.tour.push(F);
   add=a=>{const c=/^(say|\+|\?|w|d)( |$)/.exec(a[0])?.[1],r=c?a[0].slice(c.length).trim():'';if(c=='say')F.say=need(a,3).slice(1);else if(c=='+')F.facts.push([r,need(a,2)[1]]);else if(c=='?')F.q.push([r,...need(a,5).slice(1)]);
    else if(c){need(a,4);F.w.push([r.split(',')[0].trim(),a[1],a[2],a[3],c]);if(c=='w')C.gloss.push([r,a[2],where])}else{need(a,7);F.L.push({pic:a[0],de:a[1],en:a[2],a:a.slice(3,6),why:a[6]})}};continue}
  if(cmd=='riddle'&&key&&rest==null){const L=C.riddle[key]=[];add=a=>{need(a,9);const [w,pic]=a[0].split(' ');L.push({w,pic,clues:[1,3,5,7].map(i=>[a[i],a[i+1]])})};continue}
  if(cmd=='file'&&key){const F={k:key,de:R[0],en:R[1],pic:R[2],crime:null,who:[],clues:[],end:null};C.file.push(F);
   add=a=>{const [c,n]=a[0].split(' ');if(c=='crime')F.crime=a.slice(1);else if(c=='clue')F.clues.push(need(a,3).slice(1));else if(c=='who')F.who.push([n,...need(a,4).slice(1)]);else if(c=='end')F.end=[n,...need(a,3).slice(1)];else fail('not understood')};continue}
  if(cmd=='fest'&&key){const F={k:key,de:R[0],en:R[1],pic:R[2],date:R[3],sky:R[4],game:R[5]||'',say:null,words:[],q:[]};C.fest.push(F);
   add=a=>{const [c,n]=a[0].split(' ');if(c=='say')F.say=[n,...need(a,3).slice(1)];else if(c=='word'){need(a,4);const k=wordKey(a[1]);F.words.push(k);C.extra.push([a[1],a[2],a[3],where])}else if(c=='?')F.q.push([a[0].slice(2),...need(a,4).slice(1)]);else if(c=='note')C.note['fest'+key]={de:F.de,en:F.en,pic:F.pic,text:a.slice(1).join(' | ')};else fail('not understood')};continue}
  if(cmd=='read'&&key&&rest==null){const L=C.read[key]=[];add=a=>{if(a[0][0]=='?')L.at(-1).q.push([a[0].slice(1).trim(),...need(a,5).slice(1)]);else L.push({t:a[0].replace(/^- /,''),en:need(a,2)[1],q:[]})};continue}
  if((cmd=='chat'||cmd=='reply')&&key){const L=C[cmd][key]=[];if(cmd=='chat')C.chat[key].who=R[0];const c=cmd;
   add=a=>{if(/^[=x] /.test(a[0]))L.at(-1).a.push([a[0].slice(2),need(a,2)[1]]);else L.push(c=='chat'?{who:R[0],de:a[0],en:need(a,2)[1],a:[]}:{who:need(a,3)[0],de:a[1],en:a[2],a:[]})};C[cmd][key]=L;continue}
  if(cmd=='song'&&key){const L=C.song[key]={de:R[0],en:R[1],lines:[]};add=a=>L.lines.push(need(a,2));continue}
  if(cmd=='cook'&&key){const L=C.cook[key]={de:R[0],en:R[1],pic:R[2],steps:[]};add=a=>L.steps.push(need(a,5));continue}
  if(cmd=='note'&&key){const N=C.note[key]={de:R[0],en:R[1],pic:R[2],text:''};add=a=>{N.text+=(N.text?' ':'')+a.join(' | ')};continue}
  if(cmd=='guide'&&key){const N={k:key,de:R[0],en:R[1],pic:R[2],lines:[]};C.guide.push(N);add=a=>N.lines.push(a.join(' | '));continue}
  if(!add)fail('not understood');add(cut(l))}
 return C}
/* The name of an entry: the word without article, reflexive pronoun, prefix mark and plural. */
export const wordKey=s=>s.split(',')[0].trim().replace(/^(der|die|das|sich) /,'').replace('·','');
