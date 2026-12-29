/* ---------- new words of the day ----------
   Eight unless changed in the book. In time every word of the game comes up here, so none waits to be looked for: one word of the stage, then three
   that so far only stand in some text (DATA.neu: stage, sentence, English): of this stage or an earlier one, first those never seen, then those
   seen but never explained, and at last those of later stages. */
const NEU=DATA.neu,newN=()=>G.newN??8;
const exOf=k=>DICT[k].ex||(NEU[k]?.[1]?NEU[k].slice(1):null);
function newWords(n=newN()){const a=ORDER.indexOf(G.stage),own=ORDER.slice(0,a+1).reverse().flatMap(s=>shuffle(stageWords(s).filter(unmet))),
  r=k=>{const [s,ex]=NEU[k],d=a-s;return (d<0?60-d:d+(seen(k)?30:0))+(ex?0:.9)-(d>=0&&inFocus(k)?20:0)},more=shuffle(Object.keys(NEU).filter(k=>unmet(k)&&(G.derb||!DERBW.has(k)))).map(k=>[r(k),k]).sort((x,y)=>x[0]-y[0]).slice(0,n).map(x=>x[1]),out=[];
 for(let i=0;out.length<n&&(i<own.length||i*3<more.length);i++)out.push(...[own[i],...more.slice(i*3,i*3+3)].filter(Boolean));return out.slice(0,n)}
/* In groups of four. What is left of the list is kept, so that leaving in between loses nothing. */
async function newRound(bar){const F=G.five;F.w??=newWords();const N=F.w.length;while(F.w.length){save();await drill(F.w.slice(0,4),k=>LEARN.has(k)?wordGame(k):wordToMean(k));F.w=F.w.slice(4);bar(1-F.w.length/N)}}
const newStep=()=>`<div class="row"><div>${t('New words a day')}</div><div class="step mini" id="bnew"><button data-by="-1" aria-label="${t('Less')}">−</button><b>${newN()}</b><button data-by="1" aria-label="${t('More')}">+</button></div></div>`;
const newStepWire=()=>$('bnew').onclick=e=>{const b=e.target.closest('button');if(!b)return;G.newN=clamp(newN()+ +b.dataset.by,0,30);save();$('bnew').querySelector('b').textContent=G.newN};
/* A few out of a list of texts: those with the most words never seen first. */
const frisch=L=>shuffle(L).map(x=>[Math.random()*1.5-Math.min(3,new Set((JSON.stringify(x).match(/[\p{L}][\p{L}’'-]*/gu)||[]).map(w=>FORMS[w]).filter(k=>k&&!seen(k))).size),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
