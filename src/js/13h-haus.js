/* ---------- moving house ----------
   In the family years, whatever the career: six episodes, every other day. moebel: a room seen from above, and a sentence that says where
   something goes; every place that fits the sentence counts. */
Object.assign(LOOKS,{engel:{hair:'#a86b3c',top:'#2f6b5a',leg:'#33363f',skin:'#f3cba8',bun:1}});
Object.assign(WHO,{engel:'Frau Engel'});
const MOEBEL=[['Sofa','🛋️'],['Bett','🛏️'],['Fernseher','📺'],['Pflanze','🪴'],['Regal','📚'],['Lampe','💡'],['Stuhl','🪑'],['Kiste','📦'],['Klavier','🎹'],['Fahrrad','🚲'],['Spiegel','🪞']].map(([k,e])=>({k,e}));
const ZB=4,TUER=14,xy=i=>[i%ZB,Math.floor(i/ZB)],mE=k=>MOEBEL.find(m=>m.k==k).e;
/* How many things must stand there already, the sentence, the English, and does place i fit? P: thing -> place. The door is place 14, the window is above 1 and 2. */
const WOHIN9={
 links:[1,(x,a)=>[`Stell ${akkR(x)} links neben ${akkR(a)}.`,`Put ${enR(x)} to the left of ${enR(a)}.`],(i,P,a)=>i==P[a]-1&&P[a]%ZB>0],
 rechts:[1,(x,a)=>[`Stell ${akkR(x)} rechts neben ${akkR(a)}.`,`Put ${enR(x)} to the right of ${enR(a)}.`],(i,P,a)=>i==P[a]+1&&i%ZB>0],
 zwischen:[2,(x,a,b)=>[`Stell ${akkR(x)} zwischen ${akkR(a)} und ${akkR(b)}.`,`Put ${enR(x)} between ${enR(a)} and ${enR(b)}.`],(i,P,a,b)=>{const p=xy(P[a]),q=xy(P[b]),m=xy(i);return (p[1]==q[1]&&Math.abs(p[0]-q[0])==2||p[0]==q[0]&&Math.abs(p[1]-q[1])==2)&&m[0]*2==p[0]+q[0]&&m[1]*2==p[1]+q[1]}],
 fenster:[0,x=>[`Stell ${akkR(x)} ans Fenster.`,`Put ${enR(x)} by the window.`],i=>i==1||i==2],
 ecke:[0,x=>[`Stell ${akkR(x)} in eine Ecke.`,`Put ${enR(x)} in a corner.`],i=>[0,3,12,15].includes(i)],
 tuer:[0,x=>[`Stell ${akkR(x)} neben die Tür.`,`Put ${enR(x)} next to the door.`],i=>i==13||i==15],
 nicht:[0,x=>[`Stell ${akkR(x)} nicht ans Fenster, sondern neben die Tür.`,`Do not put ${enR(x)} by the window but next to the door.`],i=>i==13||i==15],
 mitte:[0,x=>[`Stell ${akkR(x)} in die Mitte des Zimmers.`,`Put ${enR(x)} in the middle of the room.`],i=>[5,6,9,10].includes(i)],
 linksw:[0,x=>[`Stell ${akkR(x)} an die linke Wand.`,`Put ${enR(x)} against the left wall.`],i=>i%ZB==0],
 rechtsw:[0,x=>[`Stell ${akkR(x)} an die rechte Wand.`,`Put ${enR(x)} against the right wall.`],i=>i%ZB==ZB-1]};
const passtHin=(f,P,A)=>{const voll=Object.values(P),R=[];for(let i=0;i<16;i++)if(i!=TUER&&!voll.includes(i)&&WOHIN9[f][2](i,P,...A))R.push(i);return R};
/* The next sentence: rather one about things that stand there already. */
function wohinSatz(x,P,last){const da=Object.keys(P),O={};for(const f in WOHIN9){if(f==last)continue;const n=WOHIN9[f][0];for(const A of n==0?[[]]:n==1?da.map(a=>[a]):da.flatMap(a=>da.filter(b=>b>a).map(b=>[a,b]))){const R=passtHin(f,P,A);if(R.length)(O[f]??=[]).push({f,R,s:WOHIN9[f][1](x,...A)})}}return any(O[any(Object.keys(O).flatMap(f=>Array(WOHIN9[f][0]+1).fill(f)))])}
const zimmerRows=(P,hot)=>Array.from({length:16},(_,i)=>{const k=Object.keys(P).find(k=>P[k]==i);return [`<span class="mo9${i==hot?' on':''}">${i==TUER?'🚪':k?mE(k):'&nbsp;'}</span>`,i,'tile']}),fenster='<div class="fen9"></div>';
SPIEL.moebel=async(S,n='6')=>{const T=shuffle(MOEBEL).slice(0,+n),P={};let good=0,last='';$('scene').classList.add('noart');
 try{for(const [i,{k:x,e}] of T.entries()){enOpen='';const o=wohinSatz(x,P,last),[s,en]=o.s;last=o.f;const kopf=`<h3 class="mid"><span class="big9">${e}</span> ${i+1} / ${n}</h3>`;sayNow(s);ANS=o.R[0];const a=await ask(kopf+EN(s,en)+fenster,zimmerRows(P),{cls:'room9',met:1}),ok=o.R.includes(a);P[x]=ok?a:o.R[0];if(ok){good++;used(s)}
   await mark(ok,EX(s,en)+fenster+`<div class="room9 rows still9">${zimmerRows(P,P[x]).map(r=>`<div class="tile">${r[0]}</div>`).join('')}</div>`)}}finally{$('scene').classList.remove('noart')}return good/ +n};
PLAY.moebel=()=>SPIEL.moebel({},'8');
const hausFolgen=()=>serie('haus'),hausDue=()=>{const H=G.haus||{n:0,d:0};return G.stage=='eltern'&&G.d>G.since&&H.n<hausFolgen().length&&G.d-H.d>1};
async function hausTag(){const L=hausFolgen(),H=G.haus??={k:'haus',n:0,d:0,f:{}},S=structuredClone(H);if(await kapitel(L[H.n],`${H.n+1} / ${L.length}`,S,()=>Object.assign(G.haus,S,{n:S.n+1,d:G.d}))&&G.req?.k=='job')G.req=null;hud();planSoon()}
const hausSays=()=>MOEBEL.flatMap(({k:x})=>Object.values(WOHIN9).flatMap(w=>w[0]==0?[w[1](x)[0]]:w[0]==1?MOEBEL.filter(m=>m.k!=x).map(m=>w[1](x,m.k)[0]):[]));
/* The build looks up the words of these. */
const HAUSWORT=[W('Stell den links rechts neben die das zwischen und'),W('ans Fenster in eine Ecke neben die Tür nicht sondern in die Mitte des Zimmers an die linke rechte Wand'),W('Sofa Bett Fernseher Pflanze Regal Lampe Stuhl Kiste Klavier Fahrrad Spiegel')];
