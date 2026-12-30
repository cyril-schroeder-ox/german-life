/* ---------- stages of life ----------
   Each stage has its own street, words and games. When 85% of its words have been read without help on two days, a life event
   leads to the next one. Time only moves with what the player does. */
const STAGES=Object.fromEntries(DATA.stages.map(s=>[s.k,s])),ORDER=DATA.stages.map(s=>s.k);
const stage=()=>STAGES[G.stage],myLook=()=>({...LOOKS[stage().k],...G.look,wear:G.wear,...(G.stage=='gross'?{hair:'#d8d4ce'}:G.stage=='rente'?{hair:'#b4aca4'}:{})});
/* The family takes after the player. */
const KIN=new Set(['mama','papa','oma','opa','emma','paul','ida','max']),lookOf=k=>KIN.has(k)&&G.look?{...LOOKS[k],...(G.look.skin?{skin:G.look.skin}:{}),...(G.look.hair&&!/^o/.test(k)?{hair:G.look.hair}:{})}:LOOKS[k];
Object.assign(LOOKS,{baby:{baby:1,s:.95,hair:'#6b4a2c',top:'#ffcc00',leg:'#f7f3e8',skin:'#f6cfab'},kind:{s:.82,top:'#ffcc00',leg:'#34506b',skin:'#f3cba8',bag:'#2f7d6d'},teen:{s:.93,top:'#e8694f',leg:'#2d4f7c',skin:'#f3cba8',bag:'#1d1d1b'},student:{top:'#4b8f78',leg:'#33363f',skin:'#f3cba8',bag:'#a5733f'},
 reise:{top:'#3f86c9',leg:'#6b5a44',skin:'#f3cba8',bag:'#d0342c'},job:{top:'#f4f1ea',leg:'#33363f',skin:'#f3cba8',bag:'#5b4a3a'},karriere:{top:'#33405f',leg:'#33363f',skin:'#f3cba8',bag:'#8a5d31'},liebe:{top:'#c9527a',leg:'#33405f',skin:'#f3cba8'},eltern:{top:'#ffcc00',leg:'#34506b',skin:'#f3cba8'},rente:{top:'#6b8f5a',leg:'#5b4a3a',skin:'#efc6a4'},gross:{top:'#7a5b8a',leg:'#4c4c48',skin:'#ecc3a2'},
 mama:{hair:'#5a3a24',top:'#d8574a',leg:'#4b4a66',skin:'#f3cba8',lang:1},papa:{hair:'#7a5a34',top:'#3f7fa8',leg:'#3a3f4a',skin:'#eebf97'},opa:{hair:'#c9c5c0',top:'#6b7d5a',leg:'#4c4c48',skin:'#ecbf9b'},oma:{hair:'#dcd8d2',top:'#8f5a9a',leg:'#4a4354',skin:'#efc6a4',bun:1},
 lehrerin:{hair:'#a5502c',top:'#2f7d6d',leg:'#33363f',skin:'#f5d2b4',bun:1},freund:{s:.88,hair:'#d9b05a',top:'#4f86c6',leg:'#5b4a3a',skin:'#f5d2b4'},freundin:{s:.88,hair:'#2b1d18',top:'#e07aa0',leg:'#5b6f86',skin:'#d9a074',lang:1},trainer:{hair:'#1d1a1c',top:'#d0342c',leg:'#1d1d1b',skin:'#c98f62',cap:'#f4f7f8'},fahrlehrer:{hair:'#8d8d8d',top:'#e9e4d8',leg:'#4c4c48',skin:'#eebf97'},eismann:{hair:'#1d1a1c',top:'#f6f3ea',leg:'#403530',skin:'#e6b28a',cap:'#f6f3ea',apron:'#c9527a'},
 emre:{hair:'#1d1a1c',top:'#e0913a',leg:'#33405f',skin:'#dba87c'},prof:{hair:'#b9b5b0',top:'#33405f',leg:'#33363f',skin:'#f3cba8',bun:1},krause:{hair:'#8a6a4a',top:'#8d9a6b',leg:'#4c4c48',skin:'#f3cba8'},baecker:{hair:'#7a5a34',top:'#f6f3ea',leg:'#403530',skin:'#f3cba8',cap:'#f6f3ea',apron:'#c9a25a'},
 wirt:{hair:'#5a3a24',top:'#a8432f',leg:'#33363f',skin:'#eebf97'},schaffner:{hair:'#3a2a22',top:'#33405f',leg:'#33405f',skin:'#eebf97',cap:'#d0342c'},info:{hair:'#d9b05a',top:'#d0342c',leg:'#33363f',skin:'#f5d2b4',lang:1},kellner:{hair:'#1d1a1c',top:'#f6f3ea',leg:'#1d1d1b',skin:'#e6b28a',apron:'#1d1d1b'},wanderer:{hair:'#9a8a7a',top:'#4d7a4a',leg:'#6b5a44',skin:'#e6b28a',cap:'#4d6b3a'},apotheker:{hair:'#2c2422',top:'#f7fafa',leg:'#4b5c68',skin:'#ecbc94'},
 becker:{hair:'#8d8d8d',top:'#33363f',leg:'#33363f',skin:'#f3cba8'},wolf:{hair:'#c9c5c0',top:'#4f7f8f',leg:'#4a4354',skin:'#f3cba8',bun:1},bankerin:{hair:'#2b1d18',top:'#33405f',leg:'#33363f',skin:'#eebf97',lang:1},arzt:{hair:'#2c2422',top:'#f7fafa',leg:'#4b5c68',skin:'#c98f62'},aerztin:{hair:'#a5502c',top:'#f7fafa',leg:'#4b5c68',skin:'#f5d2b4',bun:1},postbotin:{hair:'#5a3a24',top:'#ffcc00',leg:'#33363f',skin:'#f3cba8',cap:'#ffcc00',lang:1},
 alex:{hair:'#3a2a22',top:'#3f8f8a',leg:'#33363f',skin:'#eebf97'},koch:{hair:'#1d1a1c',top:'#f6f3ea',leg:'#33363f',skin:'#dba87c',cap:'#f6f3ea',apron:'#f6f3ea'},gisela:{hair:'#d9c9a0',top:'#c9527a',leg:'#4a4354',skin:'#f3cba8',bun:1},beamter:{hair:'#8a6a4a',top:'#4c4c60',leg:'#33363f',skin:'#f3cba8'},
 emma:{s:.72,hair:'#d9b05a',top:'#e07aa0',leg:'#5b6f86',skin:'#f5d2b4',lang:1},erzieherin:{hair:'#2b1d18',top:'#e0913a',leg:'#33405f',skin:'#c98f62',lang:1},meister:{hair:'#5a3a24',top:'#3f5f8a',leg:'#3f5f8a',skin:'#eebf97',cap:'#33405f'},
 heinz:{hair:'#c9c5c0',top:'#a8432f',leg:'#4c4c48',skin:'#ecbf9b',cap:'#6b7d5a'},verkaeuferin:{hair:'#5a3a24',top:'#4d7a4a',leg:'#33363f',skin:'#f3cba8',bun:1,apron:'#f6f3ea'},kursleiter:{hair:'#3a2a22',top:'#7a5ba8',leg:'#33363f',skin:'#dba87c'},nachbar:{hair:'#8d8d8d',top:'#5f6f7a',leg:'#4c4c48',skin:'#f3cba8'},ida:{hair:'#7a5030',top:'#7a5ba8',leg:'#34506b',skin:'#f3cba8',bun:1},max:{hair:'#5a3a24',top:'#e0913a',leg:'#4b5c68',skin:'#f3cba8'},paul:{s:.72,hair:'#a5502c',top:'#4f86c6',leg:'#5b4a3a',skin:'#f5d2b4'},taxi:{hair:'#2b2320',top:'#d9a21b',leg:'#33363f',skin:'#d9a27a',lang:1}});
const WHO={mama:'Mama',papa:'Papa',oma:'Oma',opa:'Opa',lehrerin:'Frau Schneider',freund:'Jonas',freundin:'Lena',trainer:'Trainer',fahrlehrer:'Fahrlehrer',eismann:'Luigi',emre:'Emre',prof:'Professorin Weiß',krause:'Frau Krause',baecker:'Bäcker',wirt:'Herbergsvater',schaffner:'Schaffner',info:'Touristeninformation',kellner:'Kellner',wanderer:'Wanderer',apotheker:'Apotheker',becker:'Herr Becker',wolf:'Frau Wolf',bankerin:'Frau Sommer',arzt:'Doktor Hoffmann',aerztin:'Doktor Lang',postbotin:'Postbotin',alex:'Alex',koch:'Koch',gisela:'Gisela',beamter:'Standesbeamter',emma:'Emma',erzieherin:'Erzieherin',meister:'Kfz-Meister',heinz:'Heinz',verkaeuferin:'Verkäuferin',kursleiter:'Kursleiter',nachbar:'Herr Kaya',paul:'Paul',ida:'Ida',max:'Max',taxi:'Taxifahrerin'};

/* ---------- progress ---------- */
const stageWords=k=>Object.values(STAGES[k||G.stage].words).flat();
const learned=k=>{const s=G.sk[k];return !!s&&(s.ok>=2||s.lv>=2)};
const GROW=.85;
/* A stage is over when most of its words are learned and, after the baby, when each has come up; the baby's last ones are taught before the birthday. */
const prog=()=>{const w=stageWords(),n=w.filter(learned).length,open=G.stage!='baby'&&w.some(unmet);const some=w.reduce((a,k)=>{const s=G.sk[k];return a+(learned(k)?1:s?.ok?.7:s?.in?.4:0)},0);return {n,all:w.length,/* a word on the way counts in part, so that the first day shows something too */part:n>=w.length*GROW&&!open?1:clamp(some/(w.length*GROW),0,.97),ready:!open&&n>=w.length*GROW}};
const NEWDAY=18;   // new words a day
let ANS=null,PACE=1;   // the right answer and the speed of pauses, for the tests
const wait=ms=>new Promise(r=>setTimeout(r,ms*PACE));
const unmet=k=>!G.sk[k]?.in&&!G.sk[k]?.ok;
/* n words to practise: new ones first, two thirds at most while others are left, then those begun but not yet learned, then those already read today. */
function pickWords(pool,n){let news=0;const room=NEWDAY-G.fresh,r=k=>{const s=G.sk[k];return (s?.od==G.d?3:learned(k)?2:unmet(k)?0:1)-(inFocus(k)?.8:0)};
 const L=pool.map(k=>[r(k)+Math.random()*.9,k]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),most=Math.min(room,Math.ceil(n*2/3)),out=L.filter(k=>!unmet(k)||news++<most).slice(0,n);for(const k of L)if(out.length<n&&!out.includes(k)&&out.filter(unmet).length<room)out.push(k);for(const k of L)if(out.length<Math.min(n,3)&&!out.includes(k))out.push(k);return out}

/* ---------- learning rounds ---------- */
const picture=(k,c='pic')=>DICT[k].pic?`<span class="${c}"${/^[🔴🔵🟡🟢🟠🟣🟤]/u.test(DICT[k].pic)?` data-en="${esc(mean1(k))}"`:''}>${DICT[k].pic}</span>`:'';
const card=k=>`<div class="reveal">${picture(k)}<b data-w="${esc(k)}" class="z">${markedHTML(k)}</b><button class="ic" data-say="${esc(wordTxt(k))}" aria-label="${t('Listen')}">${I.spk}</button><p>${esc(mean(k))}</p>${DICT[k].pl?`<p class="mute de">die ${esc(DICT[k].pl)}</p>`:''}</div>`;
const line=(s,cls='')=>`<div class="line ${cls}">${s}</div>`;
async function intro(k){met(k);sayNow(wordTxt(k));newWord(k);const x=exOf(k),u=G.stage!='baby'&&DATA.klein[k]?.[0];await tell(card(k)+(u?useOf(u):x?`<div class="say"><p>${de(x[0])}</p>${enBtn(x[1],x[0])}</div>`:''))}
/* Every word until it was right once; a missed one comes back after two others. */
async function drill(ws,test){const q=ws.map(k=>[k,{}]),bad=new Set();while(q.length){const c=q.shift(),[k,rep]=c,again=()=>q.splice(Math.min(2,q.length),0,c);if(unmet(k)){await intro(k);again();continue}
  if(await asked(rep,()=>test(k))){if(!bad.has(k)){credit(k);need('mood',2)}}else{bad.add(k);miss(k);again()}save();hud()}}
/* Marks the chosen answer; a wrong one is followed by the explanation. */
async function mark(ok,extra,ms){const b=document.querySelector('#body .hit');b?.classList.add(ok?'good':'bad');if(ok){let neu=showHeard();const h=b?.querySelector('.de')?.innerText.replace(/\u00ad/g,'').split(/\s…\s|\s/);if(h&&fillIn(h))neu=1;neu||=!!document.querySelector('#body .ohr,#body .blank.right');if(ms==null&&!VOICE.after)after(lineSaid());await stay(ms??(neu&&G.mute?900:0))}else{wrongSay();if(nixed)document.querySelector(`#body [data-i="${lastRows.findIndex(r=>r[1]===ANS)}"]`)?.classList.add('good');if(nixed&&extra===undefined)await stay(1500);else await wait(nixed?700:400)}if(!ok&&extra)await tell(extra);return ok}
/* Three other values that differ from the first and from each other in what the player sees. */
const three=(k,pool,key=x=>x,n=3)=>{const seen=new Set([key(k)]);return shuffle(pool).filter(x=>{const v=key(x);if(!v||seen.has(v))return false;seen.add(v);return true}).slice(0,n)};
/* Wrong answers for a word: from its group, then any word of its kind, always words already seen; only when there are not two of those yet, new ones. */
const others=(k,pool,key=x=>x,ok=()=>true,n=3)=>{if(!REP)return others1(k,pool,key,ok,n);const o=fnv(k+key+ok);return REP.o[o]??=others1(k,pool,key,ok,n)};
const others1=(k,pool,key,ok,n)=>{const out=[],has=new Set([key(k)]),add=(L,max)=>{for(const x of shuffle(L)){if(out.length>=max)return;const v=x!=k&&ok(x)&&key(x);if(v&&!has.has(v)){has.add(v);out.push(x)}}};add(pool.filter(taught),n);add(Object.keys(G.sk).filter(x=>DICT[x]&&LEARN.has(x)&&taught(x)&&kindOf(x)==kindOf(k)),n);add(pool,Math.min(2,n));return out};
const tiles=(L,html)=>L.map(x=>[html(x),x,'tile']);
const kindOf=k=>DICT[k].g?'n':DICT[k].v?'v':'o';
/* Distractors: the same group, then the same stage, then any stage word of the same kind. */
const poolFor=k=>{const S=STAGES[ORDER.find(s=>stageWords(s).includes(k))||G.stage],g=Object.values(S.words).find(g=>g.includes(k))||[],same=x=>x!=k&&kindOf(x)==kindOf(k),a=g.filter(same);return a.length>3?a:[...a,...stageWords(S.k).filter(same)]};
/* After the answer the right one is heard, and every answer can be: its speaker plays the German word, which stands beside a translation. */
const wordSay=x=>DICT[x]?wordTxt(x):'';
function aloud(s){after(s);for(const b of document.querySelectorAll('#body .rows>.tile')){const w=wordSay(lastRows[b.dataset.i]?.[1]);if(!w)continue;b.insertAdjacentHTML('beforeend',`<span class="ohr" data-say="${esc(w)}">${b.closest('.opts')&&!b.querySelector('.de')?`<small class="de" lang="de">${esc(w)}</small>`:''}${I.spk}</span>`)}}
const chosen=x=>DICT[x]?`<div class="chosen">✗ ${rowOf(x)}<button class="ic" data-say="${esc(wordTxt(x))}" aria-label="${t('Listen')}">${I.spk}</button></div>`:'';
const askWord=async(k,top,L,html,cls)=>{await zeig(k,...L);ANS=k;const a=await ask(top,tiles(shuffle([k,...L]),html),{cls,nix:1}),ok=a==k;aloud(wordTxt(k));return mark(ok,card(k)+(ok?'':chosen(a)))};
const wordToPic=(k,pool=poolFor(k),top=line(wordHTML(k)))=>askWord(k,top,others(k,pool,x=>DICT[x].pic),x=>picture(x,'pt'),'pics');
const picToWord=(k,pool=poolFor(k))=>askWord(k,line(picture(k)),others(k,pool,x=>x,x=>DICT[x].pic!=DICT[k].pic&&mean1(x)!=mean1(k)),wordHTML,'pics words');
const wordToMean=k=>askWord(k,line(wordHTML(k)),others(k,poolFor(k),mean1),x=>esc(mean1(x)),'opts');
/* The first letter tells it from others with the same meaning. */
const alike=k=>Object.keys(DICT).filter(x=>x!=k&&mean1(x)==mean1(k));
const writeWord=async(k,top)=>(await zeig(k),write(top,k,{first:k[0],say:wordTxt(k),why:card(k),also:[k,...alike(k)].flatMap(x=>DICT[x].g?[DICT[x].g+' '+x]:DICT[x].ref?['sich '+x]:[]).concat(alike(k))}));
const tapWord=k=>askWord(k,line(esc(mean1(k)),'sm'),others(k,poolFor(k),x=>x,x=>mean1(x)!=mean1(k)),wordHTML,'pics words');
const meanToWord=k=>writeOr(k,k.length<16?1:0,()=>writeWord(k,(DICT[k].pic?picture(k,'pic sm mid'):'')+line(esc(mean1(k)),'sm')),()=>tapWord(k));
/* The example sentence with the word taken out; both parts of a separable verb are taken out. */
async function gapTest(k){await zeig(k);const also=AUCH[k]||[];if(also[0]=='-')return wordToMean(k);const [s,en]=DICT[k].ex,P=parseDe(s),inIt=new Set(P.map(x=>x.w));let h='';if(k.includes(' '))h=qde(s).replace(new RegExp(k.split(' ').map(x=>`<span[^>]*>${x}</span>`).join(' ')),'<span class="blank"></span>');else h='<span class="de" lang="de">'+P.map(x=>!x.word?esc(x.t):x.w==k?'<span class="blank"></span>':`<span class="z" data-w="${esc(x.w)}" data-f="${esc(x.t)}">${esc(x.t)}</span>`).join('')+'</span>';
 const hits=P.filter(x=>x.w==k);if(hits.length==1&&keep('w',()=>canWrite(k)&&writes(.8))){const w=hits[0].t,r=await write(`<div class="say"><p>${h}</p>${enBtn(en)}</div>`,w,{first:w[0],text:s,also:[k],why:EX(s,en)+card(k)});if(r!==null)return r;if(REP)REP.w=false;enOpen=''}
 ANS=k;const L=others(k,poolFor(k),x=>x,x=>!inIt.has(x)&&!also.includes(x)&&mean1(x)!=mean1(k)),a=await ask(`<div class="say"><p>${h}</p>${enBtn(en)}</div>`,tiles(shuffle([k,...L]),wordHTML),{cls:'pics words',nix:1});if(a==k){used(s);fillIn(inIt.has(k)?P.filter(x=>x.w==k).map(x=>x.t):[k])}aloud(s);return mark(a==k,EX(s,en)+card(k)+(a==k?'':chosen(a)))}
const askArticle=async k=>{await zeig(k);await teach('gender');ANS=DICT[k].g;const a=await ask(line(`<span class="blank sm"></span> ${soft(k)}`)+picture(k,'pic sm mid'),['der','die','das'].map(x=>[`<span class="g-${x}">${x}</span>`,x,'tile']),{cls:'by3 arts',nix:1});after(wordTxt(k));if(a==ANS)fillIn([a]);return mark(a==ANS,card(k)+ruleFor(k))};
/* Endings that give the gender away. */
const RULES=[[/(ung|heit|keit|schaft|tät|ion|ei|ik)$/,'die',"Words in -%1 are always die."],[/(chen|lein)$/,'das',"Words in -%1 are always das."],[/(um|ment)$/,'das',"Words in -%1 are nearly always das."],[/(ling|ismus|or)$/,'der',"Words in -%1 are always der."],[/(in)$/,'die',"Women and girls in a job or role end in -in and are die."],[/(e)$/,'die',"Most words in -e are die."]];
const ruleFor=k=>{const h=DICT[k].g&&partsOf(k)?.at(-1)[1];if(h&&DICT[h].g==DICT[k].g)return `<p class="hint">${t('The last part decides:')} ${wordHTML(h)}</p>`;const r=RULES.find(r=>r[0].test(k)&&r[1]==DICT[k].g&&k.length>3);return r?`<p class="hint">${t(r[2],r[0].exec(k)[1])}</p>`:''};
const askPlural=async k=>{await zeig(k);await teach('plural');const pl=DICT[k].pl,uml=s=>s.replace(/au(?=[^aouäöü]*$)|[aou](?=[^aouäöü]*$)/,m=>({a:'ä',o:'ö',u:'ü',au:'äu'})[m]),L=[...new Set([k,k+'e',k+'en',k+'n',k+'s',k+'er',uml(k),uml(k)+'e',uml(k)+'er'].filter(x=>x!=pl&&!/ee|een|enen|ss$|eer|sen$/.test(x.slice(-4))&&x!=k))];ANS=pl;
 const near=shuffle(L).sort((a,b)=>(/[äöü]/.test(b)==/[äöü]/.test(pl))-(/[äöü]/.test(a)==/[äöü]/.test(pl))).slice(0,3),top=line(`${wordHTML(k)}`)+`<div class="arrow">${picture(k,'pic sm mid')}${picture(k,'pic sm mid')}</div>`;if(keep('w',()=>canWrite(k)&&writes())){const r=await write(top+line(`<span class="de">die <span class="blank"></span></span>`,'sm'),pl,{also:['die '+pl],strict:1,why:card(k)});if(r!==null)return r;if(REP)REP.w=false;ANS=pl}const a=await ask(top,tiles(shuffle([pl,...near]),x=>plain('die '+x)),{cls:'pics words',nix:1});return mark(a==pl,card(k))};
/* Which test comes next: recognising first, then recalling, then article, sentence and plural. */
function wordGame(k){const n=keep('n',()=>G.sk[k]?.ok||0),e=DICT[k];if(!n)return e.pic?wordToPic(k):dice()<.5?wordToMean(k):gapTest(k);
 const T=[gapTest,e.pic&&dice()<.6?picToWord:meanToWord];if(e.g&&!e.only)T.push(askArticle);if(n>1&&e.pl&&e.pl!=k)T.push(askPlural);return T[dice()*T.length|0](k)}

/* ---------- days ---------- */
function plan(){if(G.req||!G.seenIntro||paused)return;if(recapDue())return recapScene().then(()=>planSoon());G.req=G.stage=='baby'?babyNext():grownNext();if(G.stage=='baby')sayNow(G.req.de);hud();save()}
const planSoon=(ms=500)=>setTimeout(plan,ms*PACE);
function done(k){if(G.todo)G.todo=G.todo.filter(x=>x!=k);if(G.req?.k==k){used(G.req.de);G.req=null}hud();planSoon()}
const wordList=L=>`<div class="wl">${L.map(k=>rowOf(k)).join('')}</div>`;
async function sleep(){const L=[...new Set(G.newd)].filter(k=>G.rec.includes(k)),p=prog();art('night');await tellEnd(`<h2>${qde(W('Gute Nacht!'))}</h2><div class="prog"><b>${p.n}</b> ${t('of %1 words read without help',p.all)}<i><u style="width:${p.part*100}%"></u></i></div>${L.length?`<h3>${t('New today')}</h3>${wordList(L)}`:''}`,t('Sleep'));
 if(lebt(G.pet))petDay(G.pet);Object.assign(G,{newd:[],fresh:0,d:G.d+1,energy:100,food:clamp(G.food,45,100),t:480,todo:null,req:null,wx:Math.random()<.2?'rain':'sun'});save();planSoon()}
/* The share of a place's games not played yet: errands lead there first. */
const unplayed=p=>p.play.filter(g=>!G.fun[g]).length/p.play.length;
const needOf=p=>{const w=p.g.flatMap(g=>stage().words[g]);return w.filter(learned).length/w.length};
function grownReq(k){const S=stage(),a=S.lines[k]&&k!='home'?S.lines[k]:k=='mile'?S.mile.ask:S.place[k].ask;return {k,at:k=='mile'?S.mile.at:S.place[k]?k:'home',who:a[0],de:a[1],en:a[2]}}
function grownNext(){if(prog().ready&&!G.over)return grownReq('mile');if(G.energy<14)return grownReq('sleep');if(G.food<30)return grownReq('eat');if(festDue())return festReq();if(zwiNext())return zwiReq();if(petNext())return petReq();if(jobDue())return jobReq();
 if(!G.todo){const S=stage();G.todo=Object.keys(S.place).map(k=>[needOf(S.place[k])+Math.random()*.3-unplayed(S.place[k]),k]).sort((a,b)=>a[0]-b[0]).slice(0,4).map(x=>x[1]);if(dueNow().length>=4)G.todo.push('work')}return grownReq(G.todo[0]||'sleep')}
function enter(k){if(G.stage=='baby')return babyGo(k);if(k=='job')return jobTuer();if(k=='home'&&G.req?.k=='pet')return petFolge();if(k=='home'&&G.req?.k=='zwi')return zwiFolge();if(k=='home'&&G.req?.k=='job')return jobGo(G.req.ev);if(k=='home'&&G.req?.k=='fest')return festScene();if(prog().ready&&!G.over&&k==stage().mile.at&&(k!='home'||G.req?.k=='mile'))return milestone();return k=='home'?homeScene():visit(k)}

/* A visit: some words of the place, one of its games, then something about life there. */
async function visit(k){const S=stage(),p=S.place[k],show=()=>{$('scene').className='on full';art(...(PLACEART[S.k+'.'+k]||['room',p.ask[0]]))};
 const whole=await scene(async()=>{show();await drill(pickWords(p.g.flatMap(g=>S.words[g]),6),wordGame);const T=[...p.play].sort((a,b)=>(G.fun[a]?.last||0)-(G.fun[b]?.last||0));await playIn(T[0]);await nachspiel();show();
  if(p.note&&!G.notes[p.note])await noteScene(p.note);if(p.bye)await tellEnd(talk(...p.bye));(G.album[S.k]=G.album[S.k]||{})[k]=G.d;need('mood',10);spend(15)});if(whole)done(k);else planSoon()}
const noteScene=async k=>{const n=DATA.note[k];G.notes[k]=G.d;await tellEnd(noteHTML(k))};
const noteHTML=k=>{const n=DATA.note[k];return `<div class="note"><span class="pic">${n.pic}</span><h2>${de(n.de)}</h2><h3>${esc(t(n.en))}</h3><p>${mixed(t(n.text))}</p></div>`};
/* English with German in „…“: tappable when every word has an entry. */
const mixed=s=>esc(s).replace(/„([^“]+)“/g,(m,x)=>`„${parseDe(x).every(y=>!y.word||y.w&&(y.w[0]=='#'||DICT[y.w]))?qde(x):plain(x)}“`);
async function homeScene(){let then=null;await scene(async()=>{const S=stage(),L=S.lines;art('room',L.home[0],{e:['🛏️','🪴','🖼️']});const r=G.req?.k;ANS=['eat','work','sleep'].includes(r)?r:'sleep';
 const a=await ask(talk(...L.home),[[de(W('Ich möchte etwas essen.')),'eat'],...(recallable().length>=4?[[de(`Ich möchte ${L.recall[0]}.`),'work']]:[]),[de(W('Ich möchte schlafen.')),'sleep']]);
 if(a=='sleep'){spend(4);await sleep();return}if(a=='work'){then=async()=>{if(await recallScene())done('work')};return}
 const M=shuffle(S.meals).slice(0,3);ANS=M[0];const f=await ask(talk(L.eat[0],W('Was möchtest du essen?'),'What would you like to eat?'),M.map(m=>[`${DICT[m].pic} ${de(einAcc(m))}`,m]));credit(f);await tellEnd(card(f)+line(de(W('Guten Appetit!')),'sm'));G.food=100;need('mood',6);done('eat')});if(then)await then();else planSoon()}

/* ---------- growing up ---------- */
const milestone=()=>scene(async()=>{const M=stage().mile,A=PLACEART[G.stage+'.'+M.at]||['room',M.start[0],{e:['🎓','🌹']}];art(A[0],M.start[0],A[2]);await tell(`<h2 class="mid">${de(M.title[0])}</h2>`+talk(...M.start),t('Start'));
 /* No word of the stage is left behind. */
 await drill(stageWords().filter(unmet),wordGame);
 const L=shuffle(stageWords().filter(learned)).slice(0,10);let n=0;for(const k of L){if(await wordGame(k)){n++;credit(k)}else miss(k);save()}const s=n/L.length;
 if(s<.8){await tellEnd(`<div class="exam"><b>${n} / ${L.length}</b></div>`+talk(M.start[0],...M.fail));spend(20);G.req=null;return}
 await tellEnd(`<div class="exam"><b>${n} / ${L.length}</b></div>`+talk(M.start[0],...M.pass));if(G.stage=='gross')await albumScene();else await grow(ORDER[ORDER.indexOf(G.stage)+1])}).then(()=>planSoon());
async function grow(k){const was=stage(),S=STAGES[k];G.age.push({k:G.stage,d:G.d-G.since+1});G.since=G.d;Object.assign(G,{stage:k,req:null,todo:null,fresh:0,newd:[],energy:100,food:75,mood:85,wx:'sun'});[G.x,G.y]=k=='baby'?[4.5,8.7]:[MAPS[k].door.home[0],6.4];
 $('scene').className='on full';art('town');await tellEnd(`<div class="towns">${townSign(was.de,true)}${townSign(S.de)}</div>${line(esc(t(S.en)),'sm')}${talk('',...S.lines.hello)}`,t('Go'));enterStage();save()}
function enterStage(){useStreet();useMap(MAPS[G.stage]);bake();path=[];arrive=null;const q=iso(G.x,G.y,30);cam.x=q[0];cam.free=0;cam.z=clamp(Math.min(VW,560)/340,1.1,1.7)*(MAP.zoom||1);cam.y=inView(q[1]);hudKey='';hud()}
/* The end of a life: a page for every stage, then a new one. What was learned stays. */
async function albumScene(){for(const s of DATA.stages){const a=G.album[s.k]||{};art('town');if(await tellEnd(`${townSign(s.de)}<div class="shots">${(s.k=='baby'?['🛁','📖','🎂']:Object.keys(s.place).filter(k=>a[k]).map(k=>s.place[k].pic)).map((p,i)=>`<span style="rotate:${[-4,3,-2,5,-5,2][i%6]}deg">${p}</span>`).join('')}</div>`)=='x')break}
 const n=Object.keys(G.sk).filter(learned).length,days=Object.keys(G.days).length;G.fin=1;ANS='new';art('night');const a=await ask(`<div class="reveal"><b>${de(W('Es war ein schönes Leben.'))}</b><p>${t('%1 words, %2 days',n,days)}</p></div>`,[[de(W('Ein neues Leben beginnen')),'new'],[de(W('Hier bleiben')),'stay']],{leave:'end'});
 if(a!='new'){G.over=true;G.req=null;return}for(const s of Object.values(G.sk))if(s.ok>1)s.ok=1,s.lv=Math.min(s.lv,1);G.over=false;G.album={};G.pet=G.job=G.zwi=null;G.jobs={};await grow('baby')}
