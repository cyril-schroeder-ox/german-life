/* ---------- spaced recall ----------
   Words come back after ten minutes, then after one, three, seven, sixteen, thirty-five and ninety days: as building blocks for the baby,
   homework later on, or a game of cards. Only words and short expressions, never whole sentences. */
const HAND=8;
/* Most overdue for its interval first, then what comes up soonest. */
function ranked(){const now=Date.now(),r=k=>{const s=G.sk[k],iv=Math.max(DAY,IVL[s.lv||0]),f=inFocus(k),over=(now-(s.due||0)+(f?iv/2:0))/iv;return (over>=0?-9-Math.min(8,over):-over)-(s.lk&&over>=0?1:0)-(f?1:0)+Math.random()*.3};return recallable().map(k=>[r(k),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
/* German to its meaning at first, now and then only heard; the other way round and the article as a word settles. */
function recallTest(k){const lv=keep('lv',()=>G.sk[k]?.lv||0),x=dice(),e=DICT[k];if(e.g&&!e.only&&lv&&x<.18)return askArticle(k);if(!G.mute&&lv&&x>.85)return hearWord(k);if(x<(lv>1?.6:.3))return e.pic&&x<.15?picToWord(k):meanToWord(k);return wordToMean(k)}
/* Asks each word until it was right once. onRight draws the progress. */
async function recallRound(L,{right=()=>{}}={}){const q=L.map(k=>[k,{}]),bad=new Set();while(q.length){const c=q.shift(),[k,rep]=c,ok=await asked(rep,()=>recallTest(k));if(!bad.has(k)||!ok)graded(k,ok);save();if(ok)right(k,!bad.has(k));else{bad.add(k);q.splice(Math.min(2,q.length),0,c)}}return bad}
const recallScene=()=>scene(async()=>{const a=G.stage=='baby'?'blocks':'cards',L=ranked().slice(0,HAND),F=stage().lines.few;let n=0;art(a,null,0);if(L.length<4)return tell(F?talk(...F):line('👶'));
 const bad=await recallRound(L,{right:()=>art(a,null,++n)});spend(10);need('mood',12);await tell(`<div class="reveal"><b>${L.length-bad.size} / ${L.length}</b></div>`+(bad.size?wordList([...bad]):''))});

/* ---------- the day's revision ----------
   The set is chosen once and saved with its place, so that it never grows and goes on where it was left, whatever happened in between.
   G.rv: d the day, w 'day' (inside the five minutes) or 'rev', q what is left as [kind, key, how it is asked], n done, of all, first right the first time, bad.
   Kinds: k a word, v a missed verb form, m a pattern, w an expression. G.run says what is on screen; it stays there only if the page was closed on the way. */
const REVMAX=60,revN=()=>clamp(G.revN||20,5,REVMAX),revAll=()=>{const d=dueNow().length;return d>=4?d:Math.min(10,recallable().length)};
const rvOpen=w=>G.rv?.d==dkey(0)&&G.rv.w==w&&G.rv.q.length?G.rv:null;
const revLeft=()=>rvOpen('rev')?`${G.rv.n} / ${G.rv.of}`:G.revD==dkey(0)||dueNow().length<4?'✓':Math.min(revN(),revAll());
function rvNew(w,n,v,m){const cards=G.kshare>=1;G.rv={d:dkey(0),w,n:0,first:0,bad:[],again:[],q:[...ranked().slice(0,n).map(k=>['k',k,{}]),...(cards?dueWendung().slice(0,m).map(x=>['w',x.k,{}]):[...missedVerbs().slice(0,v).map(x=>['v',x.join(' '),{}]),...dueIds(m)])]};G.rv.of=G.rv.q.length;save();return G.rv}
/* Once more, only what was wrong, asked as it was. */
function rvAgain(){const q=shuffle(G.rv.again);G.rv={d:dkey(0),w:'rev',n:0,first:0,bad:[],again:[],q,of:q.length};save()}
async function askCard([a,k,rep]){enOpen='';const fc=/[kw]/.test(a)&&(rep.f??=Math.random()<G.kshare?1:0);
 if(a=='k'){const ok=await asked(rep,()=>fc?karte(k):recallTest(k));graded(k,ok);return ok}
 if(a=='v'){const i=k.lastIndexOf(' ');return asked(rep,()=>verbForm(k.slice(0,i),k.slice(i+1)))}
 if(a=='m')return asked(rep,()=>askMuster(MU[k]));const w=WD.find(x=>x.k==k);return fc?karteWendung(w):asked(rep,()=>askWendung(w))}
/* A word or text that a new version dropped is passed over. */
const cardIs=([a,k])=>a=='k'?DICT[k]&&G.sk[k]:a=='v'?DICT[k.slice(0,k.lastIndexOf(' '))]?.v:a=='m'?MU[k]:WD.some(x=>x.k==k);
async function rvRun(bar){const R=G.rv;R.q=R.q.filter(cardIs);bar(R.n/R.of);while(R.q.length){const c=R.q[0],id=c[0]+c[1],ok=await askCard(c);R.q.shift();if(ok){R.n++;if(!R.bad.includes(id))R.first++}else{if(!R.bad.includes(id)){R.bad.push(id);R.again.push(c)}R.q.splice(Math.min(2,R.q.length),0,c)}save();bar(R.n/R.of)}return R}
const badList=R=>{const L=R.bad.filter(x=>x[0]=='k'||x[0]=='v').map(x=>x[0]=='k'?x.slice(1):x.slice(1,x.lastIndexOf(' '))),E=R.bad.filter(x=>x[0]=='w').map(x=>WD.find(w=>w.k==x.slice(1))).filter(Boolean);return L.length||E.length?`<h3>${t('To remember')}</h3>${wordList([...new Set(L)].filter(k=>DICT[k]))}${E.map(w=>EX(w.k,w.L[1])).join('')}`:''};
const revForm=()=>{const m=Math.min(REVMAX,revAll()),n=Math.min(revN(),m);return `<div class="step"><button data-by="-5" aria-label="${t('Less')}">−</button><b>${n}</b><button data-by="5" aria-label="${t('More')}"${n<m?'':' disabled'}>+</button><span class="mute">${t('cards')}</span></div>`};
$('body').addEventListener('click',e=>{const b=e.target.closest('#body>.step button');if(!b)return;const m=Math.min(REVMAX,revAll());G.revN=clamp(Math.ceil(Math.min(revN(),m)/5)*5+ +b.dataset.by,5,REVMAX);save();b.closest('.step').outerHTML=revForm()});
const fire=()=>streak()?`<p class="fire">🔥 ${streak()>1?t('%1-day streak',streak()):t('Your streak has started')}</p>`:'';
const onScreen=async(w,f)=>{G.run={d:dkey(0),w};save();try{await f()}finally{G.run=null;save()}};
const revision=()=>scene(()=>onScreen('rev',async()=>{art('out',null,['🌻','🌳']);let more=true;while(more){if(!rvOpen('rev')){ANS=undefined;await ask(`<h2 class="mid">${t('Daily revision')}</h2><div class="rarts">${artHTML()}</div>${revForm()}`,[],{bar:`<button class="btn main wide" data-next>${t('Start')}</button>`});rvNew('rev',Math.min(revN(),revAll()),4,6)}more=await revise();if(more==2)rvAgain()}})).then(()=>planSoon());
async function revise(){const b=$('rbar');b.hidden=false;let R;try{R=await rvRun(x=>b.firstElementChild.style.width=x*100+'%')}finally{b.hidden=true}
 G.rev=G.revD=dkey(0);need('mood',12);save();const left=dueNow().length;ANS=0;
 return ask(`<div class="reveal"><b>${R.first} / ${R.of}</b>${fire()}</div>${badList(R)}`,[...(R.again.length?[[`${t('Only the wrong ones')}<span class="pr">${R.again.length}</span>`,2]]:[]),...(left>=4?[[t('More cards'),1]]:[])],{bar:`<button class="btn main wide" data-next>${t('Done')}</button>`,leave:false})}
/* The page was closed in the middle of it: go on at that card. */
const resume=()=>{const r=G.run;if(r?.d!=dkey(0)||!G.seenIntro)return false;if(r.w=='day'&&!dayDone()){day();return true}if(r.w=='rev'&&rvOpen('rev')){revision();return true}G.run=null;return false};
