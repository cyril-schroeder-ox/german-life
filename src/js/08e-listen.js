/* ---------- listening ----------
   Words, then short phrases, sentences and conversations; G.ear is the step reached. The text stays hidden until it is tapped, and the
   speed is the player's own: it holds for everything that is spoken. */
const dialHTML=()=>`<label class="dial"><span aria-hidden="true">🐢</span><input type="range" min=".5" max="1.2" step=".05" value="${G.speed}" aria-label="${t('Speed of speech')}"><span aria-hidden="true">🐇</span></label>`;
document.addEventListener('input',e=>{if(e.target.closest('.dial:not(.mixd)'))G.speed=+e.target.value});
document.addEventListener('change',e=>{if(e.target.closest('.dial:not(.mixd)')){save();if(VOICE.last)speak(VOICE.last)}});
/* The button that speaks, the speed and, where it is no secret, the text. */
const earHTML=(s,text,btn=`<button class="ic" data-say="${esc(s)}" aria-label="${t('Listen')}">${I.spk}</button>`)=>`<div class="earbar">${btn}${dialHTML()}${text?`<button class="en" data-en="${esc(text)}">DE</button>`:''}</div>${s.split(' ').length>2?helf(s):''}`;
const sayNow=s=>{window.HEARD?.(s);if(PACE&&!G.mute)setTimeout(()=>speak(s),250)};
/* What someone says, only to be heard; the text shows with a tap, and by itself once the answer was right. With the sound off it is there to read. */
const talkEar=(who,s,en)=>G.mute?talk(who,s,en):(sayNow(s),`<div class="say hear" data-text="${esc(s)}">${WHO[who]?`<small>${esc(WHO[who])}</small>`:''}<div class="ear"><button class="ic" data-say="${esc(s)}" aria-label="${t('Listen')}">${I.spk}</button></div><div class="sbar"><button class="en" data-en="${esc(s)}">DE</button><button class="en" data-en="${esc(t(en))}">EN</button></div>${helf(s)}</div>`);
const showHeard=()=>{const h=document.querySelector('#body .hear');if(!h)return 0;h.innerHTML=`<p>${de(h.dataset.text)}</p>`;return 1};
/* The baby hears a word before it reads it. */
const talkBaby=(w,...a)=>!G.sk[w]?.ok||Math.random()<.4?talkEar(...a):(sayNow(a[1]),talk(...a));
/* Prices to hear: 45 and 54 sound alike to a beginner. */
const PRICES=[1,2,3,7,12].flatMap(e=>[45,54,23,32,67,76,89,98,50,20].map(c=>e+c/100)),swapped=n=>(n%10)*10+(n/10|0);
const hearWord=k=>{const s=wordTxt(k),pic=DICT[k].pic&&poolFor(k).filter(x=>DICT[x].pic).length>2;sayNow(s);return askWord(k,earHTML(s,s),pic?others(k,poolFor(k),x=>DICT[x].pic):others(k,poolFor(k)),pic?x=>picture(x,'pt'):wordHTML,pic?'pics':'pics words')};
const HEAR={
 async word(k){const ok=await hearWord(k);if(ok)credit(k);else miss(k);return ok},
 async phrase(){const kind=any(['clock','price','number','cat','many','many']),q=(s,right,wrong,html,cls,why)=>{sayNow(s);return pick(earHTML(s,s),right,wrong,{html,cls,text:s,why:why||line(de(s),'sm')+`<div class="mid">${html(right)}</div>`})};
  if(kind=='clock'){const h=1+rnd(12),m=any([0,15,30,30,45,10,20]),face=v=>clockSVG(v/60|0||12,v%60),v=h%12*60+m;return q(W('Es ist ')+clockDe(h,m)+'.',v,three(v,[(v+60)%720,(v+720-60)%720,h%12*60+(60-m)%60,(v+30)%720]),face,'pics')}
  if(kind=='price'){const n=any(PRICES),c=Math.round(n*100)%100,e=n|0;return q(W('Das macht ')+eurDe(n)+'.',eur(n),three(eur(n),[eur(e+swapped(c)/100),eur(e+1+c/100),eur(e*10+c/100)]),x=>esc(x),'pics words')}
  if(kind=='number'){const n=21+rnd(79);return q(numDe(n),n,three(n,[swapped(n),n+10>99?n-10:n+10,n+1,n-1].filter(x=>x>9)),x=>String(x),'pics words')}
  if(kind=='cat'){await zeig(...Object.keys(PREP));const p=any(Object.keys(PREP));return q(W('Die Katze ist ')+PREP[p][0]+'.',p,three(p,Object.keys(PREP)),catSVG,'pics')}
  const L=earWords().filter(k=>DICT[k].pic&&DICT[k].pl&&DICT[k].pl!=k&&!DICT[k].only),a=any(L.length>1?L:stageWords('baby').filter(k=>DICT[k].pic&&DICT[k].pl&&DICT[k].pl!=k)),b=others(a,poolFor(a),x=>DICT[x].pic,x=>!!DICT[x].pl,1)[0],n=1+rnd(2),s=n>1?'die '+DICT[a].pl:wordTxt(a),face=([k,n])=>`<span class="pt mid">${DICT[k].pic.repeat(n)}</span>`,R=[a,n];return q(s,R,[[a,3-n],...(b?[[b,1],[b,2]]:[])],face,'pics',card(a))},
 async sentence(k){const [s,en]=DICT[k].ex,P=parseDe(s),hit=P.filter(x=>x.w==k),end=`<div class="say"><p>${de(s)}</p><span class="ens">${esc(t(en))}</span></div>`;sayNow(s);let ok;
  if(hit.length==1&&hit[0].t==k&&(Math.random()<.5||!DICT[k].pic)){const top=earHTML(s)+`<div class="say"><p>${gapHTML(s,hit[0])}</p>${enBtn(en)}</div>`;ok=await writeOr(k,1,()=>write(top,k,{why:end}),()=>pick(top,k,others(k,poolFor(k),x=>x,x=>!P.some(y=>y.w==x)),{html:plain,cls:'pics words',why:end}))}
  else ok=await pick(earHTML(s,s),k,others(k,poolFor(k),x=>DICT[x].pic,x=>!P.some(y=>y.w==x)),{html:x=>picture(x,'pt'),cls:'pics',why:end});
  if(ok)used(s);else miss(k);return ok},
 async dialog(D){const back=curArt,pair=on=>art('pair',null,{...D,on}),line1=([s],i)=>`<button class="ic who${s[0]=='♀'?'f':'m'}" data-say="${esc(s)}" aria-label="${t('Listen')} ${i+1}">${I.spk}</button>`,all=D.L.map(x=>x[0].slice(1)).join(' ');pair();
  const run=async slow=>{let n;for(const [s] of D.L){if(n&&n!=VOICE.turn)return;pair(s[0]);const p=speak(s,slow);n=VOICE.turn;await p;if(n!=VOICE.turn)return;await wait(250)}pair()};playDialog=run;
  if(PACE)setTimeout(()=>run(),300);let right=0;
  for(const q of D.q){enOpen='';const top=`${earHTML('',all,`<button class="ic" data-dialog aria-label="${t('Listen')}">${svg('<path d="M7 4l13 8-13 8z"/>')}</button>`)}${helf('*')}<div class="lines">${D.L.map(line1).join('')}</div><div class="ask1">${de(q[0])}</div>`,ok=await pick(top,q[2],q.slice(3),{html:plain,text:q[0]});right+=ok;if(!ok)await tell(EX(q[0],q[1])+line(de(q[2]),'sm'))}
  hush();pair();await tellEnd(`<div class="chat">${D.L.map(([s,en])=>`<div class="bub ${s[0]=='♂'?'me':''}">${de(s.slice(1))}<span class="ens">${esc(t(en))}</span></div>`).join('')}</div>`,t('Next'));used(all);art(...back);return right==D.q.length}};
let playDialog=null;$('body').addEventListener('click',e=>{if(e.target.closest('[data-dialog]'))playDialog?.()});
/* Words the player has met, those of the present stage first. */
const earWords=()=>{const own=new Set(stageWords()),L=shuffle(Object.keys(G.sk).filter(k=>LEARN.has(k)&&(G.sk[k].in||G.sk[k].ok)&&!unmet(k)));return [...L.filter(k=>own.has(k)),...L.filter(k=>!own.has(k)),...shuffle(stageWords('baby'))]};
Object.assign(PLAY,{async hoeren(){const lv=G.ear,W1=[...new Set(earWords())].slice(0,24),S1=W1.filter(k=>DICT[k].ex[0].split(' ').length<10),now=ORDER.indexOf(G.stage),talks=DATA.dialog.filter(d=>ORDER.indexOf(d.k)<=now),fresh1=talks.filter(d=>d.k==G.stage),n=G.fun.hoeren?.n||0;
 const s=await series([['word','word','word','word','phrase','phrase'],['word','word','phrase','phrase','sentence','sentence'],['word','phrase','phrase','sentence','sentence','dialog'],['phrase','sentence','sentence','dialog','dialog']][lv],async x=>{const r=await HEAR[x](x=='word'?W1.shift():x=='sentence'?S1.pop():x=='dialog'?(fresh1.length?fresh1.splice(rnd(fresh1.length),1)[0]:any(talks)):null);hush();return r});
 G.ear=clamp(lv+(s>=.8?1:s<.5?-1:0),0,3);return s}});
TITLE.hoeren=['🎧','Hör gut zu!','Listening'];
/* Two people talking; waves come from the one who speaks. */
ARTS.pair=(c,W1,H,D)=>{ARTS.room(c,W1,H,{e:[]});const s=Math.min(1.1,H/120);for(const [i,x] of [W1*.27,W1*.73].entries()){const on=D.on==(i?'♂':'♀'),L=lookOf(D.who[i]);if(on){c.strokeStyle='#c79a00';c.lineWidth=4;c.lineCap='round';for(const r of [44,56]){c.beginPath();c.arc(x,H-62*s,r*s,i?Math.PI-.5:-.5,i?Math.PI+.5:.5);c.stroke()}}c.globalAlpha=!D.on||on?1:.55;bust(c,x,H-50*s,s,L);c.globalAlpha=1}big(c,D.pic,W1/2,H-26,34)};

/* ---------- whole sentences ----------
   First parts to tap into order, later the sentence is written. Every order that German allows counts: whatever comes first, the verb is second. */
function bauOrders({P}){const tail=P.filter(p=>p.tail),R=P.filter(p=>!p.tail),[S,V]=R,F=R.length>2&&R.at(-1).v?[R.at(-1)]:[],M=R.slice(2,R.length-F.length),PRON=/^(mich|dich|dir|mir|uns|Ihnen)$/,firm=/^(nicht|viel|schlecht|zusammen|schon)$/;
 const perm=L=>L.length<2?[L]:L.flatMap((x,i)=>perm(L.filter((_,j)=>j!=i)).map(r=>[x,...r])),
  mids=L=>{const p=L.filter(m=>PRON.test(m.t)),q=L.filter(m=>!PRON.test(m.t)),free=q.length&&/^(der|die|das|den|ein|eine|einen|meinen|ihre|unsere)\b/.test(q.at(-1).t);return (q.some(m=>firm.test(m.t))?[q]:free?perm(q):perm(q.slice(0,-1)).map(x=>[...x,...q.slice(-1)])).map(x=>[...p,...x])};
 return [S,...M.filter(m=>!PRON.test(m.t)&&!firm.test(m.t))].flatMap(X=>(X==S?mids(M):mids(M.filter(m=>m!=X)).map(m=>[S,...m])).map(m=>[X,V,...m,...F,...tail]))}
const bauText=(L,end)=>cap(L.map(p=>(p.tail?', ':' ')+p.t).join('').trim())+end;
async function bauTap(b){const all=bauOrders(b),mix=shuffle(b.P.map(p=>({p}))),got=[];let bad=0;const top=()=>`<div class="mid">${enBtn(b.en)}</div>`+line(`<span class="de">${got.length?esc(bauText(got,'')):''}${got.length<b.P.length?' <span class="blank sm"></span>':b.end}</span>`,'sm left');
 while(got.length<b.P.length){const fits=m=>all.some(v=>got.every((g,i)=>v[i]==g)&&v[got.length]==m.p);ANS=mix.find(m=>!m.done&&fits(m));const a=await ask(top(),mix.filter(m=>!m.done).map(m=>[plain(m.p.t),m,'tile']),{cls:'chips',nix:1});if(!a){bad=2;got.splice(0,99,...all.find(v=>got.every((g,i)=>v[i]==g)))}else if(fits(a)){a.done=1;got.push(a.p)}else{bad++;await mark(false)}}
 const s=bauText(got,b.end);used(s);sayNow(s);await tell(EX(s,b.en),t('Next'));return bad<2}
async function bauWrite(b){const all=bauOrders(b).map(v=>bauText(v,b.end)),words=s=>bareText(s).toLowerCase().split(' ').sort().join(' '),cue=shuffle(b.P.filter(p=>!p.v)).map(p=>`<span>${esc(p.t)}</span>`).join('')+b.cue.split(', ').map(v=>`<span class="v">${esc(v)}</span>`).join('');
 return write(`<div class="cue de">${cue}${enBtn(b.en)}</div>`+line('<span class="blank"></span>','sm'),all[0],{also:all.slice(1),text:all[0],why:v=>EX(all[0],b.en)+(words(v)==words(all[0])?`<p class="hint">${t('The verb always takes the second place, whatever comes first.')}</p>`:'')})}
/* The verb is missing; in the perfect that is the choice between haben and sein. */
async function bauGap(b){const i=b.P.findIndex(p=>p.v),right=b.P[i].t,k=b.cue.split(/, | \(/)[0],past=/Perfekt/.test(b.cue),two=[['habe','bin'],['hat','ist'],['haben','sind']].find(p=>p.includes(right)),L=past&&two?two.filter(x=>x!=right):three(right,DICT[k]?.v?DICT[k].v.slice(1,6):['bin','habe']),all=bauText(b.P,b.end),top=`<div class="say"><p class="de">${esc(bauText(b.P.slice(0,i),''))} <span class="blank sm"></span>${esc(bauText([{t:'x'},...b.P.slice(i+1)],b.end).slice(1))}</p>${enBtn(b.en)}</div><p class="hint mid">${esc(b.cue)}</p>`;
 return writeOr(k,1,()=>write(top,right,{why:EX(all,b.en),strict:1,text:all}),()=>pick(top,right,L,{html:plain,cls:'by3 words',why:EX(all,b.en),text:all}))}
