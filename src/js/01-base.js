/* ---------- basics and saved state ---------- */
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),rnd=n=>Math.random()*n|0,any=a=>a[rnd(a.length)];
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
const GKEY='lebenslauf1',MIN=6e4,DAY=1440*MIN;
/* sk[word]: n times seen, ok read right without help, od last day read, lk day of the last look-up, in: introduced, lv and due for spaced recall.
   d is the day in the game; days holds the real days with something learned. */
const fresh=()=>({v:1,look:{hair:'#6b4a2c',lang:1},stage:'baby',age:[],since:1,d:1,t:540,food:55,energy:100,mood:60,x:4.5,y:8.7,wx:'sun',sk:{},vb:{},lt:{},own:[],write:'',speed:.85,ear:0,mute:0,seen:{},newd:[],rec:[],fresh:0,todo:null,req:null,fun:{},notes:{},taught:{},mu:{},sp:{},rg:{},focus:[],tl:{},album:{},fest:{n:0,d:2},days:{},iced:{},ice:1,owe:0,gifts:0,wear:{},five:{},saga:{n:0},mail:[],pen:{},rev:null,rn:0,asked:null,rv:null,run:null,kshare:null,kdir:'d',stay:'',cb:0,derb:0,fin:0,seenIntro:false,hi:null});
let G=fresh();
let stored=null,behind=false;
/* A second copy, made when the game opens on another day of the game, takes over if the progress cannot be read. */
const KOPIE=GKEY+'-alt',readG=k=>{try{const s=localStorage.getItem(k),j=JSON.parse(s);return j?.v&&j.sk&&j.stage?[j,s]:null}catch(e){return null}};
try{stored=localStorage.getItem(GKEY);const j=readG(GKEY),o=readG(KOPIE);if(j||o)G=Object.assign(fresh(),(j||o)[0]);if(j&&o?.[0].d!=j[0].d)localStorage.setItem(KOPIE,j[1])}catch(e){}
/* The browser writes localStorage to the disk only now and then, up to a minute or more later, and what it still holds is lost when the phone closes it. So every
   save goes to a database as well, which is written at once, and the newer of the two counts when the game opens. One copy a day is kept there for a week. */
const DBN='lebenslauf';let db9=null,next9=null,busy9=false;
const dbOpen=()=>db9??=new Promise(r=>{try{const q=indexedDB.open(DBN,1);q.onupgradeneeded=()=>q.result.createObjectStore('p');q.onsuccess=()=>{const d=q.result;d.onversionchange=()=>{d.close();db9=null};d.onclose=()=>db9=null;r(d)};q.onerror=q.onblocked=()=>r(null)}catch(e){r(null)}});
async function safe(s){next9=s;if(busy9)return;busy9=true;try{while(next9){const s=next9;next9=null;const d=await dbOpen();if(!d)break;await new Promise(r=>{try{const t=d.transaction('p','readwrite'),o=t.objectStore('p'),day='d '+dkey(0);o.put(s,'now');if(safe.day!=day){safe.day=day;o.put(s,day);o.getAllKeys().onsuccess=e=>e.target.result.filter(k=>k[0]=='d').sort().slice(0,-7).forEach(k=>o.delete(k))}t.oncomplete=t.onerror=t.onabort=r}catch(e){db9=null;r()}})}}finally{busy9=false}}
/* When the game opens: true if the database held newer progress, and the page starts again with it. */
async function fromSafe(){const s=await Promise.race([dbOpen().then(d=>d&&new Promise(r=>{const q=d.transaction('p').objectStore('p').get('now');q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)})),new Promise(r=>setTimeout(r,2000))]).catch(()=>null);let j=null;try{j=JSON.parse(s)}catch(e){}
 if(!j?.v||!j.sk||!j.stage||(j.at||0)<=(G.at||0))return false;try{localStorage.setItem(GKEY,s);if(localStorage.getItem(GKEY)==s&&sessionStorage.safe!=j.at){sessionStorage.safe=j.at;behind=true;location.reload();return true}}catch(e){}G=Object.assign(fresh(),j);stored=localStorage.getItem(GKEY);return false}
/* The game can be open twice, in the browser and as an app. The window that fell behind never writes over the other's progress: it loads it. */
function newer(){if(behind)return true;let s=null;try{s=localStorage.getItem(GKEY)}catch(e){}if(s==null||s==stored)return false;behind=true;location.reload();return true}
function save(){try{if(newer())return;G.at=Math.max(Date.now(),(G.at||0)+1);const s=JSON.stringify(G);safe(s);try{localStorage.setItem(GKEY,s)}catch(e){localStorage.removeItem(KOPIE);localStorage.setItem(GKEY,s)}stored=s}catch(e){}}
document.addEventListener('visibilitychange',()=>{document.visibilityState=='visible'?newer():save()});addEventListener('focus',newer);

/* ---------- explanations ----------
   Everything that is not German goes through t(): %1, %2 … are filled in, {n} is the name of the pet. */
/* A short number for a text: recordings are found by it. */
const fnv=t=>{let h=0x811c9dc5;for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return h};
const t=(s,...a)=>{a.forEach((x,i)=>{s=s.replaceAll(`%${i+1}`,x)});return named(s)};
let tierN='';const named=s=>s?.includes('{n}')?s.replaceAll('{n}',tierN||G.pet?.n||'Krümel'):s;
/* Marks German written in the code, so that the build can check its words. */
const W=s=>s;

/* ---------- a question asked again ----------
   What was missed is asked in the same way until it is right: the same form with the same answers, only their order changes. REP holds what was drawn
   for the question on screen (r: the dice, i: how many were read, o: the wrong answers), and can be saved with the round. */
let REP=null;
const dice=()=>!REP?Math.random():REP.r[REP.i++]??=Math.random();
const keep=(k,f)=>REP?REP[k]??=f():f();
async function asked(rep,f){rep.r??=[];rep.o??={};rep.i=0;REP=rep;try{return await f()}finally{REP=null}}

/* ---------- what the player knows ---------- */
const LEARN=new Set(Object.keys(DICT).filter(k=>DICT[k].ex));
const IVL=[10*MIN,DAY,3*DAY,7*DAY,16*DAY,35*DAY,90*DAY];
const isNew=k=>LEARN.has(k)&&(G.sk[k]?.ok||0)<3&&(G.sk[k]?.lv||0)<3;
const setLv=(s,l)=>{s.lv=clamp(l,0,IVL.length-1);s.due=Date.now()+IVL[s.lv]};
/* Everything of a day is due from midnight on, so what waits grows overnight and not while nobody plays. Only what was new or missed a moment ago
   rests for ten minutes before a right answer counts; it is on the pile at once. */
const nextDay=()=>new Date().setHours(24,0,0,0),dueBy=s=>s.lv?nextDay()-1:Date.now();
const isDue=s=>(s.due||0)<=dueBy(s),dueToday=s=>(s.due||0)<nextDay();
/* Words the player has worked with: learned in a stage, or looked up. */
const DERBW=new Set(DATA.derbwort);
const recallable=()=>Object.keys(G.sk).filter(k=>DICT[k]&&(G.derb||!DERBW.has(k))&&(G.sk[k].in||G.sk[k].ok||G.sk[k].lk));
const dueNow=()=>recallable().filter(k=>dueToday(G.sk[k]));
const skill=k=>G.sk[k]=G.sk[k]||{n:0,ok:0,lk:0,f:Date.now(),lv:0,due:Date.now()+IVL[0]};
function graded(k,right){tally(k,right);const s=skill(k);if(right){dayMark();if(isDue(s))setLv(s,(s.lv||0)+1)}else{setLv(s,0);if(s.ok>1)s.ok=1}}
let quiet=false;   // the book shows words without counting them as met
/* Taught: a word was shown by itself with what it means, looked up, or known before. Only such words are asked by themselves or stand among the answers as a
   single word; having stood in a sentence is not enough. Seen: taught, or read three times, which will do inside a longer answer.
   G.seen: 2 taught in a list of new words; below, how often a word outside the stages was read, 1 is enough. */
const taught=k=>k[0]=='#'||G.seen[k]>1||!!(G.sk[k]&&(G.sk[k].in||G.sk[k].ok||G.sk[k].lk)),seen=k=>taught(k)||(LEARN.has(k)?G.sk[k]?.n>2:G.seen[k]>=1);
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
const newWord=k=>{skill(k).in=1;if(LEARN.has(k))G.fresh++;else G.seen[k]=2;if(!G.rec.includes(k))G.rec.push(k)};
