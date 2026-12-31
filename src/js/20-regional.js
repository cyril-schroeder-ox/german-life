/* ---------- German by region ----------
   From the travelling year on: everyday things that have another name elsewhere, and visits to relatives in a village.
   State: G.rg {standard word:{lv,due,n}}, G.rgD the day the last one was met on the way, G.dorf {n visits, d day of the last}. */
const RGAB=ORDER.indexOf('reise'),RG=Object.fromEntries(DATA.gegend.map(x=>[x.k,x]));
const GEB={n:[W('im Norden'),9.5,54],hh:[W('in Hamburg'),10,53.5],be:[W('in Berlin'),13.4,52.5],o:[W('im Osten'),13,51.2],w:[W('im Westen'),7,51.2],he:[W('in Hessen'),9,50.4],sw:[W('im Südwesten'),8.9,48.6],by:[W('in Bayern'),11.8,48.8],a:[W('in Österreich'),14.3,47.5],ch:[W('in der Schweiz'),8.1,46.8]};
/* Berlin lies in the east and Hamburg in the north: neither is offered against the other. */
const sagtMan=(v,p)=>[...v.o,...v.x].some(q=>q==p||/^(n hh|hh n|o be|be o)$/.test(q+' '+p));
/* The map with a pin at the place asked about (o.on) or wherever o.x has another name. */
ARTS.gegend=(c,W1,H,o={})=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#9ccbd8');g.addColorStop(1,'#c9d8c4');c.fillStyle=g;c.fillRect(0,0,W1,H);for(const [k,L] of LANDS){c.beginPath();for(let i=0;i<L.length;i+=2){const [x,y]=geo(L[i],L[i+1],W1,H);i?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.fillStyle=k;c.fill();c.strokeStyle='#fff';c.lineWidth=2;c.lineJoin='round';c.stroke()}
 const P=o.on?[o.on]:[...new Set((o.x?.v||[]).flatMap(v=>v.o))];for(const p of P){const [x,y]=geo(...GEB[p].slice(1),W1,H);c.fillStyle='#d0342c';c.beginPath();c.arc(x,y,8,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=2.5;c.stroke()}};
const rgRows=x=>`<div class="orte">${x.v.map(v=>`<div><span><b class="de" lang="de">${esc(v.de)}</b><small>${v.o.map(p=>de(GEB[p][0])).join(', ')}</small></span>${sayBtn(v.de)}</div>`).join('')}</div>`;
const rgCard=x=>`<div class="note"><h2>${x.pic} ${qde(x.k)}</h2><div class="sbar">${sayBtn(x.k)}<span class="ens">${esc(t(x.en))}</span></div>${rgRows(x)}<p>${rich(x.info)}</p></div>`;
const rgMet=()=>DATA.gegend.filter(x=>G.rg[x.k]),rgNext=()=>DATA.gegend.find(x=>!G.rg[x.k]),dueRegional=()=>shuffle(rgMet().filter(x=>isDue(G.rg[x.k]))),rgNow=()=>ORDER.indexOf(G.stage)>=RGAB&&rgNext()&&G.d-(G.rgD||0)>2;
const rgArt=x=>/!$/.test(x.k)?'g':/^Viertel/.test(x.k)?'z':/^(der|die|das) /.test(x.k)?'n':x.k[0]=='d'?'j':'v';
/* What is never right: other things of the same kind, those already met and the neighbours in the list first. */
const RGMORE={g:[W('Danke!'),W('Bitte!')],z:[W('Viertel nach elf'),W('Viertel vor zehn')],j:[W('letztes Jahr'),W('nächstes Jahr')],n:[],v:[]};
function rgOther(x,v){const i=DATA.gegend.indexOf(x),a=rgArt(x);return [...DATA.gegend.filter(y=>y!=x&&rgArt(y)==a&&!x.v.some(z=>z.de==y.k)&&!y.v.some(z=>z.de==v.de)).sort((p,q)=>!G.rg[p.k]-!G.rg[q.k]||Math.abs(DATA.gegend.indexOf(p)-i)-Math.abs(DATA.gegend.indexOf(q)-i)).map(y=>y.k).slice(0,a=='n'?4:2),...RGMORE[a]].slice(0,4)}
const RGASK=[
 async(x,v,p)=>{art('gegend',null,{on:p});return pick(line(plain(v.de))+`<div class="mid">${sayBtn(v.de)}</div><div class="ask1 mid">${de(W('Das sagt man')+' '+GEB[p][0]+'. '+W('Was heißt das?'))}</div>`,x.k,keep('gw',()=>shuffle(rgOther(x,v)).slice(0,2)),{html:plain,cls:'opts mid',text:x.k,why:rgCard(x)})},
 async(x,v,p)=>{const L=keep('gw',()=>{const own=x.v.filter(y=>y!=v&&!sagtMan(y,p)).map(y=>y.de),far=rgMet().filter(y=>y!=x&&rgArt(y)==rgArt(x)).flatMap(y=>y.v).filter(y=>y.de!=v.de&&y.de!=x.k&&!x.v.some(z=>z.de==y.de)).sort((a,b)=>sagtMan(b,p)-sagtMan(a,p)).map(y=>y.de);return [...new Set([...shuffle(own).slice(0,1),...far.slice(0,3),...own])].slice(0,2)});if(L.length<2)return RGASK[0](x,v,p);
  art('gegend',null,{on:p});return pick(line(de(x.k))+`<div class="mid">${enBtn(x.en,x.k)}</div><div class="ask1 mid">${de(W('Wie sagt man das')+' '+GEB[p][0]+'?')}</div>`,v.de,L,{html:plain,cls:'opts mid',text:x.k,say:v.de,met:1,why:rgCard(x)})},
 async(x,v,p)=>{const L=keep('gw',()=>shuffle(Object.keys(GEB).filter(q=>!sagtMan(v,q))).slice(0,2));if(L.length<2)return RGASK[0](x,v,p);art('gegend');
  return pick(line(plain(v.de))+`<div class="mid">${sayBtn(v.de)}</div><div class="ask1 mid">${de(W('Wo sagt man das?'))}</div>`,GEB[p][0],L.map(q=>GEB[q][0]),{html:plain,cls:'opts mid',met:1,say:v.de,why:rgCard(x)})}];
const rgSt=x=>G.rg[x.k]??={lv:0,due:0,n:0},rgEnd=(s,ok)=>{if(!ok)setLv(s,0);else if(isDue(s))setLv(s,(s.lv||0)+1);save();return ok};
async function askRegional(x){const s=rgSt(x);enOpen='';const m=keep('m',()=>s.n++),v=x.v[keep('v',()=>rnd(x.v.length))],p=keep('p',()=>any(v.o));return rgEnd(s,await RGASK[m%3](x,v,p))}
async function karteRegional(x,rep){const s=rgSt(x),v=x.v[rep.v??=rnd(x.v.length)],ok=await karte({k:v.de,L:[0,`${t(x.en)} (${v.o.map(p=>t(GEBEN[p])).join(', ')})`],info:`_${x.k}_: ${x.info}`});s.n++;return rgEnd(s,ok)}
const GEBEN={n:'the north',hh:'Hamburg',be:'Berlin',o:'the east',w:'the west',he:'Hesse',sw:'the south-west',by:'Bavaria',a:'Austria',ch:'Switzerland'};
async function zeigRegional(x){rgSt(x);G.rgD=G.d;art('gegend',null,{x});enOpen='';ANS=null;await tell(rgCard(x),t('Next'))}
async function meetRegional(x){await zeigRegional(x);await askRegional(x);rgSt(x).due=Date.now()+IVL[0];save()}
/* Three new ones, then these and what is due. */
Object.assign(PLAY,{async gegend(){const N=DATA.gegend.filter(x=>!G.rg[x.k]).slice(0,3),D=dueRegional().slice(0,6-N.length),R=shuffle(rgMet().filter(x=>!D.includes(x))).slice(0,6-N.length-D.length);for(const x of N)await zeigRegional(x);return rounds(shuffle([...N,...D,...R]),askRegional)}});
TITLE.gegend=['🥖','Hier so, dort so','The same thing by another name'];
const regionalPage=()=>`<h2>${t('The same thing by another name')} <span class="pr">${rgMet().length} / ${DATA.gegend.length}</span></h2>${DATA.gegend.map(x=>`<details class="gegend"><summary><span>${x.pic}</span><b class="de" lang="de">${esc(x.k)}</b><small class="de" lang="de">${x.v.map(v=>esc(v.de.replace(/^(der|die|das) /,''))).join(', ')}</small></summary><div class="sbar">${sayBtn(x.k)}<span class="ens">${esc(t(x.en))}</span></div>${rgRows(x)}<p>${rich(x.info)}</p></details>`).join('')}<button class="btn main wide" data-p>${t('Practise')}</button>`;

/* Visits to the village, a few days apart. */
Object.assign(LOOKS,{resi:{hair:'#c9c5c0',top:'#2f6b5a',leg:'#7a2f2a',skin:'#f3cba8',bun:1,apron:'#f6f3ea'},sepp:{hair:'#d8d2c8',top:'#d0342c',leg:'#5b4a3a',skin:'#ecbf9b',cap:'#4a5a3a'}});
Object.assign(WHO,{resi:'Tante Resi',sepp:'Onkel Sepp'});
const DORF=serie('dorf'),dorfDue=()=>ORDER.indexOf(G.stage)>=RGAB&&G.d>G.since&&(G.dorf?.n||0)<DORF.length&&G.d-(G.dorf?.d||-9)>2;
async function dorfTag(){const n=G.dorf?.n||0,F=DORF[n];if(F&&await kapitel(F,`${n+1} / ${DORF.length}`,{f:{}},()=>{G.dorf={n:n+1,d:G.d};if(n+1==DORF.length)G.notes.dorf=G.d})&&G.req?.k=='job')G.req=null;hud();planSoon()}
const regionSays=()=>[...DATA.gegend.flatMap(x=>[x.k,...x.v.map(v=>v.de)])];
