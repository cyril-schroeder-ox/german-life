/* ---------- everyday expressions and sayings ----------
   Two a day are met at most: what is said, what it really means, when. Then it comes back like a word, in turn as its meaning, with a gap and from a
   situation. What helps when nothing was understood comes first and more often, and can be used whenever somebody speaks.
   State: G.sp {sentence:{lv,due,n}}. */
const WD=[...DATA.wendung,...DATA.derb].map(w=>({...w,k:w.L[0].replace(/[[\]]/g,'')})),wdAll=()=>WD.filter(w=>w.g!='c'||G.derb),wdMet=()=>wdAll().filter(w=>G.sp[w.k]),wd=w=>G.sp[w.k]=G.sp[w.k]||{lv:0,due:0,n:0};
const dueWendung=()=>wdMet().map(w=>{const s=G.sp[w.k];return [(s.due||0)-(w.g=='h'?IVL[s.lv||0]/2:0)>Date.now()?0:(w.g=='h'?2:1)*(1+Math.random()),w]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
/* The next one to meet: help first, then this stage, then what was left behind; two on each day of the life and six on a real day. */
function nextWendung(all){if(!all&&(G.spD==G.d&&G.spN>1||G.spR?.d==dkey(0)&&G.spR.n>5))return;const now=ORDER.indexOf(G.stage);return wdAll().filter(w=>!G.sp[w.k]&&ORDER.indexOf(w.s)<=now).map((w,i)=>[(w.g=='h'&&ORDER.indexOf(w.s)<3?100:w.g=='c'&&G.d%2?50:0)+(w.g=='h'?-1:1)*ORDER.indexOf(w.s)*2-i/200,w]).sort((a,b)=>b[0]-a[0])[0]?.[1]}
const wdCard=w=>`<div class="note"><h2>${de(w.k)}</h2><div class="sbar">${sayBtn(w.k)}<span class="ens">${esc(t(w.L[1]))}</span></div><p>${rich(w.info)}</p>${w.g=='c'?derbInfo(w):''}</div>`;
/* Two others that would not fit as well: another group, and comfort is never offered beside a saying. */
const wdOther=(w,L)=>{if(REP?.o.w)return REP.o.w.map(k=>WD.find(x=>x.k==k)).filter(Boolean);const O=wdOther1(w,L);if(REP)REP.o.w=O.map(x=>x.k);return O};
const wdOther1=(w,L)=>{const got=new Set([w.g]);return shuffle(L).filter(x=>x!=w&&!got.has(x.g)&&!(w.g+x.g=='gw'||w.g+x.g=='wg')&&got.add(x.g)).slice(0,2)};
const WDASK=[
 async w=>pick(EN(w.k,'').replace(/<span class="ens"><\/span>|<div class="sbar">.*?<\/div>/g,''),w.L[1],w.x,{html:s=>esc(t(s)),cls:'opts',text:w.k,say:w.k,why:wdCard(w)}),
 async(w,s)=>luecke([...w.L,w.info],{hand:s.n>3&&w.L[2][0].length>2,title:`<p class="mid">${de(w.sit)}</p>`}),
 async w=>{const L=wdOther(w,wdMet().filter(x=>x.g!='c'));return L.length<2?WDASK[0](w):pick(EN(w.sit,w.sen)+`<div class="ask1">${de(W('Was passt?'))}</div>`,w.k,L.map(x=>x.k),{html:plain,cls:'opts',text:w.k,say:w.k,why:wdCard(w)})}];
async function askWendung(w){const s=wd(w);enOpen='';const ok=await (w.g=='c'?DERBASK:WDASK)[keep('m',()=>s.n++)%3](w,{n:keep('h',()=>s.n-1)});if(!ok)setLv(s,0);else if(isDue(s))setLv(s,(s.lv||0)+1);save();return ok}
async function meetWendung(w){const s=wd(w);G.spN=G.spD==G.d?(G.spN||1)+1:1;G.spD=G.d;G.spR=G.spR?.d==dkey(0)?{d:dkey(0),n:G.spR.n+1}:{d:dkey(0),n:1};enOpen='';ANS=null;sayNow(w.k);await tell(wdCard(w)+EN(w.sit,w.sen),t('Next'));await askWendung(w);s.due=Date.now()+IVL[0];save()}
PLAY.wendung=()=>{const L=dueWendung(),M=[...L,...shuffle(wdMet().filter(w=>!L.includes(w)))];return rounds((M.length>4?M:wdAll().filter(w=>w.g!='c')).slice(0,6),askWendung)};
TITLE.wendung=['💬','Wie man so sagt','Expressions and sayings'];
const wendungList=()=>wdMet().length?`<button class="set" data-wd><span>💬</span><b>${t('Expressions and sayings')}</b></button>`:'';
const wendungPage=()=>`<h2>${t('Expressions and sayings')} <span class="pr">${wdMet().filter(w=>w.g!='c').length} / ${DATA.wendung.length}</span></h2>${wdMet().filter(w=>w.g!='c').map(w=>`<div class="say"><p>${de(w.k)}</p>${enBtn(w.L[1],w.k)}</div>`).join('')}<button class="btn main wide" data-p>${t('Practise')}</button>`;
/* While listening: ask for it once more, or more slowly. It costs nothing, just as with people. */
const NOCH=W('Noch einmal, bitte!'),LANGSAM=W('Etwas langsamer, bitte!');
const helf=s=>{const L=[NOCH,LANGSAM].filter(k=>G.sp[k]);return L.length&&!G.mute?`<div class="helf">${L.map(k=>`<button class="de" lang="de" data-helf="${esc(s)}">${esc(k)}</button>`).join('')}</div>`:''};
document.addEventListener('click',async e=>{const b=e.target.closest('[data-helf]');if(!b)return;const k=b.textContent,s=b.dataset.helf,slow=k==LANGSAM?.65:1;for(const x of document.querySelectorAll('.helf .on'))x.classList.remove('on');b.classList.add('on');await speak(k);if(!b.isConnected||!b.classList.contains('on'))return;b.classList.remove('on');s=='*'?playDialog?.(slow):speak(s,slow)});
