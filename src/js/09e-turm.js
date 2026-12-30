/* ---------- baby: stacking blocks ----------
   A tower is built as it is told, block by block; the last one is told as a whole and built from memory. A wrong block makes the tower
   wobble, and at the third it falls and is begun again. What stands may be knocked over. */
const KLOTZ9={rot:'#e2574c',blau:'#4f86c6',gelb:'#f2c230',grün:'#6fb04a'};
const klotzDe=b=>`der ${b.z?b.z+'e ':''}${b.k}e Klotz`,klotzEn=b=>`the ${b.z?mean1(b.z)+' ':''}${mean1(b.k)} block`,WHEN9=[[W('Zuerst kommt'),'First comes'],[W('Dann kommt'),'Then comes'],[W('Zum Schluss kommt'),'Last comes']];
const towerSay=(T1,i)=>{const w=WHEN9[!i?0:i==T1.length-1?2:1];return [`${w[0]} ${klotzDe(T1[i])}.`,`${w[1]} ${klotzEn(T1[i])}.`]};
const klotzAt=(S,i,W,H)=>[W*(i+.5)/S.L.length,H*.93],klotzBig=(b,W,H)=>Math.min(W/6.6,H*.16,64)*(b.z=='klein'?.66:b.z?1.08:1);
ARTS.turm=(c,W,H,S)=>{ARTS.room(c,W,H,{w:'#f6e6c8'});const f=H*.72,X=W*.44;c.fillStyle='#b98552';c.fillRect(0,f+8,W,H-f-8);c.fillStyle='rgba(255,255,255,.13)';for(let y=f+20;y<H;y+=22)c.fillRect(0,y,W,2);rr(c,X-W*.3,f,W*.6,12,5,'#8a5d31');
 const cube=(b,x,y,r=0)=>{const s=klotzBig(b,W,H);c.save();c.translate(x,y-s/2);c.rotate(r);rr(c,-s/2,-s/2,s,s,s*.12,G.cb&&{rot:'#a83226',grün:'#b4e3ab'}[b.k]||KLOTZ9[b.k]);c.strokeStyle='rgba(0,0,0,.22)';c.lineWidth=2;c.strokeRect(-s*.36,-s*.36,s*.72,s*.72);c.fillStyle='rgba(255,255,255,.3)';c.fillRect(-s/2+3,-s/2+3,s-6,s*.1);c.restore()};
 let y=f;S.up.forEach((j,i)=>{const b=S.L[j],s=klotzBig(b,W,H),d=S.fall||0,side=i%2?1:-1,q=(S.sway||0)*(i+1);cube(b,X+q*7+side*d*W*(.1+.07*i),y+(f+30-y)*d*d,q*.05+side*d*(1.5+i*.6));y-=s});
 S.L.forEach((b,i)=>{if(!S.up.includes(i))cube(b,...klotzAt(S,i,W,H))})};
const turm=()=>play1('turm',async()=>{art('room','papa',{e:['🧱','🧸']});await ready9(['groß','klein'].filter(k=>unmet(k)));await meet([...Object.keys(KLOTZ9),'Klotz'].filter(k=>!taught(k)));$('scene').classList.add('half');
 const F=Object.keys(KLOTZ9),paint=S=>art('turm',null,S),sway=async(S,n)=>{for(let i=0;i<8;i++){S.sway=Math.sin(i*1.6)*n*(1-i/8);paint(S);await wait(45)}S.sway=0;paint(S)},drop=async S=>{for(let i=1;i<=12;i++){S.fall=i/12;paint(S);await wait(35)}await wait(350);S.up=[];S.fall=0;paint(S)};
 for(let n=0;n<3;n++){const L=n==1?shuffle(shuffle(F).slice(0,3).flatMap(k=>[{k,z:'groß'},{k,z:'klein'}])):shuffle(F).map(k=>({k})),plan=shuffle(L).slice(0,n==1?4:3),S={L,up:[]};let bad=0,fell=false;
  const whole=plan.map((_,i)=>towerSay(plan,i)),told=n==2?talkBaby(plan[0].k,'papa',whole.map(x=>x[0]).join(' '),whole.map(x=>x[1]).join(' ')):'';paint(S);
  if(told){ANS=null;await tell(told,t('Next'))}
  while(S.up.length<plan.length){const i=S.up.length,b=plan[i],[s,en]=towerSay(plan,i);enOpen='';ANS=L.indexOf(b);
   const a=await askArt(told?talk('papa',W('Wie geht es weiter?'),'What comes next?'):talkBaby(b.k,'papa',s,en),(x,y,W1,H)=>nearest(L.map((_,j)=>[j,...klotzAt(S,j,W1,H)]).filter(p=>!S.up.includes(p[0])).map(p=>[p[0],p[1],p[2]-H*.05]),x,y,Math.min(W1,H)*.2));
   if(a==ANS){S.up.push(a);await sway(S,.25);if(!bad){used(s);credit(b.k)}showHeard();continue}
   bad++;miss(b.k);S.up.push(a);await sway(S,1);S.up.pop();paint(S);if(bad%3==0){fell=true;await drop(S);await tell((told||talk('papa',W('Oh nein! Noch einmal von vorn.'),'Oh no! Once more from the start.')),t('Next'));continue}
   if(!told)await tell(EX(s,en))}
  save();if(!fell)need('mood',3);ANS=null;await tellEnd(talk('papa',W('So ein hoher Turm! Wirf ihn um!'),'What a tall tower! Knock it over!'),'💥');await drop(S)}
 need('mood',6);spend(8)});
const turmSays=()=>Object.keys(KLOTZ9).flatMap(k=>['','groß','klein'].flatMap(z=>[0,1,2].map(i=>towerSay([0,0,0].map(()=>({k,z})),i)[0])));
/* The blocks are for building; showing what was learned has its own place now. */
Object.assign(DUTY,{turm:['Bauklötze',W('Komm, wir bauen einen Turm!'),"Come on, let's build a tower!",W('Bauen')],work:['Blume',W('Zeig mal, was du schon kannst!'),'Show me what you can do already!',W('Üben')]});
BABY2.turm=turm;OBJ.find(o=>o.w=='Bauklötze').go='turm';OBJ.find(o=>o.w=='Blume').go='blocks';
