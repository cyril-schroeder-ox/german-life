/* ---------- baby: more games ----------
   Peekaboo, what is missing, tidying up and the baking rhyme. None of them has a clock; each asks for something else: where, what is gone, where it belongs, what comes next. */
/* Peekaboo: five hiding places [x, y of the front edge, width, height]; what peeks out is found first, then everyone hides completely and has to be remembered. */
const HIDE=[[.18,.60,.26,.24],[.5,.54,.26,.22],[.82,.60,.26,.24],[.32,.97,.28,.24],[.70,.97,.28,.24]];
const FACE9={Mama:'mama',Papa:'papa',Oma:'oma',Opa:'opa'};
ARTS.guckguck=(c,W,H,{L=[],up=()=>1}={})=>{ARTS.room(c,W,H,{w:'#dfe9d8'});c.fillStyle='#c99a63';c.fillRect(0,H*.6,W,H*.4);c.fillStyle='rgba(255,255,255,.14)';for(let y=H*.6;y<H;y+=22)c.fillRect(0,y,W,2);
 const K=['#c8433a','#c98f55','#4f86c6','#8fb8a0','#e0a93a'];HIDE.forEach(([x,y,w,h],i)=>{const X=x*W,Y=y*H,B=w*W,T1=h*H,s=Math.min(B*.8,T1*1.15),out=up(i),k=L[i];
  if(k&&out>0){c.save();c.beginPath();c.rect(X-B*.7,0,B*1.4,Y-T1*.35);c.clip();const top=Y-T1-s*.95*out+s*.5;if(FACE9[k])bust(c,X,top+s*.12,s/105,lookOf(FACE9[k]));else big(c,DICT[k].pic,X,top+s*.32,s*.8);c.restore()}
  c.fillStyle='rgba(0,0,0,.14)';c.beginPath();c.ellipse(X,Y,B*.56,7,0,0,7);c.fill();const y0=Y-T1;
  if(i==0||i==2){rr(c,X-B*.5,y0,B,T1,14,K[i]);rr(c,X-B*.56,y0+T1*.35,B*.2,T1*.65,9,K[i]);rr(c,X+B*.36,y0+T1*.35,B*.2,T1*.65,9,K[i]);c.fillStyle='rgba(0,0,0,.13)';c.fillRect(X-B*.36,y0+T1*.55,B*.72,3)}
  else if(i==1){rr(c,X-B*.5,y0,B,T1,3,K[i]);c.strokeStyle='#8a5d31';c.lineWidth=2;for(let j=1;j<4;j++){c.beginPath();c.moveTo(X-B*.5,y0+T1*j/4);c.lineTo(X+B*.5,y0+T1*j/4);c.stroke()}}
  else if(i==3){c.fillStyle=K[i];c.beginPath();c.moveTo(X-B*.55,Y);c.quadraticCurveTo(X-B*.5,y0-4,X-B*.2,y0+4);c.quadraticCurveTo(X,y0-8,X+B*.25,y0+3);c.quadraticCurveTo(X+B*.5,y0,X+B*.55,Y);c.fill();c.fillStyle='rgba(255,255,255,.55)';for(let j=0;j<6;j++){c.beginPath();c.arc(X-B*.36+j*B*.145,Y-T1*(j%2?.3:.62),4,0,7);c.fill()}}
  else{rr(c,X-B*.5,y0,B,T1,12,K[i]);c.strokeStyle='rgba(120,70,20,.45)';c.lineWidth=2;for(let j=1;j<7;j++){c.beginPath();c.moveTo(X-B*.5+j*B/7,y0+4);c.lineTo(X-B*.5+j*B/7,Y-4);c.stroke()}c.strokeRect(X-B*.5+3,y0+T1*.45,B-6,2)}})};
const hideAt=(x,y,W,H)=>nearest(HIDE.map(([a,b,,h],i)=>[i,a*W,(b-h*.75)*H]),x,y,Math.min(W,H)*.34);
/* Moves everyone up or down over a short time. */
async function duck(L,from,to){for(let i=0;i<=6;i++){art('guckguck',null,{L,up:()=>from+(to-from)*i/6});await wait(45)}}
const ready9=async P=>{for(const k of P)if(unmet(k))await intro(k)};
const kuckuck=()=>play1('kuckuck',async()=>{const pool=[...BABY.people.filter(k=>FACE9[k]),...BABY.animals],five=shuffle(pickWords(pool,5));for(const k of shuffle(pool))if(five.length<5&&!five.includes(k))five.push(k);art('room','oma',{e:['🧸','🪴']});await ready9(five);$('scene').classList.add('close-up');
 for(const how of [.4,0]){const L=shuffle(five),open=new Set,show=j=>art('guckguck',null,{L,up:i=>open.has(i)?1:how});
  if(!how){art('guckguck',null,{L});await tell(talk('oma',W('Schau gut hin! Gleich sind alle weg.'),'Look closely! In a moment everyone will be gone.'),t('Next'));await duck(L,1,0)}
  for(const k of shuffle(five).slice(0,how?3:4)){enOpen='';show();ANS=L.indexOf(k);let first=true;const n=nameOf(k);for(;;){const a=await askArt(talkBaby(k,'oma',`${W('Wo ist')} ${n}?`,`Where is ${theEn(k)}?`),hideAt);open.add(a);show();if(a==ANS)break;first=false;await wait(700);open.delete(a);show()}
   if(first){credit(k);need('mood',2)}else miss(k);save();showHeard();after(`${W('Kuckuck! Da ist')} ${n}!`);await stay(500)}}
 need('mood',6);spend(8)});

/* What is missing: a tray of things, a cloth over it, and one of them is gone. */
ARTS.tablett=(c,W,H,o={})=>{const L=o.L||[];ARTS.room(c,W,H,{w:'#f3e3cf'});const w=Math.min(W*.92,460),h=H*.62,x=(W-w)/2,y=H*.26;rr(c,x+3,y+6,w,h,22,'rgba(0,0,0,.18)');rr(c,x,y,w,h,22,'#a5733f');rr(c,x+9,y+9,w-18,h-18,16,'#d9a066');
 const n=L.length,cols=n>3?3:n,rows=Math.ceil(n/3),s=Math.min(w/cols*.55,h/rows*.6);L.forEach((k,i)=>{const r=i/cols|0,m=Math.min(cols,n-r*cols),X=W/2+(i%cols-(m-1)/2)*(w/cols*.92),Y=y+h*(r+.5)/rows;if(k==o.gone){c.setLineDash([5,5]);c.strokeStyle='rgba(90,50,20,.55)';c.lineWidth=2;c.beginPath();c.arc(X,Y,s*.5,0,7);c.stroke();c.setLineDash([])}else big(c,DICT[k].pic,X,Y+s*.34,s)});
 if(o.cloth){const d=o.cloth;c.save();c.beginPath();c.rect(0,0,W,y+h*d+14);c.clip();rr(c,x-8,y-10,w+16,h+18,16,'#4f86c6');c.fillStyle='rgba(255,255,255,.35)';for(let i=0;i<8;i++)for(let j=0;j<6;j++){c.beginPath();c.arc(x+14+i*w/7.6,y+8+j*h/5.4,5,0,7);c.fill()}c.restore()}};
const fehlt=()=>play1('fehlt',async()=>{const pool=[...BABY.food,...BABY.clothes,...BABY.animals,'Tasse','Buch','Ball','Schuhe'].filter(k=>DICT[k].pic),P=pickWords(pool,8);art('room','opa',{e:['🧺','🪴']});await ready9(P);$('scene').classList.add('half');
 const q=P.slice(0,5);for(const [i,k] of q.entries()){enOpen='';const more=shuffle(pool.filter(x=>x!=k&&taught(x)&&DICT[x].pic!=DICT[k].pic)),L=shuffle([k,...more.slice(0,Math.min(5,2+i))]);art('tablett',null,{L});await tell(talk('opa',W('Schau gut hin!'),'Look closely!'),t('Next'));
  for(let d=0;d<=5;d++){art('tablett',null,{L,cloth:d/5});await wait(45)}await wait(350);const M=shuffle(L);for(let d=5;d>=0;d--){art('tablett',null,{L:M,cloth:d/5,gone:k});await wait(45)}
  const inn=L.filter(x=>x!=k),off=more.filter(x=>!L.includes(x)),W3=[...inn.slice(0,1),...off.slice(0,2)];if(W3.length<3)W3.push(...inn.slice(1,4-W3.length));
  const ok=await askWord(k,talk('opa',W('Was fehlt?'),'What is missing?'),W3,wordHTML,'pics words');if(ok){credit(k);need('mood',2)}else miss(k);save()}
 need('mood',6);spend(8)});

/* Tidying up: a thing is named, and it goes to the kitchen, into the wardrobe or into the toy box. */
const ORDNET={kueche:[W('in die Küche'),'into the kitchen','🍽️'],schrank:[W('in den Schrank'),'into the wardrobe'],kiste:[W('in die Kiste'),'into the box']};
const PLACE9=k=>BABY.food.includes(k)||k=='Tasse'?'kueche':BABY.clothes.includes(k)||k=='Schuhe'?'schrank':'kiste';
const BIN9={kueche:[.18,.55],schrank:[.52,.5],kiste:[.83,.66]};
ARTS.ordnung=(c,W,H,S={})=>{ARTS.room(c,W,H,{w:'#e8e2f0'});const f=H-22,u=Math.min(W*.3,150),put=(k,x,y,s)=>(S[k]||[]).slice(-6).forEach((w,i)=>big(c,DICT[w].pic,x+(i%2?1:-1)*s*.62,y-(i/2|0)*s*1.25,s));
 let x=W*.18;rr(c,x-u*.5,f-H*.36,u,H*.36,4,'#e9e4d8');rr(c,x-u*.53,f-H*.39,u*1.06,H*.05,4,'#a5733f');rr(c,x-u*.42,f-H*.27,u*.84,H*.23,4,'#c5ccd0');rr(c,x-u*.33,f-H*.22,u*.66,H*.15,4,'#30383c');for(const d of [-1,1]){c.fillStyle='#e2574c';c.beginPath();c.ellipse(x+d*u*.22,f-H*.395,u*.13,4,0,0,7);c.fill()}put('kueche',x,f-H*.43,u*.3);
 x=W*.52;rr(c,x-u*.46,f-H*.78,u*.92,H*.78,6,'#8a5d31');rr(c,x-u*.39,f-H*.74,u*.78,H*.7,3,'#5b3b1e');c.fillStyle='#d9d3c4';c.fillRect(x-u*.39,f-H*.67,u*.78,3);put('schrank',x,f-H*.1,u*.29);
 x=W*.83;put('kiste',x,f-H*.2,u*.32);rr(c,x-u*.48,f-H*.24,u*.96,H*.24,5,'#7dbb42');c.fillStyle='rgba(0,0,0,.14)';c.fillRect(x-u*.48,f-H*.13,u*.96,3);
 for(const [k,s,X,Y] of [['kueche','Küche',W*.18,f-H*.05],['schrank','Schrank',W*.52,f-H*.71],['kiste','Kiste',W*.83,f-H*.17]]){const z=clamp(u*.15,11,17);c.font=`700 ${z}px ${FN}`;const w=c.measureText(s).width+12;rr(c,X-w/2,Y-z*.75,w,z*1.5,4,'#fffdf6');txt(c,s,X,Y,z,'#1d1d1b')}};
const raeumen=()=>play1('raeumen',async()=>{const T9=['Hund','Katze','Kuh','Schwein','Pferd','Vogel','Hase','Ball','Bauklötze'],G3=[[...BABY.food,'Tasse'],[...BABY.clothes,'Schuhe'],T9],P=shuffle(G3.flatMap(g=>pickWords(g,3))).slice(0,8),S={};art('room','mama',{e:['🧦','🧸']});await meet(['Schrank','Kiste'].filter(k=>!taught(k)));await ready9(P);$('scene').classList.add('close-up');
 for(const k of P){enOpen='';art('ordnung',null,S);const r=PLACE9(k),n=nomOf(k),v=DICT[k].only?W('kommen'):W('kommt'),en=mean1(k).split(', ')[0];ANS=r;const a=await askArt(talkBaby(k,'mama',`${W('Wohin')} ${v} ${n}?`,DICT[k].only?`Where do the ${en} go?`:`Where does the ${en} go?`),(x,y,W1)=>x<W1*.35?'kueche':x<W1*.68?'schrank':'kiste');
  (S[r]??=[]).push(k);const s=`${cap1(n)} ${v} ${ORDNET[r][0]}.`;if(a==r){credit(k);need('mood',2);art('ordnung',null,S);showHeard();after(s);await stay(400)}else{miss(k);art('ordnung',null,S);await tell(card(k)+EX(s,DICT[k].only?`The ${en} go ${ORDNET[r][1]}.`:`The ${en} goes ${ORDNET[r][1]}.`))}save()}
 need('mood',6);spend(8)});

/* The baking rhyme: what is sung goes into the bowl. The names stand on the packets. */
const REIM=[[W('Backe, backe Kuchen,'),'Bake, bake a cake,'],[W('der Bäcker hat gerufen!'),'the baker has called!'],[W('Wer will guten Kuchen backen,'),'If you want to bake a good cake,'],[W('der muss haben sieben Sachen:'),'you must have seven things:'],[W('Eier und Schmalz,'),'eggs and lard,',['Eier','Schmalz']],[W('Zucker und Salz,'),'sugar and salt,',['Zucker','Salz']],[W('Milch und Mehl,'),'milk and flour,',['Milch','Mehl']],[W('Safran macht den Kuchen gehl!'),'saffron makes the cake yellow!',['Safran']]];
const PACK9={Eier:'#d9a066',Schmalz:'#cfd6da',Zucker:'#f07a9a',Salz:'#4f86c6',Milch:'#8fd0de',Mehl:'#f2dfae',Safran:'#f2b632',Käse:'#f2c230',Brot:'#c98f55'};
const packAt=(i,W,H)=>[W*(.17+.33*(i%3)),H*(.2+.215*(i/3|0))];
ARTS.backen=(c,W,H,S={L:[],in:[]})=>{ARTS.room(c,W,H,{w:'#fbeed3'});const w=W*.29,h=H*.17;for(let r=0;r<3;r++){c.fillStyle='#a5733f';c.fillRect(W*.02,H*(.2+.215*r)+h*.5,W*.96,5)}
 S.L.forEach((k,i)=>{if(S.in.includes(k))return;const [x,y]=packAt(i,W,H);rr(c,x-w/2,y-h/2,w,h,7,PACK9[k]);rr(c,x-w/2,y-h/2,w,h*.2,7,'rgba(0,0,0,.12)');let z=clamp(h*.4,13,24);c.font=`700 ${z}px ${FN}`;while(z>10&&c.measureText(k).width>w-16)c.font=`700 ${--z}px ${FN}`;rr(c,x-w/2+4,y-z*.68,w-8,z*1.45,4,S.no==k?'#f3b0a8':'#fffdf6');txt(c,k,x,y+1,z,'#1d1d1b')});
 const y=H*.93;c.fillStyle='#4f86c6';c.beginPath();c.ellipse(W/2,y-H*.12,W*.22,H*.2,0,0,Math.PI);c.fill();c.fillStyle='#3f6ea6';c.beginPath();c.ellipse(W/2,y-H*.12,W*.22,H*.035,0,0,7);c.fill();if(S.in.length){c.fillStyle=S.in.includes('Safran')?'#f6c93c':'#f7ecd0';c.beginPath();c.ellipse(W/2,y-H*.118,W*.2,H*.026,0,0,7);c.fill()}};
const kuchen=()=>play1('kuchen',async()=>{const S={L:shuffle(Object.keys(PACK9)),in:[]},n=G.bg?.kuchen||0;art('room','oma',{e:['🥣','🎂']});await ready9(['Ei','Milch','Käse','Brot']);await meet(['Zucker','Salz','Mehl','Schmalz','Safran'].filter(k=>!taught(k)));
 const head=REIM.slice(0,4);sayNow(head.map(r=>r[0]).join(' '));await tell(`<div class="say song">${head.map(r=>`<p>${de(r[0])}</p>`).join('')}${enBtn(head.map(r=>r[1]).join(' '),head.map(r=>r[0]).join(' '))}</div>`,t('Next'));$('scene').classList.add('close-up');art('backen',null,S);
 for(const [s,en,A] of REIM.slice(4)){enOpen='';for(const need1 of A){if(S.in.includes(need1))continue;for(;;){const left=A.filter(k=>!S.in.includes(k));if(!left.length)break;ANS=left[0];const a=await askArt(n?talkEar('oma',s,en):(sayNow(s),talk('oma',s,en)),(x,y,W1,H)=>nearest(S.L.map((k,i)=>[k,...packAt(i,W1,H)]).filter(p=>!S.in.includes(p[0])),x,y,W1*.2));if(left.includes(a)){S.in.push(a);art('backen',null,S)}else{S.no=a;art('backen',null,S);sayNow(a);await wait(900);S.no=null;art('backen',null,S)}}}}
 $('scene').classList.remove('close-up');art('room','oma',{e:['🎂','🥣']});sayNow(REIM.map(r=>r[0]).join(' '));await tellEnd(`<div class="say song">${REIM.map(r=>`<p>${de(r[0])}</p>`).join('')}${enBtn(REIM.map(r=>r[1]).join(' '),REIM.map(r=>r[0]).join(' '))}</div>`+(n?'':`<p class="hint">${mixed(t('„gehl“ is an old word for „gelb“. Children clap along to this rhyme.'))}</p>`),'🎂');
 need('mood',8);G.food=clamp(G.food+20,0,100);spend(8)});

Object.assign(DUTY,{kuckuck:['Stuhl',W('Kuckuck! Wir spielen Verstecken!'),"Peekaboo! Let's play hide and seek!",W('Verstecken')],fehlt:['Tasse',W('Komm zu Opa! Was fehlt?'),'Come to Grandpa! What is missing?',W('Was fehlt?'),'opa'],raeumen:['Schuhe',W('Komm, wir räumen auf!'),"Come on, let's tidy up!",W('Aufräumen')],kuchen:['Küche',W('Heute backen wir einen Kuchen!'),'Today we are baking a cake!',W('Backen')]});
const BABY2={kuckuck,fehlt,raeumen,kuchen};for(const k in BABY2)OBJ.find(o=>o.w==DUTY[k][0]).go=k;
