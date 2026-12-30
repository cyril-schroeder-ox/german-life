/* ---------- German on the page ---------- */
/* Text → tappable words. en is the translation, for screen readers left out and shown by the EN button of talk(). */
function de(s){s=named(s);return `<span class="de" lang="de">`+parseDe(s).map(x=>{if(!x.word)return esc(x.t);if(!x.w){console.warn('no entry: '+x.t);return esc(x.t)}const u=!seen(x.w);if(u&&!LEARN.has(x.w)&&!quiet)G.seen[x.w]=Math.min(1,(G.seen[x.w]||0)+.34);met(x.w);
 return `<span class="z ${isNew(x.w)?'new':''}" ${u?'data-u':''} data-w="${esc(x.w)}" data-f="${esc(x.t)}">${esc(x.t)}</span>`}).join('')+'</span>'}
/* An answer of one word, or a word with its article. */
const oneWord=e=>{const L=parseDe(e.textContent).filter(x=>x.word);return L.length<2||L.length==2&&/^(der|die|das|ein|eine|einen|sich)$/i.test(L[0].t)};
/* The words of these answers that were never seen before; what stands in the question is known by then. A name needs no explanation. */
function unseenIn(rows){const d=document.createElement('template'),L=new Set;d.innerHTML=rows.map(r=>r[0]+(r[3]||'')).join(' ');for(const e of d.content.querySelectorAll('.de')){if(e.querySelector('[data-w]'))oneWord(e)?e.querySelectorAll('[data-w]').forEach(z=>taught(z.dataset.w)||L.add(z.dataset.w)):e.querySelectorAll('[data-u]').forEach(z=>L.add(z.dataset.w));else if(!e.parentNode.closest?.('.de'))for(const x of parseDe(e.textContent))if(x.w&&!(oneWord(e)?taught:seen)(x.w))L.add(x.w)}return [...L].filter(k=>k[0]!='#'&&mean(k)!=k)}
/* German shown without counting it as met. */
const qde=s=>{const q=quiet;quiet=true;try{return de(s)}finally{quiet=q}};
const plain=s=>`<span class="de" lang="de">${esc(s)}</span>`;
/* The word with its article in the colour of its gender: der blue, die red, das green, plural yellow. */
const gen=k=>DICT[k].only?'pl':DICT[k].g;
const art1=k=>DICT[k].g?`<span class="g-${gen(k)}">${DICT[k].g}</span> `:DICT[k].ref?'sich ':'';
/* Very long words may break where their parts meet. */
const soft=esc;
const wordHTML=k=>`<span class="de" lang="de">${art1(k)}${soft(k)}</span>`;
const wordTxt=k=>(DICT[k].g?DICT[k].g+' ':DICT[k].ref?'sich ':'')+k;
const mean=k=>k[0]=='#'?String(NUMBER.get(k.slice(1))):t(DICT[k].en);
const mean1=k=>mean(k).split('; ')[0].replace(/ \([^)]*\)$/,'');
/* Forms of a noun with its article. */
const oblique=k=>DICT[k].weak?k+DICT[k].weak:k;
const ACC={der:'den',die:'die',das:'das'},DAT={der:'dem',die:'der',das:'dem'};
/* The genitive: -es after a hiss and for most short words, otherwise -s; des Namens, des Busses, des Herzens. Some words from other languages stay as they are. */
const G_SAME=/(tennis|zirkus|kaktus|nikolaus|krampus|märz|august)$/i,G_S=/(film|kiosk|sport|müll|senf|schirm|ski|lärm|sekt|skat|tüv|gramm|rhein|nord|süd|ost|west|pech|öl|zimt|flur|speck|glück|dank|mehl|weck|euer)$/i;
const genSg=k=>{const e=DICT[k];if(e.g=='die'||G_SAME.test(k))return k;if(e.weak)return k+e.weak+(/(name|gedanke|glaube|buchstabe|wille|friede)$/i.test(k)?'s':'');if(/herz$/i.test(k))return k+'ens';if(/(nis|bus|kürbis)$/i.test(k))return k+'ses';if(/([sßxz]|sch|st)$/.test(k)&&!/^(Ost|West)$/.test(k))return k+'es';
 const last=partsOf(k)?.at(-1)?.[1]||k;return k+(/s$/.test(e.pl||'')||G_S.test(k)||/[aeiouyäöü]h?$/.test(k)||last.match(/[aeiouyäöü]+/gi)?.length!=1?'s':'es')};
const genOf=k=>DICT[k].only?`der ${k}`:`${DICT[k].g=='die'?'der':'des'} ${genSg(k)}`,plDat=p=>/[ns]$/.test(p)?p:p+'n';
const nomOf=k=>`${DICT[k].g} ${k}`,accOf=k=>DICT[k].only?`die ${k}`:`${ACC[DICT[k].g]} ${oblique(k)}`,datOf=k=>DICT[k].only?`den ${/[ns]$/.test(k)?k:k+'n'}`:`${DAT[DICT[k].g]} ${oblique(k)}${/herz$/i.test(k)?'en':''}`;
const einAcc=k=>DICT[k].only||!DICT[k].pl?k:`${{der:'einen',die:'eine',das:'ein'}[DICT[k].g]} ${oblique(k)}`;

/* ---------- word cards ---------- */
const cap=s=>s[0].toUpperCase()+s.slice(1);
/* Handschuh → Hand, Schuh: both halves must be entries. */
function halves(k){if(!DICT[k]?.g||k.length<7)return null;for(let i=3;i<=k.length-3;i++){const b=cap(k.slice(i));if(!DICT[b]?.g)continue;const h=k.slice(0,i);for(const c of [h,h.replace(/(es|s|en|n|e)$/,''),h+'e',h+'en',h.replace(/s$/,'en')])for(const x of [c,c.toLowerCase()]){const a=c.length>2&&lookup(x);if(a&&a[0]!='#'&&a!=k&&DICT[a])return [a,b]}}return null}
/* What a word is made of: [as written, its entry, or nothing and the English meaning, how an ending is listed]. Listed in 38-teile.txt, or found: nouns of two entries, and verbs with a loose part. */
const partsOf=k=>{const L=DATA.teile[k],p=DICT[k]?.v?.[0];if(L)return L;if(DATA.ganz.includes(k))return null;if(p){const b=k.slice(p.length);return DICT[b]?[[p,'',DATA.prefix[p]],[b,b]]:null}const h=halves(k);if(!h)return null;const n=k.length-h[1].length;return [[k.slice(0,n),h[0]],[k.slice(n),h[1]]]};
const partMean=([,w,en])=>w?mean1(w):t(en);
/* The word with its parts marked: resting the mouse on one shows what it means. On a word card each part with an entry opens it. */
const markedHTML=(k,open)=>{const P=k.length<23&&partsOf(k);return P?`<span class="de" lang="de">${art1(k)}${P.map(p=>`<span class="seg" data-tip="${esc((p[1]?wordTxt(p[1])+': ':'')+partMean(p))}" ${open&&p[1]?`data-peek="${esc(p[1])}"`:''}>${esc(p[0])}</span>`).join('')}</span>`:wordHTML(k)};
/* Geburtstag: die Geburt + s, der Tag */
const partRow=p=>{if(!p[1])return `<div class="cr"><b class="de" lang="de">${esc(p[3]||p[0])}</b><i>${esc(partMean(p))}</i></div>`;const link=p[0].toLowerCase().startsWith(p[1].toLowerCase())?p[0].slice(p[1].length):'';return rowOf(p[1],link&&`<small>+ ${esc(link)}</small>`)};
const rowOf=(k,more='')=>`<button class="cr" data-peek="${esc(k)}"><b>${wordHTML(k)}${more}</b><i>${esc(mean1(k))}</i></button>`;
const status=k=>{const s=G.sk[k];return !LEARN.has(k)&&!s?'':!s||!s.n&&!s.ok?t('New'):s.lv>=4?t('Known'):t('Learning')};
const PRON=['ich','du','er/sie/es','wir','ihr','sie/Sie'];
/* One use of a small word: what it does there, and a sentence that shows it (56-kleine.txt). */
const useOf=([info,s,en])=>`<p class="whatis">${mixed(t(info))}</p><div class="say"><p>${qde(s)}</p>${enBtn(en,s)}</div>`;
let trail=[],onCard=null;
function cardHTML(k,form){const up=trail.at(-1),back=up?`<button class="cback" data-act="back">‹ ${esc(up)}</button>`:'';
 if(k[0]=='#')return `<div class="ctop">${back}</div><div class="ph"><b class="de">${esc(k.slice(1))}</b></div><div class="mean">${mean(k)}</div><button class="ic cx" data-act="shut" aria-label="${t('Close')}">${I.x}</button>`;
 const e=DICT[k],h=partsOf(k),v=e.v;let forms='';
 if(e.g){const P=e.only?k:e.pl,sg=[nomOf,accOf,datOf,genOf],pl=['die '+P,'die '+P,'den '+plDat(P||''),'der '+P],names=[t('Nominative'),t('Accusative'),t('Dative'),t('Genitive')],head=s=>`<th>${s}</th>`,one=i=>`<td>${qde(sg[i](k))}</td>`,many=i=>`<td class="de">${esc(pl[i])}</td>`,rows=(h,...C)=>`<tr><td></td>${h}</tr>`+names.map((n,i)=>`<tr><td>${n}</td>${C.map(f=>f(i)).join('')}</tr>`).join('');
  /* Long nouns would not fit twice in a row: there the plural stands below. */
  forms=`<table class="ft cases">${e.only?rows('',many):!P?rows('',one):P.length>12?rows(head(t('Singular')),one)+rows(head(t('Plural')),many):rows(head(t('Singular'))+head(t('Plural')),one,many)}</table>`}
 else if(v){const [pre,...f]=v,end=pre?` … ${pre}`:'',R=e.ref?['mich','dich','sich','uns','euch','sich'].map(x=>' '+x):['','','','','',''];forms=`<table class="ft">${PRON.map((p,i)=>`<tr><td>${p}</td><td class="de">${esc(f[i]+R[i]+end)}</td></tr>`).join('')}<tr><td>${t('Past')}</td><td class="de">${f[8]?'ist':'hat'}${e.ref?' sich':''} ${esc(f[7])}</td></tr><tr><td>${t('Past in stories')}</td><td class="de">${esc(f[6]+end)}</td></tr></table>`}
 return `<div class="ctop">${back}<span class="tag">${status(k)}</span><button class="ic" data-act="say" data-say="${esc(wordTxt(k))}" aria-label="${t('Listen')}">${I.spk}</button>${e.pic?`<span class="cpic">${e.pic}</span>`:''}</div>
 <div class="ph"><b>${markedHTML(k,true)}</b></div>
 ${form&&form!=k&&form.toLowerCase()!=k.toLowerCase()?`<div class="tform de">${esc(form)}</div>`:''}<div class="mean">${esc(mean(k))}</div>${DATA.mehr[k]?`<p class="whatis">${mixed(t(DATA.mehr[k]))}</p>`:''}${(DATA.klein[k]||[]).map(useOf).join('')}${h?`<div class="cs">${h.map(partRow).join('')}</div>`:''}${forms}
 ${e.ex&&!DATA.klein[k]?`<div class="say"><p>${qde(e.ex[0])}</p>${enBtn(e.ex[1],e.ex[0])}</div>`:''}
 <div class="cfoot">${LEARN.has(k)||G.sk[k]?`<button class="btn ghost" data-act="again">${t('Practise')}</button><button class="btn ghost" data-act="known">${t('I know this')}</button>`:''}</div><button class="ic cx" data-act="shut" aria-label="${t('Close')}">${I.x}</button>`}
function drawCard(k,form){onCard=k;$('pop').innerHTML=cardHTML(k,form);$('pop').classList.add('on');$('pop').scrollTop=0}
/* Only the word tapped in a text counts as looked up; going on from its card does not. */
function openWord(k,form){trail=[];if(k[0]!='#'&&!quiet&&!inBook){const s=skill(k);s.lk=G.d;s.n=s.n||1;setLv(s,0);save()}drawCard(k,form);hist()}
function peek(k){if(onCard)trail.push(onCard);drawCard(k);hist()}
const closeWord=()=>{$('pop').classList.remove('on');onCard=null;trail=[]};
const cardUp=()=>{if(!trail.length)return closeWord();drawCard(trail.pop())};
/* Outside the card lies a veil, so a tap there closes the card and nothing else. On a phone the card can also be pushed down. */
{const P=$('pop');let y0=null,dy=0;const end=()=>{if(y0==null)return;y0=null;P.style.transition='translate .16s';P.style.translate='';if(dy>70)closeWord();dy=0};
 P.addEventListener('touchstart',e=>{y0=e.touches.length==1&&P.scrollTop<=0?e.touches[0].clientY:null;dy=0;P.style.transition=''},{passive:true});
 P.addEventListener('touchmove',e=>{if(y0==null)return;const d=e.touches[0].clientY-y0;if(!dy&&d<-4){y0=null;return}if(d<8&&!dy)return;dy=Math.max(1,d);P.style.translate=`0 ${dy}px`;if(e.cancelable)e.preventDefault()},{passive:false});P.addEventListener('touchend',end);P.addEventListener('touchcancel',()=>{dy=0;end()})}
let inBook=false;
document.addEventListener('click',e=>{const pop=e.target.closest('#pop'),p=e.target.closest('[data-peek]'),z=e.target.closest('.z[data-w]'),stop=()=>{e.stopPropagation();e.preventDefault()};
 if(p){stop();if(!pop)closeWord();return peek(p.dataset.peek)}
 if(z){stop();return pop?peek(z.dataset.w):openWord(z.dataset.w,z.dataset.f)}
 const b=e.target.closest('[data-act],[data-say]'),a=b?.dataset.act;if(b?.dataset.say){stop();askRes?.hold?.();return speak(b.dataset.say)}
 if(pop&&a){if(a=='back')cardUp();else if(a=='shut')closeWord();else{const s=skill(onCard);if(a=='known')setLv(s,5);else{s.lk=s.lk||G.d;setLv(s,0);s.due=Date.now()}s.n=s.n||1;save();b.classList.add('on');$('pop').querySelector('.tag').textContent=status(onCard)}return}
 if(!pop&&onCard)closeWord()},true);


const svg=(p,v=24)=>`<svg viewBox="0 0 ${v} ${v}" aria-hidden="true">${p}</svg>`;
const I={spk:svg('<path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0 0 14 8v8a4.500 4.500 0 0 0 2.500-4z"/>'),x:svg('<path d="M6 6l12 12M18 6L6 18" class="s"/>'),go:svg('<path d="M9 5l7 7-7 7" class="s"/>'),back:svg('<path d="M15 5l-7 7 7 7" class="s"/>'),
 book:svg('<path d="M12 6.500C10 4.800 7 4 3 4v14c4 0 7 .8 9 2.500 2-1.700 5-2.500 9-2.500V4c-4 0-7 .8-9 2.500zm0 0V20" class="s"/>'),dice:svg('<path d="M6 7h12a4 4 0 0 1 4 4v3a4 4 0 0 1-7 2.600h-6A4 4 0 0 1 2 14v-3a4 4 0 0 1 4-4zm1 2.500V11H5.500v1.500H7V14h1.500v-1.500H10V11H8.500V9.500H7zm8.500 0a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zm2 2.500a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z"/>'),
 food:svg('<path d="M3 11h18a9 9 0 0 1-6 8.500V21H9v-1.500A9 9 0 0 1 3 11zm5-8l1 6H7.500L6.500 3H8zm4 0l.5 6H11l-.3-6H12z"/>'),bolt:svg('<path d="M13 2L5 14h5l-1 8 9-13h-6l1-7z"/>'),heart:svg('<path d="M12 21C5 15 2 12 2 8a5 5 0 0 1 10-1.500A5 5 0 0 1 22 8c0 4-3 7-10 13z"/>')};
/* A translation is never there before the answer: a tap shows it, and it stays while the same question is drawn again. */
let enOpen='';
/* The games against the clock stand still while a word is open and while something new is being read. How fast they are follows the player:
   a good round makes the next one a little faster, a bad one slower. */
let readTill=0;
const letRead=s=>{readTill=Math.max(readTill,performance.now()+700+75*s.length)},halted=()=>$('pop').classList.contains('on')||performance.now()<readTill;
const tempo=k=>G.tempo?.[k]??.75,setTempo=(k,score)=>{(G.tempo??={})[k]=clamp(tempo(k)*(score>=.85?1.12:score<.6?.85:1),.65,1.6);return score};
const sayBtn=s=>`<button class="en" data-say="${esc(s)}" aria-label="${t('Listen')}">${I.spk}</button>`;
/* Below the text: the speaker, then EN, whose place the translation takes. */
const enBtn=(en,say,done)=>{const x=done?en:t(en),on=enOpen==x;return `${on&&!say?`<span class="ens">${esc(x)}</span>`:''}<div class="sbar">${say?sayBtn(say):''}${on?say?`<span class="ens">${esc(x)}</span>`:'':`<button class="en" data-en="${esc(x)}">EN</button>`}</div>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-en]');if(b){const s=document.createElement('span');s.className='ens';s.textContent=enOpen=b.dataset.en;letRead(enOpen);if(b.parentNode.querySelector('[data-say]'))b.replaceWith(s);else{b.parentNode.before(s);b.remove()}}
 if(e.target.closest('[data-close]')||e.target==$('dim'))closeAll()});
