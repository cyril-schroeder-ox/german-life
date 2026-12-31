/* ---------- flashcards ----------
   The other way to do the daily revision: see the question, turn the card, say honestly whether it was known. That answer decides when the
   word comes back, just as in the quiz; what was not known comes again in the same round.
   G.kshare: how much of the revision is done this way, 0 to 1; G.kdir d: German first, e: English first. */
if(G.kshare==null){G.kshare=G.karten?1:0;if(G.karten)G.kdir=G.karten}
const vorn=(it,w)=>{const wort=!!w,k=wort?w:it.k,en=wort?enMean(w):t(it.L[1]);return G.kdir=='e'?`<h2 class="fc-q">${esc(en)}</h2>`:`<h2 class="fc-q">${wort?wordHTML(w):qde(k)}</h2><div class="mid">${sayBtn(wort?wordTxt(w):k)}</div>`};
/* The plural, or how a verb goes on: er geht, er ging, er ist gegangen. */
const fcForms=k=>{const e=DICT[k];return e.g?e.only?t('only in the plural'):e.pl?`<span class="de" lang="de">die ${esc(e.pl)}</span>`:t('no plural'):e.v?`<span class="de" lang="de">${['h2','s','p'].map(f=>esc(verbSay(k,f,e.ref))).join(' · ')}</span>`:''};
/* What the turned card adds below the question, which stays where it is. Every kind has the same parts in the same order: the other language, a small line, a picture, a box. */
function hinten(it,w){const e=w?DICT[w]:it,s=w?wordTxt(w):it.k,small=w?fcForms(w):it.small||rich(it.info),box=w?e.ex?EX(e.ex[0],e.ex[1]):'':it.sit?EX(it.sit,it.sen):`<div class="say"><p class="ens">${rich(it.info)}</p></div>`;
 return `<div class="fc-a">${G.kdir=='e'?`<h2>${w?wordHTML(w):qde(s)}</h2>${sayBtn(s)}`:''}${G.kdir!='e'||w&&mean(w)!=enMean(w)?`<p class="mean">${esc(w?mean(w):t(it.L[1]))}</p>`:''}${small?`<p class="mute">${small}</p>`:''}${e.pic?`<span class="pic sm">${e.pic}</span>`:''}</div>${box}`}
/* A cross and a check mark; the words are there for screen readers. */
const jn=(s,d)=>`<span role="img" aria-label="${t(s)}">${svg(`<path d="${d}" class="s"/>`)}</span>`;
async function karte(x){const w=typeof x=='string'?x:'',it=w?null:x,s=w?wordTxt(w):it.k,B=$('scene').classList,had=B.contains('noart');B.add('noart');try{
  enOpen='';ANS=null;if(G.kdir!='e')sayNow(s);await ask(`<div class="fc">${vorn(it,w)}</div>`,[],{bar:`<button class="btn main wide" data-next>${t('Show')}</button>`,met:1});
  hush();enOpen='';ANS=1;sayNow(s);const p=ask(`<div class="fc back">${vorn(it,w)}${hinten(it,w)}</div>`,[[jn('Not yet','M6 6l12 12M18 6L6 18'),0,'tile'],[jn('Knew it','M4.500 12.500l5 5L19.500 7'),1,'tile']],{cls:'yn',met:1});if(askRes)askRes.karte=1;const ok=!!await p;hush();return ok}finally{if(!had)B.remove('noart')}}
addEventListener('keydown',e=>{if(!askRes?.karte||e.repeat||!/^Arrow(Left|Right)$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||$('pop').classList.contains('on')||$('sheet').classList.contains('on'))return;answer('pick',e.key=='ArrowRight'?1:0);e.preventDefault();e.stopImmediatePropagation()},true);
/* A tap on the card turns it as well. */
$('body').addEventListener('click',e=>{if(askRes?.rows?.length===0&&$('body').querySelector('.fc:not(.back)')&&!e.target.closest('button,.w'))answer('next')});
/* An expression on a card counts like one in the quiz. */
async function karteWendung(w){const s=wd(w),ok=await karte(w);s.n++;if(!ok)setLv(s,0);else if(isDue(s))setLv(s,(s.lv||0)+1);save();return ok}
const artHTML=()=>`<label class="dial mixd"><span>${t('Quiz')}</span><input type="range" class="kshare" min="0" max="100" step="25" value="${G.kshare*100}" aria-label="${t('Flashcards')}"><span>${t('Flashcards')}</span></label><p class="mid mute kmix">${mixText()}</p><div class="tabs two rdir"${G.kshare?'':' hidden'}><button data-k="d" aria-pressed="${G.kdir=='d'}">DE → EN</button><button data-k="e" aria-pressed="${G.kdir=='e'}">EN → DE</button></div>`;
const mixText=()=>G.kshare<=0?t('Quiz only'):G.kshare>=1?t('Flashcards only'):t('%1% flashcards',G.kshare*100);
document.addEventListener('input',e=>{const r=e.target.closest?.('.kshare');if(!r)return;G.kshare=r.value/100;save();const P=r.closest('.rarts');P.querySelector('.kmix').textContent=mixText();P.querySelector('.rdir').hidden=!G.kshare});
document.addEventListener('click',e=>{const b=e.target.closest?.('.rdir button');if(!b)return;G.kdir=b.dataset.k;save();for(const x of b.parentNode.children)x.setAttribute('aria-pressed',x==b)});
