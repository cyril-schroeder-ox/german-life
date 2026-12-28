/* ---------- basics and saved state ---------- */
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rnd=n=>Math.random()*n|0,any=a=>a[rnd(a.length)];
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const GKEY='lebenslauf1',MIN=6e4,DAY=1440*MIN;
/* sk[word]: n times seen, ok read right without help, od last day read, lk day of the last look-up, in: introduced, lv and due for spaced recall.
   d is the day in the game; days holds the real days with something learned. */
const fresh=()=>({v:1,lang:'en',look:{hair:'#6b4a2c',lang:1},stage:'baby',age:[],since:1,d:1,t:540,food:55,energy:100,mood:60,x:4.5,y:8.7,wx:'sun',sk:{},vb:{},lt:{},own:[],write:'',speed:.85,ear:0,mute:0,seen:{},newd:[],rec:[],fresh:0,todo:null,req:null,fun:{},notes:{},taught:{},mu:{},focus:[],tl:{},album:{},fest:{n:0,d:2},days:{},iced:{},ice:1,owe:0,gifts:0,wear:{},five:{},saga:{n:0},mail:[],pen:{},rev:null,revN:20,seenIntro:false,hi:null});
let G=fresh();
let stored=null,behind=false;
try{stored=localStorage.getItem(GKEY);const j=JSON.parse(stored);if(j&&j.v)G=Object.assign(fresh(),j)}catch(e){}
/* The game can be open twice, in the browser and as an app. The window that fell behind never writes over the other's progress: it loads it. */
function newer(){if(behind)return true;let s=null;try{s=localStorage.getItem(GKEY)}catch(e){}if(s==null||s==stored)return false;behind=true;location.reload();return true}
function save(){try{if(newer())return;const s=JSON.stringify(G);localStorage.setItem(GKEY,s);stored=s}catch(e){}}
document.addEventListener('visibilitychange',()=>{document.visibilityState=='visible'?newer():save()});addEventListener('focus',newer);

/* ---------- explanations ----------
   Everything that is not German goes through t(). src/lang/xx.json maps the English text to another language; English is the fallback. */
/* A short number for a text: translations are found by it, so that the English is not in the file twice; recordings too. */
const fnv=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h},HASH={};
const t=(s,...a)=>{const L=LANGS[G.lang];let r=L?L[HASH[s]??=fnv(s).toString(36)]||composed(L,s):s;a.forEach((x,i)=>{r=r.replaceAll(`%${i+1}`,x)});return named(r)};
/* {n} in a text is the name of the pet. */
let tierN='';const named=s=>s?.includes('{n}')?s.replaceAll('{n}',tierN||G.pet?.n||'Krümel'):s;
/* Sentences the games put together ("Where is the …?") have patterns under "~" in the language file. A noun arrives there with its Spanish article:
   {1} the noun, {1:bare} without the article, {1:to} with "a" before a person; {está|están} by its number, {frío/fría} by its gender. */
const bare=s=>s.replace(/^(el|la|los|las) /i,''),UNTOLD=new Set();
function composed(L,s){if(/\d ×/.test(s))return s;
 L.rules=L.rules||Object.entries(L['~']).map(([k,v])=>[new RegExp('^'+k.replace(/[?.]/g,'\\$&').replace(/\{\d\}/g,'(.+)')+'$'),v]);
 for(const [re,v] of L.rules){const m=re.exec(s);if(!m)continue;
  const A=m.slice(1).map(x=>{if(L[x])x=L[x];const a=/^an? /.test(x);x=x.replace(/^(the|an?) /i,'').replace(/^(El|La|Los|Las) /,y=>y.toLowerCase());if(/^(la mamá|el papá)$/.test(x))x=cap(bare(x));return a?x.replace(/^(el|la|los|las) /,(y,z)=>({el:'un ',la:'una ',los:'unos ',las:'unas '}[z])):x}),n=A[0]||'',pl=/^(l|un)[oa]s /.test(n),f=/^(las?|unas?|Mamá)( |$)/.test(n),who=/^the /.test(m[1]||'')?'':'a ';
  const r=v.replace(/\{(\d)(:\w+)?\}/g,(y,i,o)=>o==':bare'?bare(A[i-1]):o==':to'?who+A[i-1]:A[i-1]).replace(/\{([^{}|]+)\|([^{}|]+)\}/g,(y,a,b)=>pl?b.includes('/')?`{${b}}`:b:a.includes('/')?`{${a}}`:a).replace(/\{([^{}/]+)\/([^{}/]+)\}/g,(y,a,b)=>f?b:a);
  return cap(r.replace(/ de el /g,' del ').replace(/(^| )a el /g,'$1al '))}
 UNTOLD.add(s);return s}
/* Marks German written in the code, so that the build can check its words. */
const W=s=>s;

/* ---------- what the player knows ---------- */
const LEARN=new Set(Object.keys(DICT).filter(k=>DICT[k].ex));
const IVL=[10*MIN,DAY,3*DAY,7*DAY,16*DAY,35*DAY,90*DAY];
const isNew=k=>LEARN.has(k)&&(G.sk[k]?.ok||0)<3&&(G.sk[k]?.lv||0)<3;
const setLv=(s,l)=>{s.lv=clamp(l,0,IVL.length-1);s.due=Date.now()+IVL[s.lv]};
const isDue=s=>(s.due||0)<=Date.now();
/* Words the player has worked with: learned in a stage, or looked up. */
const recallable=()=>Object.keys(G.sk).filter(k=>DICT[k]&&(G.sk[k].in||G.sk[k].ok||G.sk[k].lk));
const dueNow=()=>recallable().filter(k=>isDue(G.sk[k]));
const skill=k=>G.sk[k]=G.sk[k]||{n:0,ok:0,lk:0,f:Date.now(),lv:0,due:Date.now()+IVL[0]};
function graded(k,right){tally(k,right);const s=skill(k);if(right){dayMark();if(isDue(s))setLv(s,(s.lv||0)+1)}else{setLv(s,0);if(s.ok>1)s.ok=1}}
let quiet=false;   // the book shows words without counting them as met
/* Words seen before, in a sentence, on a card or in the list of new words before a question. Words outside the stages are kept in G.seen. */
const seen=k=>k[0]=='#'||!!(LEARN.has(k)?G.sk[k]&&(G.sk[k].n||G.sk[k].in||G.sk[k].ok||G.sk[k].lk):G.seen[k]);
function met(k){if(quiet||!LEARN.has(k))return;const s=skill(k);if(!s.n++&&isNew(k)&&!G.newd.includes(k))G.newd.push(k)}
/* Credit for a word read right, once a day and only when it was not looked up that day. */
function credit(k){if(!DICT[k])return;const s=skill(k);if(s.lk==G.d||s.od==G.d)return;dayMark();s.ok++;s.od=G.d;if(!s.lv)setLv(s,1);else if(isDue(s))setLv(s,s.lv+1)}
/* Credit for acting on a text correctly: every word in it that has been introduced. */
function used(text){for(const k of new Set(parseDe(text).map(x=>x.w)))if(k&&G.sk[k]?.in)credit(k)}
function miss(k){if(!DICT[k])return;graded(k,false);G.sk[k].lk=G.d}

/* ---------- real days ---------- */
const dkey=off=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-off);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
/* A day covered by a spare one keeps the streak but does not count. */
function streak(){let n=0,off=G.days[dkey(0)]?0:1;for(;;off++){if(G.days[dkey(off)])n++;else if(!G.iced[dkey(off)])return n}}
function coverDays(){const L=[];let off=1;while(!G.days[dkey(off)]&&!G.iced[dkey(off)]&&L.length<=G.ice)L.push(dkey(off++));if(L.length&&L.length<=G.ice&&streakAt(off)){G.ice-=L.length;for(const k of L)G.iced[k]=1}}
const streakAt=off=>!!(G.days[dkey(off)]||G.iced[dkey(off)]);
function dayMark(){const k=dkey(0),first=!G.days[k];if(first)coverDays();G.days[k]=(G.days[k]||0)+1;if(first){const n=streak();if(n%7==0)G.owe++;if(n>1)toast(`🔥 ${t('%1-day streak',n)}`)}}
/* A word shown for the first time. */
const newWord=k=>{G.sk[k].in=1;G.fresh++;if(!G.rec.includes(k))G.rec.push(k)};
