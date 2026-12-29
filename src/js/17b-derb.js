/* ---------- crude words ----------
   An optional chapter (G.derb), for understanding what people really say: literally, how strong it is, with whom, and what to say instead. Switched off, its
   expressions and words come up nowhere; switched on, they join the expressions, a new one every other day at most. */
const STARK=['','harmless','rude','very rude'];
const derbInfo=w=>`<p class="stark" data-st="${w.st}"><b>${'●'.repeat(w.st)}${'○'.repeat(3-w.st)}</b> ${t(STARK[w.st])}</p><div class="say"><small>${t('Say this instead')}</small><p>${de(w.mild)}</p></div>`;
const DERBASK=[WDASK[0],WDASK[1],async w=>w.st<2?WDASK[0](w):pick(EN(w.sit,w.sen)+`<div class="ask1">${de(W('Deine Chefin hört zu. Was sagst du?'))}</div>`,w.mild,shuffle(WD.filter(x=>x.g=='c'&&x!=w&&x.st>1&&x.L[1].at(-1)==w.L[1].at(-1))).slice(0,1).map(x=>x.k).concat(w.k),{html:plain,cls:'opts',text:w.mild,say:w.mild,why:wdCard(w)})];
const derbSays=()=>[W('Deine Chefin hört zu. Was sagst du?'),...DATA.derb.flatMap(w=>[w.L[0].replace(/[[\]]/g,''),w.sit,w.mild])];
const derbHTML=()=>`<h2>${t('Crude words')}</h2>${WD.filter(w=>w.g=='c').sort((a,b)=>a.st-b.st).map(w=>`<details class="derb"><summary><span class="de" lang="de">${esc(w.k)}</span><span class="pr">${'●'.repeat(w.st)}</span></summary>${wdCard(w)}<div class="say"><p>${de(w.sit)}</p>${enBtn(w.sen,w.sit)}</div></details>`).join('')}<button class="btn main wide" data-p>${t('Practise')}</button>`;
PLAY.derb=()=>rounds(shuffle(WD.filter(w=>w.g=='c')).sort((a,b)=>(G.sp[a.k]?.due||0)-(G.sp[b.k]?.due||0)).slice(0,6),askWendung);
TITLE.derb=['🤬','Schimpfwörter','Crude words'];
