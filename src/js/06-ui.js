/* ---------- long words ---------- */
/* German words are long and phones may enlarge the text. A word that is a little too wide for its place gets a little smaller; tiles in a grid and the words on one page of explanation keep one size.
   Anything longer is divided with a hyphen where German allows it: between the parts of a compound first, then between syllables (DATA.trenn, from src/trennung.txt).
   Only what is still too wide after that shrinks further, down to SMALLEST. */
let TRENN=null;const SHY='\u00ad',noShy=s=>s.replace(/\u00ad/g,''),trenn=k=>{TRENN||=new Map(DATA.trenn.split(' ').map(l=>[l.replace(/[-=]/g,''),l]));return TRENN.get(k)||TRENN.get(k[0].toLowerCase()+k.slice(1))||TRENN.get(k[0].toUpperCase()+k.slice(1))};
/* A compound or a really long word is divided soon, a shorter one gets smaller first. */
const longOne=e=>(noShy(e.textContent).match(/\p{L}{9,}/gu)||[]).some(k=>k.length>11||trenn(k)?.includes('='));
/* Puts soft hyphens into the words of e that are wider than e: level 1 at the seams, 2 everywhere. */
function divide(e,level){const c=getComputedStyle(e),room=(e.clientWidth||e.parentElement.clientWidth)-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight),w=document.createTreeWalker(e,4),N=[];let n;while(n=w.nextNode())N.push(n);
 for(const n of N){if(!/[\p{L}\u00ad]{9}/u.test(n.data))continue;let out='',at=0;for(const m of n.data.matchAll(/[\p{L}\u00ad]{9,}/gu)){const k=noShy(m[0]),l=trenn(k),r=document.createRange();r.setStart(n,m.index);r.setEnd(n,m.index+m[0].length);
   out+=n.data.slice(at,m.index);at=m.index+m[0].length;if(!l||m[0]==k&&r.getBoundingClientRect().width<=room){out+=m[0];continue}
   const marks=level<2&&l.includes('=')?/=/:/[-=]/;let i=0;for(const ch of l)if(ch=='-'||ch=='=')out+=marks.test(ch)?SHY:'';else out+=k[i++]}
  if(at)n.data=out+n.data.slice(at)}}
const FIT='.ph>b,.tile,.line,.big1,.ask1,.reveal>b,.reveal p,.cr b,.set:not(.play) b,.row>div,.say p,.say small,.board,.slip,.led,.bub,.bin,table,h2,h3,.idc b,.idc p,.field,.btn,.gast,.pt,.tform,.mean,.song p,.note p,summary,.town b,.cback,.shots,.stock small,.whos small,.rota th,.rota td,.tok,.loose,.tabs button,.loc b,.loc p,.stamp b',SMALLEST=.6;
const inner=e=>{const b=e.getBoundingClientRect(),c=getComputedStyle(e);return b.right-parseFloat(c.paddingRight)-parseFloat(c.borderRightWidth)};
const inkWide=e=>{const r=document.createRange(),c=getComputedStyle(e);r.selectNodeContents(e);return r.getBoundingClientRect().width>e.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)+1};
const tooWide=e=>e.matches('.tile:not(.stock *)')&&inkWide(e)||e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!='inline'||e.getBoundingClientRect().right>inner(e.parentElement)+1;
/* No comma, full stop or „…“ stands alone at the start of a line: it stays with the gap or the word before it. */
function glue(root){for(const e of root.querySelectorAll('.blank')){if(e.closest('.nb'))continue;const p=e.closest('p,.line,.bub,.tile,h2,h3')||e.parentElement,w=document.createTreeWalker(p,4);let n;while(n=w.nextNode())if(n.length&&!e.contains(n)&&e.compareDocumentPosition(n)&4)break;const m=n&&/^\s?[.,!?:;”“)»]+/.exec(n.data);if(!m)continue;
  const s=document.createElement('span');s.className='nb';n.data=n.data.slice(m[0].length);e.replaceWith(s);s.append(e,m[0].trim())}
 const w=document.createTreeWalker(root,4);let n;while(n=w.nextNode())if(n.data.includes(' …'))n.data=n.data.replace(/ …/g,'\u00a0…')}
function fit(root){if(!root.offsetWidth)return;glue(root);const E=[...root.querySelectorAll(FIT)].filter(e=>e.offsetWidth);
 for(const e of E){e.classList.remove('split','cuts');e.classList.add('whole');e.style.fontSize=''}
 const sets=new Map();for(const e of E){const k=e.matches('.tabs button')?e.parentElement:e.matches('.tile,.set:not(.play) b,.bin,.stock small,.whos small')?e.closest('.rows,.sets')||e:e.matches('.reveal>b')?root:e;sets.has(k)?sets.get(k).push(e):sets.set(k,[e])}
 for(const g of sets.values()){let wide=g.filter(tooWide);if(!wide.length)continue;const S=g.map(e=>parseFloat(getComputedStyle(e).fontSize));
  /* Some phones scale what is set here once more, so read back what a size becomes. */
  g[0].style.fontSize=S[0]+'px';const z=S[0]/parseFloat(getComputedStyle(g[0]).fontSize);
  const size=k=>{g.forEach((e,i)=>e.style.fontSize=S[i]*k*z+'px');wide=wide.filter(tooWide)},shrink=(k,to)=>{for(;wide.length&&k>=to;k-=.06)size(k)};
  shrink(.94,wide.some(longOne)?.85:.68);if(!wide.length)continue;
  const long=wide;for(const level of [1,2]){for(const e of long){e.classList.replace('whole','cuts');divide(e,level)}g.forEach((e,i)=>e.style.fontSize=S[i]*z+'px');wide=g.filter(tooWide);if(wide.every(e=>!long.includes(e)))break}
  shrink(.94,S[0]>30?.4:SMALLEST);
  for(const e of wide){e.classList.remove('whole','cuts');e.classList.add('split')}}}
/* When a page with a next button (or answers marked 'all', to be seen together) is too tall for the screen, its text and emoji get smaller step by step. The drawing keeps its size;
   under a large one there is only room for the word, not for its example.
   A question with a few answers shrinks less; when a long text still pushes them off the screen, the page opens at its end, as the text was shown before. */
const LOWER=['low','lower','least'];
let endOf=null;
function fitBody(){const b=$('body'),n=b.querySelectorAll('[data-i]').length,all=b.querySelector('[data-next],.all'),few=!all&&n>1&&n<7&&b.querySelector('.rows');b.classList.remove(...LOWER);fit(b);if(!b.offsetWidth||!all&&!few)return;
 const high=()=>b.scrollHeight>b.clientHeight+1;for(const c of few?LOWER.slice(0,2):LOWER){if(!high())return;b.classList.add(c);fit(b)}
 if(few&&!b.querySelector('.fc')&&high()&&endOf!=few){endOf=few;b.scrollTop=1e5}}
const FITS={body:fitBody,sheet:()=>fit($('sheet')),pop:()=>fit($('pop')),task:()=>fit($('task'))};
for(const id in FITS)new MutationObserver(FITS[id]).observe($(id),{childList:true,subtree:true});addEventListener('resize',()=>{for(const id in FITS)FITS[id]()});

/* ---------- status bar, sheets, scenes ---------- */
function toast(s){const e=document.createElement('div');e.className='toast';e.innerHTML=s;$('toasts').append(e);setTimeout(()=>e.remove(),3600)}
let hudKey='';
function hud(){const p=prog(),r=G.req,k=[G.stage,p.n,p.part,G.food|0,G.energy|0,G.mood|0,r&&r.de+(r.bad>1),G.mute].join();if(k==hudKey)return;hudKey=k;
 $('clock').innerHTML=`<b class="face">${stage().pic}</b><div class="grow">${qde(stage().de)}<i role="img" aria-label="${t('%1 of %2 words',p.n,p.all)}"><u style="width:${p.part*100}%"></u></i></div>`;
 $('needs').innerHTML=[['food',G.food,t('Food')],['bolt',G.energy,t('Energy')],['heart',G.mood,t('Mood')]].map(([i,v,n])=>`<div class="need ${v<25?'low':''}" role="img" aria-label="${n} ${v|0}/100">${I[i]}<i><u style="width:${v}%"></u></i></div>`).join('');
 $('task').hidden=!r;if(r)$('task').innerHTML=`${WHO[r.who]?`<small>${esc(WHO[r.who])}</small>`:''}${r.ear&&!G.mute&&!(r.bad>1)?`<div class="hears"><button class="ic" data-say="${esc(r.de)}" aria-label="${t('Listen')}">${I.spk}</button><div class="sbar"><button class="en" data-en="${esc(r.de)}">DE</button><button class="en" data-en="${esc(t(r.en))}">EN</button></div></div>`:`<div>${de(r.de)}</div>${enBtn(r.en,r.de)}`}`}
const need=(k,v)=>{G[k]=clamp(G[k]+v,0,100)};
function spend(e){G.energy=clamp(G.energy-e,0,100);G.food=clamp(G.food-e*.9,0,100);G.t=480+(100-G.energy)*6.6}

let sheetDone=null,sheetUp=null;
function sheet(h,cls=''){closeAll();paused++;path=[];arrive=null;$('sheet').className='on '+cls;$('sheet').innerHTML=`<button class="ic close" data-close aria-label="${t('Close')}">${I.x}</button>${h}`;$('sheet').scrollTop=0;hist();return new Promise(r=>{sheetDone=r})}
function closeSheet(){if(!$('sheet').classList.contains('on'))return;$('sheet').className='';paused=Math.max(0,paused-1);const d=sheetDone;sheetDone=null;sheetUp=null;inBook=false;quiet=false;hud();save();d&&d();if(!G.req)planSoon()}
function closeAll(){closeWord();closeSheet()}

/* A place: a picture, someone speaking and answers to choose from. Words can be looked up everywhere. */
const LEFT=Symbol('left');let askRes=null,curArt=null,goOut=false,closed=false;
/* true when the scene ran to its end, false when the player left early */
/* One scene at a time: a second one, from a double tap or a timer, does not start. After an error the street goes on. */
let inScene=false;
async function scene(fn){if(inScene)return false;inScene=true;goOut=closed=false;closeAll();paused++;path=[];arrive=null;$('scene').className='on full';hist();$('body').innerHTML='';setJob();let whole=true,wrong;try{await fn()}catch(e){whole=false;if(e!==LEFT)wrong=e}inScene=false;
 $('scene').className='';hush();askRes=null;paused=Math.max(0,paused-1);last=performance.now();closeWord();save();hud();if(wrong)throw wrong;return whole}
function art(...a){curArt=a;paintArt()}
function talk(who,s,en){const n=WHO[who];return `<div class="say">${n?`<small>${esc(n)}</small>`:''}<p>${de(s)}</p>${en?enBtn(en,s):''}</div>`}
/* Left while nothing was asked: out at the next step. */
const quit=()=>{if(goOut){goOut=false;throw LEFT}};
/* What to do in a game, <h3 class="job"> at the start of what is asked, stands large inside the picture, where there is room: low over a person,
   at the top over things. Without a picture it stays above the answers. */
function setJob(top=''){const j=$('job'),m=!$('scene').classList.contains('noart')&&/^<h3 class="job">(.*?)<\/h3>/.exec(top);j.hidden=!m;j.innerHTML=m?`<p>${m[1]}</p>`:'';j.className=/^(pet|domino|heim|phone)$/.test(curArt?.[0])?'high':'';return m?top.slice(m[0].length):top}
/* rows: [html, value, 'tile' or nothing]. Resolves with the value. */
let lastRows=[],testing=false;   // the level check asks for words on purpose that may be new
/* Answers hold only words that were seen before: new ones are shown first, with what they mean. */
const meet=L=>{for(const k of L){G.seen[k]=2;met(k)}return L.length?tell(`<h2 class="mid">${t('New words')}</h2>${wordList(L)}`,t('Next')):Promise.resolve()};
/* What is about to be asked, shown first if it never was. */
async function zeig(...L){const N=testing?[]:[...new Set(L)].filter(k=>DICT[k]&&!taught(k)&&mean(k)!=k);for(let i=0;i<N.length;i+=8)await meet(N.slice(i,i+8))}
const zeigText=s=>zeig(...parseDe(s).map(x=>x.w).filter(Boolean));
/* Not known: said instead of guessed. It counts like a wrong answer, and the right one is shown. ask() resolves with undefined, or write() with ''. */
let nixed=false;const nixBtn=()=>`<button class="btn nix" data-nix>${t("I don't know")}</button>`;
function ask(top,rows,o={}){const {bar='',cls='',tail='',leave=true}=o,fresh=testing||o.met?[]:unseenIn(rows);if(fresh.length){const en=enOpen;return meet(fresh).then(()=>{enOpen=en;return ask(top,rows,{...o,met:1})})}
 if(leave=='end')goOut=false;else quit();nixed=false;lastRows=rows;VOICE.after=0;VOICE.asked=performance.now();if(!$('type').hidden){$('type').hidden=true;roomForKeys()}$('leave').hidden=!leave;$('body').innerHTML=setJob(top)+`<div class="rows ${cls}">`+rows.map((r,i)=>r[2]=='tile'?`${r[3]||''}<button class="tile" data-i="${i}">${r[0]}</button>`:`<div class="row"><div>${r[0]}</div><button class="go" data-i="${i}" aria-label="${t('Choose')}">${I.go}</button></div>`).join('')+`${tail}</div>`+bar+(o.nix?nixBtn():'');$('body').scrollTop=o.end?1e5:0;hud();
 return new Promise((res,rej)=>{askRes={rows,pick:i=>res(rows[i][1]),leave:()=>{if(leave!='end')return rej(LEFT);closed=true;res('x')},next:()=>res()}})}
const tell=(top,label=t('OK'),leave=true)=>ask(top,[],{bar:`<button class="btn main wide" data-next>${label}</button>`,leave});
/* A page at the end of something: what was reached counts already, so the cross only closes it ('x').
   closed: the stars for the game need not follow then. */
const tellEnd=(top,label)=>tell(top,label,'end');
function answer(k,v){const a=askRes;if(!a?.[k])return;askRes=null;closeWord();a[k](v)}
$('body').addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(askRes?.tap)return;if(b){b.classList.add('hit');answer('pick',+b.dataset.i)}else if(e.target.closest('[data-nix]')){nixed=true;answer('next')}else if(e.target.closest('[data-next]'))answer('next')});
/* The cross is there all the time. While something moves or is said and nothing is asked, it is kept until the next step. */
$('leave').addEventListener('click',()=>{if(askRes)answer('leave');else if(inScene){goOut=true;hush()}});
/* After a right answer its line is heard, and the scene goes on when it has been said. G.stay: '' a moment more, 'kurz' none, 'tap' until a tap. With the sound off it stays for a moment if something new
   can be read, otherwise it goes on at once. A tap anywhere but on a word, EN or a speaker goes on, as do space, enter and the right arrow. */
/* The right answer after a question (G.sa): said if it was not heard since the question came or in the last half minute, always, or never. After a wrong answer it is said in any case (wrongSay). */
const plainSaid=s=>' '+s.replace(/^[♀♂]/,'').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,' ').trim()+' ';
const heardIt=s=>{const k=plainSaid(s),from=Math.min(VOICE.asked||0,performance.now()-3e4);for(const [h,at] of VOICE.log)if(at>=from&&h.includes(k))return true;return false};
const after=(s,force)=>{VOICE.after=1;VOICE.held=null;if(!s)return;if(!force&&(G.sa=='nie'||!G.sa&&heardIt(s))){VOICE.held=s;return}window.HEARD?.(s);if(!PACE||G.mute)return;VOICE.soon=1;setTimeout(()=>{if(!VOICE.soon)return;VOICE.soon=0;speak(s)},150)};
const wrongSay=()=>{if(VOICE.held)after(VOICE.held,true)};
const stay=(least=0)=>PACE<.1?Promise.resolve():new Promise((res,rej)=>{quit();const tap=G.stay=='tap';let left=Math.max(least,G.stay=='kurz'?350:800)*PACE,more=0;if(tap)$('body').insertAdjacentHTML('beforeend',`<button class="btn main wide stay" data-next>${t('Next')}</button>`);const end=f=>v=>{clearInterval(id);askRes=null;f(v)},go=end(res),
 id=setInterval(()=>{if(tap||$('pop').classList.contains('on'))return;if((VOICE.soon||VOICE.on)&&VOICE.after&&more++<300){left=Math.max(left,250*PACE);return}if((left-=50)<=0)go()},50);
 askRes={rows:[],pick:go,next:go,write:go,hold:()=>{VOICE.after=1;more=0;left=Math.max(left,1500*PACE)},tap:performance.now()+250,leave:()=>end(rej)(LEFT)}});
$('scene').addEventListener('click',e=>{if(askRes?.tap<performance.now()&&!e.target.closest('.en,.ic,.z,.ohr,#leave')){hush();answer('next')}});
addEventListener('keydown',e=>{if(!/^(Enter| |ArrowRight)$/.test(e.key)||e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey||!$('scene').classList.contains('on')||$('pop').classList.contains('on')||$('sheet').classList.contains('on'))return;
 const b=askRes&&!askRes.rows.length&&$('type').hidden&&$('body').querySelector('[data-next]');if(askRes?.tap){if(askRes.tap>performance.now())return;hush();answer('next')}else if(b)b.click();else return;e.preventDefault();e.stopImmediatePropagation()},true);
/* The line that belongs to a right answer: the answer itself, or what was asked about if the answer is a picture, a number or English. */
function lineSaid(){const ok=s=>s&&s.length<170&&!s.includes('…')&&/\p{L}{2}/u.test(s)?s:'',q=e=>e.querySelector('.blank:not(.right)')?'':ok(noShy(e.innerText).replace(/\s+/g,' ').trim());const hit=document.querySelector('#body .hit')?.closest('.row,.tile');for(const e of hit?.querySelectorAll('.de')||[])if(q(e))return q(e);
 return [...document.querySelectorAll('#body .say p,#body .line .de,#body .board .de,#body .slip p')].map(q).filter(Boolean).at(-1)||document.querySelector('#body .earbar [data-say]')?.dataset.say||''}
/* The gap shows the right answer. */
function fillIn(L){const E=[...document.querySelectorAll('#body .blank:not(.right)')];if(!E.length||E.length>L.length)return 0;E.forEach((e,i)=>{e.textContent=i==E.length-1?L.slice(i).join(' '):L[i];e.classList.add('live','right')});return 1}
/* A picture to tap: hit(x,y,W,H) gives the name of what is there. */
let artHit=null;
/* o.end: a last touch after all the work is done. It has a button to go on without it, and the cross does the same, so nothing is lost. */
function askArt(top,hit,o={}){ask(top,[],o.end?{bar:`<button class="btn main wide" data-next>${o.end}</button>`}:{});return new Promise((res,rej)=>{const end=f=>v=>{artHit=null;f(v)};askRes={rows:[],pick(){},next(){if(o.end)end(res)(null);else askRes=this},leave:()=>o.end?end(res)(null):end(rej)(LEFT)};artHit={hit,res:k=>{askRes=null;closeWord();end(res)(k)}};handIn()})}
const ac=$('art'),A=ac.getContext('2d');
/* Pictures are tapped: whoever drags has chosen where the finger went down. A tap beside everything shows what can be tapped. */
let artGo=null;const artXY=(x,y)=>{const r=ac.getBoundingClientRect();return [x-r.left,y-r.top,r.width,r.height]},artAt=(...a)=>{const k=artHit.hit(...a);return k||k===0?k:null},artPick=(x,y)=>{const k=artAt(...artXY(x,y));if(k==null)showTaps();else artHit.res(k)};
ac.addEventListener('pointerdown',e=>{artGo=artHit&&curArt?.[0]!='schatten'?{x:e.clientX,y:e.clientY,h:artHit,far:false}:null;if(artGo)try{ac.setPointerCapture(e.pointerId)}catch(_){}});
ac.addEventListener('pointermove',e=>{if(artGo&&Math.hypot(e.clientX-artGo.x,e.clientY-artGo.y)>24)artGo.far=true});
ac.addEventListener('pointerup',()=>{const g=artGo;if(g?.far&&g.h==artHit){artGo={gone:true};artPick(g.x,g.y)}});
ac.addEventListener('pointercancel',()=>artGo=null);
ac.addEventListener('click',e=>{const g=artGo;artGo=null;if(artHit&&!g?.gone)artPick(e.clientX,e.clientY)});
/* Every place that answers a tap, found by trying: the middle of each. */
function tapSpots(){if(!artHit)return [];const [,,W1,H]=artXY(0,0),st=10,nx=Math.ceil(W1/st),ny=Math.ceil(H/st),K=Array.from({length:nx*ny},(_,i)=>artAt((i%nx+.5)*st,((i/nx|0)+.5)*st,W1,H)),seen=new Set(),out=[];
 for(let i=0;i<K.length;i++){if(K[i]==null||seen.has(i))continue;const L=[i];seen.add(i);for(let j=0;j<L.length;j++){const c=L[j],x=c%nx;for(const d of [c-nx,c+nx,x?c-1:-1,x<nx-1?c+1:-1])if(d>=0&&d<K.length&&K[d]===K[i]&&!seen.has(d)){seen.add(d);L.push(d)}}
  if(L.length<4)continue;const mx=L.reduce((s,c)=>s+c%nx,0)/L.length,my=L.reduce((s,c)=>s+(c/nx|0),0)/L.length,far=c=>Math.hypot(c%nx-mx,(c/nx|0)-my),b=L.reduce((a,c)=>far(c)<far(a)?c:a);out.push([(b%nx+.5)*st,((b/nx|0)+.5)*st])}return out}
function showTaps(){$('scene').querySelector('.taps')?.remove();const L=tapSpots();if(!L.length)return;const r=ac.getBoundingClientRect(),d=document.createElement('div');d.className='taps';d.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;d.innerHTML=L.map(([x,y])=>`<i style="left:${x}px;top:${y}px"></i>`).join('');$('scene').append(d);setTimeout(()=>d.remove(),1800)}
/* Whoever does nothing for a while, counted from the last tap or the end of the voice, sees a hand tap. It visits several places, so that it does
   not say which one is right. Eight seconds, and more the longer the text. */
let handT=0,handAt=0;const noHand=()=>$('scene').querySelector('.hand')?.remove();addEventListener('pointerdown',()=>{handAt=performance.now();noHand()},true);
function handIn(){clearInterval(handT);noHand();if(!PACE)return;const me=artHit,n=[...$('body').querySelectorAll('.de')].reduce((a,e)=>a+e.textContent.length,0),ms=window.HAND??Math.min(30,8+n*.15)*1000;handAt=performance.now();
 handT=setInterval(()=>{if(artHit!==me){clearInterval(handT);noHand();return}const now=performance.now();if($('pop').classList.contains('on')||document.hidden||VOICE.on||VOICE.soon){handAt=Math.max(handAt,now);return}if(now-handAt<ms)return;
  const r=ac.getBoundingClientRect(),L=tapSpots(),P=(L.length>4?shuffle(L).slice(0,4):L).map(([x,y])=>[x+r.left,y+r.top]);if(!P.length)return;handAt=now+P.length*1100;showHand(P)},250)}
function showHand(P){noHand();const h=document.createElement('div');h.className='hand';h.textContent='👆';$('scene').append(h);const n=P.length,at=([x,y],s)=>`translate(${x-22}px,${y-4}px) scale(${s})`,K=P.flatMap((p,i)=>[[.45,1.1],[.6,.82],[.75,1.1]].map(([d,s])=>({transform:at(p,s),opacity:1,offset:(i+d)/n})));
 h.animate([{transform:at(P[0],1.1),opacity:0,offset:0},...K,{transform:at(P[n-1],1.1),opacity:0,offset:1}],{duration:n*1100,easing:'ease-in-out'}).onfinish=()=>h.remove()}
/* Names written into a picture belong to their place too: [place, x, y, width, height], set down as the picture is drawn. */
let NAMES=[];
const nearest=(pts,x,y,r)=>{const n=NAMES.find(n=>x>=n[1]&&x<=n[1]+n[3]&&y>=n[2]&&y<=n[2]+n[4]&&pts.some(p=>p[0]==n[0]));if(n)return n[0];let b=null,d=r;for(const p of pts){const e=Math.hypot(p[1]-x,p[2]-y);if(e<d){d=e;b=p[0]}}return b};

/* Android back closes the word, then the panel, then leaves the place. */
/* The back button closes what is on top: a card, then the one under it, a panel, a game. Each has a history entry of its own, made on the tap
   that opens it: Chrome passes over an entry that was left without a tap in between, and would then close the app instead. In a game one entry
   is kept to spare, for pages that cannot be left. What was closed by other means is taken off the history once nothing is open. */
const isOn=k=>$(k).classList.contains('on'),depth=()=>(isOn('pop')?1+trail.length:0)+(isOn('sheet')?1+!!sheetUp:0)+(isOn('scene')?1:0),entries=()=>history.state?.g||0;
let going=0;
function hist(){try{if(!going&&entries()<depth()+isOn('scene'))history.pushState({g:entries()+1},'')}catch(e){}}
function tidyHist(){if(!going&&!depth()&&entries()){going=1;setTimeout(()=>going=0,800);history.go(-entries())}}
{let id=0;const later=()=>{clearTimeout(id);id=setTimeout(tidyHist,300)};for(const k of ['pop','sheet','scene'])new MutationObserver(later).observe($(k),{attributes:true,attributeFilter:['class']});later();
 addEventListener('click',()=>setTimeout(()=>depth()&&hist()),true)}
addEventListener('popstate',()=>{if(going){going=0;hist();return}if(isOn('pop'))cardUp();else if(isOn('sheet')){if(sheetUp)sheetUp();else closeAll()}else if(isOn('scene')&&!$('leave').hidden)$('leave').click();setTimeout(()=>entries()<depth()&&hist(),100)});

/* Escape closes the word, then the panel. A game is only left with its button. */
addEventListener('keydown',e=>{if(e.key!='Escape'||e.isComposing)return;if($('pop').classList.contains('on'))closeWord();else if($('sheet').querySelector('.close')?.offsetWidth){if(sheetUp)sheetUp();else closeAll()}else return;e.preventDefault()});

/* ---------- scene pictures ---------- */
function bust(c,x,y,s,L){c.save();c.translate(x,y);c.scale(s,s);c.fillStyle=L.top;c.beginPath();c.moveTo(-46,60);c.quadraticCurveTo(-44,18,-14,14);c.lineTo(14,14);c.quadraticCurveTo(44,18,46,60);c.fill();if(L.apron){c.fillStyle=L.apron;c.beginPath();c.moveTo(-20,60);c.lineTo(-15,26);c.lineTo(15,26);c.lineTo(20,60);c.fill()}
 c.fillStyle=L.skin;c.fillRect(-9,2,18,18);c.fillStyle='rgba(120,60,30,.18)';c.fillRect(-9,8,18,6);if(L.lang){c.fillStyle=L.hair;c.beginPath();c.roundRect(-33,-34,66,58,18);c.fill();c.fillStyle=L.skin;c.fillRect(-9,2,18,18)}if(L.bun){c.fillStyle=L.hair;c.beginPath();c.arc(-2,-52,12,0,7);c.fill()}c.fillStyle=L.skin;c.beginPath();c.ellipse(0,-16,25,27,0,0,7);c.fill();c.beginPath();c.arc(-25,-13,5,0,7);c.arc(25,-13,5,0,7);c.fill();
 c.fillStyle=L.hair;c.beginPath();c.moveTo(-27,-12);c.quadraticCurveTo(-32,-48,0,-48);c.quadraticCurveTo(32,-48,27,-12);c.quadraticCurveTo(22,-30,8,-32);c.quadraticCurveTo(-14,-30,-22,-24);c.fill();if(L.cap){c.fillStyle=L.cap;c.beginPath();c.moveTo(-28,-28);c.quadraticCurveTo(-26,-58,0,-56);c.quadraticCurveTo(26,-58,28,-28);c.fill();c.fillStyle='rgba(0,0,0,.12)';c.fillRect(-28,-32,56,5)}
 c.fillStyle='#2a1d18';c.beginPath();c.ellipse(-9,-13,2.6,3.6,0,0,7);c.ellipse(9,-13,2.6,3.6,0,0,7);c.fill();c.strokeStyle='#8c4a35';c.lineWidth=2.2;c.lineCap='round';c.beginPath();c.arc(0,-5,8,.35,Math.PI-.35);c.stroke();c.fillStyle='rgba(225,95,75,.28)';c.beginPath();c.arc(-16,-5,5,0,7);c.arc(16,-5,5,0,7);c.fill();dressUp(c,L);c.restore()}
const big=(c,e,x,y,s)=>{c.font=`${s}px sans-serif`;c.textAlign='center';c.textBaseline='alphabetic';c.fillStyle='#000';c.fillText(e,x,y)};
const GCOL={get der(){return G.cb?'#0f5fb8':'#1b62b5'},get die(){return G.cb?'#b04a00':'#c0302a'},get das(){return G.cb?'#5a4a42':'#1f7a43'},'':'#5b6f86'};
/* Right and wrong in a drawing. */
const OKC=ok=>G.cb?ok?'#0f5fb8':'#b04a00':ok?'#1f7a43':'#c0302a';
const ARTS={
 out(c,W,H,e){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#86c3da');g.addColorStop(1,'#dcefe6');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#a9cbb9';c.beginPath();c.moveTo(0,H-46);c.lineTo(W*.18,H-96);c.lineTo(W*.36,H-54);c.lineTo(W*.60,H-112);c.lineTo(W*.86,H-52);c.lineTo(W,H-80);c.lineTo(W,H);c.lineTo(0,H);c.fill();c.fillStyle='#6fa25a';c.beginPath();c.ellipse(W*.25,H,W*.5,50,0,0,7);c.fill();c.fillStyle='#85b86a';c.beginPath();c.ellipse(W*.8,H+6,W*.5,54,0,0,7);c.fill();if(e)[].concat(e).forEach((s,i)=>big(c,s,W*[.84,.14,.68,.3][i],H-18,i?44:62))},
 room(c,W,H,{w='#f0dfc0',f='#b98552',e=[]}={}){c.fillStyle=w;c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.04)';for(let i=0;i*32<W;i+=2)c.fillRect(i*32,0,32,H);c.fillStyle=f;c.fillRect(0,H-26,W,26);e.forEach((s,i)=>big(c,s,W*[.13,.87,.30,.70][i],i<2?H-20:H*.42,i<2?48:38))},
 night(c,W,H){c.fillStyle='#26304f';c.fillRect(0,0,W,H);c.fillStyle='#ffe9a0';c.beginPath();c.arc(W*.78,54,26,0,7);c.fill();c.fillStyle='#26304f';c.beginPath();c.arc(W*.78-11,47,22,0,7);c.fill();c.fillStyle='#fff';for(let i=0;i<26;i++)c.fillRect((i*83+17)%W,(i*47+9)%(H*.7),2,2);rr(c,W*.12,H-64,W*.76,64,12,'#5f97b6');rr(c,W*.16,H-86,96,40,14,'#fff');c.save();c.translate(W*.16+46,H-70);c.scale(1.200,1.200);const L=myLook();c.fillStyle=L.skin;c.beginPath();c.arc(0,0,19,0,7);c.fill();c.fillStyle=L.hair;c.beginPath();c.arc(0,-3,20,Math.PI,0);c.fill();c.strokeStyle='#2a1d18';c.lineWidth=2;c.beginPath();c.arc(-7,3,4,.2,2.900);c.arc(7,3,4,.2,2.900);c.stroke();c.restore()},
 phone(c,W,H){c.fillStyle='#38617a';c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.12)';for(let i=0;i<14;i++){c.beginPath();c.arc((i*67)%W,(i*41)%H,8+i%4*7,0,7);c.fill()}rr(c,W/2-46,18,92,H+30,14,'#20262b');rr(c,W/2-39,28,78,H,6,'#f4f1ea');for(let i=0;i<4;i++)rr(c,i%2?W/2-8:W/2-32,42+i*26,40,18,8,i%2?'#ffe27a':'#fff')},
 /* Dominoes on the table, the newest at the right with room for the next. */
 domino(c,W,H,L=[]){c.fillStyle='#8a5d31';c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<H;i+=26)c.fillRect(0,i,W,13);const h=52,y=H-h-14,a=54,b=112;let x=W-66;
  c.setLineDash([6,5]);c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=2;c.beginPath();c.roundRect(x+3,y,a,h,8);c.stroke();c.setLineDash([]);
  for(const d of [...L].reverse()){const w=d.a?a+b:b;x-=w;if(x<-w)break;rr(c,x+1,y+2,w-3,h,8,'rgba(0,0,0,.3)');rr(c,x,y,w-3,h,8,'#fffdf6');if(d.a){txt(c,d.a,x+a/2,y+h/2,20,GCOL[d.g]);c.fillStyle='#d8d2c2';c.fillRect(x+a-1,y+7,2,h-14)}
   const m=x+w-3-b/2,pre=d.q.f[0],s=d.q.k;let z=17;c.font=`700 ${z}px ${FN}`;while(z>9&&c.measureText(s).width>b-16)c.font=`700 ${--z}px ${FN}`;if(pre)txt(c,pre+' …',m,y+13,11,'#66625a');txt(c,s,m,y+(pre?33:h/2),z,'#1d1d1b')}},
 /* A train of nouns; the last one coupled on is the engine and has the colour of its gender. */
 wagons(c,W,H,L=[]){ARTS.out(c,W,H);const y=H-26;c.fillStyle='#6d5b46';c.fillRect(0,y+13,W,20);c.fillStyle='#9aa0a4';c.fillRect(0,y+10,W,4);c.font=`700 19px ${FN}`;const J=16,ws=L.map(d=>Math.max(54,c.measureText(d.x).width+24)),all=ws.reduce((a,b)=>a+b,0)+J*(L.length-1)+26,s=Math.min(1.15,(W-20)/all);let x=0;c.save();c.translate((W-all*s)/2,y+10);c.scale(s,s);
  L.forEach((d,i)=>{const w=ws[i],e=i==L.length-1&&i,k=e?GCOL[d.g]:['#7a8b99','#8f7d6a'][i%2];rr(c,x,-54,w,42,7,k);for(const q of [x+13,x+w-13]){c.fillStyle='#2a2d30';c.beginPath();c.arc(q,-8,8,0,7);c.fill();c.fillStyle='#b9bec2';c.beginPath();c.arc(q,-8,3,0,7);c.fill()}
   if(e){rr(c,x+w-2,-40,22,28,6,k);rr(c,x+w+2,-58,10,20,3,'#2a2d30');rr(c,x+6,-64,30,12,4,k);c.fillStyle='rgba(255,255,255,.75)';for(const [a,b,r] of [[8,-68,7],[-4,-78,9],[-20,-86,11]]){c.beginPath();c.arc(x+w+a,b,r,0,7);c.fill()}}
   txt(c,d.x,x+w/2,-33,19,'#fff');x+=w;if(i<L.length-1){c.fillStyle='#2a2d30';c.fillRect(x,-18,J,4);if(d.j){rr(c,x-2,-40,J+4,20,5,'#ffcc00');txt(c,d.j,x+J/2,-30,15,'#1d1d1b')}x+=J}});c.restore()},
 cards(c,W,H,n=0){c.fillStyle='#2f6b4f';c.fillRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.05)';for(let i=0;i<W;i+=22)c.fillRect(i,0,11,H);const S=[['♣','#1d1d1b'],['♠','#1d1d1b'],['♥','#d0342c'],['♦','#d0342c']];for(let i=0;i<8;i++){c.save();c.translate(W/2+(i-3.500)*Math.min(38,W/10),H*.62+Math.abs(i-3.500)*5);c.rotate((i-3.500)*.07);rr(c,-24,-38,48,76,6,i<n?'#fffdf6':'#c9553f');if(i<n)txt(c,S[i%4][0],0,2,34,S[i%4][1]);else{c.strokeStyle='#f2c6b8';c.lineWidth=2;c.strokeRect(-18,-32,36,64)}c.restore()}},
 blocks(c,W,H,n=0){ARTS.room(c,W,H,{e:['🧸']});const K=['#e2574c','#f2b632','#4f86c6','#7dbb42','#b8478a','#f08a3c','#2f9e8f','#c98f55'],s=Math.min(24,(H-40)/8);c.save();c.translate(W*.34,H-10);c.scale(2,2);person(c,0,0,LOOKS.baby,{dir:1});c.restore();for(let i=0;i<n;i++)rr(c,W*.62+((i*7)%5-2)*2,H-26-(i+1)*s,s*2.300,s-1,3,K[i%8])},
 /* The sign at the edge of a town: the stage that ends is crossed out, the next one is ahead. */
 town(c,W,H){ARTS.out(c,W,H);c.fillStyle='#8d9296';c.beginPath();c.moveTo(W*.1,H);c.lineTo(W*.46,H-52);c.lineTo(W*.54,H-52);c.lineTo(W*.9,H);c.fill();c.fillStyle='#fff';for(let i=0;i<3;i++)c.fillRect(W/2-2,H-12-i*17,4,9-i*2);c.save();c.translate(W/2,H-10);c.scale(1.700,1.700);person(c,0,0,myLook(),{dir:1,back:1});c.restore()}};
function paintArt(){if(!curArt)return;const d=Math.min(devicePixelRatio||1,3),W=ac.clientWidth,H=ac.clientHeight;if(!W)return;const w1=Math.round(W*d),h1=Math.round(H*d);if(ac.width!=w1||ac.height!=h1){ac.width=w1;ac.height=h1}A.setTransform(d,0,0,d,0,0);const [p,w,x]=curArt;ARTS[p](A,W,H,x);if(w&&lookOf(w))bust(A,W/2,H-64,1.250,lookOf(w))}
addEventListener('resize',paintArt);
const townSign=(a,crossed)=>`<div class="town ${crossed?'gone':''}"><b class="de">${esc(a)}</b></div>`;
