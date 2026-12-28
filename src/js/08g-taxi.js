/* ---------- a taxi ride ----------
   Say where to, then tell the driver at every crossing which way. The map turns with the car, so left is always on the left. The car goes wherever it is told, also while the player is thinking, and a wrong turn only makes the ride longer.
   Crossings are whole numbers 0 … TOWN, blocks lie between them, headings are 0 north, 1 east, 2 south, 3 west. */
const TOWN=5,DX=[0,1,0,-1],DY=[-1,0,1,0],inTown=(x,y)=>x>=0&&y>=0&&x<=TOWN&&y<=TOWN;
const zuOf=k=>(DICT[k].g=='die'?'zur ':'zum ')+k,atOf=k=>(DICT[k].g=='die'?'an der ':'am ')+k;
/* Crossings still to pass from (x,y) with heading d until the car stands at the goal; it can't turn round. */
function stopsTo(x,y,d,g){const seen=new Set([[x,y,d].join()]);let Q=[[x,y,d]];for(let n=0;Q.length;n++){const N=[];for(const [a,b,h] of Q){if(a==g.x&&b==g.y)return n;for(const t1 of [0,1,3]){const e=(h+t1)%4,p=[a+DX[e],b+DY[e],e];if(inTown(p[0],p[1])&&!seen.has(p.join())){seen.add(p.join());N.push(p)}}}Q=N}return 99}
const blockAt=(S,x,y)=>S.B[`${x},${y}`];
/* The two blocks beyond the crossing, to the left and to the right of the road. */
const ahead=(S,x,y,d)=>[3,1].map(t1=>{const e=(d+t1)%4;return blockAt(S,x+(DX[d]+DX[e]-1)/2,y+(DY[d]+DY[e]-1)/2)});
ARTS.taxi=(c,W1,H,S)=>{const s=clamp(Math.min(W1,H)*.46,84,190),cx=W1/2,cy=H*(H<170?.85:.8),cs=Math.cos(-S.a),sn=Math.sin(-S.a),at=(x,y)=>{const u=(x-S.px)*s,v=(y-S.py)*s;return [cx+u*cs-v*sn,cy+u*sn+v*cs]};
 c.fillStyle='#8fbf78';c.fillRect(0,0,W1,H);c.save();c.translate(cx,cy);c.rotate(-S.a);c.translate(-S.px*s,-S.py*s);const T=TOWN*s,w=s*.24;
 c.fillStyle='#d9d2c1';for(let i=0;i<=TOWN;i++){c.fillRect(i*s-w*.68,-w*.68,w*1.36,T+w*1.36);c.fillRect(-w*.68,i*s-w*.68,T+w*1.36,w*1.36)}c.fillStyle='#5a5d63';for(let i=0;i<=TOWN;i++){c.fillRect(i*s-w/2,-w/2,w,T+w);c.fillRect(-w/2,i*s-w/2,T+w,w)}
 c.strokeStyle='#f3f1ea';c.lineWidth=2;c.setLineDash([9,9]);for(let i=0;i<=TOWN;i++)for(let j=0;j<TOWN;j++){const a=j*s+w*.8,b=(j+1)*s-w*.8;c.beginPath();c.moveTo(i*s,a);c.lineTo(i*s,b);c.moveTo(a,i*s);c.lineTo(b,i*s);c.stroke()}c.setLineDash([]);
 for(const k in S.B){const [x,y]=k.split(',').map(Number),b=S.B[k];c.beginPath();c.roundRect(x*s+w*.85,y*s+w*.85,s-w*1.7,s-w*1.7,12);c.fillStyle=b.k==S.goal.k?'#ffe07a':b.k?'#f6efdf':'#9fcb88';c.fill()}c.restore();
 for(const k in S.B){const [x,y]=k.split(',').map(Number),[u,v]=at(x+.5,y+.5);if(u>-60&&v>-60&&u<W1+60&&v<H+60)big(c,S.B[k].pic,u,v+s*.15,s*.4)}
 /* the goal, at the edge of the picture while it is out of sight */
 const [gx,gy]=at(S.goal.bx+.5,S.goal.by+.5),R=23,x=clamp(gx,R+8,W1-R-8),y=clamp(gy-(gy<H&&gy>0?s*.3:0),R+44,H-R-8),far=Math.hypot(gx-x,gy-y)>s*.45;c.fillStyle='#d0342c';if(far){const a=Math.atan2(gy-y,gx-x);c.beginPath();c.moveTo(x+Math.cos(a)*(R+9),y+Math.sin(a)*(R+9));c.lineTo(x+Math.cos(a+.6)*R,y+Math.sin(a+.6)*R);c.lineTo(x+Math.cos(a-.6)*R,y+Math.sin(a-.6)*R);c.fill()}else{c.beginPath();c.moveTo(x,y+R+10);c.lineTo(x-10,y+R-6);c.lineTo(x+10,y+R-6);c.fill()}
 c.beginPath();c.arc(x,y,R,0,7);c.fill();c.fillStyle='#fff';c.beginPath();c.arc(x,y,R-4,0,7);c.fill();big(c,S.goal.pic,x,y+9,25);
 /* the car from above */
 const z=w*.62;c.save();c.translate(cx,cy);c.rotate(S.tilt||0);c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.roundRect(-z/2+2,-z*.95+3,z,z*1.9,z*.28);c.fill();rr(c,-z/2,-z*.95,z,z*1.9,z*.28,'#f0e2b6');rr(c,-z*.38,-z*.5,z*.76,z*.36,z*.1,'#36434c');rr(c,-z*.36,z*.42,z*.72,z*.25,z*.08,'#36434c');rr(c,-z*.34,-z*.06,z*.68,z*.3,3,'#ffcc00');c.restore();
 const m=eur(S.price);rr(c,12,12,86,30,7,'#17191c');txt(c,m,55,27,16,'#ffb52e')};
/* Runs fn(seconds since the last frame) until it returns true, the ride is left or stop() is called; it rests while a word is open. */
function frames(fn){let on=PACE>0,last1=performance.now();const done=new Promise(r=>{const step=now=>{if(!on||curArt?.[0]!='taxi'||!$('scene').classList.contains('on'))return r();const dt=Math.min(.05,(now-last1)/1000);last1=now;if(!halted()&&fn(dt))return r();requestAnimationFrame(step)};on?requestAnimationFrame(step):r()});return {done,stop(){on=false}}}
/* The car stands this far before the crossing ahead. */
const place=(S,rest)=>{S.rest=rest;S.px=S.x-DX[S.d]*rest;S.py=S.y-DY[S.d]*rest;art('taxi',null,S)};
/* It keeps rolling while the player decides. Whoever says nothing is driven straight on; where that is impossible the car waits. */
const roll=(S,sec,late)=>frames(dt=>{const f=S.rest-dt*.7/sec;place(S,Math.max(.12,f));return f<=.12&&(late(),true)});
/* Through the crossing, round the corner and into the next street. */
async function rideOn(S,d){const a0=S.a,turn=((d-S.d+5)%4-1)*Math.PI/2,p0=S.price,p1=Math.max(p0,S.end-(S.end-3.9)*stopsTo(S.x+DX[d],S.y+DY[d],d,S.goal)/S.goal.n);
 await frames(dt=>{const f=S.rest-dt*.9;place(S,Math.max(0,f));return f<=0}).done;let f=0;await frames(dt=>{f+=dt/.5;S.a=a0+turn*Math.min(1,f);art('taxi',null,S);return f>=1}).done;
 S.a=a0+turn;S.d=d;S.x+=DX[d];S.y+=DY[d];S.price=Math.round(p1*10)/10;place(S,1);await frames(dt=>{const f=S.rest-dt*.9;place(S,Math.max(.82,f));return f<=.82}).done;place(S,.82)}
const TURN={
 l:[[W('%1 links, bitte.'),'%1 left, please.'],[W('Biegen Sie bitte links ab.'),'Please turn left.'],[W('Die nächste links, bitte.'),'The next on the left, please.'],[W('Hier nach links, bitte.'),'Here to the left, please.']],
 r:[[W('%1 rechts, bitte.'),'%1 right, please.'],[W('Biegen Sie bitte rechts ab.'),'Please turn right.'],[W('Die nächste rechts, bitte.'),'The next on the right, please.'],[W('Hier nach rechts, bitte.'),'Here to the right, please.']],
 s:[[W('%1 geradeaus, bitte.'),'%1 straight on, please.'],[W('Fahren Sie bitte geradeaus.'),'Please go straight on.'],[W('Immer geradeaus, bitte.'),'Keep going straight on, please.'],[W('Weiter geradeaus, bitte.'),'Carry on straight, please.']],
 u:[[W('Wenden Sie bitte.'),'Please turn round.']]};
const TAXIPAY=[8.4,11.7,12.6,14.2,17.6,23.8],TAXIASK=[['Guten Tag! Wohin soll es gehen?','Hello! Where to?'],['Oh, das ist jetzt ein Umweg!','Oh, now that is a detour!'],['Hier darf ich nicht wenden!','I am not allowed to turn round here!']],roomy=on=>$('scene').classList.toggle('ride',on);
Object.assign(PLAY,{async taxi(){const A=shuffle(DATA.schatz),goalP=A[0],S={B:{},rest:.82,d:0,a:0,price:3.9,end:any(TAXIPAY)};await meet(unseenIn(Object.values(TURN).flat().map(x=>[plain(x[0].replace('%1',''))])));let good=0,all=0;const score=ok=>{all++;good+=!!ok};
 /* the goal is a block; the car stops at a corner of it, five or six crossings away */
 const cells=shuffle(Array.from({length:TOWN*TOWN},(_,i)=>[i%TOWN,i/TOWN|0]));S.x=1+rnd(TOWN-1);S.y=TOWN-1;S.px=S.x;S.py=S.y+S.rest;
 for(const [bx,by] of cells){const C=[0,1,2,3].map(i=>({x:bx+i%2,y:by+(i>>1)})).map(g=>({...g,n:stopsTo(S.x,S.y,0,g)})).sort((a,b)=>a.n-b.n)[0];if(C.n==4||C.n==5&&!S.goal){S.goal={...C,...goalP,bx,by};if(C.n==4)break}}
 let n=1;for(const [bx,by] of cells)S.B[`${bx},${by}`]=bx==S.goal.bx&&by==S.goal.by?goalP:n<17?A[n++]:{pic:any(['🌳','🏠','🏡','🌲'])};
 const k=goalP.k,Z=zuOf(k),flip=Z.startsWith('zum')?'zur '+k:'zum '+k,to=`${cap(Z)}, ${W('bitte.')}`;enOpen='';art('room','taxi',{e:['🚕',goalP.pic]});
 score(await pick(talk('taxi',...TAXIASK[0]),to,[`${cap(flip)}, bitte.`,`${W('Nach')} ${k}, bitte.`],{html:plain,cls:'opts',text:to,why:EX(to,`To the ${placeEn(k)}, please.`)+`<p class="hint">${t('zu + dem = zum, zu + der = zur. Nach is for cities and countries.')}</p>`}));
 const Q=shuffle(DATA.reply.taxi);let step1=0;
 while(!(S.x==S.goal.x&&S.y==S.goal.y)&&step1<14){enOpen='';roomy(false);art('taxi',null,S);if(step1==1||step1==3){score(await replyTo(Q.pop()));enOpen=''}roomy(true);art('taxi',null,S);
  const near=stopsTo(S.x,S.y,S.d,S.goal),L=[['l',3],['s',0],['r',1]].map(([w,t1])=>[w,(S.d+t1)%4]).filter(([,d])=>inTown(S.x+DX[d],S.y+DY[d])),best=L.filter(([,d])=>stopsTo(S.x+DX[d],S.y+DY[d],d,S.goal)<near).map(x=>x[0]),mark1=ahead(S,S.x,S.y,S.d).find(b=>b?.k),form=rnd(4),say=w=>{const V=TURN[w],[s,en]=V[Math.min(form,V.length-1)],place=mark1?cap(atOf(mark1.k)):W('Hier'),pe=mark1?`At the ${placeEn(mark1.k)}`:'Here';return [s.replace('%1',place),en.replace('%1',pe)]};
  ANS=best[0];const opts=L.map(x=>x[0]);if(opts.length<3)opts.push('u');else if(step1%3==2)opts[opts.findIndex(w=>!best.includes(w))]='u';let quiet1=false;const said=ask('',opts.map(w=>[plain(say(w)[0]),w,'tile']),{cls:'opts'}),car=roll(S,(3+.09*opts.map(w=>say(w)[0]).join('').length)/tempo('taxi'),()=>{if(opts.includes('s')){quiet1=true;answer('pick',opts.indexOf('s'))}}),a=await said.finally(()=>car.stop()),ok=best.includes(a);step1++;if(!quiet1||!ok)score(ok);await mark(ok,'',700);need('mood',1);
  if(ok){if(!quiet1)used(say(a)[0])}else{roomy(false);art('taxi',null,S);await tell(EX(...TAXIASK[a=='u'?2:1])+(quiet1?'':EX(...say(a)))+`<p class="hint">${t('Shorter this way:')}</p>`+EX(...say(best[0])));roomy(true)}
  if(a!='u')await rideOn(S,L.find(x=>x[0]==a)[1])}
 enOpen='';await frames(dt=>{const f=S.rest-dt*.6;place(S,Math.max(.32,f));return f<=.32}).done;place(S,.32);const h=W('Halten Sie bitte hier!');score(await pick('',h,[W('Fahren Sie bitte weiter!'),W('Steigen Sie bitte ein!')],{html:plain,cls:'opts',text:h,why:EX(h,'Please stop here!')}));
 /* the price, rounded up as a tip: what is said is the whole sum */
 roomy(false);const p=S.end,R=Math.ceil(p*1.05),low=Math.floor(p),s=W('Das macht ')+eurDe(p)+'.',me=v=>`${W('Machen Sie')} ${numDe(v)}.`;enOpen='';art('taxi',null,S);
 score(await pick(talk('taxi',s,`That is ${eur(p)}.`),R,[low-(low%10?1:2),R-low],{html:v=>plain(me(v)),cls:'opts',why:EX(s,`That is ${eur(p)}.`)+EX(me(R),`Make it ${R}.`)+`<p class="hint">${t('In Germany you round up in a taxi, by about five to ten per cent. You say the whole sum, not the tip.')}</p>`}));
 enOpen='';score(await replyTo(any(DATA.reply.taxizahlen)));return setTempo('taxi',good/all)}});
TITLE.taxi=['🚕','Im Taxi','A taxi ride'];
