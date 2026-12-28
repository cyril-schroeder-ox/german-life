/* ---------- spaced recall ----------
   Words come back after ten minutes, then after one, three, seven, sixteen, thirty-five and ninety days: as building blocks for the baby,
   homework later on, or a game of cards. Only words and short expressions, never whole sentences. */
const HAND=8;
function ranked(){const r=k=>{const s=G.sk[k];return (isDue(s)?0:1e15+(s.due||0))+(s.lk?0:1e3)+Math.random()*500};return recallable().map(k=>[r(k),k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
/* German to its meaning at first, now and then only heard; the other way round and the article as a word settles. */
function recallTest(k){const lv=G.sk[k]?.lv||0,x=Math.random(),e=DICT[k];if(e.g&&!e.only&&lv&&x<.18)return askArticle(k);if(!G.mute&&lv&&x>.85)return hearWord(k);if(x<(lv>1?.6:.3))return e.pic&&x<.15?picToWord(k):meanToWord(k);return wordToMean(k)}
/* Asks each word until it was right once. onRight draws the progress. */
async function recallRound(L,{over=()=>false,right=()=>{}}={}){const q=[...L],bad=new Set();while(q.length&&!over()){const k=q.shift(),ok=await recallTest(k);if(!bad.has(k)||!ok)graded(k,ok);save();if(ok)right(k,!bad.has(k));else{bad.add(k);q.splice(Math.min(2,q.length),0,k)}}return bad}
const recallScene=()=>scene(async()=>{const a=G.stage=='baby'?'blocks':'cards',L=ranked().slice(0,HAND),F=stage().lines.few;let n=0;art(a,null,0);if(L.length<4)return tell(F?talk(...F):line('👶'));
 const bad=await recallRound(L,{right:()=>art(a,null,++n)});spend(10);need('mood',12);await tell(`<div class="reveal"><b>${L.length-bad.size} / ${L.length}</b></div>`+(bad.size?wordList([...bad]):''))});

/* ---------- the start of a real day ----------
   The streak, then as many words as the player likes out of those that are due. */
const revDone=()=>G.rev==dkey(0);
const revMax=()=>{const d=dueNow().length;return d>=4?d:recallable().length};
const weekRow=()=>`<div class="week">${[6,5,4,3,2,1,0].map(o=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-o);const on=G.days[dkey(o)];return `<span class="${on?'on':''} ${o?'':'now'}" role="img" aria-label="${dkey(o)}${on?' ✓':''}"><i>${on?'✓':''}</i><small class="de">${['So','Mo','Di','Mi','Do','Fr','Sa'][d.getDay()]}</small></span>`}).join('')}</div>`;
const revForm=()=>{const m=revMax(),n=Math.min(G.revN||m,m);return `<div class="step"><button data-by="-5" aria-label="${t('Less')}">−</button><b>${n}</b><button data-by="5" aria-label="${t('More')}">+</button><span class="mute">${t('of %1 words',m)}</span></div>`};
$('body').addEventListener('click',e=>{const b=e.target.closest('.step button');if(!b)return;const m=revMax(),n=Math.min(G.revN||m,m)+ +b.dataset.by;G.revN=n>=m?0:Math.max(5,n);save();b.closest('.step').outerHTML=revForm()});
const fire=()=>streak()?`<p class="fire">🔥 ${streak()>1?t('%1-day streak',streak()):t('Your streak has started')}</p>`:'';
/* force: from the book, without the greeting. */
function dayStart(force){if(!force&&(G.hi==dkey(0)||!G.seenIntro||paused||recallable().length<4))return;G.hi=dkey(0);save();const h=new Date().getHours(),hi=h<11?W('Guten Morgen!'):h<18?W('Guten Tag!'):W('Guten Abend!');
 return scene(async()=>{art('out',null,['🌻','🌳']);let more=true;while(more){ANS=undefined;await ask(`<div class="reveal"><b>${qde(hi)}</b>${fire()}</div>${weekRow()}${revForm()}`,[],{bar:`<button class="btn main wide" data-next>${t('Start')}</button>`});more=await revise()}})}
async function revise(){const m=revMax(),L=ranked().slice(0,Math.min(G.revN||m,m));const V=missedVerbs().slice(0,4),bar=n=>{const b=$('rbar');b.hidden=false;b.firstElementChild.style.width=n/(L.length+V.length)*100+'%'};let n=0,first=0;bar(0);let bad;
 try{bad=await recallRound(L,{right:(k,f)=>{bar(++n);first+=f}});for(const x of V){enOpen='';await verbForm(...x);bar(++n);save()}}finally{$('rbar').hidden=true}
 G.rev=dkey(0);need('mood',12);save();const left=dueNow().length;ANS=0;
 return ask(`<div class="reveal"><b>${first} / ${L.length}</b>${fire()}</div>${weekRow()}${bad.size?`<h3>${t('To remember')}</h3>${wordList([...bad])}`:''}`,left>=4?[[`${t('Once more')}<span class="pr">${left}</span>`,1]]:[],{bar:`<button class="btn main wide" data-next>${t('Done')}</button>`,leave:false})}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')dayStart()});
