/* ---------- flashcards ----------
   The other way to do the daily revision: see the question, turn the card, say honestly whether it was known. That answer decides when the
   word comes back, just as in the quiz; what was not known comes again in the same round.
   G.karten: '' the quiz, d: German first, e: English first. */
const vorn=(it,w)=>{const wort=!!w,k=wort?w:it.k,en=wort?enMean(w):t(it.L[1]);return G.karten=='e'?`<h2 class="fc-q">${esc(en)}</h2>`:`<h2 class="fc-q">${wort?wordHTML(w):qde(k)}</h2><div class="mid">${sayBtn(wort?wordTxt(w):k)}</div>`};
/* The plural, or how a verb goes on: er geht, er ging, er ist gegangen. */
const fcForms=k=>{const e=DICT[k];return e.g?e.only?t('only in the plural'):e.pl?`<span class="de" lang="de">die ${esc(e.pl)}</span>`:t('no plural'):e.v?`<span class="de" lang="de">${['h2','s','p'].map(f=>esc(verbSay(k,f)+(e.ref&&f=='h2'?' sich':''))).join(' · ')}</span>`:''};
function hinten(it,w){if(!w)return `<div class="fc-a"><h2>${qde(it.k)}</h2>${sayBtn(it.k)}<p class="mean">${esc(t(it.L[1]))}</p><p class="mute">${rich(it.info)}</p></div>`;const e=DICT[w],f=fcForms(w);
 return `<div class="fc-a">${e.pic?`<span class="pic sm">${e.pic}</span>`:''}<h2>${wordHTML(w)}</h2>${sayBtn(wordTxt(w))}${f?`<p class="mute">${f}</p>`:''}<p class="mean">${esc(mean(w))}</p></div>${e.ex?EX(e.ex[0],e.ex[1]):''}`}
async function karte(x){const w=typeof x=='string'?x:'',it=w?null:x,s=w?wordTxt(w):it.k,B=$('scene').classList,had=B.contains('noart');B.add('noart');try{
  enOpen='';ANS=null;if(G.karten!='e')sayNow(s);await ask(`<div class="fc">${vorn(it,w)}</div>`,[],{bar:`<button class="btn main wide" data-next>${t('Show')}</button>`,met:1});
  hush();enOpen='';ANS=1;sayNow(s);const p=ask(`<div class="fc back">${hinten(it,w)}</div>`,[[t('Not yet'),0,'tile'],[t('Knew it'),1,'tile']],{cls:'yn',met:1});if(askRes)askRes.karte=1;const ok=!!await p;hush();return ok}finally{if(!had)B.remove('noart')}}
addEventListener('keydown',e=>{if(!askRes?.karte||e.repeat||!/^Arrow(Left|Right)$/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey||$('pop').classList.contains('on')||$('sheet').classList.contains('on'))return;answer('pick',e.key=='ArrowRight'?1:0);e.preventDefault();e.stopImmediatePropagation()},true);
/* A tap on the card turns it as well. */
$('body').addEventListener('click',e=>{if(askRes&&!askRes.rows.length&&$('body').querySelector('.fc:not(.back)')&&!e.target.closest('button,.w'))answer('next')});
/* An expression on a card counts like one in the quiz. */
async function karteWendung(w){const s=wd(w),ok=await karte(w);s.n++;if(!ok)setLv(s,0);else if(isDue(s))setLv(s,(s.lv||0)+1);save();return ok}
/* What is asked besides the words: missed verb forms and patterns belong to the quiz, expressions to both. */
const daneben=(v,m)=>G.karten?dueWendung().slice(0,m).map(w=>()=>karteWendung(w)):[...missedVerbs().slice(0,v).map(x=>()=>verbForm(...x)),...dueMore(m)];
const artHTML=()=>`<div class="tabs two" id="rart"><button data-k="" aria-pressed="${!G.karten}">${t('Quiz')}</button><button data-k="d" aria-pressed="${!!G.karten}">${t('Flashcards')}</button></div>${G.karten?`<div class="tabs two" id="rdir"><button data-k="d" aria-pressed="${G.karten=='d'}">DE → EN</button><button data-k="e" aria-pressed="${G.karten=='e'}">EN → DE</button></div>`:''}`;
$('body').addEventListener('click',e=>{const b=e.target.closest('#rart button,#rdir button');if(!b)return;const k=b.dataset.k;if(b.closest('#rart')&&!!k==!!G.karten)return;if(G.karten)G.kdir=G.karten;G.karten=b.closest('#rart')&&k?G.kdir||'d':k;save();$('rarts').innerHTML=artHTML()});
