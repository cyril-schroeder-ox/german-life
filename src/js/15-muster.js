/* ---------- patterns and small words ----------
   One at a time: a short card and two questions, at most one a day in the life and three on a real day. Then each has its own date like a word
   and comes back as a single question after an ordinary game, never after two in a row, and in the revision. From the third time on it may have to be written.
   The older grammar games join in as soon as they were met. State: G.mu {key:{lv,due,n,i: next sentence,r: the last answers}}. */
const ALT={kein:'kein',mein:'mein',modal:'modal',mich:'mich',wohin:'wohin',sich:'sich',past:'past',aux:'aux',cases:'cases',adjectives:'adjectives',because:'because',imperative:'imperative',polite:'polite'};
const MUSTER=[...DATA.muster,...Object.entries(ALT).map(([k,g])=>{const x=DATA.guide.find(x=>x.k==g);return {k,s:ORDER.find(s=>Object.values(STAGES[s].place).some(p=>p.play.includes(k)))||'teen',typ:'gram',de:x.de,en:x.en,L:DATA.cases[k],alt:g}})],MU=Object.fromEntries(MUSTER.map(m=>[m.k,m]));
const musterMet=m=>!!G.mu[m.k]||m.alt&&!!(G.fun[m.k]||G.taught[m.alt]);
const mu=m=>G.mu[m.k]=G.mu[m.k]||{lv:0,due:0,n:0,i:rnd(m.L.length),r:[]};
const inFocusM=m=>G.focus.includes('m:'+m.k)||G.focus.includes('p:'+m.typ);
const dueMuster=()=>MUSTER.filter(musterMet).map(m=>{const s=G.mu[m.k]||{},f=inFocusM(m),due=(s.due||0)-(f?IVL[s.lv||0]/2:0);return [due>dueBy(s)?0:(f?2:1)*(1+Math.random()),m]}).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).map(x=>x[1]);
async function askMuster(m){const s=mu(m),x=m.L[keep('m',()=>s.i++)%m.L.length],ok=await luecke(x[3]?x:[...x,m.info],{hand:keep('h',()=>s.n>1)&&x[2][0].length>1&&!m.alt&&m.typ!='klein'});s.n++;s.r=[...s.r,ok?1:0].slice(-12);if(!ok)setLv(s,0);else if(isDue(s))setLv(s,(s.lv||0)+1);tallyM(m,ok);save();return ok}
/* The next one to meet: what the player focuses on, then this stage, then what was left behind. */
function nextMuster(){const now=ORDER.indexOf(G.stage);return DATA.muster.filter(m=>!G.mu[m.k]&&ORDER.indexOf(m.s)<=now).map((m,i)=>[(inFocusM(m)?100:0)+ORDER.indexOf(m.s)*2-i/100,m]).sort((a,b)=>b[0]-a[0])[0]?.[1]}
const mark1=s=>s.replace(/^(.*?)\[(.*?)\](.*)$/,(x,a,b,c)=>`${a?de(a):''}<mark>${de(b)}</mark>${de(c)}`);
const musterCard=(m,L)=>`<div class="note"><h2>${plain(m.de)}</h2><h3>${esc(t(m.en))}</h3><p>${rich(m.info)}</p></div>${L.map(x=>`<div class="say"><p>${mark1(x[0])}</p>${enBtn(x[1],x[0].replace(/[[\]]/g,''))}</div>`).join('')}`;
/* What is due besides words: patterns and expressions, n at most, each as something to run. */
const dueMore=n=>dueIds(n).map(([a,k])=>()=>a=='m'?askMuster(MU[k]):a=='g'?askRegional(RG[k]):askWendung(WD.find(w=>w.k==k)));
const dueIds=n=>{const A=dueMuster().map(m=>['m',m.k,{}]),B=dueWendung().map(w=>['w',w.k,{}]),C=dueRegional().map(x=>['g',x.k,{}]).slice(0,2),L=[];while(L.length<n&&(A.length||B.length||C.length)){if(A.length)L.push(A.shift());if(B.length&&L.length<n)L.push(B.shift());if(C.length&&L.length<n)L.push(C.shift())}return L};
async function meetMuster(m){const s=mu(m),L=m.L;enOpen='';ANS=null;await ask(musterCard(m,[L[s.i%L.length],L[(s.i+1)%L.length]]),[],{bar:`<button class="btn main wide" data-next>${t('Next')}</button>`});s.i+=2;G.muD=G.d;G.muR=G.muR?.d==dkey(0)?{d:dkey(0),n:G.muR.n+1}:{d:dkey(0),n:1};for(let i=0;i<2;i++){enOpen='';await askMuster(m)}s.due=Date.now()+IVL[0];save()}
const nachfrage=async()=>{if(G.stage=='baby'||G.muL){G.muL=0;return}const L=dueMore(2);if(!L.length)return;G.muL=1;enOpen='';await any(L)()};
/* After a visit: help first, then the pattern of the day, then an expression, else something that is due; new and due take turns. */
const nachspiel=async()=>{if(G.stage=='baby')return nachfrage();const w=nextWendung(),m=G.muD!=G.d&&!(G.muR?.d==dkey(0)&&G.muR.n>2)&&nextMuster(),go=w?.g=='h'?0:m?1:w&&!G.muL?0:2;if(go<2)G.muL=1;return go==0?meetWendung(w):go==1?meetMuster(m):rgNow()?meetRegional(rgNext()):nachfrage()};
PLAY.muster=k=>rounds([1,2,3,4,5],()=>askMuster(MU[k]));
const musterList=()=>DATA.muster.filter(m=>G.mu[m.k]).map(m=>`<button class="set" data-m="${m.k}"><span>🧩</span><b class="de" lang="de">${esc(m.de)}</b></button>`).join('');
const musterPage=k=>musterCard(MU[k],MU[k].L)+`<button class="btn main wide" data-p>${t('Practise')}</button>`;

/* ---------- focus ----------
   Up to three subjects that come up more often: t:… a topic, w:… a kind of word, p:… a kind of pattern, m:… one pattern. Nothing else is dropped. */
const TOPICS={food:['🍽️','Essen und Trinken','Food and drink'],health:['🩺','Körper und Gesundheit','Body and health'],family:['👪','Familie und Freunde','Family and friends'],home:['🏠','Wohnung und Kleidung','Home and clothes'],school:['🎓','Schule und Studium','School and studying'],work:['💼','Arbeit und Amt','Work and offices'],travel:['🧭','Unterwegs','On the way'],nature:['🌳','Natur und Tiere','Nature and animals'],fun:['🎬','Freizeit','Free time'],feel:['💬','Gefühle und Meinungen','Feelings and opinions'],time:['🕑','Zahlen und Zeit','Numbers and time']},GROUPS={food:"food sweets ice mensa shopping baker menu cooking market cake",health:"body health sick health2 fit",family:"people family friends love looks inlaws wedding baby upbringing",home:"home clothes furniture flat stairs rubbish household laundry tools repair",school:"things subjects study uni learning school",work:"office mail interview project plan gossip money tax post amt after outing",travel:"rail town sights polite help road where car",nature:"animals sky zoo nature garden woods seasons",fun:"sport film match phone play xmas party computer easter",feel:"acts feel adj opinion news vote remember farewell",time:"numbers week colours thentoday"};
const KINDS={verb:['🔧','Verben','Verbs'],noun:['🔵','Nomen','Nouns and der, die, das'],adj:['🎨','Adjektive','Adjectives']},TYPES={klein:['🤏','kleine Wörter','Small words'],praep:['📍','Präpositionen','Prepositions'],binde:['🔗','Bindewörter','Linking words'],gram:['🧩','Grammatik','Grammar']};
const TOPICOF={};for(const s of ORDER)for(const [g,L] of Object.entries(STAGES[s].words))for(const k in TOPICS)if(GROUPS[k].split(' ').includes(g))for(const w of L)TOPICOF[w]=k;
const ADJ=new Set(DATA.adj),keysOf=k=>[...(TOPICOF[k]?['t:'+TOPICOF[k]]:[]),...(DICT[k]?.v?['w:verb']:DICT[k]?.g?['w:noun']:ADJ.has(k)?['w:adj']:[])];
const inFocus=k=>!!G.focus.length&&keysOf(k).some(x=>G.focus.includes(x));
/* Answers right and wrong for each subject; older ones slowly count less. */
const tally1=(k,ok)=>{const x=G.tl[k]=G.tl[k]||[0,0];x[0]=x[0]*.97+1;x[1]=x[1]*.97+(ok?1:0)},tally=(k,ok)=>keysOf(k).forEach(x=>tally1(x,ok)),tallyM=(m,ok)=>{tally1('p:'+m.typ,ok);tally1('m:'+m.k,ok)};
const weak=()=>Object.entries(G.tl).filter(([k,[n,r]])=>n>=7.500&&r/n<.8&&subj(k)&&!G.focus.includes(k)).sort((a,b)=>a[1][1]/a[1][0]-b[1][1]/b[1][0]).slice(0,3).map(x=>x[0]);
const subj=k=>{const [a,b]=[k[0],k.slice(2)];return a=='t'?TOPICS[b]:a=='w'?KINDS[b]:a=='p'?TYPES[b]:MU[b]&&['🧩',MU[b].de]};
function focusSheet(){const chip=k=>{const [p,s,en]=subj(k),on=G.focus.includes(k);return `<button data-f="${k}" aria-pressed="${on}"${!on&&G.focus.length>2?' disabled':''}>${p} ${en?esc(t(en)):`<span class="de" lang="de">${esc(s)}</span>`}</button>`},part=(h,L)=>L.length?`<h3>${h}</h3><div class="foc">${L.map(chip).join('')}</div>`:'';
 const draw=()=>`<h2>${t('Focus')} <span class="pr">${G.focus.length} / 3</span></h2><p class="mute">${t('These come up more often.')}</p>${part(t('Often wrong'),weak())}${part(t('Kinds of word'),[...Object.keys(KINDS).map(k=>'w:'+k),...Object.keys(TYPES).map(k=>'p:'+k)])}${part(t('Topics'),Object.keys(TOPICS).map(k=>'t:'+k))}${part(t('Grammar'),MUSTER.filter(musterMet).map(m=>'m:'+m.k))}`;
 sheet(`<div id="foc">${draw()}</div>`,'tall');$('foc').onclick=e=>{const b=e.target.closest('[data-f]');if(!b)return;const k=b.dataset.f;G.focus=G.focus.includes(k)?G.focus.filter(x=>x!=k):[...G.focus,k].slice(0,3);save();const y=$('sheet').scrollTop;$('foc').innerHTML=draw();$('sheet').scrollTop=y}}
