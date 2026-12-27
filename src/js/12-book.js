/* ---------- the book: words, grammar, culture ---------- */
let tab='w',query='';
const TABS=()=>[['w',t('Words')],['g',t('Grammar')],['c',t('Customs')]];
const pips=k=>{const l=G.sk[k]?.lv||0;return `<span class="pips" role="img" aria-label="${l}/${IVL.length-1}">${IVL.slice(1).map((_,i)=>`<b class="${i<l?'on':''}"></b>`).join('')}</span>`};
const flat=s=>s.toLowerCase().replace(/ä/g,'a').replace(/ö/g,'o').replace(/ü/g,'u').replace(/ß/g,'ss');
const wrow=k=>`<button class="cr" data-peek="${esc(k)}"><b>${wordHTML(k)}</b><i>${esc(mean1(k))}</i>${pips(k)}</button>`;
/* German in a grammar page is marked _…_; a line with | is a row of a table. */
const rich=s=>esc(t(s)).replace(/_([^_]+)_/g,(m,x)=>qde(x.replace(/&#39;/g,"'")));
const guideHTML=g=>{let h='',tb=[];const end=()=>{if(tb.length)h+=`<table class="gt">${tb.map(r=>`<tr>${r.map(c=>`<td>${rich(c)}</td>`).join('')}</tr>`).join('')}</table>`;tb=[]};for(const l of g.lines)if(l.includes(' | '))tb.push(l.split(' | '));else{end();h+=`<p>${rich(l)}</p>`}end();return h};
const lineage=()=>`<div class="life">${DATA.stages.map(s=>{const i=ORDER.indexOf(s.k),n=ORDER.indexOf(G.stage);return `<div class="${i==n?'on':i<n?'was':''}"><b>${s.pic}</b>${esc(t(s.en))}</div>`}).join('')}</div>`;
function page(){const B=$('bk');if(!B)return;for(const b of $('bt').children)b.setAttribute('aria-pressed',b.dataset.t==tab);$('bq').hidden=tab!='w';
 if(tab=='g')B.innerHTML=DATA.guide.map((g,i)=>`<button class="set" data-g="${i}"><span>${g.pic}</span><b>${esc(t(g.en))}</b></button>`).join('');
 else if(tab=='c'){/* Manners and customs by subject: something to practise, then the notes of the stages lived so far. */
  const now=ORDER.indexOf(G.stage),seen=k=>G.notes[k]||ORDER.slice(0,now).some(s=>Object.values(STAGES[s].place).some(p=>p.note==k)),btn=k=>`<button class="set" data-n="${k}"><span>${DATA.note[k].pic}</span><b>${esc(t(DATA.note[k].en))}</b></button>`,in1=new Set(DATA.custom.flatMap(c=>c.notes)),
   part=(h,first,L)=>first||L.length?`<h3>${h}</h3>${first}${L.map(btn).join('')}`:'';
  B.innerHTML=part('🧳 '+t('Tours'),DATA.tour.map(f=>`<button class="set" data-p="tour ${f.k}"><span>${f.pic}</span><b>${esc(t(f.en))}</b>${stars(G.fun['tour '+f.k]?.best||0)}</button>`).join(''),[])+DATA.custom.map(c=>{const id='knigge '+c.k;return part(`${c.pic} ${esc(t(c.en))}`,`<button class="set play" data-p="${id}"><span>${TITLE.knigge[0]}</span><b>${t('What do you do?')}</b>${stars(G.fun[id]?.best||0)}</button>`,c.notes.filter(seen))}).join('')+part('🎆 '+t('Festivals'),'',DATA.fest.map(f=>'fest'+f.k).filter(seen))+part('🧭 '+t('Everyday life'),'',Object.keys(DATA.note).filter(k=>!in1.has(k)&&!/^fest/.test(k)&&seen(k)))}
 else{const q=flat(query.trim());if(q)B.innerHTML=Object.keys(DICT).filter(k=>flat(k).includes(q)||flat(mean(k)).includes(q)||FORMS[query.trim()]==k).sort((a,b)=>(flat(b)==q)-(flat(a)==q)||(flat(b).startsWith(q)-flat(a).startsWith(q))||a.length-b.length).slice(0,60).map(wrow).join('')||`<p class="mute">${t('Nothing found')}</p>`;
  else B.innerHTML=ORDER.slice(0,ORDER.indexOf(G.stage)+1).reverse().map(s=>{const S=STAGES[s],n=stageWords(s).filter(learned).length;return `<details ${s==G.stage?'open':''}><summary>${S.pic} ${qde(S.de)}<span class="pr">${n} / ${stageWords(s).length}</span></summary>${Object.entries(S.words).map(([g,L])=>`<h3>${esc(t(S.group[g]))}</h3>${L.map(wrow).join('')}`).join('')}</details>`}).join('')}
 B.className=tab=='w'?'':'sets'}
const langBtn=id=>Object.keys(LANGS).length?`<button class="btn ghost" id="${id}">${G.lang=='en'?'Español':'English'}</button>`:'',otherLang=()=>{G.lang=G.lang=='en'?Object.keys(LANGS)[0]:'en';hudKey='';hud();save()};
function openBook(){query='';sheet(`${lineage()}${recallable().length>3?`<div class="row"><div>${t('Daily revision')}<span class="pr">${revDone()?'✓':dueNow().length||''}</span></div><button class="go" id="brev" aria-label="${t('Start')}">${I.go}</button></div>`:''}
 <div class="tabs" id="bt">${TABS().map(([k,n])=>`<button data-t="${k}">${n}</button>`).join('')}</div><input id="bq" type="search" placeholder="${t('Search')}" aria-label="${t('Search')}" autocomplete="off"><div id="bk"></div>
 <div class="foot"><button class="btn ghost" id="blook">${t('Appearance')}</button>${langBtn('blang')}<button class="btn ghost" id="bover">${t('Start over')}</button><small>${voiceLeft()} @@VER</small></div>`,'tall');inBook=true;page();{const l=$('sheet').querySelector('.life'),o=l.querySelector('.on');l.scrollLeft=o.offsetLeft-l.offsetLeft-90}
 $('bt').onclick=e=>{const b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;page()}};$('bq').oninput=e=>{query=e.target.value;page()};if($('brev'))$('brev').onclick=()=>{closeAll();dayStart(true)};$('blook').onclick=()=>lookSheet().then(()=>openBook());if($('blang'))$('blang').onclick=()=>{otherLang();openBook()};
 $('bover').onclick=e=>{if(e.target.dataset.sure){G=fresh();save();location.reload()}else{e.target.dataset.sure=1;e.target.textContent=t('Erase this life?')}};
 $('bk').onclick=e=>{const g=e.target.closest('[data-g]'),n=e.target.closest('[data-n]'),pl=e.target.closest('[data-p]');if(pl){closeAll();return playGame(pl.dataset.p)}if(!g&&!n)return;const G1=g&&DATA.guide[g.dataset.g];sub(g?`<div class="note"><span class="pic">${G1.pic}</span><h2>${qde(G1.de)}</h2>${guideHTML(G1)}</div>`:noteHTML(n.dataset.n))}}
/* A page inside the panel, with a way back. */
function sub(h){const s=$('sheet'),keep=[...s.childNodes],top=s.scrollTop,back=()=>{sheetUp=null;s.replaceChildren(...keep);s.scrollTop=top};s.replaceChildren();s.innerHTML=`<button class="ic back" aria-label="${t('Back')}">${I.back}</button><button class="ic close" data-close aria-label="${t('Close')}">${I.x}</button>${h}`;s.scrollTop=0;s.querySelector('.back').onclick=back;sheetUp=back}
$('bbk').onclick=openBook;
/* Games met so far. */
const argName=id=>{for(const s of ORDER)for(const p of Object.values(STAGES[s].place))if(p.play.includes(id))return p};
$('bgm').onclick=()=>{const L=Object.keys(G.fun).filter(titleOf).sort((a,b)=>G.fun[b].last-G.fun[a].last),many={};for(const id of L)many[id.split(' ')[0]]=(many[id.split(' ')[0]]||0)+1;
 sheet(`<h2>${t('Games')}</h2>${L.length?`<div class="sets">${L.map(id=>{const [g,a]=id.split(' '),T=titleOf(id),p=a&&many[g]>1&&argName(id);return `<button class="set" data-id="${id}"><span>${p?p.pic:T[0]}</span><b>${esc(t(T[2]))}</b>${stars(G.fun[id].best)}</button>`}).join('')}</div>`:`<p class="mute">${t('Games you come across are kept here.')}</p>`}`,'tall');
 $('sheet').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{closeAll();playGame(b.dataset.id)})};

/* ---------- appearance ---------- */
const HAIRS=['#e2b95c','#b5743a','#6b4a2c','#2b1d18','#a5402c','#c9c5c0'],SKINS=['#f8d9bd','#f0c39c','#d9a074','#a56d45','#6f4630'],TOPS=['#ffcc00','#d0342c','#3f86c9','#4b8f78','#c9527a','#7a5ba8'];
function lookHTML(){const L=myLook(),dots=(k,A)=>`<div class="dots">${A.map(c=>`<button data-k="${k}" data-c="${c}" aria-pressed="${L[k]==c}" style="--c:${c}" aria-label="${k}"></button>`).join('')}</div>`;return `<canvas id="lk"></canvas>${dots('hair',HAIRS)}${dots('skin',SKINS)}${dots('top',TOPS)}<div class="tabs two" id="lh"><button data-l="1" aria-pressed="${!!L.lang}">${t('Long hair')}</button><button data-l="" aria-pressed="${!L.lang}">${t('Short hair')}</button></div>`}
function lookPaint(){const c=$('lk');if(!c)return;const d=Math.min(devicePixelRatio||1,3);c.width=220*d;c.height=150*d;const x=c.getContext('2d');x.scale(d,d);x.fillStyle='#ffe58a';x.beginPath();x.roundRect(0,0,220,150,16);x.fill();x.save();x.beginPath();x.roundRect(0,0,220,150,16);x.clip();bust(x,72,96,1.25,{...LOOKS.job,...G.look});x.translate(166,132);x.scale(2,2);person(x,0,0,{...LOOKS.baby,...G.look},{dir:-1});x.restore()}
const lookWire=()=>{lookPaint();$('looks').onclick=e=>{const b=e.target.closest('[data-c],[data-l]');if(!b)return;if(b.dataset.c)G.look[b.dataset.k]=b.dataset.c;else G.look.lang=b.dataset.l?1:0;save();$('looks').innerHTML=lookHTML();lookPaint()}};
function lookSheet(){const p=sheet(`<h2>${t('Appearance')}</h2><div id="looks">${lookHTML()}</div><button class="btn main wide" data-close>${t('OK')}</button>`);lookWire();return p}
