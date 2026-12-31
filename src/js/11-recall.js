/* ---------- spaced recall ----------
   Words come back after ten minutes, then after one, three, seven, sixteen, thirty-five and ninety days: as building blocks for the baby,
   homework later on, or a game of cards. Only words and short expressions, never whole sentences. */
const HAND=8;
/* Most overdue for its interval first, then what comes up soonest. */
function ranked(){const r=k=>{const s=G.sk[k],now=dueBy(s),iv=Math.max(DAY,IVL[s.lv||0]),f=inFocus(k),over=(now-(s.due||0)+(f?iv/2:0))/iv;return (over>=0?-9-Math.min(8,over):-over)-(s.lk&&over>=0?1:0)-(f?1:0)+Math.random()*.3};return recallable().map(k=>[r(k),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
/* German to its meaning at first, now and then only heard; the other way round and the article as a word settles. */
function recallTest(k){const lv=keep('lv',()=>G.sk[k]?.lv||0),x=dice(),e=DICT[k];if(e.g&&!e.only&&lv&&x<.18)return askArticle(k);if(!G.mute&&lv&&x>.85)return hearWord(k);if(x<(lv>1?.6:.3))return e.pic&&x<.15?picToWord(k):meanToWord(k);return wordToMean(k)}
/* Asks each word until it was right once. onRight draws the progress. */
async function recallRound(L,{right=()=>{}}={}){const q=L.map(k=>[k,{}]),bad=new Set();while(q.length){const c=q.shift(),[k,rep]=c,fc=rep.f??=Math.random()<G.kshare?1:0,ok=await asked(rep,()=>fc?karte(k):recallTest(k));if(!bad.has(k)||!ok)graded(k,ok);heute().k[k]=1;save();if(ok)right(k,!bad.has(k));else{bad.add(k);q.splice(Math.min(2,q.length),0,c)}}return bad}
/* The short round at home, as quiz or flashcards like the revision; with flashcards in it, it has the look of the revision throughout and the picture comes back at the end. */
const recallScene=()=>scene(async()=>{const a=G.stage=='baby'?'blocks':'cards',L=ranked().slice(0,HAND),F=stage().lines.few;let n=0;art(a,null,0);if(L.length<4)return tellEnd(F?talk(...F):line('👶'));
 const round=()=>recallRound(L,{right:()=>{art(a,null,++n);if(G.kshare)rvBar({n,of:L.length})}});let bad;if(G.kshare)try{rvBar({n,of:L.length});bad=await revLook(round)}finally{$('rbar').hidden=true}else bad=await round();spend(10);need('mood',12);await tellEnd(`<div class="reveal"><b>${L.length-bad.size} / ${L.length}</b></div>`+(bad.size?wordList([...bad]):''))});

/* ---------- the day's revision ----------
   The set is chosen once and saved with its place, so that it never grows and goes on where it was left, whatever happened in between.
   G.rv: d the day, w 'day' (inside the five minutes) or 'rev', q what is left as [kind, key, how it is asked], n done, of all, first right the first time, bad.
   Kinds: k a word, v a missed verb form, m a pattern, w an expression, g a regional word. G.run says what is on screen; it stays there only if the page was closed on the way. */
/* How many at a time is up to the player, up to all that are due; an older game may still hold the former start value of 20. */
const revN=()=>Math.max(5,G.rn||(G.revN&&G.revN!=20?G.revN:30));
/* What is still due and was not asked today: a word that was missed is due again soon, and there would never be an end. With hardly any left, a few that come up soonest. */
const heute=()=>G.asked?.d==dkey(0)?G.asked:G.asked={d:dkey(0),k:{}},dueLeft=()=>{const A=heute().k;return dueNow().filter(k=>!A[k])},revAll=()=>{const d=dueLeft().length;return d>=4?d:Math.min(10,recallable().length)};
const rvOpen=w=>G.rv?.d==dkey(0)&&G.rv.w==w&&G.rv.q.length?G.rv:null;
const revLeft=()=>rvOpen('rev')?`${G.rv.n} / ${G.rv.of}`:G.revD==dkey(0)||dueLeft().length<4?'✓':Math.min(revN(),revAll());
function rvNew(w,n,v,m){const cards=G.kshare>=1,D=new Set(dueLeft()),L=ranked();G.rv={d:dkey(0),w,n:0,first:0,bad:[],again:[],q:[...(D.size>=4?L.filter(k=>D.has(k)):L).slice(0,n).map(k=>['k',k,{}]),...(cards?[...dueWendung().slice(0,m).map(x=>['w',x.k,{}]),...dueRegional().slice(0,2).map(x=>['g',x.k,{}])]:[...missedVerbs().slice(0,v).map(x=>['v',x.join(' '),{}]),...dueIds(m)])]};G.rv.of=G.rv.q.length;save();return G.rv}
/* Once more, only what was wrong, asked as it was. */
function rvAgain(){const q=shuffle(G.rv.again);G.rv={d:dkey(0),w:'rev',n:0,first:0,bad:[],again:[],q,of:q.length};save()}
async function askCard([a,k,rep]){enOpen='';const fc=/[kwg]/.test(a)&&(rep.f??=Math.random()<G.kshare?1:0);
 if(a=='k'){const ok=await asked(rep,()=>fc?karte(k):recallTest(k));graded(k,ok);heute().k[k]=1;return ok}
 if(a=='v'){const i=k.lastIndexOf(' ');return asked(rep,()=>verbForm(k.slice(0,i),k.slice(i+1)))}
 if(a=='g')return fc?karteRegional(RG[k],rep):asked(rep,()=>askRegional(RG[k]));
 if(a=='m')return asked(rep,()=>askMuster(MU[k]));const w=WD.find(x=>x.k==k);return fc?karteWendung(w):asked(rep,()=>askWendung(w))}
/* A word or text that a new version dropped is passed over. */
const cardIs=([a,k])=>a=='k'?DICT[k]&&G.sk[k]:a=='v'?DICT[k.slice(0,k.lastIndexOf(' '))]?.v:a=='m'?MU[k]:a=='g'?RG[k]:WD.some(x=>x.k==k);
/* One look from the first card to the last, quiz or flashcard: no picture, the question in the middle, the answers down by the thumb. */
const ohneBild=async f=>{const B=$('scene').classList,had=B.contains('noart');B.add('noart');try{return await f()}finally{if(!had){B.remove('noart');paintArt()}}};
const revLook=f=>ohneBild(async()=>{const B=$('scene').classList;B.add('rev');try{return await f()}finally{B.remove('rev')}}),rvRun=()=>revLook(rvCards);
/* A plain bar with a count of the cards done. */
function rvBar(R){const b=$('rbar');b.hidden=false;b.style.setProperty('--w',2*String(R.of).length+2);b.firstElementChild.style.width=100*R.n/R.of+'%';$('rcount').textContent=`${R.n} / ${R.of}`}
async function rvCards(){const R=G.rv;R.q=R.q.filter(cardIs);rvBar(R);while(R.q.length){const c=R.q[0],id=c[0]+c[1],ok=await askCard(c);R.q.shift();if(ok){R.n++;if(!R.bad.includes(id))R.first++}else{if(!R.bad.includes(id)){R.bad.push(id);R.again.push(c)}R.q.splice(Math.min(2,R.q.length),0,c)}save();rvBar(R)}return R}
/* What was missed, in the order it came: words and sentences as rows of the same kind, each with its translation. */
const satzRow=(s,en)=>`<div class="cr satz"><b>${de(s)}</b><i>${esc(t(en))}</i></div>`;
const badList=R=>{const got=new Set,H=R.bad.map(x=>{const a=x[0],k=x.slice(1);if(a=='k'||a=='v'){const w=a=='k'?k:k.slice(0,k.lastIndexOf(' '));if(!DICT[w]||got.has(w))return '';got.add(w);return rowOf(w)}
  if(a=='m'){const m=MU[k],i=R.again.find(c=>c[0]=='m'&&c[1]==k)?.[2].m,s=m&&i!=null&&m.L[i%m.L.length];return s?satzRow(s[0].replace(/[[\]]/g,''),s[1]):''}
  if(a=='g'){const x=RG[k];return x?satzRow(x.v.map(v=>v.de).join(', '),x.en):''}
  const w=WD.find(w=>w.k==k);return w?satzRow(w.k,w.L[1]):''}).join('');return H?`<h3>${t('To remember')}</h3><div class="wl">${H}</div>`:''};
const revForm=()=>{const m=revAll(),n=Math.min(revN(),m);return `<div class="rform"><div class="step"><button data-by="-5" aria-label="${t('Less')}">−</button><b>${n}</b><button data-by="5" aria-label="${t('More')}"${n<m?'':' disabled'}>+</button><span class="mute">${t('cards')}</span></div>${m>5?`<button class="btn" data-by="all"${n<m?'':' disabled'}>${t('All')} <span class="pr">${m}</span></button>`:''}</div>`};
$('body').addEventListener('click',e=>{const b=e.target.closest('.rform button');if(!b)return;const m=revAll(),n=Math.min(revN(),m),by=+b.dataset.by;G.rn=by?Math.max(5,by<0?Math.ceil(n/5)*5-5:Math.floor(n/5)*5+5):1e4;save();b.closest('.rform').outerHTML=revForm()});
const fire=()=>streak()?`<p class="fire">🔥 ${streak()>1?t('%1-day streak',streak()):t('Your streak has started')}</p>`:'';
const onScreen=async(w,f)=>{G.run={d:dkey(0),w};save();try{await f()}finally{G.run=null;save()}};
const revision=()=>scene(()=>onScreen('rev',()=>ohneBild(async()=>{let more=0;do{if(!rvOpen('rev')){if(more!=1){ANS=undefined;await ask(`<h2 class="mid">${t('Daily revision')}</h2><div class="rarts">${artHTML()}</div>${revForm()}`,[],{bar:`<button class="btn main wide" data-next>${t('Start')}</button>`})}rvNew('rev',Math.min(revN(),revAll()),4,6)}more=await revise();if(more==2)rvAgain()}while(more&&more!='x')}))).then(()=>planSoon());
async function revise(){const b=$('rbar');b.hidden=false;let R;try{R=await rvRun()}finally{b.hidden=true}
 G.rev=G.revD=dkey(0);need('mood',12);save();return revEnd(R,[...(R.again.length?[[`${t('Only the wrong ones')}<span class="pr">${R.again.length}</span>`,2]]:[])],t('Done'))}
/* What was right, what to remember, and the next set for whoever wants to go on. */
function revEnd(R,rows,next){const left=dueLeft().length,n=Math.min(revN(),left);ANS=0;
 return ask(`<div class="reveal"><b>${R.first} / ${R.of}</b>${fire()}</div>${badList(R)}`,[...rows,...(left>=4?[[`${t('Another %1 cards',n)}${left>n?`<span class="pr">${n} / ${left}</span>`:''}`,1]]:[])],{bar:`<button class="btn main wide" data-next>${next}</button>`,leave:'end'})}
/* The page was closed in the middle of it: go on at that card. */
const resume=()=>{const r=G.run;if(r?.d!=dkey(0)||!G.seenIntro)return false;if(r.w=='day'&&!dayDone()){day();return true}if(r.w=='rev'&&rvOpen('rev')){revision();return true}G.run=null;return false};
