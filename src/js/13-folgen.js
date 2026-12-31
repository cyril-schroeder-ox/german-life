/* ---------- long stories ----------
   A career or a move is told in episodes, one a day at most, and remembers what was decided. The episodes are written in 41-*.txt:
   lines that are said, papers to read, questions with one right answer, free choices with consequences, and special parts (= name).
   State: G.job {k: career, n: episodes done, d: day of the last one, f: what was decided, ...the numbers of that career}. */
const FOLGE=Object.fromEntries(DATA.folge.map(f=>[f.k,f])),serie=k=>DATA.folge.filter(f=>f.k.replace(/\d+$/,'')==k);
const satz=k=>any(DATA.satz[k]);   // [German, English]
const BERUF={cafe:{pic:'☕',de:W('Mein Café'),en:'My café',new:()=>({...CAFE.neu(),name:''}),wall:'#f3dcb0',roof:'#8a4030',col:'#2f5d3a'},
 arzt:{pic:'🩺',de:W('Die Arztpraxis'),en:'The practice',new:()=>({ruf:50,meryem:0,mia:0,fiete:0,name:'Praxis'}),wall:'#dfeaec',roof:'#7a5140',col:'#4f8a93'},
 schule:{pic:'🍎',de:W('Die Schule'),en:'The school',new:()=>({ruf:50,ben:0,lotte:0,karim:0,name:'Schule'}),wall:'#e8dcae',roof:'#a5502c',col:'#5d7a3a'},
 zeitung:{pic:'📰',de:W('Die Zeitung'),en:'The newspaper',new:()=>({ruf:50,wand:[],urteil:'',name:'Zeitung'}),wall:'#e6e2d6',roof:'#4a5560',col:'#2b5d6b'},bau:{pic:'📐',de:W('Das Architekturbüro'),en:'The architects',new:()=>({ruf:50,geld:900,name:'Büro'}),wall:'#eceae4',roof:'#5a6068',col:'#5b8c6a'},buero:{pic:'🏢',de:W('Das Büro'),en:'The office',new:()=>({ruf:50,pet:0,svea:0,jan:0,name:'Wolke'}),wall:'#d9e2ea',roof:'#3f5570',col:'#c0506a'}};
/* Jobs one can take: those with a story, and the office. Best liked in the taster days first, the subject studied at the top. */
const berufe=()=>Object.keys(BERUF).filter(k=>serie(k).length),beliebt=L=>L.map((k,i)=>[(G.fach==k?-9:0)-(G.mag?.[k]||0)+i/10,k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),herzen=k=>G.mag?.[k]>0?` <s>${'♥'.repeat(G.mag[k])}</s>`:'';
const JOBSTAGES=['karriere','liebe','eltern'],jobStory=()=>G.job&&serie(G.job.k);
/* fx: "geld-200 ruf+5 ort:uni team:clara flag" */
function wirkt(S,fx){for(const x of fx.split(' ').filter(Boolean)){const m=/^(\w+)([+-]\d+)$/.exec(x),v=/^(\w+):(\w+)$/.exec(x);if(m)S[m[1]]=m[1]=='ruf'?clamp((S.ruf||0)+ +m[2],0,100):(S[m[1]]||0)+ +m[2];else if(v){if(Array.isArray(S[v[1]])){if(!S[v[1]].includes(v[2]))S[v[1]].push(v[2])}else S[v[1]]=v[2]}else S.f[x]=1}}
function gilt(S,c){const m=/^(\w+)([<>=])(\w+)$/.exec(c);if(!m)return c[0]=='!'?!S.f[c.slice(1)]:!!S.f[c];const v=S[m[1]];return m[2]=='='?Array.isArray(v)?v.includes(m[3]):v==m[3]:m[2]=='>'?v>+m[3]:v<+m[3]}
const SPIEL={};   // the special parts of the careers, each (state, words after the name) => share or nothing
const papier=L=>`<div class="sign9 doc">${L.map(l=>`<div class="zl9"><p>${de(l.de)}</p>${enBtn(l.en,l.de)}</div>`).join('')}</div>`;
/* Plays one episode with the state S; resolves with the share of right answers. */
async function spieleFolge(F,S){tierN=S.n!=null&&S.coat?S.n:'';let good=0,of=0,doc='',said=[],who='';const flush=async()=>{while(said.length){enOpen='';ANS=null;await ask(said.splice(0,2).map(l=>talk(l.who,l.de,l.en)).join(''),[],{bar:`<button class="btn main wide" data-next>${t('Next')}</button>`})}};
 for(let i=0;i<F.L.length;i++){const l=F.L[i];if(l.k=='('){if(!gilt(S,l.c)){let n=1;while(n){const x=F.L[++i].k;n+=x=='('?1:x==')'?-1:0}}continue}if(l.k==')')continue;
  if(l.k=='say'){if(said.length&&doc)doc='';if(l.who!='*'&&l.who!=who){await flush();who=l.who;if(curArt[0]=='pet')art('pet',null,{...curArt[2],who});else if(curArt[0]!='cafe')art(curArt[0],who,curArt[2])}said.push(l);if(l.fx)wirkt(S,l.fx);continue}
  await flush();if(l.k=='bild'){doc='';who=l.who||'';l.art=='cafe'?art('cafe',null,{S,who}):l.art=='pet'?art('pet',null,{P:S,pose:l.e[0],e:l.e.slice(1),who}):art(l.art,who||null,l.art=='room'?{e:l.e}:l.e);continue}
  if(l.k=='>'){const L=[l];while(F.L[i+1]?.k=='>')L.push(F.L[++i]);doc=papier(L);if(F.L[i+1]?.k!='?'){enOpen='';ANS=null;await ask(doc,[],{bar:`<button class="btn main wide" data-next>${t('Next')}</button>`})}L.forEach(x=>S.log?.push(x.de));continue}
  if(l.k=='?'){enOpen='';ANS=l.A[0];of++;const a=await ask(doc+EN(l.de,l.en),tiles(shuffle(l.A),plain),{cls:'opts',end:doc?1:0,nix:1}),ok=a==l.A[0];if(ok){good++;used(l.A[0])}await mark(ok,EX(l.de,l.en)+line(de(l.A[0]),'sm'));continue}
  if(l.k=='!'){enOpen='';ANS=l.O[0];const o=await ask(EN(l.de,l.en),l.O.map(o=>[de(o.de),o,'tile']),{cls:'opts'});used(o.de);wirkt(S,o.fx);after(o.de);await stay();if(o.re){enOpen='';ANS=null;await ask(talk(who,o.re,o.ren),[],{bar:`<button class="btn main wide" data-next>${t('Next')}</button>`})}continue}
  if(l.k=='='){const [n,...a]=l.w.split(' '),r=await SPIEL[n](S,...a);if(typeof r=='number'){good+=r*3;of+=3}continue}
 }await flush();return of?good/of:1}
/* As a game of its own an episode changes nothing in the story. */
PLAY.folge=async k=>{const F=FOLGE[k],c=k.replace(/\d+$/,''),S=c=='tier'?structuredClone(G.pet?.coat?G.pet:PROBETIER()):G.job?.k==c?structuredClone(G.job):{k:c,f:{},...(BERUF[c]?.new?.()||{}),...SPIELPROBE[c]};if(S.k=='cafe'&&!S.karte.length)Object.assign(S,SPIELPROBE.cafe);art('room',null,{e:[F.pic]});return spieleFolge(F,S)};
const SPIELPROBE={zeitung:{wand:['konto','unterschrift','auto','bruder','licht','schulden','papierkorb','hotel','fahrkarte'],urteil:'beweis'},besuch_zeitung:{f:{},urteil:'beweis'},probe:{mag:0},cafe:{karte:['kaffee','kuchen','limo','suppe','brot'],team:['clara'],name:'Kaffeeklatsch'}};
/* The next episode in the story itself. */
async function jobFolge(){const L=jobStory(),F=L[G.job.n];if(!F)return;const S=structuredClone(G.job),whole=await kapitel(F,`${G.job.n+1} / ${L.length}`,S,()=>Object.assign(G.job,S,{n:S.n+1,d:G.d}));if(whole){useStreet();if(G.req?.k=='job'){G.req=null;hud()}}planSoon();return whole}
/* One episode as a scene; what it changes is kept only when it was played to its end. */
const kapitel=(F,no,S,keep)=>scene(async()=>{art('room',null,{e:[F.pic]});await tell(`<div class="reveal"><span class="pic">${F.pic}</span><small>${no}</small><b>${de(F.de)}</b></div>`,t('Start'));const s=await spieleFolge(F,S),f=G.fun['folge '+F.k]=G.fun['folge '+F.k]||{n:0,best:0};f.n++;f.last=Date.now();f.best=Math.max(f.best,s>=.95?3:s>=.7?2:1);
  keep();need('mood',14);spend(12);closed||await tellEnd(`<div class="reveal"><b>${stars(s>=.95?3:s>=.7?2:1)}</b><p>${plain(F.de)}</p></div>`)});
/* What is due: a taster day in the teenage years, the direction at university, the choice of a job, its next episode, visitors in retirement. */
const probeNext=()=>Object.keys(BERUF).find(k=>!G.probe?.[k]&&FOLGE['probe_'+k]);
const jobDue=()=>berufDue()||(dorfDue()?'dorf':essenDue()?'essen':'');
function berufDue(){const spaeter=G.d>G.since;if(G.stage=='teen')return spaeter&&G.prD!=G.d&&probeNext()?'probe':'';if(G.stage=='student')return spaeter&&!G.fach?'richtung':'';if(G.stage=='rente')return spaeter&&G.job?.n&&!G.job.f.besuch&&FOLGE['besuch_'+G.job.k]?'besuch':'';
 if(hausDue())return 'haus';if(!JOBSTAGES.includes(G.stage))return '';return G.job?G.job.n<jobStory().length&&G.d>G.job.d?'folge':'':spaeter||G.stage!='karriere'?'wahl':''}
const jobReq=()=>{const ev=jobDue(),[s,en]=satz(ev=='folge'?'auf_'+G.job.k:ev=='wahl'?'beruf':ev=='haus'&&G.haus?.n?'hausneu':ev=='dorf'&&G.dorf?.n?'dorfneu':ev);return {k:'job',ev,at:ev=='folge'&&MAP?.door.job?'job':'home',who:{probe:'mama',richtung:'papa',besuch:'freund',haus:'alex',essen:JOBSTAGES.includes(G.stage)?'alex':'freundin',dorf:''}[ev]??'emre',de:s,en}};
const jobGo=ev=>ev=='probe'?probeTag():ev=='haus'?hausTag():ev=='essen'?essenTag():ev=='dorf'?dorfTag():ev=='richtung'?richtung():ev=='besuch'?besuch():G.job?jobTuer():berufWahl();
const probeTag=async()=>{const k=probeNext(),F=FOLGE['probe_'+k],S={f:{},mag:0};if(await kapitel(F,`${Object.keys(G.probe||{}).length+1} / ${Object.keys(BERUF).length}`,S,()=>{G.prD=G.d;(G.probe??={})[k]=G.d;(G.mag??={})[k]=S.mag})&&G.req?.k=='job')G.req=null;hud();planSoon()};
const besuch=async()=>{const S=structuredClone(G.job);if(await kapitel(FOLGE['besuch_'+S.k],BERUF[S.k].pic,S,()=>{G.job.f.besuch=1})&&G.req?.k=='job')G.req=null;hud();planSoon()};
/* What to study: it gives the first job there a good start. */
async function richtung(){const L=beliebt(Object.keys(BERUF));if(await scene(async()=>{art('room','papa',{e:['🎓','📚']});await weiter(talk('papa',...satz('richtung_frage')));ANS=L[0];const k=await ask(`<h3 class="job">${de(W('Was möchtest du lernen?'))}</h3>`,L.map(k=>[`${BERUF[k].pic} <b>${de(DATA.satz['fach_'+k][0][0])}</b>${herzen(k)}`,k,'tile']),{cls:'opts jobs'});used(DATA.satz['fach_'+k][0][0]);G.fach=k;await weiter(talk('papa',...satz('richtung_gut')))})&&G.req?.k=='job')G.req=null;hud();planSoon()}
/* Which career? It can be changed later in the list of games. */
async function berufWahl(){const L=beliebt(berufe());const whole=await scene(async()=>{art('room','emre',{e:['📋','🪴']});enOpen='';ANS=null;await ask(talk('emre',...satz('beruf_frage')),[],{bar:`<button class="btn main wide" data-next>${t('Next')}</button>`});ANS=L[0];
  const k=await ask(`<h3 class="job">${de(W('Was möchtest du werden?'))}</h3>`,L.map(k=>[`${BERUF[k].pic} <b>${de(DATA.satz['wahl_'+k][0][0])}</b>${herzen(k)}<br><small>${de(DATA.satz['wahl_'+k][1][0])}</small>`,k,'tile']),{cls:'opts jobs'});used(DATA.satz['wahl_'+k][0][0]);G.jobs=G.jobs||{};if(G.job)G.jobs[G.job.k]=G.job;G.job={k,n:0,d:0,f:{},...BERUF[k].new?.(),...G.jobs[k]};if(G.fach==k&&!G.job.n&&G.job.ruf)G.job.ruf+=10;enOpen='';ANS=null;await ask(talk('emre',...DATA.satz['wahl_'+k][2]),[],{bar:`<button class="btn main wide" data-next>${t('Next')}</button>`})});
 if(whole){useStreet();G.req=null;hud()}planSoon();return whole}
/* The own place stands on the street once it is rented. */
function useStreet(){if(G.job)G.job={...BERUF[G.job.k]?.new?.(),...G.job};const s=STREET[G.stage],B=BERUF[G.job?.k];if(s)MAPS[G.stage]=street({...s,place:STAGES[G.stage].place,B:[...s.B,...(B?.wall&&G.job.name&&JOBSTAGES.includes(G.stage)?[['job',5,92,B.wall,'step',B.roof,B.col,{awn:1,sign:G.job.name,e:B.pic}]]:[])]});if(MAP&&MAP!=MAPS[G.stage]&&MAP!=HOME){const c={...cam};useMap(MAPS[G.stage]);bake();Object.assign(cam,c)}}
/* The door of the own place: the next episode, or an ordinary week. */
const jobTuer=()=>G.job.n<jobStory().length&&G.d>G.job.d?jobFolge():jobFrei();
async function jobFrei(){const f=ALLTAG[G.job.k];if(f)await scene(async()=>{const S=structuredClone(G.job);await f(S);Object.assign(G.job,S);need('mood',8);spend(8)});planSoon()}
const ALLTAG={};
/* In the list of games: how far the story is. */
function jobRow(){const war=()=>DATA.folge.filter(F=>!/^tier/.test(F.k)&&G.fun['folge '+F.k]).map(F=>`<button class="set" data-id="folge ${F.k}"><span>${F.pic}</span><b>${esc(t(F.en))}</b>${stars(G.fun['folge '+F.k].best||0)}</button>`).join('');if(ORDER.indexOf(G.stage)<ORDER.indexOf('karriere'))return war()&&`<div class="sets">${war()}</div>`;if(!G.job||!jobStory().length)return `<div class="sets"><button class="set" id="jwahl"><span>💼</span><b>${t('Choose a career')}</b></button>${war()}</div>`;const L=jobStory(),n=G.job.n,B=BERUF[G.job.k];
 return `<div class="sets"><button class="set" id="jnext"><span>${B.pic}</span><b>${esc(G.job.name||t(B.en))}</b><small>${n} / ${L.length}</small></button><button class="set" id="jwahl"><span>💼</span><b>${t('Change career')}</b></button>${war()}</div>`}
function jobWire(){if($('jnext'))$('jnext').onclick=()=>{closeAll();jobTuer()};if($('jwahl'))$('jwahl').onclick=()=>{closeAll();berufWahl()}}
