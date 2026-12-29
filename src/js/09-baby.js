/* ---------- baby: the family home ---------- */
/* w word, x y where it stands, z height of its middle, r tap radius in pixels, go what happens there, draw */
const legs=(c,x0,y0,x1,y1,h,k)=>{for(const [a,b] of [[x0,y1],[x1,y0],[x1,y1]])box(c,a-.05,b-.05,a+.05,b+.05,0,h,k,k,k)};
const OBJ=[
 {w:'Küche',x:1.6,y:.7,z:38,r:46,near:[1.8,1.7],draw(c){box(c,.2,.2,3.4,1.1,0,30,'#e9e4d8','#c98f55','#a5733f');for(let i=1;i<4;i++)south(c,.2+i*.8,1.1,28,c=>{c.fillStyle='rgba(80,45,20,.35)';c.fillRect(0,0,1.500,26)});box(c,.5,.35,1.4,.95,30,32,'#30383c','#222','#222');for(const x of [.75,1.15]){const p=iso(x,.65,32);c.fillStyle='#e2574c';c.beginPath();c.ellipse(p[0],p[1],6,3,0,0,7);c.fill()}box(c,.6,.45,.95,.8,33,42,'#c5ccd0','#9aa5ab','#7f8a90');box(c,2.2,.35,3,.95,30,31,'#b9c4c8','#9aa','#9aa');box(c,3.7,.2,4.7,1.1,0,66,'#eef3f3','#dbe4e4','#c2cdcd');south(c,3.7,1.1,66,c=>{c.fillStyle='#9fb0b0';c.fillRect(2,24,36,1.500);c.fillRect(32,8,2,10);c.fillRect(32,30,2,14)})}},
 {w:'Fenster',x:5.7,y:0,z:62,r:32,go:'sky',near:[5.7,1.2],draw(c){south(c,5,0,82,c=>{rr(c,0,0,60,44,0,'#fff');c.fillStyle='#9ed3df';c.fillRect(4,4,24,36);c.fillRect(32,4,24,36);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(7,4,6,36);c.fillRect(35,4,6,36)})}},
 {w:'Tisch',x:3.4,y:3.4,z:18,r:38,go:'meal',near:[3.4,4.6],draw(c){legs(c,2.5,2.8,4.3,4,17,'#8a5d31');box(c,2.4,2.7,4.4,4.1,17,21,'#d9a066','#b98552','#996a3d');const p=iso(3.1,3.3,21);c.fillStyle='#fff';c.beginPath();c.ellipse(p[0],p[1],11,5.5,0,0,7);c.fill();c.fillStyle='#f2b632';c.beginPath();c.ellipse(p[0],p[1]-1,6,3,0,0,7);c.fill()}},
 {w:'Tasse',x:4.05,y:3,z:27,r:15,near:[4.8,2.6],draw(c){const p=iso(4.05,3,21);rr(c,p[0]-5,p[1]-11,10,11,2,'#4f86c6');c.strokeStyle='#4f86c6';c.lineWidth=2;c.beginPath();c.arc(p[0]+6,p[1]-6,3,-1.5,1.5);c.stroke();c.fillStyle='#e8f3fa';c.beginPath();c.ellipse(p[0],p[1]-11,5,2.200,0,0,7);c.fill()},dz:.9},
 {w:'Stuhl',x:5.3,y:3.6,z:20,r:24,near:[5.8,4.4],draw(c){legs(c,5,3.3,5.6,3.9,13,'#744d28');box(c,4.95,3.25,5.65,3.95,13,16,'#e2574c','#c8433a','#a8362e');box(c,5.55,3.25,5.65,3.95,16,38,'#e2574c','#c8433a','#a8362e')}},
 {w:'Badewanne',x:9.4,y:1.2,z:14,r:40,go:'bath',near:[9.4,2.5],draw(c){box(c,8.2,.5,10.8,1.8,0,18,'#fff','#eef4f6','#d5e0e4');tile(c,8.4,.7,10.6,1.6,'#8fd0de',17);for(const [a,b] of [[8.8,1],[9.2,1.3],[9.5,.9],[10.1,1.2]]){const p=iso(a,b,19);c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(p[0],p[1],5,0,7);c.fill()}const d=iso(9.9,1.4,20);c.fillStyle='#f2c230';c.beginPath();c.arc(d[0],d[1],5,0,7);c.arc(d[0]+4,d[1]-6,3.500,0,7);c.fill()}},
 {w:'Toilette',x:12.6,y:.9,z:18,r:28,near:[12.4,2],draw(c){box(c,12.2,.2,13,.6,0,34,'#fff','#eef4f6','#d5e0e4');box(c,12.25,.6,12.95,1.5,0,14,'#fff','#e6eef0','#ccd8dc');const p=iso(12.6,1.05,15);c.fillStyle='#b9d3da';c.beginPath();c.ellipse(p[0],p[1],10,5,0,0,7);c.fill()}},
 {w:'Fernseher',x:.6,y:7.6,z:28,r:32,near:[2,7.6],draw(c){box(c,.2,6.7,.9,8.5,0,12,'#a5733f','#8a5d31','#744d28');box(c,.45,6.8,.55,8.4,14,44,'#333','#222','#20282d');east(c,.56,8.35,42,c=>{c.fillStyle='#5fa7c9';c.fillRect(2,2,58,25);c.fillStyle='#f2d15c';c.beginPath();c.arc(46,9,4,0,7);c.fill();c.fillStyle='#6fa25a';c.fillRect(2,19,58,8)})}},
 {w:'Lampe',x:.8,y:6.3,z:56,r:22,near:[1.7,6.4],draw(c){const p=iso(.8,6.3);c.fillStyle='#444';c.fillRect(p[0]-1.5,p[1]-52,3,52);c.fillRect(p[0]-8,p[1]-2,16,3);poly(c,[[p[0]-9,p[1]-70],[p[0]+9,p[1]-70],[p[0]+15,p[1]-50],[p[0]-15,p[1]-50]],'#ffe3a0');glow(c,p[0],p[1]-54,40,'255,220,140',.35)}},
 {w:'Tür',x:0,y:10.2,z:36,r:32,near:[1.1,10.2],draw(c){east(c,0,10.9,76,c=>{rr(c,0,0,56,76,0,'#7a3a22');rr(c,4,4,48,72,0,'#a8522f');c.strokeStyle='#7a3a22';c.lineWidth=2;c.strokeRect(11,12,34,24);c.strokeRect(11,44,34,24);c.fillStyle='#f0c660';c.beginPath();c.arc(46,42,3,0,7);c.fill()})}},
 {w:'Schuhe',x:.8,y:11.4,z:5,r:22,near:[1.7,11.2],draw(c){for(const [a,k] of [[11.15,'#4f86c6'],[11.55,'#4f86c6']]){const p=iso(.8,a);rr(c,p[0]-8,p[1]-8,8,7,2,k);rr(c,p[0]-8,p[1]-4,16,5,2.500,k);c.fillStyle='#fff';c.fillRect(p[0]-8,p[1],16,2)}}},
 {w:'Ball',x:4.1,y:7.4,z:9,r:22,draw(c){const p=iso(4.1,7.4,9);c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(p[0]+3,p[1]+9,11,5,0,0,7);c.fill();c.fillStyle='#e2574c';c.beginPath();c.arc(p[0],p[1],10,0,7);c.fill();c.strokeStyle='#fff';c.lineWidth=3;c.beginPath();c.arc(p[0]-7,p[1],10,-.9,.9);c.stroke()}},
 {w:'Buch',x:2.2,y:9.2,z:3,r:22,go:'book',draw(c){tile(c,1.8,8.9,2.2,9.6,'#fffdf4',3);tile(c,2.22,8.9,2.62,9.6,'#f3ecd8',3);tile(c,1.86,9,2.12,9.25,'#e2574c',4);tile(c,2.3,9.1,2.5,9.45,'#4f86c6',4)}},
 {w:'Bauklötze',x:5.4,y:9.8,z:12,r:28,go:'blocks',draw(c){box(c,4.9,9.5,5.3,9.9,0,12,'#f2b632','#d99c20','#b98212');box(c,5.35,9.6,5.75,10,0,12,'#4f86c6','#3f6ea6','#345d8d');box(c,5.1,9.55,5.5,9.95,12,24,'#e2574c','#c8433a','#a8362e');box(c,5.9,10.2,6.2,10.5,0,9,'#7dbb42','#68a033','#558728')}},
 {w:'Blume',x:6.3,y:6.4,z:28,r:22,near:[5.6,7.2],draw(c){const p=iso(6.3,6.4);rr(c,p[0]-9,p[1]-16,18,17,3,'#c9704a');for(const [a,b,k] of [[-10,-34,'#e2574c'],[0,-44,'#f07a9a'],[10,-35,'#f2b632']]){c.strokeStyle='#4b8a43';c.lineWidth=2;c.beginPath();c.moveTo(p[0],p[1]-14);c.lineTo(p[0]+a,p[1]+b);c.stroke();c.fillStyle=k;c.beginPath();c.arc(p[0]+a,p[1]+b,6.500,0,7);c.fill();c.fillStyle='#fff3c0';c.beginPath();c.arc(p[0]+a,p[1]+b,2.200,0,7);c.fill()}}},
 {w:'Bett',x:11.6,y:7.2,z:18,r:48,go:'sleep',near:[11.6,9],draw(c){box(c,10.4,6.1,12.9,8.4,0,12,'#8a5d31','#8a5d31','#744d28');box(c,10.4,6.1,12.9,8.4,12,18,'#fff','#e9e4d8','#d9d3c4');box(c,10.4,6.9,12.9,8.4,18,20,'#7fb3cf','#5f97b6','#4f86a5');box(c,10.7,6.2,12.6,6.8,18,23,'#fff','#eee','#ddd');box(c,10.4,6,12.9,6.1,0,38,'#a5733f','#8a5d31','#744d28')}},
 {w:'Kleidung',go:'dress',x:12.7,y:10.6,z:28,r:32,near:[11.6,10.7],draw(c){box(c,12.4,9.8,13.2,11.4,0,3,'#8a5d31','#8a5d31','#744d28');const a=iso(12.8,9.8,54),b=iso(12.8,11.4,54);c.strokeStyle='#744d28';c.lineWidth=3;c.beginPath();c.moveTo(...iso(12.8,9.8));c.lineTo(...a);c.lineTo(...b);c.lineTo(...iso(12.8,11.4));c.stroke();['#e2574c','#f2b632','#4f86c6'].forEach((k,i)=>{const p=iso(12.8,10.15+i*.45,52);c.fillStyle=k;c.beginPath();c.moveTo(p[0]-9,p[1]+2);c.lineTo(p[0]+9,p[1]+2);c.lineTo(p[0]+11,p[1]+10);c.lineTo(p[0]+6,p[1]+11);c.lineTo(p[0]+7,p[1]+30);c.lineTo(p[0]-7,p[1]+30);c.lineTo(p[0]-6,p[1]+11);c.lineTo(p[0]-11,p[1]+10);c.fill()})}},
 {w:'Spielzeug',x:8.2,y:6.7,z:16,r:26,go:'toys',near:[8.8,7.6],draw(c){box(c,7.7,6.3,8.7,7.1,0,13,'#7a5230','#7dbb42','#68a033');c.font='17px sans-serif';c.textAlign='center';c.textBaseline='alphabetic';for(const [e,a,b] of [['🐻',7.95,6.5],['🦆',8.4,6.5],['🚗',8.2,6.95]]){const p=iso(a,b,14);c.fillStyle='#000';c.fillText(e,p[0],p[1]+3)}}},
 {w:'Katze',x:8.6,y:10.8,z:12,r:22,draw(c){const p=iso(8.6,10.8),t=Math.sin(ph*2)*3;c.fillStyle='rgba(0,0,0,.18)';c.beginPath();c.ellipse(p[0],p[1],13,5,0,0,7);c.fill();c.strokeStyle='#e0953a';c.lineWidth=4;c.lineCap='round';c.beginPath();c.moveTo(p[0]-9,p[1]-5);c.quadraticCurveTo(p[0]-20,p[1]-8,p[0]-17+t,p[1]-20);c.stroke();c.fillStyle='#f0a848';c.beginPath();c.ellipse(p[0]-1,p[1]-8,11,8,0,0,7);c.arc(p[0]+7,p[1]-17,8,0,7);c.fill();c.beginPath();c.moveTo(p[0],p[1]-21);c.lineTo(p[0]+1,p[1]-29);c.lineTo(p[0]+6,p[1]-24);c.moveTo(p[0]+8,p[1]-24);c.lineTo(p[0]+14,p[1]-29);c.lineTo(p[0]+14,p[1]-20);c.fill();c.fillStyle='#2a1d18';c.fillRect(p[0]+4,p[1]-19,2,3);c.fillRect(p[0]+10,p[1]-19,2,3)}}];
/* The family moves about the home from day to day. */
const SPOT=[[2.2,2],[5.9,8.6],[8.9,8.2],[9.4,3.5]],FOLK=[['Mama','mama'],['Papa','papa'],['Opa','opa'],['Oma','oma']];
OBJ.find(o=>o.w=='Katze').draw.live=1;   // its tail moves
const folk=()=>FOLK.map(([w,L],i)=>{const [x,y]=SPOT[(i+G.d)%4];return {w,L,x,y,z:30,r:26,near:[x+.7,y+.5]}});
const things=()=>[...OBJ,...folk()];
const SOLID=[[0,0,4.9,1.4],[2.2,2.5,4.6,4.3],[4.8,3.1,5.8,4.1],[8,.3,11,2],[12,0,13.2,1.7],[0,6.5,1.1,8.7],[0,11,1.2,12],[10.2,5.9,13.1,8.6],[12.2,9.6,13.4,11.6],[4.7,9.3,6.3,10.6],[6.9,5.9,7.4,8.3],[6.9,10.4,7.4,12],[6.9,0,7.4,2.6],[6.9,4.6,7.4,6],[0,5.4,2.6,6],[4.8,5.4,9.2,6],[11,5.4,14,6],[5.9,6,6.7,6.8],[7.5,6.1,8.9,7.3]];
function homeGround(c){const wood=(x0,y0,x1,y1,k,l)=>{tile(c,x0,y0,x1,y1,k);c.strokeStyle=l;c.lineWidth=1;for(let y=y0+.5;y<y1;y+=.5){c.beginPath();c.moveTo(...iso(x0,y));c.lineTo(...iso(x1,y));c.stroke()}};
 poly(c,[iso(0,12),iso(14,12),iso(14,12,-14),iso(0,12,-14)],'#a08058');poly(c,[iso(14,12),iso(14,0),iso(14,0,-14),iso(14,12,-14)],'#84683f');
 tile(c,0,0,7,5.7,'#e9dcc2');for(let x=0;x<7;x++)for(let y=0;y<6;y++)if((x+y)%2)tile(c,x,y,x+1,Math.min(5.7,y+1),'#dccba8');tile(c,7,0,14,5.7,'#d6e8ec');for(let x=7;x<14;x++)for(let y=0;y<6;y++)if((x+y)%2)tile(c,x,y,x+1,Math.min(5.7,y+1),'#c2dbe1');
 wood(0,5.7,7,12,'#d8a870','rgba(110,70,35,.2)');wood(7,5.7,14,12,'#cf9f8a','rgba(110,60,45,.18)');
 tile(c,1.6,7,6,10.9,'#c8433a',.5);tile(c,1.8,7.2,5.8,10.7,'#e07a5f',.6);tile(c,2.1,7.5,5.5,10.4,'#efc99b',.7);tile(c,8,8.8,10.6,11.2,'#8fb8a0',.5);tile(c,8.2,9,10.4,11,'#b5d3bd',.6);
 poly(c,[iso(0,0),iso(7,0),iso(7,0,92),iso(0,0,92)],'#f4e6c4');poly(c,[iso(7,0),iso(14,0),iso(14,0,92),iso(7,0,92)],'#cfe3e6');poly(c,[iso(0,0),iso(0,12),iso(0,12,92),iso(0,0,92)],'#e3cfa4');
 poly(c,[iso(0,0,92),iso(14,0,92),iso(14,-.25,92),iso(-.25,-.25,92),iso(-.25,12,92),iso(0,12,92)],'#fffaf0');c.fillStyle='#b98552';poly(c,[iso(0,0,5),iso(14,0,5),iso(14,0),iso(0,0)],'#c99a63');poly(c,[iso(0,0,5),iso(0,12,5),iso(0,12),iso(0,0)],'#b98552');
 for(const o of OBJ)if(o.w=='Fenster'||o.w=='Tür')o.draw(c);
 east(c,0,4.6,76,c=>{rr(c,0,0,46,34,0,'#8a5d31');c.fillStyle='#fff8e6';c.fillRect(3,3,40,28);c.fillStyle='#e2574c';c.beginPath();c.arc(23,13,6,0,7);c.fill();c.fillStyle='#6fa25a';c.fillRect(3,22,40,9)})}
/* Low inner walls, drawn in short pieces so people pass in front of and behind them. */
const WALL=[];for(const [x0,y0,x1,y1] of [[7,0,7.2,2.5],[7,4.7,7.2,5.8],[7,6,7.2,8.2],[7,10.5,7.2,12],[0,5.6,2.5,5.8],[4.9,5.6,9.1,5.8],[11.1,5.6,14,5.8]]){const h=x1-x0>y1-y0,n=Math.ceil((h?x1-x0:y1-y0)/.6);for(let i=0;i<n;i++){const a=h?[x0+(x1-x0)*i/n,y0,x0+(x1-x0)*(i+1)/n,y1]:[x0,y0+(y1-y0)*i/n,x1,y0+(y1-y0)*(i+1)/n];WALL.push([(a[0]+a[2])/2,(a[1]+a[3])/2,c=>box(c,...a,0,20,'#fffaf0','#e8d9b8','#d3c19a')])}}
let yay=0;   // seconds left of a small cheer over the head
const HOME={w:14,h:12,zoom:.82,look:()=>{const r=G.req,o=r&&(r.kind=='show'||r.bad>1||leads())&&things().find(o=>o.w==r.w);return o&&[o.x,o.y]},ground:homeGround,props:WALL,door:{},hit:[],signs:[],npc:[],cars:[],free:(x,y)=>x>.4&&y>.7&&x<13.6&&y<11.7&&!SOLID.some(([a,b,c,d])=>x>a&&x<c&&y>b&&y<d),
 sprites:()=>[...OBJ.filter(o=>o.w!='Fenster'&&o.w!='Tür').map(o=>[o.x+o.y+(o.dz||0),o.draw,[o.x,o.y]]),...folk().map((f,i)=>[f.x+f.y,c=>person(c,f.x,f.y,lookOf(f.L),{dir:(i+G.d)%2?1:-1})])],
 tap(p){let b=null,d=1;for(const o of things()){const q=iso(o.x,o.y,o.z),e=Math.hypot(p[0]-q[0],p[1]-q[1])/o.r;if(e<d){d=e;b=o}}
  if(b){const [x,y]=b.near||[b.x,b.y+.6];walkNear(x,y,()=>touch(b));return}const [x,y]=unIso(...p);cam.free=0;arrive=null;path=route(clamp(x,0,14),clamp(y,0,12))},
 over(c){const r=G.req;if(r?.kind=='go'&&!paused){const o=things().find(o=>o.w==r.w);if(leads())spurZu(c,...(o.near||[o.x,o.y+.6]),[o.x,o.y]);const q=iso(o.x,o.y,o.z);arrowAt(c,q[0],q[1]-o.r*.7-10)}const o=r&&(r.kind=='show'||r.bad>1)&&things().find(o=>o.w==r.w);if(o){const q=iso(o.x,o.y,o.z),y=q[1]-o.r*.7-14+Math.sin(ph*5)*4,W=r.w.length*10+24;rr(c,q[0]-W/2,y-26,W,28,8,'#fffdf8');poly(c,[[q[0]-7,y+1],[q[0]+7,y+1],[q[0],y+10]],'#fffdf8');txt(c,r.w,q[0],y-11,18,'#1d1d1b')}
  if(yay>0){yay-=.016;const q=iso(G.x,G.y,58);c.globalAlpha=clamp(yay,0,1);c.font='24px sans-serif';c.textAlign='center';c.fillText('❤️',q[0]+8,q[1]-(1.2-yay)*22);c.globalAlpha=1}}};

/* What someone in the family says next. */
const MY={der:'dein',die:'deine',das:'dein'},nameOf=w=>DICT[w].g&&!FOLK.some(f=>f[0]==w)?nomOf(w):w,cap1=s=>s[0].toUpperCase()+s.slice(1),areIs=w=>DICT[w].only?W('sind'):W('ist'),theEn=w=>FOLK.some(f=>f[0]==w)?cap1(mean1(w)):'the '+mean1(w).split(', ')[0],isEn=w=>DICT[w].only?'are':'is';
const FIND=[w=>[`${W('Wo')} ${areIs(w)} ${nameOf(w)}?`,`Where ${isEn(w)} ${theEn(w)}?`],w=>[`${W('Such')} ${FOLK.some(f=>f[0]==w)?w:accOf(w)}!`,`Find ${theEn(w)}!`],w=>[`${W('Schau, da')} ${areIs(w)} ${nameOf(w)}!`,`Look, there ${isEn(w)} ${theEn(w)}!`]];
const DUTY={meal:['Tisch',W('Das Essen ist fertig!'),'The food is ready!',W('Essen')],bath:['Badewanne',W('Wir gehen in die Badewanne!'),"Let's get into the bathtub!",W('Baden')],book:['Buch',W('Komm, wir lesen ein Buch!'),"Come on, let's read a book!",W('Lesen')],toys:['Spielzeug',W('Schau, die Tiere!'),'Look, the animals!',W('Spielen')],sky:['Fenster',W('Schau mal aus dem Fenster!'),'Look out of the window!',W('Schauen')],dress:['Kleidung',W('Wir ziehen uns an!'),"Let's get dressed!",W('Anziehen')],
 work:['Bauklötze',W('Wir spielen mit den Bauklötzen!'),"Let's play with the blocks!",W('Spielen')],sleep:['Bett',W('Du bist müde. Ab ins Bett!'),'You are tired. Off to bed!',W('Schlafen')],party:['Tisch',W('Heute hast du Geburtstag! Du wirst ein Jahr alt.'),'Today is your birthday! You are turning one.',W('Geburtstag')]};
/* A fifth entry: this person is meant and not a thing ('*': whoever speaks). */
const duty=k=>{const p=DUTY[k][4],who=p&&p!='*'?p:any(['mama','papa','oma','opa']);return {kind:'go',k,w:p?FOLK.find(f=>f[1]==who)[0]:DUTY[k][0],who,de:DUTY[k][1],en:DUTY[k][2]}};
const BABY=STAGES.baby.words,DUTYG={toys:'animals',sky:'sky',dress:'clothes',bath:'body',book:'acts'};
function babyNext(){if(prog().ready&&!G.over)return duty('party');if(G.energy<14)return duty('sleep');if(G.food<38)return duty('meal');
 if(!G.todo){const n=k=>BABY[DUTYG[k]].filter(learned).length/BABY[DUTYG[k]].length+Math.random()*.4;const [x,y]=shuffle(Object.keys(BABY2)).sort((a,b)=>(G.bg?.[a]||0)-(G.bg?.[b]||0)),[p,q,r]=Object.keys(DUTYG).sort((a,b)=>n(a)-n(b));G.todo=[p,x,q,y,r,'meal'];if(dueNow().length>=4)G.todo.splice(1,0,'work')}
 G.turn=(G.turn||0)+1;if(G.turn%3==0&&G.todo.length)return duty(G.todo[0]);
 const w=pickWords([...BABY.home,...BABY.people.filter(w=>w!='Baby')].filter(w=>w!=G.lastW),1)[0];if(!w||G.sk[w]?.od==G.d)return duty(G.todo[0]||'sleep');G.lastW=w;
 const who=any(FOLK.filter(f=>f[0]!=w))[1];if(unmet(w))return {kind:'show',k:'word',w,who,de:`${W('Das')} ${areIs(w)} ${nameOf(w)}.`,en:`${DICT[w].only?'These are':'This is'} ${theEn(w)}.`};
 const f=any(FIND)(w);return {kind:'find',ear:!G.sk[w]?.ok||Math.random()<.4,k:'word',w,who,de:f[0],en:f[1]}}
function touch(o){const r=G.req;/* whoever calls can be tapped as well */if(r?.kind=='go'&&o.L&&o.L==r.who)return babyGo(r.k);if(r&&r.w==o.w){
  if(r.kind=='show'){G.req=null;spend(2);met(o.w);sayNow(wordTxt(o.w));newWord(o.w);sheet(card(o.w)+`<div class="say"><p>${qde(DICT[o.w].ex[0])}</p>${enBtn(DICT[o.w].ex[1],DICT[o.w].ex[0])}</div>`,'one').then(()=>planSoon(300));return}
  if(r.kind=='find'){if(r.bad)miss(o.w);else{credit(o.w);used(r.de);yay=1.2;need('mood',3);if(r.ear&&!G.mute)toast(`<span class="de">${esc(r.de)}</span>`)}G.req=null;spend(4);hud();save();planSoon(900);return}
  return babyGo(r.k)}
 if(r&&r.kind=='find')r.bad=(r.bad||0)+1;const go=o.go=='blocks'?'work':o.go;
 sheet(card(o.w)+(go&&DUTY[go]?`<button class="btn main wide" id="ogo">${plain(DUTY[go][3])}</button>`:''),'one');if($('ogo'))$('ogo').onclick=()=>{closeSheet();babyGo(go)}}
const babyGo=k=>(found(k),{meal,bath,toys:zooBox,sky:window1,dress:dressing,book:storybook,work:async()=>{if(await recallScene())done('work');else planSoon()},sleep:()=>scene(async()=>{art('night');await sleep()}),party:birthday,...BABY2})[k]();
/* A round of the baby stage: what is left early is asked for again. */
const play1=async(k,fn)=>{if(await scene(fn)){(G.bg??={})[k]=(G.bg[k]||0)+1;done(k)}else planSoon()};

/* Meal: someone names a food, or shows one. */
const meal=()=>play1('meal',async()=>{const who=any(['mama','oma']),P=BABY.food;art('room',who,{e:['🥣','🍼']});
 await drill(pickWords(P,5),w=>{const d=w=='Wasser'||w=='Milch';return G.sk[w].ok&&Math.random()<.5?later1(w,P):wordToPic(w,P,talkBaby(w,who,d?`${W('Trink')} ${accOf(w)}!`:`${W('Iss')} ${accOf(w)}!`,`${d?'Drink':'Eat'} the ${mean1(w)}!`))});
 spend(8);G.food=100;need('mood',5)});
/* From the second time on: also the word for a picture, and the article. */
const later1=(w,P)=>DICT[w].g&&!DICT[w].only&&G.sk[w].ok>1&&Math.random()<.5?askArticle(w):picToWord(w,P);

/* Bath: touch the part of the body that is named. */
const BODY=[['Kopf',0,-122],['Auge',-24,-78],['Auge',24,-78],['Nase',0,-58],['Mund',0,-34],['Ohr',-66,-70],['Ohr',66,-70],['Bauch',0,38],['Hand',-88,8],['Hand',88,8],['Fuß',-34,128],['Fuß',34,128]];
/* What is touched: small parts first, then the whole head, tummy, arms and legs. The part that is asked for gets a wider margin,
   and all of the face is the head when the head is asked for. */
const oval=(x,y,a,b,p,q)=>((x-a)/p)**2+((y-b)/q)**2<=1,sides=f=>(x,y)=>f(-Math.abs(x),y);
const PARTS=[['Auge',sides((x,y)=>oval(x,y,-24,-78,15,17)),sides((x,y)=>oval(x,y,-24,-78,24,24))],['Nase',(x,y)=>oval(x,y,0,-57,12,11),(x,y)=>oval(x,y,0,-57,26,22)],['Mund',(x,y)=>oval(x,y,0,-34,24,13),(x,y)=>oval(x,y,0,-32,32,20)],['Ohr',sides((x,y)=>oval(x,y,-72,-70,14,22)),sides((x,y)=>oval(x,y,-72,-70,26,32))],
 ['Kopf',(x,y)=>oval(x,y,0,-78,70,72),(x,y)=>oval(x,y,0,-80,88,80)],['Hand',sides((x,y)=>x<-46&&oval(x,y,-76,10,42,30)),sides((x,y)=>x<-44&&oval(x,y,-80,10,50,38))],['Fuß',sides((x,y)=>y>98&&oval(x,y,-36,118,36,42)),sides((x,y)=>y>84&&oval(x,y,-36,118,46,52))],['Bauch',(x,y)=>oval(x,y,0,46,54,58),(x,y)=>oval(x,y,0,46,64,62)]];
/* What the finger is on counts first; the wider margin only reaches where no other small part is. */
const partAt=(x,y,w)=>{const on=PARTS.filter(p=>p[1](x,y)).map(p=>p[0]),own=on.includes(w)?w:on[0]||null;return w!='Kopf'&&own&&own!=w&&own!='Kopf'&&own!='Bauch'?own:PARTS.some(p=>p[0]==w&&p[2](x,y))?w:own};
const bodyAt=(W,H)=>[W/2,H*.52,Math.min(W/250,H/310)];
ARTS.bath=(c,W,H,wet)=>{c.fillStyle='#d6ecf1';c.fillRect(0,0,W,H);c.strokeStyle='#bfdde4';c.lineWidth=1.5;for(let x=0;x<W;x+=34){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=34){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
 const [x,y,s]=bodyAt(W,H);c.save();c.translate(x,y);c.scale(s,s);const S='#f6cfab',D='#e5b48c',e=(a,b,p,q,k,r=0)=>{c.fillStyle=k;c.beginPath();c.ellipse(a,b,p,q,r,0,7);c.fill()};
 e(-34,100,17,30,S);e(34,100,17,30,S);e(-37,130,22,13,S);e(37,130,22,13,S);for(const d of [-1,1])for(let i=0;i<3;i++)e(d*(28+i*9),137,4,4,D);e(-66,14,30,14,S,.45);e(66,14,30,14,S,-.45);e(-90,6,15,15,S);e(90,6,15,15,S);
 e(0,42,50,52,S);c.fillStyle='#fff';c.beginPath();c.moveTo(-48,62);c.quadraticCurveTo(0,82,48,62);c.quadraticCurveTo(44,100,0,102);c.quadraticCurveTo(-44,100,-48,62);c.fill();e(0,46,3,3.500,D);
 e(-66,-70,13,17,S);e(66,-70,13,17,S);e(-66,-70,6,9,D);e(66,-70,6,9,D);e(0,-72,66,62,S);c.strokeStyle='#3a2a22';c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(-6,-130);c.quadraticCurveTo(2,-154,18,-140);c.moveTo(4,-130);c.quadraticCurveTo(16,-146,28,-130);c.stroke();
 for(const d of [-24,24]){e(d,-78,8,10,'#2a1d18');e(d+3,-82,3,3,'#fff')}e(0,-57,7,5,D);e(-44,-52,10,7,'rgba(230,100,80,.35)');e(44,-52,10,7,'rgba(230,100,80,.35)');c.strokeStyle='#b0503c';c.lineWidth=4;c.beginPath();c.arc(0,-46,17,.4,Math.PI-.4);c.stroke();
 for(const p of BODY)if(p[0]==wet)for(let i=0;i<7;i++){c.strokeStyle='#7fc4d6';c.lineWidth=1.5;c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(p[1]+Math.cos(i*2.4)*i*3.4,p[2]+Math.sin(i*2.4)*i*3.4,7+i%3*2,0,7);c.fill();c.stroke()}c.restore()};
const bath=()=>play1('bath',async()=>{$('scene').classList.add('close-up');art('bath');
 await drill(pickWords(BABY.body,6),async w=>{ANS=w;art('bath');const a=await askArt(talkBaby(w,'mama',`${W('Wo ist')} ${MY[DICT[w].g]} ${w}?`,`Where is your ${mean1(w)}?`),(x,y,W,H)=>{const [cx,cy,s]=bodyAt(W,H);return partAt((x-cx)/s,(y-cy)/s,w)});if(a==w){art('bath',null,w);showHeard();after(wordTxt(w));await stay();return true}await tell(card(w));return false});
 need('mood',6);spend(9)});

/* The toy animals, the window and the wardrobe. */
const SOUND={Hund:W('wau wau'),Katze:W('miau'),Kuh:W('muh'),Schwein:W('oink'),Huhn:W('gack gack'),Ente:W('quak quak'),Vogel:W('piep piep')};
const zooBox=()=>play1('toys',async()=>{const P=BABY.animals;art('room','opa',{e:['🧸','🪀']});await drill(pickWords(P,6),w=>{const n=G.sk[w].ok;return SOUND[w]&&n&&Math.random()<.4?picToSound(w):n&&Math.random()<.5?later1(w,P):wordToPic(w,P,talkBaby(w,'opa',`${W('Das ist')} ${nomOf(w)}!`,`That is the ${mean1(w).split(', ')[0]}!`))});need('mood',6);spend(8)});
const picToSound=w=>wordToPic(w,Object.keys(SOUND),talk('opa',`${W('Wer macht')} ${SOUND[w]}?`,'Who makes this sound?'));
const window1=()=>play1('sky',async()=>{const P=BABY.sky;art('out','papa',['🌳']);await drill(pickWords(P,5),w=>G.sk[w].ok&&Math.random()<.5?later1(w,P):wordToPic(w,P,talkBaby(w,'papa',`${W('Siehst du')} ${accOf(w)}?`,`Can you see the ${mean1(w)}?`)));need('mood',6);spend(7)});
const dressing=()=>play1('dress',async()=>{const P=BABY.clothes;art('room','oma',{e:['🧺','🪞']});await drill(pickWords(P,5),w=>G.sk[w].ok&&Math.random()<.5?later1(w,P):wordToPic(w,P,talkBaby(w,'oma',`${W('Wo ist')} ${MY[DICT[w].g]} ${w}?`,`Where is your ${mean1(w)}?`)));need('mood',5);spend(7)});

/* Picture book: read the line, find its picture. */
const WHOP=[[W('Das Baby'),'👶','The baby'],[W('Mama'),'👩','Mum'],[W('Papa'),'👨','Dad'],[W('Opa'),'👴','Grandpa'],[W('Oma'),'👵','Grandma'],[W('Die Katze'),'🐱','The cat'],[W('Der Hund'),'🐶','The dog']];
const DOES={essen:[W('isst einen Apfel'),'🍎','is eating an apple'],trinken:[W('trinkt Milch'),'🥛','is drinking milk'],schlafen:[W('schläft'),'💤','is sleeping'],spielen:[W('spielt mit dem Ball'),'⚽','is playing with the ball'],lachen:[W('lacht'),'😄','is laughing'],weinen:[W('weint'),'😭','is crying'],müde:[W('ist müde'),'🥱','is tired']};
async function readLine(w){let line1,en,right,L;const two=(a,b)=>`<span class="pt two">${a}<i>${b}</i></span>`;
 if(w=='groß'||w=='klein'){const [n,m]=shuffle(['Ball','Apfel','Hund','Haus','Fisch','Hase']),f=(s,x)=>`<span class="pt ${s=='groß'?'lg':'tiny'}">${DICT[x].pic}</span>`,o=w=='groß'?'klein':'groß';line1=`${cap1(nomOf(n))} ${W('ist')} ${w}.`;en=`The ${mean1(n).split(', ')[0]} is ${mean1(w)}.`;right=f(w,n);L=[f(o,n),f('groß',m),f('klein',m)]}
 else if(w=='kalt'||w=='heiß'){const C=[['das Eis','🍦','The ice cream'],['der Schnee','❄️','The snow']],H=[['die Suppe','🍲','The soup'],['der Tee','🫖','The tea']],[x]=shuffle(w=='kalt'?C:H);line1=`${cap1(x[0])} ${W('ist')} ${w}.`;en=`${x[2]} is ${mean1(w)}.`;const p=y=>`<span class="pt">${y}</span>`;right=p(x[1]);L=[...C,...H].map(y=>p(y[1])).filter(y=>y!=right)}
 else if(w=='ja'||w=='nein'){const [a,b]=shuffle(BABY.animals.filter(x=>DICT[x].g!='die')),q=`${W('Ist das')} ${DICT[a].g=='die'?'eine':'ein'} ${a}?`,qe=`Is this a ${mean1(a).split(', ')[0]}?`;return pick(picture(w=='ja'?a:b,'pic sm mid')+EN(q,qe),w,[w=='ja'?'nein':'ja'],{html:wordHTML,cls:'pics words',text:q,why:card(w)+card(w=='ja'?a:b)})}
 else{const [p,q]=shuffle(WHOP),x=DOES[w],y=DOES[any(Object.keys(DOES).filter(k=>k!=w))];line1=`${p[0]} ${x[0]}.`;en=`${p[2]} ${x[2]}.`;right=two(p[1],x[1]);L=[two(q[1],x[1]),two(p[1],y[1]),two(q[1],y[1])]}
 return pick(EN(line1,en),right,L,{html:x=>x,cls:'pics',text:line1,why:EX(line1,en)+`<div class="mid">${right}</div>`})}
const storybook=()=>play1('book',async()=>{art('room','oma',{e:['📚','🪴']});await drill(pickWords(BABY.acts,6),w=>G.sk[w].ok>1&&Math.random()<.35?wordToMean(w):readLine(w));need('mood',6);spend(8)});

/* First birthday: every present holds a word. Then school begins. */
ARTS.party=(c,W,H)=>{ARTS.room(c,W,H);['#e2574c','#f2b632','#4f86c6','#7dbb42','#b8478a'].forEach((k,i)=>{const x=W*(i+.5)/5,y=26+i%2*12;c.strokeStyle='#8a7a60';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+50);c.stroke();c.fillStyle=k;c.beginPath();c.ellipse(x,y,14,17,0,0,7);c.fill()});bust(c,W*.2,H-56,1,lookOf('papa'));bust(c,W*.8,H-56,1,lookOf('mama'));c.save();c.translate(W/2,H-12);c.scale(2.300,2.300);person(c,0,0,LOOKS.baby,{dir:1});c.restore()};
const SONG=[[W('Zum Geburtstag viel Glück,'),'Happy birthday to you,'],[W('zum Geburtstag viel Glück,'),'happy birthday to you,'],[W('zum Geburtstag, liebes Baby,'),'happy birthday, dear baby,'],[W('zum Geburtstag viel Glück!'),'happy birthday to you!']];
const birthday=()=>scene(async()=>{art('party');await tell(`<div class="say song">${SONG.map(s=>`<p>${de(s[0])}</p>`).join('')}${enBtn(SONG.map(s=>s[1]).join(' '),SONG.map(s=>s[0]).join(' '))}</div>`,'🎂');
 await drill(stageWords().filter(unmet),wordGame);
 const L=shuffle(stageWords().filter(learned)).slice(0,10);let n=0;for(const k of L){if(await(DICT[k].pic?wordToPic:wordToMean)(k)){n++;credit(k)}else miss(k);save()}
 art('party');await tell(`<div class="reveal"><span class="pic">🎁</span><b>${n} / ${L.length}</b></div>`+talk('mama',W('Alles Gute zum Geburtstag, mein Schatz!'),'Happy birthday, my darling!'));await grow('kind')}).then(()=>planSoon());
