/* ---------- baby: bubbles, shadows, bedtime, feeding the toys ----------
   Made together with the city game. No clock either: catching what is named, moving a lamp, remembering an order, sharing out food.
   The leave button covers the top right corner of a tall picture, so nothing to tap is there. */
/* Words for one round; when too few are due, met ones come first. */
const some9=(pool,n)=>{const L=pickWords(pool,n);for(const k of shuffle(pool).sort((a,b)=>unmet(a)-unmet(b)))if(L.length<n&&!L.includes(k))L.push(k);return shuffle(L)};
const CELLS9=[0,1,3,4,5,6,7,8];

/* Bubbles: every bubble with the named thing in it is caught. Each sways in its own place, so none hides another. */
const EACH9={der:['jeden','n'],die:['jede',''],das:['jedes','']},each9=(k,adj)=>{const [a,e]=EACH9[DICT[k].g];return `${W('Fang')} ${a} ${adj?adj+'e'+e+' ':''}${oblique(k)}!`};
const BUBBLE=[...BABY.animals,'Apfel','Banane','Ei','Kartoffel','Mütze','Hose','Socke','Jacke','Kleid','Handschuh'];
const bubbleAt=(b,t1,W,H)=>[W*(b.c%3+.5)/3+Math.sin(t1*.6+b.a)*W*.03,(H-24)*((b.c/3|0)+.5)/3+Math.sin(t1*.45+b.a*2)*H*.015,Math.min(W/7,H/7.6,52)*b.s];
ARTS.blasen=(c,W,H,S)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#bfe3f2');g.addColorStop(1,'#e6f4e0');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#8fc476';c.beginPath();c.ellipse(W*.3,H+30,W*.75,64,0,0,7);c.fill();c.fillStyle='#7dbb62';c.beginPath();c.ellipse(W*.85,H+34,W*.55,60,0,0,7);c.fill();
 for(const b of S.L){if(b.pop>=1)continue;const [x,y,r]=bubbleAt(b,S.t,W,H);c.globalAlpha=1-(b.pop||0);big(c,DICT[b.k].pic,x,y+r*.36,r*1.02);
  if(b.pop){c.strokeStyle='#fff';c.lineWidth=3;for(let i=0;i<9;i++){const a=i*.7,q=r*(.7+b.pop*.8);c.beginPath();c.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q);c.lineTo(x+Math.cos(a)*(q+9),y+Math.sin(a)*(q+9));c.stroke()}}
  else{const q=c.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);q.addColorStop(0,'rgba(255,255,255,.5)');q.addColorStop(.6,'rgba(255,255,255,.06)');q.addColorStop(1,'rgba(110,150,230,.42)');c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,7);c.fill();c.strokeStyle=b.no?'#c8281f':'rgba(255,255,255,.95)';c.lineWidth=b.no?4:2.5;c.stroke();c.strokeStyle='rgba(255,255,255,.9)';c.lineWidth=3;c.beginPath();c.arc(x,y,r*.76,3.5,4.4);c.stroke()}
  c.globalAlpha=1}};
const blasen=()=>play1('blasen',async()=>{const P=some9(BUBBLE,6);art('room','mama',{e:['🫧','🪴']});await ready9([...P,'groß','klein']);$('scene').classList.add('close-up');const S={L:[],t:0};let on=true,last1=performance.now();
 const step=now=>{if(!on)return;const dt=Math.min(.05,(now-last1)/1000);last1=now;S.t+=dt;for(const b of S.L)if(b.pop)b.pop=Math.min(1,b.pop+dt*3);if(curArt?.[0]=='blasen')paintArt();requestAnimationFrame(step)};if(PACE)requestAnimationFrame(step);
 try{for(let n=0;n<4;n++){enOpen='';const k=P[n],o=shuffle(P.filter(x=>x!=k)),size=n==3?any(['groß','klein']):'',m=2+rnd(2),C=shuffle(CELLS9),W1=size?[k,k,k,k,o[0],o[0],o[1],o[1]]:[...Array(m).fill(k),o[0],o[0],o[1],o[1],o[2]];
   S.L=W1.map((x,i)=>({k:x,c:C[i],a:Math.random()*6,s:size?(i%2?.62:1.08):.84+Math.random()*.18,z:i%2?'klein':'groß'}));const right=b=>b.k==k&&(!size||b.z==size)&&!b.pop,en=mean1(k).split(', ')[0];art('blasen',null,S);
   const top=talkBaby(k,'mama',each9(k,size),size?`Catch every ${size=='groß'?'big':'small'} ${en}!`:`Catch every ${en}!`);let bad=0;
   while(S.L.some(right)){ANS=S.L.findIndex(right);const i=await askArt(top,(x,y,W,H)=>{let b=null,d=1.15;S.L.forEach((q,j)=>{if(q.pop)return;const [a,e,r]=bubbleAt(q,S.t,W,H),f=Math.hypot(a-x,e-y)/Math.max(r,24);if(f<d){d=f;b=j}});return b}),b=S.L[i];
    if(right(b))b.pop=PACE?.01:1;else{bad++;b.no=1;paintArt();await wait(500);b.no=0}paintArt()}
   if(bad)miss(k);else{credit(k);if(size)credit(size);need('mood',2)}save();ANS=null;if(bad>2)await tell(card(k));else await wait(450)}}finally{on=false}
 need('mood',6);spend(8)});

/* Shadows on the wall: a thing is found by its outline; the lamp, pulled over the wall, shows the colours under its light. */
const SHADOW=[...BABY.animals,'Apfel','Banane','Mütze','Hose','Socke','Jacke','Kleid','Handschuh','Stuhl','Blume','Tasse','Auto','Baum','Haus','Stern','Ball'],shadeCv=document.createElement('canvas');
const flat9=(c,e,x,y,s,k)=>{const d=Math.ceil(s*1.5);shadeCv.width=shadeCv.height=d*2;const q=shadeCv.getContext('2d');q.scale(2,2);q.font=`${s}px sans-serif`;q.textAlign='center';q.textBaseline='middle';q.fillText(e,d/2,d/2);q.globalCompositeOperation='source-in';q.fillStyle=k;q.fillRect(0,0,d,d);c.drawImage(shadeCv,x-d/2,y-d/2,d,d)};
const shadeAt=(n,W,H)=>[W*(n%3+.5)/3,H*((n/3|0)+.5)/3];let SHADE=null,pull9=null;
ARTS.schatten=(c,W,H,S)=>{const s=Math.min(W/4.4,H/4.1,84),pt=k=>{c.font=`${s}px sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';return (x,y)=>c.fillText(DICT[k].pic,x,y)};if(S.x==null)[S.x,S.y]=shadeAt(S.at,W,H);const g=c.createRadialGradient(W/2,H/2,20,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'#e8c98a');g.addColorStop(1,'#a87c56');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(const p of S.L){const [x,y]=shadeAt(p.c,W,H);if(p.open){c.fillStyle='rgba(255,253,240,.75)';c.beginPath();c.arc(x,y,s*.72,0,7);c.fill();pt(p.k)(x,y)}else flat9(c,DICT[p.k].pic,x,y,s,'#3a2f4a')}
 c.save();c.beginPath();c.arc(S.x,S.y,s*.6,0,7);c.clip();c.fillStyle='#fff3c4';c.fillRect(0,0,W,H);for(const p of S.L)pt(p.k)(...shadeAt(p.c,W,H));c.restore();c.strokeStyle='#fff8dd';c.lineWidth=3;c.beginPath();c.arc(S.x,S.y,s*.6,0,7);c.stroke();
 if(S.no){const [x,y]=shadeAt(S.no.c,W,H);c.strokeStyle='#c8281f';c.lineWidth=4;c.beginPath();c.arc(x,y,s*.72,0,7);c.stroke()}};
const lamp9=e=>{const r=ac.getBoundingClientRect();SHADE.x=e.clientX-r.left;SHADE.y=e.clientY-r.top;paintArt()};
ac.addEventListener('pointerdown',e=>{if(!SHADE||curArt?.[0]!='schatten')return;pull9=[e.clientX,e.clientY,0];lamp9(e);try{ac.setPointerCapture(e.pointerId)}catch(_){}});
ac.addEventListener('pointermove',e=>{if(!SHADE||curArt?.[0]!='schatten'||!pull9&&e.pointerType!='mouse')return;if(pull9&&Math.hypot(e.clientX-pull9[0],e.clientY-pull9[1])>10)pull9[2]=1;lamp9(e)});
/* Letting go after pulling the lamp is not an answer. */
ac.addEventListener('click',e=>{const d=pull9;pull9=null;if(SHADE&&d?.[2])e.stopImmediatePropagation()},true);
const schatten=()=>play1('schatten',async()=>{const P=some9(SHADOW,6),C=shuffle(CELLS9);art('room','papa',{e:['🔦','🪴']});await ready9(P);$('scene').classList.add('close-up');SHADE={L:shuffle(P).map((k,i)=>({k,c:C[i]})),at:C[6]};ac.style.touchAction='none';
 try{for(const k of P.slice(0,5)){enOpen='';SHADE.no=null;art('schatten',null,SHADE);ANS=k;const first=k==P[0];const whose=`${W('von')} ${datOf(k)}`.replace(/^von dem/,W('vom')),en=mean1(k).split(', ')[0],a=await askArt(talkBaby(k,'papa',`${W('Wo ist der Schatten')} ${whose}?`,`Where is the shadow of the ${en}?`)+(first?`<p class="hint">${t('Pull the lamp to see the colours.')}</p>`:''),(x,y,W1,H)=>nearest(SHADE.L.filter(p=>!p.open).map(p=>[p.k,...shadeAt(p.c,W1,H)]),x,y,Math.min(W1,H)/5.5));
   SHADE.L.find(p=>p.k==k).open=1;if(a==k){credit(k);need('mood',2);art('schatten',null,SHADE);showHeard();after(wordTxt(k));await stay(400)}else{SHADE.no=SHADE.L.find(p=>p.k==a);miss(k);art('schatten',null,SHADE);await tell(card(k))}save()}}finally{SHADE=pull9=null;ac.style.touchAction=''}
 need('mood',6);spend(8)});

/* Bedtime: in every round one more animal goes to bed; then they are put to bed in the same order. It may be heard again as often as one likes. */
ARTS.betten=(c,W,H,S={L:[],done:[],now:-1})=>{c.fillStyle='#26304f';c.fillRect(0,0,W,H);c.fillStyle='#fff';for(let i=0;i<22;i++)c.fillRect((i*83+17)%W,(i*47+9)%(H*.5),2,2);c.fillStyle='#ffe9a0';c.beginPath();c.arc(34,30,16,0,7);c.fill();c.fillStyle='#26304f';c.beginPath();c.arc(42,25,14,0,7);c.fill();
 const n=S.L.length,w=Math.min(96,(W-16)/Math.max(n,1)),x0=(W-w*n)/2,y=H-12,e=Math.min(w*.7,H*.34);for(let i=0;i<n;i++){const x=x0+i*w+4,k=S.done[i]||(S.now==i&&S.L[i]);rr(c,x,y-34,w-8,34,7,'#8a5d31');rr(c,x+3,y-42,w-14,16,6,'#fff');if(k)big(c,DICT[k].pic,x+(w-8)/2,y-30,e);rr(c,x+2,y-26,w-12,24,6,['#5f97b6','#c9704a','#6fa25a','#b8478a'][i%4]);if(S.done[i])txt(c,'z',x+w*.78,y-32-e*.8,15,'#fff')}};
const betten=()=>play1('betten',async()=>{const A9=some9(BABY.animals,5);art('betten');await ready9(A9);$('scene').classList.add('half');const says=k=>[`${cap1(nomOf(k))} ${W('geht ins Bett.')}`,`The ${mean1(k).split(', ')[0]} goes to bed.`];
 for(let v=2;v<=4;v++){const S={L:A9.slice(0,v),done:[],now:-1};let bad=0,heard=false;
  const tell9=async()=>{S.done=[];for(const [i,k] of S.L.entries()){quit();S.now=i;art('betten',null,S);const s=says(k)[0];$('body').innerHTML=line(de(s),'sm');window.HEARD?.(s);if(PACE>.2&&!G.mute){await speak(s);await wait(250)}else await wait(1500)}S.now=-1;art('betten',null,S)};
  while(S.done.length<v){enOpen='';if(!heard){heard=true;await tell9()}const k=S.L[S.done.length];ANS=k;const a=await ask(line(de(W('Wer geht jetzt ins Bett?')),'sm')+enBtn('Who goes to bed now?')+(v==2&&!S.done.length?`<p class="hint">${t('In the same order as before.')}</p>`:''),[...A9.map(x=>[picture(x,'pt'),x,'tile']),[I.spk,'again','tile']],{cls:'pics by3'});
   if(a=='again'){await tell9();continue}if(a==k){S.done.push(k);art('betten',null,S);credit(k)}else{bad++;miss(k);await tell(picture(k)+EX(...says(k)))}save()}
  if(!bad)need('mood',4);ANS=null;await wait(500)}
 await tellEnd(talk('mama',W('Alle Tiere schlafen. Gute Nacht!'),'All the animals are asleep. Good night!'));need('mood',4);spend(8)});

/* Feeding the toy animals: who wants what is said first, then the food is shared out. */
const HUNGRY=['Hund','Katze','Kuh','Pferd','Hase','Schwein'],wants=(z,k)=>[`${cap1(nomOf(z))} ${W('möchte')} ${accOf(k)}.`,`The ${mean1(z).split(', ')[0]} would like the ${mean1(k)}.`];
const futter=()=>play1('futter',async()=>{const Z9=some9(HUNGRY,4),F9=some9(BABY.food,4);art('room','oma',{e:['🧸','🥣']});await ready9([...Z9,...F9]);
 for(let n=0;n<3;n++){enOpen='';const Z=shuffle(Z9).slice(0,n?3:2),K=shuffle(F9),goal=Object.fromEntries(Z.map((z,i)=>[z,K[i]])),L=Z.map(z=>wants(z,goal[z])),s=L.map(x=>x[0]).join(' '),en=L.map(x=>x[1]).join(' '),top=talkBaby(F9.find(k=>!G.sk[k]?.ok)||F9[0],'oma',s,en),show=shuffle(Z),got={};let on=null,who=null;
  for(;;){const left=show.find(z=>got[z]!=goal[z]);ANS=left?on==goal[left]?'a'+left:'f'+goal[left]:'ok';const a=await ask(top,[...show.map(z=>[`<span class="pt${who==z?' on9':''}">${DICT[z].pic}</span><span class="bowl9">${got[z]?DICT[got[z]].pic:'🥣'}</span>`,'a'+z,'tile']),...F9.map(k=>[`<span class="pt${on==k?' on9':''}">${DICT[k].pic}</span>`,'f'+k,'tile'])],{cls:`pics feed9 z${show.length}`,bar:show.every(z=>got[z])?`<button class="btn main wide" data-next>${t('OK')}</button>`:''});
   if(a==null)break;const x=a.slice(1);if(a[0]=='f'){if(who){got[who]=x;who=on=null}else on=x}else if(on)got[x]=on;else who=x}
  const bad=show.filter(z=>got[z]!=goal[z]);for(const z of show)if(bad.includes(z))miss(goal[z]);else{credit(z);credit(goal[z])}
  if(bad.length)await tell(`<div class="line">${show.map(z=>`${DICT[z].pic}${DICT[goal[z]].pic}`).join('　')}</div>`+EX(s,en));else{need('mood',3);showHeard();await stay(500)}save()}
 G.food=clamp(G.food+15,0,100);need('mood',5);spend(8)});
/* Traditional nursery rhymes: heard as a whole, then told again with the pictures in the right order. [title, picture, note, lines [German, English, picture]] */
const REIME=[['Hoppe, hoppe Reiter','🏇','The child rides on your knees. At the end the knees open, and down it goes!',[W('Hoppe, hoppe Reiter,'),'Bumpety, bump, rider,','🏇'],[W('wenn er fällt, dann schreit er.'),'when he falls, he cries out.','😭'],[W('Fällt er in den Graben, fressen ihn die Raben.'),'If he falls into the ditch, the ravens will eat him.','🐦'],[W('Fällt er in den Sumpf, macht der Reiter plumps!'),'If he falls into the swamp, the rider goes plop!','💦']],
 ['Das ist der Daumen','👍','The fingers of a hand are counted, from the thumb to the little finger.',[W('Das ist der Daumen,'),'This is the thumb,','👍'],[W('der schüttelt die Pflaumen,'),'this one shakes down the plums,','🌳'],[W('der hebt sie auf,'),'this one picks them up,','🧺'],[W('der trägt sie nach Haus,'),'this one carries them home,','🏠'],[W('und der Kleine isst sie alle auf.'),'and the little one eats them all up.','😋']],
 ['Häschen in der Grube','🐰','Children crouch down like bunnies, and at the end they all hop.',[W('Häschen in der Grube saß und schlief.'),'Little bunny in the hollow sat and slept.','😴'],[W('Armes Häschen, bist du krank, dass du nicht mehr hüpfen kannst?'),'Poor little bunny, are you ill, that you cannot hop any more?','🤒'],[W('Häschen, hüpf!'),'Bunny, hop!','🐇']],
 ['Es war eine Mutter','🌷','A song about the four seasons.',[W('Es war eine Mutter, die hatte vier Kinder:'),'There was a mother who had four children:','👩'],[W('den Frühling, den Sommer, den Herbst und den Winter.'),'spring, summer, autumn and winter.','👧👦'],[W('Der Frühling bringt Blumen, der Sommer bringt Klee,'),'Spring brings flowers, summer brings clover,','🌷🍀'],[W('der Herbst, der bringt Trauben, der Winter den Schnee.'),'autumn brings grapes, and winter the snow.','🍇❄️']]];
const reim=()=>play1('reim',async()=>{const D=G.reim??={},R=shuffle(REIME).sort((a,b)=>(D[a[0]]||0)-(D[b[0]]||0))[0],L=R.slice(3),head=`<h2 class="mid">${de(R[0])}</h2>`,all=n=>`<div class="say song">${L.slice(0,n).map(l=>`<p>${de(l[0])}</p>`).join('')}`,whole=L.map(l=>l[0]).join(' '),en=L.map(l=>l[1]).join(' ');
 art('room','oma',{e:[R[1],'🪴']});sayNow(whole);await tell(head+all(9)+enBtn(en,whole)+'</div>',t('Next'));const T9=shuffle(L);let bad=0;
 for(let i=0;i<L.length;i++){enOpen='';for(;;){ANS=L[i];const a=await ask(head+(i?all(i)+'</div>'+line(de(W('Wie geht es weiter?')),'sm')+enBtn('What comes next?'):line(de(W('Wie fängt es an?')),'sm')),T9.map(l=>[`<span class="pt"${L.indexOf(l)<i?' style="opacity:.25"':''}>${l[2]}</span>`,l,'tile']),{cls:'pics reim'});if(a==L[i])break;if(L.indexOf(a)<i)continue;bad++;await tell(line(L[i][2])+EX(L[i][0],L[i][1]))}
  $('body').innerHTML=head+all(i+1)+'</div>';after(L[i][0]);await stay(400)}
 if(!D[R[0]])await tellEnd(head+`<div class="line">${R[1]}</div><p class="hint mid">${t(R[2])}</p>`);D[R[0]]=(D[R[0]]||0)+1;need('mood',bad?5:9);spend(8)});
/* What these games can say, for the recordings. */
const toySays=()=>[...BUBBLE.flatMap(k=>[each9(k),each9(k,'groß'),each9(k,'klein')]),...SHADOW.map(k=>`Wo ist der Schatten ${('von '+datOf(k)).replace(/^von dem/,'vom')}?`),...BABY.animals.map(k=>`${cap1(nomOf(k))} geht ins Bett.`),...HUNGRY.flatMap(z=>BABY.food.map(k=>wants(z,k)[0])),...REIME.flatMap(R=>{const L=R.slice(3).map(l=>l[0]);return [R[0],...L,...pieces(L.join(' '))]})];

Object.assign(DUTY,{blasen:['Tür',W('Komm raus! Wir machen Seifenblasen!'),"Come outside! Let's blow bubbles!",W('Seifenblasen')],schatten:['Lampe',W('Schau, da sind Schatten an der Wand!'),'Look, there are shadows on the wall!',W('Schatten')],betten:['Katze',W('Die Tiere sind müde.'),'The animals are tired.',W('Gute Nacht!')],futter:['Ball',W('Deine Tiere haben Hunger!'),'Your animals are hungry!',W('Füttern')],reim:['Fernseher',W('Komm auf meinen Schoß! Ich kenne einen Reim.'),'Come and sit on my lap! I know a rhyme.',W('Reime'),'*']});
const TOY9={blasen,schatten,betten,futter,reim};Object.assign(BABY2,TOY9);for(const k in TOY9)OBJ.find(o=>o.w==DUTY[k][0]).go=k;
