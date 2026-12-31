/* ---------- five minutes a day ----------
   One button: a few words due, a few new ones and a game. Then the day is done, and a story goes on by one page that ends where it gets exciting.
   Seven days in a row bring something to wear. A missed day is covered by a spare one; there are never more than two of those. */
const RECAP=12,GIFTS=[['Schal','n'],['Sonnenbrille','f'],['Mütze','h'],['Halstuch','n'],['Strohhut','h'],['Brille','f'],['Blume','h'],['Fliege','n'],['Kopfhörer','h'],['Schnurrbart','f'],['Fahrradhelm','h'],['Kette','n'],['Regenhut','h'],['Schleife','h'],['Krawatte','n'],['Taucherbrille','f'],['Kochmütze','h'],['Medaille','n'],['Blumenkranz','h'],['Lebkuchenherz','n'],['Zylinder','h'],['Clownsnase','f'],['Baskenmütze','h'],['Kuckucksuhr','n'],['Trachtenhut','h'],['Krone','h'],['Hut','h']];
const dayDone=()=>G.five.d==dkey(0);
/* What is worn, on a head whose middle is at 0,-16 and which is 50 wide. */
const WEAR={
 Schal(c){rr(c,-24,8,48,14,7,'#d0342c');rr(c,6,14,13,34,5,'#b02a22');c.fillStyle='#f6f3ea';for(const y of [36,42])c.fillRect(6,y,13,3)},
 Halstuch(c){c.fillStyle='#2f6fb5';c.beginPath();c.moveTo(-23,9);c.quadraticCurveTo(0,20,23,9);c.lineTo(3,38);c.lineTo(-3,38);c.fill();c.fillStyle='#fff';for(const [x,y] of [[-9,17],[0,20],[9,17],[-4,27],[4,27]]){c.beginPath();c.arc(x,y,1.7,0,7);c.fill()}},
 Fliege(c){c.fillStyle='#7a2f8a';for(const s of [-1,1]){c.beginPath();c.moveTo(0,20);c.lineTo(s*17,11);c.lineTo(s*17,29);c.fill()}rr(c,-4,15,8,10,3,'#5e2069')},
 Kette(c){for(let i=0;i<13;i++){const a=.35+i/12*(Math.PI-.7);c.fillStyle='#fdfaf0';c.strokeStyle='#cfc4a8';c.lineWidth=1;c.beginPath();c.arc(Math.cos(a)*20,8+Math.sin(a)*20,3.2,0,7);c.fill();c.stroke()}},
 Krawatte(c){c.fillStyle='#1f7a43';c.beginPath();c.moveTo(-6,14);c.lineTo(6,14);c.lineTo(3,22);c.lineTo(8,50);c.lineTo(0,58);c.lineTo(-8,50);c.lineTo(-3,22);c.fill();c.strokeStyle='#ffcc00';c.lineWidth=2.5;for(const y of [32,41]){c.beginPath();c.moveTo(-5,y+4);c.lineTo(5,y-2);c.stroke()}},
 Medaille(c){c.strokeStyle='#d0342c';c.lineWidth=5;c.beginPath();c.moveTo(-17,12);c.lineTo(0,38);c.lineTo(17,12);c.stroke();c.fillStyle='#f2b632';c.beginPath();c.arc(0,43,11,0,7);c.fill();c.strokeStyle='#c98a10';c.lineWidth=2;c.stroke();txt(c,'1',0,44,14,'#7a5200')},
 Lebkuchenherz(c){c.strokeStyle='#d0342c';c.lineWidth=3;c.beginPath();c.moveTo(-16,12);c.lineTo(0,30);c.lineTo(16,12);c.stroke();const h=(s,k)=>{c.fillStyle=k;c.beginPath();c.moveTo(0,46+14*s);c.bezierCurveTo(-32*s,46-4*s,-16*s,46-24*s,0,46-11*s);c.bezierCurveTo(16*s,46-24*s,32*s,46-4*s,0,46+14*s);c.fill()};h(1,'#fff');h(.88,'#8a5228');txt(c,'♥',0,46,13,'#ff9ab5')},
 Kuckucksuhr(c){c.strokeStyle='#4a2f1a';c.lineWidth=2;c.beginPath();c.moveTo(-15,12);c.lineTo(0,26);c.lineTo(15,12);c.stroke();rr(c,-11,32,22,22,2,'#8a5d31');c.fillStyle='#5b3a1c';c.beginPath();c.moveTo(-16,34);c.lineTo(0,22);c.lineTo(16,34);c.fill();c.fillStyle='#fffdf6';c.beginPath();c.arc(0,43,7,0,7);c.fill();c.strokeStyle='#1d1d1b';c.lineWidth=1.6;c.beginPath();c.moveTo(0,38);c.lineTo(0,43);c.lineTo(4,45);c.stroke()},
 Sonnenbrille(c){c.fillStyle='#17191c';for(const x of [-10,10]){c.beginPath();c.roundRect(x-9,-20,18,14,[4,4,8,8]);c.fill()}c.fillRect(-25,-19,50,3);c.fillStyle='rgba(255,255,255,.35)';for(const x of [-15,5])c.fillRect(x,-17,5,3)},
 Brille(c){c.strokeStyle='#7a3b1c';c.lineWidth=2.6;for(const x of [-10,10]){c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(x,-13,8.5,0,7);c.fill();c.stroke()}c.beginPath();c.moveTo(-1.5,-14);c.lineTo(1.5,-14);c.moveTo(-18,-14);c.lineTo(-25,-16);c.moveTo(18,-14);c.lineTo(25,-16);c.stroke()},
 Schnurrbart(c){c.fillStyle='#2b1d18';for(const s of [-1,1]){c.beginPath();c.moveTo(0,-5);c.bezierCurveTo(s*8,-9,s*13,-1,s*20,-6);c.bezierCurveTo(s*17,4,s*6,4,0,-1);c.fill()}},
 Taucherbrille(c){rr(c,-27,-19,54,7,2,'#1f5fa8');rr(c,-20,-24,40,20,8,'#ffcc00');rr(c,-16,-21,32,14,5,'rgba(160,220,240,.85)');c.fillStyle='#2a1d18';for(const x of [-9,9]){c.beginPath();c.ellipse(x,-13,2.6,3.6,0,0,7);c.fill()}c.strokeStyle='#ff7a3c';c.lineWidth=5;c.beginPath();c.moveTo(27,-4);c.lineTo(30,-50);c.stroke()},
 Clownsnase(c){c.fillStyle='#e02f2f';c.beginPath();c.arc(0,-8,6.5,0,7);c.fill();c.fillStyle='rgba(255,255,255,.55)';c.beginPath();c.arc(-2,-10,2,0,7);c.fill()},
 Mütze(c){dome(c,'#ffcc00',-50);rr(c,-29,-34,58,10,5,'#e0a800');c.fillStyle='#fff';c.beginPath();c.arc(0,-60,8,0,7);c.fill()},
 Strohhut(c){c.fillStyle='#e3c06a';c.beginPath();c.ellipse(0,-32,42,8,0,0,7);c.fill();rr(c,-21,-54,42,23,9,'#edd089');rr(c,-21,-40,42,7,0,'#d0342c')},
 Blume(c){for(let i=0;i<6;i++){const a=i*Math.PI/3;c.fillStyle='#ff8fb0';c.beginPath();c.arc(20+Math.cos(a)*7,-34+Math.sin(a)*7,5,0,7);c.fill()}c.fillStyle='#ffcc00';c.beginPath();c.arc(20,-34,4.5,0,7);c.fill()},
 Kopfhörer(c){c.strokeStyle='#23282b';c.lineWidth=6;c.beginPath();c.arc(0,-18,29,Math.PI,0);c.stroke();for(const x of [-34,24])rr(c,x,-24,10,22,5,'#d0342c')},
 Fahrradhelm(c){dome(c,'#2f7fd0',-54);c.fillStyle='#fff';for(const x of [-13,0,13]){c.beginPath();c.ellipse(x,-44+Math.abs(x)*.25,3,9,x*.03,0,7);c.fill()}c.strokeStyle='#23282b';c.lineWidth=2;c.beginPath();c.moveTo(-26,-28);c.lineTo(-10,11);c.moveTo(26,-28);c.lineTo(10,11);c.stroke()},
 Regenhut(c){c.fillStyle='#e8b400';c.beginPath();c.moveTo(-38,-24);c.quadraticCurveTo(0,-40,38,-24);c.lineTo(24,-38);c.lineTo(-24,-38);c.fill();dome(c,'#ffcc00',-52,-33)},
 Schleife(c){c.fillStyle='#d0342c';for(const s of [-1,1]){c.beginPath();c.moveTo(0,-49);c.quadraticCurveTo(s*22,-66,s*22,-48);c.quadraticCurveTo(s*20,-36,0,-49);c.fill()}c.fillStyle='#a82019';c.beginPath();c.arc(0,-49,5,0,7);c.fill()},
 Kochmütze(c){c.fillStyle='#fff';c.strokeStyle='#d8d2c2';c.lineWidth=1.5;for(const [x,y,r] of [[-16,-58,13],[16,-58,13],[0,-64,16]]){c.beginPath();c.arc(x,y,r,0,7);c.fill();c.stroke()}rr(c,-23,-56,46,26,3,'#fff');c.strokeRect(-23,-38,46,.1)},
 Blumenkranz(c){for(let i=0;i<9;i++){const a=Math.PI+i/8*Math.PI,x=Math.cos(a)*26,y=-26+Math.sin(a)*20;c.fillStyle='#5a9a4a';c.beginPath();c.arc(x+3,y+3,5,0,7);c.fill();c.fillStyle=['#fff','#ff8fb0','#ffcc00'][i%3];c.beginPath();c.arc(x,y,5.5,0,7);c.fill();c.fillStyle='#e08a00';c.beginPath();c.arc(x,y,2,0,7);c.fill()}},
 Zylinder(c){rr(c,-20,-82,40,50,3,'#23262b');rr(c,-20,-46,40,8,0,'#7a2f8a');rr(c,-34,-37,68,6,3,'#23262b')},
 Baskenmütze(c){c.fillStyle='#a8262f';c.beginPath();c.ellipse(-4,-42,33,13,-.14,0,7);c.fill();rr(c,-25,-37,50,6,3,'#7d1a22');c.fillRect(-7,-60,3,8)},
 Trachtenhut(c){c.fillStyle='#4d6b3a';c.beginPath();c.ellipse(0,-32,36,7,0,0,7);c.fill();c.beginPath();c.moveTo(-22,-33);c.lineTo(-16,-58);c.quadraticCurveTo(0,-50,16,-58);c.lineTo(22,-33);c.fill();rr(c,-21,-41,42,6,0,'#2d4022');c.fillStyle='#fff';c.beginPath();c.ellipse(21,-54,4,14,.35,0,7);c.fill()},
 Krone(c){c.fillStyle='#f2b632';c.beginPath();c.moveTo(-24,-32);c.lineTo(-27,-58);c.lineTo(-13,-46);c.lineTo(0,-64);c.lineTo(13,-46);c.lineTo(27,-58);c.lineTo(24,-32);c.fill();for(const [x,k] of [[-14,'#d0342c'],[0,'#2f7fd0'],[14,'#1f7a43']]){c.fillStyle=k;c.beginPath();c.arc(x,-38,3.5,0,7);c.fill()}},
 Hut(c){c.fillStyle='#7d8287';c.beginPath();c.ellipse(0,-32,39,7,0,0,7);c.fill();c.beginPath();c.moveTo(-23,-33);c.lineTo(-19,-57);c.quadraticCurveTo(0,-51,19,-57);c.lineTo(23,-33);c.fill();rr(c,-22,-42,44,7,0,'#3a3e42')}};
/* Suitcase emoji are blue on many phones; the one in the story is red. */
function suitcase(c,x,y,h,k){c.save();c.translate(x,y);c.scale(h/60,h/60);c.strokeStyle='#3a2a22';c.lineWidth=4.5;c.strokeRect(-11,-58,22,14);rr(c,-38,-49,76,47,7,k);c.fillStyle='rgba(0,0,0,.16)';c.fillRect(-38,-18,76,5);for(const q of [-25,18])rr(c,q,-49,7,47,0,'#8a5d31');for(const q of [-25,18])rr(c,q-1.5,-31,10,8,2,'#f2b632');for(const [a,b] of [[-38,-49],[29,-49],[-38,-11],[29,-11]])rr(c,a,b,9,9,3,'rgba(0,0,0,.28)');rr(c,-22,-2,8,4,1,'#23282b');rr(c,14,-2,8,4,1,'#23282b');c.restore()}
function dome(c,k,top,base=-28){c.fillStyle=k;c.beginPath();c.moveTo(-28,base);c.quadraticCurveTo(-27,top-6,0,top-6);c.quadraticCurveTo(27,top-6,28,base);c.fill()}
/* back: seen from behind; side: how far a face looks to the side. */
function dressUp(c,L,{back,side=0}={}){const w=L.wear;if(!w)return;for(const [s,x] of [['n',0],['f',side],['h',0]])if(w[s]&&WEAR[w[s]]&&(s=='h'||!back)){c.save();c.translate(x,0);WEAR[w[s]](c);c.restore()}}
/* Something for the eyes: the words just learned rain down, a page of the story, the player with a present. */
Object.assign(ARTS,{
 rain(c,W1,H,{pics=[]}={}){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffcc00');g.addColorStop(1,'#ffe58a');c.fillStyle=g;c.fillRect(0,0,W1,H);const n=Math.max(1,Math.ceil(pics.length/2)),z=Math.min(40,W1/(n+1)*.8,H*.36);pics.forEach((p,i)=>big(c,p,W1*((i%n)+(i<n?.75:1.25))/(n+1),i<n?H*.44:H*.9,z))},
 saga(c,W1,H,{e=[]}={}){const dark=e.some(x=>/🌙|🌌/u.test(x)),g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,dark?'#1c2747':'#7fa9b8');g.addColorStop(1,dark?'#4a4a78':'#f3dcae');c.fillStyle=g;c.fillRect(0,0,W1,H);c.fillStyle=dark?'rgba(255,255,255,.5)':'rgba(255,255,255,.35)';for(let i=0;i<18;i++){c.beginPath();c.arc((i*83+17)%W1,(i*47+9)%(H*.6),dark?1.3:5+i%4*4,0,7);c.fill()}c.fillStyle=dark?'#232a45':'#8a6a4a';c.fillRect(0,H-22,W1,22);e.forEach((s,i)=>{const x=W1*(e.length>1?[.34,.67][i]:.5),z=H*(i?.42:.56);/[🧳🟦]/u.test(s)?suitcase(c,x,H-20,z*.95,s=='🧳'?'#d0342c':'#2f6fb5'):big(c,s,x,H-24,z)})},
 gift(c,W1,H){ARTS.rain(c,W1,H);const K=['#d0342c','#2f7fd0','#1f7a43','#fff','#7a5ba8'];for(let i=0;i<44;i++){c.save();c.translate((i*61+13)%W1,(i*37+11)%H);c.rotate(i);c.fillStyle=K[i%5];c.fillRect(-4,-2,8,4);c.restore()}const s=Math.min(1.25,H/150);bust(c,W1/2,H-60*s,s,myLook())}});

/* The week the streak is in: seven days, and a present on the last one while there are any left. */
function weekRow(){const n=streak(),now=!!G.days[dkey(0)],on=now||n%7?n%7||(n&&7):0,left=G.gifts<GIFTS.length;let o=now?0:1;const off=[];for(let i=on;i--;o++){while(G.iced[dkey(o)])o++;off.unshift(o)}for(let i=on;i<7;i++)off.push(on+(now?0:1)-i-1);
 return `<div class="week">${off.map((o,i)=>{const d=new Date();d.setHours(12);d.setDate(d.getDate()-o);return `<span class="${i<on?'on':''} ${o?'':'now'}" role="img" aria-label="${i+1}/7${i<on?' ✓':''}"><i>${i<on?'✓':i==6&&left?'🎁':''}</i><small class="de">${['So','Mo','Di','Mi','Do','Fr','Sa'][d.getDay()]}</small></span>`}).join('')}</div>`}
const newestDay=()=>G.saga.d==dkey(0);
const iced=()=>G.iced[dkey(1)]?`<p class="hint">❄️ ${t('The day you missed is covered.')}</p>`:'';

/* ---------- the words just learned ---------- */
const known=()=>Object.keys(G.sk).filter(k=>DICT[k]&&(G.sk[k].in||learned(k))).length;
const chips=L=>`<div class="chips">${L.map(k=>`<span>${DICT[k].pic||''} ${wordHTML(k)}</span>`).join('')}</div>`;
async function recap(){const L=G.rec.slice(-16);G.rec=[];save();const pics=L.map(k=>DICT[k].pic).filter(Boolean).slice(0,10);art('rain',null,{pics});
 await ask(`<div class="reveal"><b>${L.length}</b><p>${t('new words')}</p></div>${chips(L)}`,[],{bar:`<button class="btn main wide" data-next>${t('Quick check')}</button>`});
 const Q=shuffle(L).slice(0,5);let n=0;const b=$('rbar');b.hidden=false;try{for(const k of Q){b.firstElementChild.style.width=n/Q.length*100+'%';enOpen='';const ok=await(!G.mute&&n%2?hearWord(k):wordToMean(k));graded(k,ok);n++;save()}}finally{b.hidden=true}
 art('rain',null,{pics});const all=known(),p=tellEnd(`<div class="reveal"><b class="count">${all}</b><p>${t('words you know')}</p></div><p class="plus">+${L.length}</p>`,t('Next'));
 if(PACE){const e=document.querySelector('#body .count'),t0=performance.now(),from=all-L.length;const up=now=>{if(!e.isConnected)return;const x=Math.min(1,(now-t0)/900);e.textContent=Math.round(from+(all-from)*(1-(1-x)**3));if(x<1)requestAnimationFrame(up)};up(t0)}await p}
/* Enough new words since the last time: a short break, which ends the day if that is still open. */
const recapDue=()=>G.rec.length>=RECAP;
const recapScene=()=>scene(async()=>{await recap();if(!dayDone())await dayEnd()});

/* ---------- the story ---------- */
const sagaPages=DATA.saga.length*7;
const sagaHTML=(n,heard)=>{const [,s,en]=DATA.saga[n/7|0].P[n%7];return heard&&!G.mute?talkEar('',s,en):`<div class="say"><p>${de(s)}</p>${enBtn(en,s)}</div>`};
const sagaHead=c=>`<h3 class="kap">${de(W('Kapitel'))} ${c+1}: ${de(DATA.saga[c].de)}</h3>`;
/* One page a day. After the last one the story starts again, this time to listen to. */
async function sagaNext(){const n=G.saga.n%sagaPages,again=G.saga.n>=sagaPages,K=DATA.saga[n/7|0];enOpen='';G.saga={n:G.saga.n+1,d:dkey(0)};save();art('saga',null,{e:K.P[n%7][0].split(' ')});if(!again)sayNow(K.P[n%7][1]);
 await tellEnd(sagaHead(n/7|0)+sagaHTML(n,again)+`<p class="more">${de(n==sagaPages-1?W('Ende'):W('Fortsetzung folgt …'))}</p>`,t('See you tomorrow'))}
const sagaList=()=>DATA.saga.slice(0,Math.ceil(Math.min(G.saga.n,sagaPages)/7)).map((K,i)=>`<button class="set" data-k="${i}"><span>${K.pic}</span><b class="de" lang="de">${esc(K.de)}</b></button>`).reverse().join('');
const sagaRead=c=>`<div class="note"><span class="pic">${DATA.saga[c].pic}</span><h2>${de(DATA.saga[c].de)}</h2>${DATA.saga[c].P.slice(0,Math.min(G.saga.n,sagaPages)-c*7).map((_,i)=>sagaHTML(c*7+i)).join('')}</div>`;

/* ---------- the day ---------- */
async function dayEnd(){const L=G.rec.slice(-5);G.five={d:dkey(0),n:3};dayMark();need('mood',12);save();
 if(G.owe&&G.gifts<GIFTS.length){const [k,s]=GIFTS[G.gifts++];G.owe--;G.ice=Math.min(2,G.ice+1);G.wear[s]=k;skill(k).in=1;save();art('gift');await tellEnd(`<p class="fire mid">🔥 ${t('%1 days in a row',streak())}</p>${card(k)}`,t('Put it on'))}
 art('out',null,['🌻','🌳']);ANS=undefined;const x=await tellEnd(`<div class="reveal"><b>${de(W('Geschafft!'))}</b><p>${t('Done for today')}</p>${fire()}</div>${weekRow()}${L.length?`<h3>${t('New words')}</h3>${chips(L)}`:''}`,newestDay()?t('OK'):t('The story goes on'));
 if(!newestDay()&&x!='x')await sagaNext()}
/* Every other time a game that an earlier stage ended without; else one met before, rather not played for a while or not yet mastered. */
function dayGame(){const past=ORDER.slice(1,Math.max(1,ORDER.indexOf(G.stage))).flatMap(s=>Object.values(STAGES[s].place).flatMap(p=>p.play)).filter(id=>!G.fun[id]&&titleOf(id)&&!/^(tour|file)/.test(id));if(past.length&&Math.random()<.5)return past[0];const L=Object.keys(G.fun).filter(id=>titleOf(id)&&!/^(fest|tour|file|folge|muster|tier)/.test(id)).sort((a,b)=>G.fun[a].last+G.fun[a].best*DAY-G.fun[b].last-G.fun[b].best*DAY).slice(0,4);return L.length?any(L):null}
/* After the short revision: as many more sets as wanted. The first one counts as done, whatever happens then. */
const mehr=()=>ohneBild(async()=>{let r;while(!G.five.no){if(rvOpen('day'))await rvRun();$('rbar').hidden=true;if(G.rv?.w!='day'||G.rv.d!=dkey(0)||dueLeft().length<4||(r=await revEnd(G.rv,[],t('Next')))!=1){G.five.no=1;save();if(r=='x')throw LEFT;return}rvNew('day',Math.min(revN(),dueLeft().length),0,0)}});
/* Parts done stay done when the player leaves in between. */
const day=()=>scene(()=>onScreen('day',async()=>{if(G.five.d!=dkey(0)&&G.five.on!=dkey(0))G.five={on:dkey(0),n:0};const b=$('rbar'),bar=x=>{b.hidden=false;b.firstElementChild.style.width=x*100+'%'},step=f=>async()=>{await f();G.five.n++;save()};
 art('out',null,['🌻','🌳']);
 try{for(const f of [step(async()=>{if(!rvOpen('day')){const n=Math.min(8,recallable().length);if(n<4)return;rvNew('day',n,2,3)}await rvRun();G.rev=dkey(0)}),
  step(async()=>{await mehr();bar(.4);await newRound(x=>bar(.4+x*.4))}),
  step(async()=>{bar(.8);const id=dayGame();if(id){art(...gameArt(id));await playIn(id)}else for(const k of ranked().slice(0,4))graded(k,await hearWord(k));bar(1)})].slice(G.five.n))await f()}finally{b.hidden=true}
 if(recapDue())await recap();await dayEnd()})).then(()=>planSoon());
/* A greeting: the start of a real day with the whole week, and a short one after an hour away. G.weg is when the player last did something; the first touch counts too, for a window that was never closed. */
const gruss=()=>{const h=new Date().getHours();return h>4&&h<11?W('Guten Morgen!'):h>4&&h<18?W('Guten Tag!'):W('Guten Abend!')};
function dayStart(){const now=Date.now(),lang=now-G.weg>36e5;G.weg=now;if(!G.seenIntro||paused)return;const words=recallable().length>3,neu=words&&G.hi!=dkey(0);if(neu){G.hi=dkey(0);coverDays()}if(!neu&&!lang)return;save();const los=words&&!dayDone();if(los||lang)return hallo(neu&&los,los)}
const hallo=(neu,los)=>scene(async()=>{art('out',null,['🌻','🌳']);ANS=undefined;
 await ask(`<div class="reveal"><b id="gruss">${qde(gruss())}</b>${fire()}</div>${neu?iced()+weekRow():''}`,[],{leave:los||'end',bar:`<button class="btn main wide" data-next>${t(neu?'Start':!los?'Play':G.five.on==dkey(0)&&G.five.n||rvOpen('day')?'Carry on':'Five minutes for today')}</button>`})}).then(ok=>ok&&los?day():planSoon());
{let seen=0;const da=()=>{const now=Date.now();if(now-seen<1e3||document.visibilityState!='visible')return;seen=now;if($('gruss'))$('gruss').innerHTML=qde(gruss());dayStart()};
 document.addEventListener('visibilitychange',()=>{seen=0;da()});addEventListener('focus',da);for(const e of ['pointerdown','pointermove','keydown'])addEventListener(e,da,{passive:true})}
