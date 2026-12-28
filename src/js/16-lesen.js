/* ---------- longer texts, own words, when things go wrong ----------
   DATA.text: texts in paragraphs, about 50 words at university, 100 at work, 200 at the end. A text is read as a whole, the second time heard;
   then come questions on all of it, for most the order of events, and a retelling. What the player writes is not marked: an example stands beside it.
   DATA.klemme: three turns each with one reply that works. The two others are rude, miss the point or change the meaning with a word; the other person answers to each.
   State: G.lt {title: times}, G.own [{k,t}]. */
Object.assign(LOOKS,{beraterin:{hair:'#5a3a24',top:'#7a5ba8',leg:'#33363f',skin:'#eebf97',lang:1},bodenfrau:{hair:'#2b1d18',top:'#a8231c',leg:'#33363f',skin:'#f3cba8',bun:1},anrufer:{hair:'#3a332d',top:'#4a4f5c',leg:'#33363f',skin:'#eebf97'},leitstelle:{hair:'#7a4a2a',top:'#d8574a',leg:'#33363f',skin:'#f3cba8'},leitung:{hair:'#c9c5c0',top:'#3f7fa8',leg:'#33363f',skin:'#f3cba8',lang:1},praxis:{hair:'#a5502c',top:'#e9f1f0',leg:'#33363f',skin:'#f5d2b4',bun:1}});
Object.assign(WHO,{beraterin:'Kundendienst',bodenfrau:'Gepäckdienst',anrufer:'Anrufer',leitstelle:'Leitstelle',leitung:'Notdienst',praxis:'Praxis'});
const MANN=new Set(['alex','leitstelle','schulz','emre','kellner','nachbar','anrufer','heinz','paul']);
const lt=k=>G.lt[k]||0,didText=k=>{G.lt[k]=lt(k)+1;save()};
/* Least often seen first, then the nearest stage. */
const nextLong=L=>{const now=ORDER.indexOf(G.stage),O=L.filter(x=>ORDER.indexOf(x.s)<=now);return (O.length?O:L).map(x=>[lt(x.k||x.de)*100+now-ORDER.indexOf(x.s)+Math.random()*.5,x]).sort((a,b)=>a[0]-b[0])[0][1]};
const noArt=async f=>{$('scene').classList.add('noart');try{return await f()}finally{$('scene').classList.remove('noart');hush()}};
const nextBtn=(s=t('Next'))=>`<button class="btn main wide" data-next>${s}</button>`;

/* Paragraphs to read, or to hear one after the other with the text behind a button. */
const absatz=(x,ear)=>`<article class="lang${x.P.length>3?' lg':''}">${x.P.map(([s,en])=>ear?`<div class="say hear" data-text="${esc(s)}"><div class="ear"><button class="ic" data-say="${esc(s)}" aria-label="${t('Listen')}">${I.spk}</button></div><div class="sbar"><button class="en" data-en="${esc(s)}">DE</button><button class="en" data-en="${esc(t(en))}">${esc(G.lang.toUpperCase())}</button></div></div>`:`<div class="say"><p>${de(s)}</p>${enBtn(en,s)}</div>`).join('')}</article>`;
const kopf=(pic,s,extra='')=>`<h3 class="kap">${pic} ${de(s)}${extra}</h3>`;
const sayAll=async L=>{let n;for(const s of L){if(n&&n!=VOICE.turn)return;const p=speak(s);n=VOICE.turn;await p;await wait(400)}};
/* Events in the order they happened; a wrong tap shows and waits for another one. */
async function folgeVon(top,L){let left=shuffle(L.map((_,i)=>i)),n=0,ok=true;while(left.every((v,i)=>v==i))left=shuffle(left);
 while(left.length>1){ANS=n;enOpen='';const a=await ask(`${top}<h3>${n?t('And then?'):t('What happens first?')}</h3>${n?`<ol class="folge">${L.slice(0,n).map(s=>`<li>${de(s)}</li>`).join('')}</ol>`:''}`,left.map(i=>[plain(L[i]),i,'tile']),{cls:'opts'});
  if(a==n){n++;left=left.filter(i=>i!=a)}else{ok=false;document.querySelector('#body .hit')?.classList.add('no');await wait(700)}}
 ANS=null;await tell(`${top}<ol class="folge">${L.map(s=>`<li>${de(s)}</li>`).join('')}</ol>`,t('Next'));return ok}
/* Free writing. The example marks the words both have in common; what was written last time stands below. */
async function eigene(o,k,top='',pics=''){const old=G.own.find(x=>x.k==k),both=s=>new Set(bareText(s).toLowerCase().split(' ').filter(w=>w.length>3));ANS=null;enOpen='';
 const p=ask(`${top}${pics}<div class="say"><p>${de(o.q)}</p>${enBtn(o.qe,o.q)}</div>${o.help?`<div class="hilf">${o.help.map(h=>`<span>${de(h)}</span>`).join('')}</div>`:''}<textarea id="own" lang="de" rows="5" maxlength="900" autocomplete="off" aria-label="${t('In your own words')}" placeholder="${t('In your own words')}"></textarea>`,[],{bar:nextBtn(t('Compare'))});let text='';const E=$('own');E.oninput=()=>text=E.value;await p;text=text.trim();
 const W1=both(text);if(text){G.own=[{k,t:text},...G.own.filter(x=>x!=old)].slice(0,60);used(text);save()}enOpen='';
 await tell(`${top}<h3>${t('An example')}</h3><div class="say"><p>${parseDe(o.de).map(x=>x.word&&W1.has(x.t.toLowerCase())?`<mark>${qde(x.t)}</mark>`:qde(x.t)).join('')}</p>${enBtn(o.en,o.de)}</div>${text?`<h3>${t('Yours')}</h3><div class="say mine"><p lang="de">${esc(text)}</p></div>`:''}${old?`<h3>${t('Last time')}</h3><div class="say mine"><p lang="de">${esc(old.t)}</p></div>`:''}`,t('Next'))}

Object.assign(PLAY,{
 text:()=>noArt(async()=>{const x=nextLong(DATA.text),ear=lt(x.de)%2==1&&!G.mute,top=kopf(x.pic,x.de),more=`<details class="nochmal"><summary>${t('The text')}</summary>${absatz(x)}</details>`;let n=0,of=0;ANS=null;enOpen='';
  const p=tell(top+absatz(x,ear),t('Next'));if(ear)sayAll(x.P.map(p=>p[0]));await p;hush();
  for(const [q,qe,...A] of x.q){of++;enOpen='';n+=await pick(`${top}<div class="ask1">${de(q)}</div>${enBtn(qe)}${more}`,A[0],A.slice(1),{html:plain,text:q,why:EX(q,qe)+line(de(A[0]),'sm')})}
  if(x.o){of++;n+=await folgeVon(top,x.o)}if(n>=of*.6)for(const [s] of x.P)used(s);didText(x.de);
  await eigene({q:W('Worum geht es? Schreib zwei oder drei Sätze!'),qe:'What is it about? Write two or three sentences!',de:x.own[0],en:x.own[1]},'t:'+x.de,top,more);return n/of}),
 eigen:()=>noArt(async()=>{const x=nextLong(DATA.eigen);await eigene(x.own,'e:'+x.de,kopf('',x.de),`<div class="bilder${x.pics.length<2?' one':''}">${x.pics.map(p=>`<i>${p}</i>`).join('')}</div>`);didText(x.de);return 1}),
 async klemme(){const x=nextLong(DATA.klemme),v=MANN.has(x.who)?'♂':'♀',F1=['😠','🙁','😐','🙂','😊'];let mood=1,n=0;const top=()=>kopf(x.pic,x.de,` <span class="face">${F1[mood]}</span>`),pic=()=>x.tel?art('phone',x.who):art('room',x.who,{e:[x.pic]}),
   says=(s,en)=>`<div class="say"><small>${esc(WHO[x.who])}</small><p>${de(s)}</p>${enBtn(en,v+s)}</div>`,hears=(s,en)=>`<div class="say hear" data-text="${esc(s)}"><small>${esc(WHO[x.who])}</small><div class="ear"><button class="ic" data-say="${v+esc(s)}" aria-label="${t('Listen')}">${I.spk}</button></div><div class="sbar"><button class="en" data-en="${esc(s)}">DE</button><button class="en" data-en="${esc(t(en))}">${esc(G.lang.toUpperCase())}</button></div></div>`;
  pic();ANS=null;enOpen='';await tell(kopf(x.pic,x.de)+EN(x.sit[0],x.sit[1]),t('Next'));
  for(const T1 of x.S){enOpen='';ANS=T1.a[0];const ear=x.tel&&!G.mute;if(ear)sayNow(v+T1.de);const a=await ask(top()+(ear?hears:says)(T1.de,T1.en),shuffle([...T1.a]).map(o=>[plain(o[0]),o,'tile']),{cls:'opts'}),ok=a==T1.a[0];hush();
   if(ok){n++;used(a[0])}mood=clamp(mood+(ok?1:-1),0,4);enOpen='';ANS=null;if(!G.mute)sayNow(v+a[2]);
   await tell(`${top()}<div class="say me"><p>${de(a[0])}</p>${enBtn(a[1],a[0])}</div>${says(a[2],a[3])}${ok?'':`<p class="hint">${rich(a[4])}</p>${line('✓ '+de(T1.a[0][0]),'sm')}`}`,t('Next'));hush()}
  didText(x.k);await noArt(()=>eigene(x.own,'k:'+x.k,kopf(x.pic,x.de)));return n/3}});
Object.assign(TITLE,{text:['📖','Lesen und erzählen','Longer texts'],eigen:['✍️','Mit eigenen Worten','In your own words'],klemme:['😬','Wenn etwas schiefgeht','When things go wrong']});
