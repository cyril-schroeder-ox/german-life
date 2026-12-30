/* ---------- a pet of your own ----------
   State: G.pet {k dog or cat, coat, n name, since: stage it came in, alt: taken in as an adult, ch episodes done, d day of the last one, f: what was decided, food, joy, clean, cmd: [commands it knows]}.
   Its story is in 42-tier.txt, drawing and following in 14-tier-bild.js. */
const TIERE=Object.fromEntries(DATA.tier.map(r=>[r[0],r])),NAMEN=[W('Krümel'),W('Flocke'),W('Socke'),W('Keks'),W('Momo'),W('Mimi')];
const lebt=p=>p&&p.coat&&!p.f?.tot;
const petAge=p=>[.1+Math.min(.5,(G.d-(p.born||G.d))*.09),.85,1,1,1.2,1.7,2][clamp(ORDER.indexOf(G.stage)-ORDER.indexOf(p.since||G.stage),0,6)];
Object.assign(LOOKS,{pflegerin:{hair:'#7a4a2a',top:'#5f8f4a',leg:'#33363f',skin:'#eebf97',lang:1},tieraerztin:{hair:'#2b1d18',top:'#e9f1f0',leg:'#33363f',skin:'#c98f62',bun:1}});
Object.assign(WHO,{pflegerin:'Frau Kern',tieraerztin:'Tierärztin'});
/* A room for the pet; the picture moves as long as it is shown. */
let petRun=0;
ARTS.pet=(c,W1,H,{P,pose='sit',e=[],who,foam,sad}={})=>{const u=H/230,fl=H*.62;c.fillStyle='#dfe9e2';c.fillRect(0,0,W1,H);c.fillStyle='#c99a66';c.fillRect(0,fl,W1,H-fl);c.fillStyle='#fff';c.fillRect(0,fl-8*u,W1,8*u);c.fillStyle='#c65f4a';c.beginPath();c.ellipse(W1*.55,H*.85,Math.min(W1*.36,H*.9),H*.12,0,0,7);c.fill();c.strokeStyle='#f1d9a8';c.lineWidth=3*u;c.beginPath();c.ellipse(W1*.55,H*.85,Math.min(W1*.32,H*.8),H*.092,0,0,7);c.stroke();
 e.forEach((x,i)=>who?big(c,x,W1*.91,H*.93,40*u):big(c,x,W1*(i?.3:.13),H*.44,46*u));if(who&&lookOf(who))bust(c,W1*.2,fl-H*.02,1.05*u,lookOf(who));
 const ph=PACE?performance.now()/1000:1;drawPet(c,W1*(who?.62:.55),H*.88,3*u,{...P,age:P.age??petAge(P)},{pose,ph,foam,sad});if(PACE&&!petRun)petRun=requestAnimationFrame(()=>{petRun=0;if(curArt?.[0]=='pet'&&$('scene').classList.contains('on'))paintArt()})};
ARTS.heim=(c,W1,H,{L,no})=>{c.fillStyle='#e8dcc4';c.fillRect(0,0,W1,H);c.fillStyle='#b6a07c';c.fillRect(0,H*.6,W1,H*.4);L.forEach((r,i)=>{const x=W1*(i+.5)/L.length,s=Math.min(H/120,W1/L.length/46);if(no!=null&&no!=i)c.globalAlpha=.35;drawPet(c,x,H*.78,s,{k:r[1],coat:r[0],age:.35},{pose:['sit','stand','lie','sit'][i],ph:1});c.globalAlpha=1;rr(c,x-13,H*.98-26,26,26,13,'#fffdf5');txt(c,i+1,x,H*.98-13,16,'#1d1d1b')})};
SPIEL.tierheim=async S=>{ANS='dog';enOpen='';S.k=await ask(`<h3 class="mid">${de(W('Was suchst du?'))}</h3>`,[[plain(W('einen Hund')),'dog','tile'],[plain(W('eine Katze')),'cat','tile']],{cls:'by2'});const L=shuffle(DATA.tier.filter(r=>r[1]==S.k)),nums=L.map((r,i)=>[String(i+1),i,'tile']),doc=`<div class="sign9 doc">${L.map((r,i)=>`<div class="zl9"><p><b>${i+1}.</b> ${de(r[2])}</p>${enBtn(r[3],r[2])}</div>`).join('')}</div>`;let good=0;art('heim',null,{L});
 for(const r of shuffle(L).slice(0,2)){const i=L.indexOf(r);enOpen='';ANS=i;const ok=await ask(doc+EN(r[4],r[5]),nums,{cls:'by4',end:1,nix:1})==i;if(ok){good++;used(r[4])}art('heim',null,{L,no:i});await mark(ok,EX(r[4],r[5])+line(`${i+1}. ${de(r[2])}`,'sm'));art('heim',null,{L})}
 enOpen='';ANS=0;const i=await ask(doc+EN(W('Welches Tier nimmst du mit?'),'Which animal do you take with you?'),nums,{cls:'by4',end:1});Object.assign(S,{coat:L[i][0],born:G.d,since:G.stage,food:80,joy:70,clean:80,cmd:[],n:''});delete S.f.tot;art('pet',null,{P:S,pose:'jump'});return good/2};
SPIEL.tiername=async S=>{S.n=await nennen(W('Wie soll dein Tier heißen?'),NAMEN);tierN=S.n;art('pet',null,{P:S,pose:'beg'});await weiter(`<div class="reveal"><b>${plain(S.n)}</b></div>`)};
/* Commands: what they mean, then which one is right. The pet does what it hears. */
const befehl=async(S,b,L)=>{await zeigText(L.concat([b]).map(x=>x[1]).join(' '));enOpen='';ANS=b[1];art('pet',null,{P:S,pose:'stand'});const a=await ask(EN(b[2],b[3])+`<p class="hint mid">${t('What do you say to your pet?')}</p>`,tiles(shuffle([b,...shuffle(L.filter(x=>x!=b)).slice(0,2)]).map(x=>x[1]),plain),{cls:'opts',met:1}),ok=a==b[1],x=DATA.befehl.find(x=>x[1]==a);after(a);art('pet',null,{P:S,pose:x[4]});await mark(ok,line(de(b[1]))+EX(b[2],b[3]));return ok};
const lernt=async(S,b)=>{art('pet',null,{P:S,pose:b[4]});sayNow(b[1]);await weiter(`<div class="reveal"><b>${de(b[1])}</b></div>`+EN(b[2],b[3]));S.cmd=[...new Set([...(S.cmd||[]),b[0]])]};
SPIEL.befehle=async S=>{const L=DATA.befehl.slice(0,4);let good=0;for(const b of L)await lernt(S,b);for(const b of shuffle(L))if(await befehl(S,b,L))good++;return good/4};
/* The poster grows line by line. */
SPIEL.plakat=async S=>{const r=TIERE[S.coat],dog=S.k=='dog',L=[[dog?W('Wir suchen unseren Hund!'):W('Wir suchen unsere Katze!'),dog?W('Wir suchen unser Hund!'):W('Wir suchen unseren Katze!'),dog?W('Wir suchen unsere Hund!'):W('Wir suchen unser Katze!')],[dog?W('Er heißt'):W('Sie heißt'),dog?W('Sie heißt'):W('Er heißt'),W('Es heißt')].map(x=>x+' {n}.'),r.slice(6,9).map(x=>(dog?'Er hat ':'Sie hat ')+x+'.'),[W('Bitte rufen Sie uns an!'),W('Bitte rufen Sie uns auf!'),W('Bitte rufen wir uns an!')]],done=[];let good=0;art('pet',null,{P:S,pose:'sit',e:['📷']});
 for(const A of L){ANS=A[0];enOpen='';const ok=await ask(`<div class="sign9 doc mid">${done.map(x=>`<p>${de(x)}</p>`).join('')}<p>…</p></div>`,tiles(shuffle(A),de),{cls:'opts',nix:1})==A[0];if(ok)good++;done.push(A[0]);await mark(ok,line(de(A[0])))}return good/L.length};
/* Somebody has seen it: where? */
const ORTE9={bank:[.14,.78],baum:[.3,.36],auto:[.5,.62],karton:[.7,.8],brunnen:[.86,.62],busch:[.42,.9]};
ARTS.versteck=(c,W1,H,{P,at,seen:show})=>{const u=Math.min(H/230,W1/330),X=x=>x*W1;c.fillStyle='#bfe0ea';c.fillRect(0,0,W1,H);c.fillStyle='#8fbf74';c.fillRect(0,H*.45,W1,H*.55);c.fillStyle='#b9b4aa';c.fillRect(0,H*.54,W1,H*.13);
 big(c,'🌳',X(.3),H*.56,120*u);big(c,'🚗',X(.52),H*.68,58*u);big(c,'⛲',X(.86),H*.56,62*u);c.fillStyle='#555b60';c.fillRect(X(.63),H*.42,4*u,H*.44);c.fillStyle='#ffe28a';c.beginPath();c.arc(X(.63)+2*u,H*.41,8*u,0,7);c.fill();big(c,'📦',X(.71),H*.87,44*u);
 c.fillStyle='#8a5d31';c.fillRect(X(.14)-32*u,H*.72,64*u,6*u);c.fillRect(X(.14)-32*u,H*.62,64*u,5*u);for(const d of [-26,22])c.fillRect(X(.14)+d*u,H*.62,5*u,H*.2);for(const d of [-34,34]){c.fillStyle='#4f8a48';c.beginPath();c.arc(X(.42)+d*u,H*.93,20*u,0,7);c.arc(X(.42)+(d+12)*u,H*.96,16*u,0,7);c.arc(X(.42)+(d-12)*u,H*.96,16*u,0,7);c.fill()}
 if(show){const [x,y]=ORTE9[at];drawPet(c,X(x),H*y+14*u,1.15*u,{...P,age:petAge(P)},{pose:'sit',ph:1})}};
SPIEL.suche=async S=>{let good=0;$('scene').classList.add('half');for(const v of frisch(DATA.versteck).slice(0,3)){art('versteck',null,{P:S,at:v[0]});enOpen='';ANS=v[0];sayNow(v[1]);const k=await askArt(EN(v[1],v[2]),(x,y,W1,H)=>nearest(Object.entries(ORTE9).map(([k,p])=>[k,p[0]*W1,p[1]*H]),x,y,H*.32)),ok=k==v[0];if(ok){good++;used(v[1])}art('versteck',null,{P:S,at:v[0],seen:1});await mark(ok,EX(v[1],v[2]))}$('scene').classList.remove('half');return good/3};

/* Looking after it: what does it need, and what can it do? */
const PROBETIER=()=>({k:'dog',coat:'yellow',n:NAMEN[0],age:1,f:{bett:1},v:'raus',food:20,joy:30,clean:30,cmd:['sitz','platz','hier','pfote']});
PLAY.tier=async()=>{const S=lebt(G.pet)?G.pet:PROBETIER();tierN=S.n;let good=0,of=0;const D=S.seen=S.seen||{};
 for(const k of Object.keys(PETDAY).sort((a,b)=>S[a]-S[b])){const r=nextOf(D,DATA.bedarf.map((r,i)=>({k:i,r})).filter(x=>x.r[0]==k)),[,s,en,...A]=r.r;D[r.k]=(D[r.k]||0)+1;art('pet',null,{P:S,pose:{food:'sit',joy:'stand',clean:'lie'}[k],sad:k!='joy',e:[{food:'🥣',joy:'🎾',clean:'🧼'}[k]]});enOpen='';ANS=A[0];sayNow(s);of++;const ok=await ask(EN(s,en),tiles(shuffle(A.slice(0,3)),plain),{cls:'opts',nix:1})==A[0];if(ok){good++;used(s)}S[k]=100;art('pet',null,{P:S,pose:{food:'jump',joy:'jump',clean:'sit'}[k],foam:k=='clean'?['head','back','belly']:null,e:[{food:'🍖',joy:'🎾',clean:'🛁'}[k]]});await mark(ok,line(de(A[0]),'sm')+EX(A[3],A[4]))}
 const K=DATA.befehl.filter(b=>S.cmd?.includes(b[0])),neu=S.cmd?.length&&DATA.befehl.find(b=>!S.cmd.includes(b[0]));if(neu){await lernt(S,neu);K.push(neu)}if(K.length>2)for(const b of [...(neu?[neu]:[]),...shuffle(K.filter(b=>b!=neu))].slice(0,2)){of++;if(await befehl(S,b,K))good++}
 art('pet',null,{P:S,pose:'roll'});return good/of};
TITLE.tier=['🐾','Dein Tier','Your pet'];

/* Its story: from which stage on. Whoever is grown up already takes one in without asking the parents, and it does not grow old in a week. */
const TIERAB=['kind','kind','kind','kind','kind','teen','teen','student','karriere','liebe','eltern'];
function petNext(){const p=G.pet,now=ORDER.indexOf(G.stage),alt=p?p.alt:now>1;for(let n=p?p.ch:0;n<TIERAB.length;n++){if(alt&&(!n||n>7||n==7&&now>7))continue;return now>=ORDER.indexOf(TIERAB[n])&&(!p||G.d>p.d+(n>5?1:0))?n+1:0}return 0}
const petReq=()=>{const [s,en]=satz(!G.pet?.coat&&G.stage=='kind'&&!G.pet?.ch?'tier_ruf':lebt(G.pet)?'tier_zu':'tier_ruf');return {k:'pet',at:'home',who:s==DATA.satz.tier_ruf[0][0]?(G.stage=='kind'?'mama':G.stage=='eltern'&&!G.pet?.alt?'emma':'emre'):'',de:s,en}};
async function petFolge(){const n=petNext();if(!n){G.req=null;return planSoon()}const S=structuredClone(G.pet||{ch:0,d:0,f:{}});if(!G.pet&&ORDER.indexOf(G.stage)>1){S.alt=1;S.f.alt=1}
 if(await kapitel(FOLGE['tier'+n],`${n} / ${TIERAB.length}`,S,()=>{G.pet=S;S.ch=n;S.d=G.d})){if(G.req?.k=='pet')G.req=null;hud()}planSoon()}

/* On the street it walks behind you. An empty bowl or a ball over its head: tap it. */
const dogAt={x:0,y:0,dir:1,pose:'sit',map:null},petOut=()=>lebt(G.pet)&&MAP&&MAP==MAPS[G.stage]&&G.stage!='baby';
function petStep(dt){if(!petOut())return;if(dogAt.map!=MAP){Object.assign(dogAt,{x:G.x-1,y:G.y+.3,map:MAP,idle:0});if(!free(dogAt.x,dogAt.y))Object.assign(dogAt,{x:G.x,y:G.y})}followPet(dogAt,G.x,G.y,dt,free)}
const petSprite=()=>!petOut()?[]:[[dogAt.x+dogAt.y-.01,c=>{const [x,y]=iso(dogAt.x,dogAt.y),P=G.pet,low=petLow(P);drawPet(c,x,y,.8,{...P,age:petAge(P)},{pose:dogAt.pose,dir:dogAt.dir,back:dogAt.back,ph});if(P[low]<40&&dogAt.pose!='walk'){c.fillStyle='rgba(255,255,255,.95)';c.beginPath();c.arc(x+16,y-42,11,0,7);c.fill();c.beginPath();c.arc(x+8,y-30,2.5,0,7);c.fill();big(c,{food:'🍖',joy:'🎾',clean:'🧼'}[low],x+16,y-37.500,13)}}]];
const petTap=p=>{if(!petOut())return false;const q=iso(dogAt.x,dogAt.y);if(Math.abs(p[0]-q[0])>19||p[1]>q[1]+8||p[1]<q[1]-46)return false;path=[];arrive=null;playGame('tier');return true};
