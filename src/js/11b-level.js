/* ---------- starting further on ----------
   A few questions for each stage of life: its words and a point of grammar. One mistake is allowed; who makes none skips a stage of questions.
   The words of the stages left out count as known, but come up in the daily revision over the next weeks, so that gaps show. */
const LEVEL_GRAMMAR={teen:'aux',student:'cases',reise:'past',job:'because',karriere:'polite',liebe:'adjectives',eltern:'imperative',rente:'because',gross:'adjectives'};
async function levelAsk(top,right,wrong,html,cls){ANS=right;const a=await ask(top,tiles(shuffle([right,...wrong]),html),{cls,bar:`<button class="btn wide plain" data-next>${t("I don't know")}</button>`});if(a===undefined)return false;return mark(a==right)}
/* true when the stage is known; the words that were wrong go into bad */
async function levelStage(k,n,bad){const L=shuffle(stageWords(k)).sort((a,b)=>learned(a)-learned(b)).slice(0,n),C=DATA.cases[LEVEL_GRAMMAR[k]];let wrong=0;
 for(const [i,w] of L.entries()){let ok;const word=x=>plain(wordTxt(x));
  if(i%4==3&&C){const c=any(C),[,a,b]=/^(.*?)\[.*?\](.*)$/.exec(c[0]);ok=await levelAsk(`<div class="say"><p class="de">${esc(a.replace(/\{.*?\}/g,''))}<span class="blank sm"></span>${esc(b.replace(/\{.*?\}/g,''))}</p></div>`,c[2][0],c[2].slice(1),plain,c[2].some(x=>x.length>9)?'opts':'by3')}
  else if(i%4==3&&DICT[w].g&&!DICT[w].only)ok=await levelAsk(line(`<span class="blank sm"></span> ${plain(w)}`),DICT[w].g,['der','die','das'].filter(x=>x!=DICT[w].g),plain,'by3 arts');
  else ok=i%2?await levelAsk(line(esc(mean1(w)),'sm'),w,three(w,poolFor(w).filter(x=>mean1(x)!=mean1(w)),x=>x),word,'pics words'):await levelAsk(line(word(w)),w,three(w,poolFor(w),mean1),x=>esc(mean1(x)),'opts');
  if(!ok){if(i%4<3||!C)bad.add(w);if(++wrong>1)return false}}
 return wrong?1:2}
/* Every word of the stages before k that has not been learned yet, twenty a day. */
function levelSkip(k,bad){const now=Date.now();shuffle(ORDER.slice(0,ORDER.indexOf(k)).flatMap(s=>stageWords(s)).filter(w=>!learned(w)&&!bad.has(w))).forEach((w,i)=>{G.sk[w]={...G.sk[w],n:1,in:1,ok:2,lv:2,lk:0,f:now,due:now+DAY*(1+i/20)}});
 for(const w of bad)if(ORDER.slice(0,ORDER.indexOf(k)).some(s=>stageWords(s).includes(w)))G.sk[w]={...G.sk[w],n:1,in:1,ok:0,lv:0,lk:0,f:now,due:now}}
const levelCheck=n=>scene(async()=>{const from=ORDER.indexOf(G.stage),end=ORDER.length-1,bad=new Set,known={};let i=from;const bar=()=>{const b=$('rbar');b.hidden=false;b.firstElementChild.style.width=i/end*100+'%'};
 const test=async i=>known[i]=await levelStage(ORDER[i],n,bad);
 testing=true;try{while(i<end){const S=STAGES[ORDER[i]],P=Object.entries(S.place||{})[0];art(...(P&&PLACEART[ORDER[i]+'.'+P[0]]||['out',null,['🌻','🌳']]));bar();const r=await test(i);if(!r){if(i>from&&!(i-1 in known)&&!await test(i-1))i--;break}i=Math.min(end,i+r)}}finally{testing=false;$('rbar').hidden=true}
 art('out',null,['🌻','🌳']);if(i==from)return tellEnd(`<div class="reveal"><span class="pic">${stage().pic}</span><p>${t('This stage is the right one for you.')}</p></div>`);
 const L=[...new Set([i,i-1,from])].filter(x=>x>=from).map(x=>ORDER[x]);ANS=L[0];const k=await ask(`<h2>${t('Where would you like to go on?')}</h2>`,L.map(k=>[`${STAGES[k].pic} ${plain(STAGES[k].de)}<br><small class="mute">${esc(t(STAGES[k].en))}</small>`,k]),{leave:'end'});
 if(k!='x'&&k!=G.stage){levelSkip(k,bad);await grow(k)}}).then(()=>planSoon());
