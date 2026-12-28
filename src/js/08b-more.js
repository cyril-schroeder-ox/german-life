/* ---------- more games: sentences to build, things to catch, cases to solve, and the festivals of the year ---------- */
/* A sentence to build: *verbs* are marked in the content. Returns [{t, m: marked}] with commas on their own, and the end mark. */
const cutSentence=s=>({end:/[.!?]$/.exec(s)?.[0]||'',P:s.replace(/[.!?]$/,'').split(' ').flatMap(w=>{const m=/^(\*?)([^*,]+)\*?(,?)$/.exec(w);return [{t:m[2],m:!!m[1]},...(m[3]?[{t:','}]:[])]})});
const unstar=s=>s.replace(/\*/g,'');
const SUBORD=new Set('weil dass wenn ob obwohl als seit wann bevor'.split(' ')),ASKW=/^(wer|was|wo|wann|warum|wie|wohin|um)$/i;
/* Why the verb stands where it stands. */
function verbRule(P,i,end){let a=i;while(a&&P[a-1].t!=',')a--;let z=i;while(z<P.length-1&&P[z+1].t!=',')z++;const first=P[a].t.toLowerCase(),second=P.slice(a,i).some(p=>p.m);
 if(SUBORD.has(first)&&!(first=='wann'&&!a))return t('After „%1“ the verb goes to the very end.',first);if(second||i==z&&i>a+1)return t('The second part of the verb goes to the very end.');
 if(i==a)return a?t('The first half counts as place one, so the verb comes right after the comma.'):end=='?'?t('A yes or no question starts with the verb.'):t('An instruction starts with the verb.');
 return ASKW.test(first)?t('After the question word comes the verb.'):t('The verb always takes the second place, whatever comes first.')}
Object.assign(PLAY,{
 /* The loose verb is slid along the sentence, or a gap is tapped. */
 async order(k){const all=shuffle(DATA.order[k]),build=async([src,en])=>{const {P,end}=cutSentence(src),s=unstar(src),have=P.map(p=>!p.m),top=()=>`<div class="mid">${enBtn(en)}</div>`,full=`<div class="say"><p>${P.map((p,i)=>(i&&p.t!=','?' ':'')+(p.m?`<mark>${esc(p.t)}</mark>`:qde(p.t))).join('')}${end}</p><span class="ens">${esc(t(en))}</span></div>`;
   for(const [i,v] of P.entries()){if(!v.m)continue;const now=P.map((p,j)=>j).filter(j=>have[j]),cell=(j,n)=>`<span class="tok">${P[j].t==','?',':qde(n||i==0&&!have[0]&&j?P[j].t:cap(P[j].t))}</span>`,right=now.filter(j=>j<i).length;ANS=right;
    const a=await ask(top(),[...now,-1].map((_,n)=>{const comma=j=>P[j]?.t==',';return ['',n,'tile',n?(comma(now[n])?'<span class="nb">':'')+cell(now[n-1],n-1)+(comma(now[n-1])?'</span>':''):'']}),{cls:'build',tail:`<span class="tok">${end}</span>`,bar:`<div class="tile loose de" lang="de">${esc(i?v.t:v.t.toLowerCase())}</div>`});
    if(a!=right){await mark(false,full+`<p class="hint">${mixed(verbRule(P,i,end))}</p>`);return false}have[i]=true;await mark(true)}
   used(s);sayNow(s);await tell(EX(s,en),t('Next'));return true};
  /* Three verbs to place, then a sentence with its verb missing and two whole ones. */
  const n=G.fun['order '+k]?.n||0,B=shuffle(DATA.bau[k]),full=async b=>{if(n&&writes()){const r=await bauWrite(b);if(r!==null)return r;enOpen=''}return bauTap(b)};
  return series([...all.slice(0,3).map(x=>()=>build(x)),()=>bauGap(B[0]),()=>full(B[1]),()=>full(B[2])],f=>f())},
 /* Split verbs: both halves rain down among others. */
 async sep(){const pool=[...Object.values(DATA.order).flat().map(([s,en])=>[unstar(s),en]),...ORDER.slice(0,ORDER.indexOf(G.stage)+1).flatMap(k=>stageWords(k)).filter(k=>DICT[k].v).map(k=>DICT[k].ex)],
   L=shuffle([...new Map(pool.map(([s,en])=>{const P=parseDe(s),I=P.flatMap((p,i)=>p.sep?[i]:[]);return I.length==2?[s,{s,en,P,I,k:P[I[0]].w}]:null}).filter(Boolean)).values()]).slice(0,5),halves=pool.length&&[...new Set(ORDER.flatMap(k=>stageWords(k)).filter(k=>DICT[k].v?.[0]).flatMap(k=>[DICT[k].v[0],DICT[k].v[1],DICT[k].v[3]]))].filter(x=>x.length<11);
  let good=0;const S={x:null,P:[],hearts:3,n:0,N:L.length,v:62*tempo('fall')},seen=[];$('scene').classList.add('close-up','arcade');
  for(const q of L){enOpen='';const got=new Set,W2=q.I.map(i=>q.P[i].t),low=q.P[0]==q.P[q.I[0]]?W2[0].toLowerCase():null,want=()=>q.I.filter(i=>!got.has(i)).map(i=>i==q.I[0]&&low||q.P[i].t);let clean=true;S.P=[];S.good=x=>want().includes(x);letRead(q.s);const no=halves.filter(h=>!W2.includes(h)&&!DICT[h+q.k.slice(DICT[q.k].v[0].length)]);S.next=need=>({s:need?any(want()):any(no)});
   const top=()=>`<div class="say"><p>${q.P.map((p,i)=>q.I.includes(i)?got.has(i)?`<mark>${esc(p.t)}</mark>`:'<span class="blank sm"></span>':esc(p.t)).join('')}</p>${got.size<2?enBtn(q.en):`<span class="ens">${esc(t(q.en))}</span>`}</div>`;
   while(got.size<2&&S.hearts){const c=await catchOne(S,top());if(S.good(c))got.add(q.I.find(i=>!got.has(i)&&(q.P[i].t==c||i==q.I[0]&&low==c)));else{clean=false;S.hearts--;S.fx={s:c,bad:1,t:.9}}}
   if(got.size<2){seen.push(q);break}S.n++;S.v+=4;seen.push(q);if(clean){good++;used(q.s)}$('body').innerHTML=top();if(PACE)speak(q.s);await fallOn(S,1.5)}
  $('scene').classList.remove('close-up','arcade');art('fall',null,S);await tell(`<h2 class="mid">${good} / ${L.length}</h2>`+seen.map(q=>EX(q.s,q.en)).join(''));return setTempo('fall',good/L.length)},
 /* Carnival: sweets fly from the float, but only the nouns of one gender count. */
 async kamelle(){const pool=shuffle(metUpTo(k=>DICT[k].g&&DICT[k].pic&&!DICT[k].only&&k.length<13)),S={x:null,P:[],hearts:3,n:0,N:12,v:62*tempo('fall')};let bad=0;$('scene').classList.add('close-up','arcade');
  for(const g of shuffle(['der','die','das'])){const own=pool.filter(k=>DICT[k].g==g),no=pool.filter(k=>DICT[k].g!=g);S.P=[];S.good=x=>DICT[x].g==g;S.next=need=>{const k=any(need?own:no);return {s:k,e:DICT[k].pic}};
   for(let n=0;n<4&&S.hearts;){const c=await catchOne(S,`<div class="line"><span class="g-${g}">${g}</span></div><p class="mid mute">${n} / 4</p>`);if(S.good(c)){n++;S.n++;credit(c);S.fx={s:`${g} ${c}`,t:.8}}else{bad++;S.hearts--;miss(c);S.fx={s:`${DICT[c].g} ${c}`,bad:1,t:1.4}}}S.v+=6}
  $('scene').classList.remove('close-up','arcade');art('fall',null,S);await tell(`<div class="reveal"><b>${S.n} / 12</b></div>`);return setTempo('fall',clamp((S.n-bad)/12,0,1))},
 /* An egg hunt: the preposition says which one is meant. */
 async eggs(){$('scene').classList.add('close-up');const left=Object.keys(EGGS),n=await series(shuffle(left).slice(0,6),async k=>{const s=W('Ein Ei liegt ')+EGGS[k][2]+'.',en=`There is an egg ${EGGS[k][3]}.`;ANS=k;art('eggs',null,{left});const a=await askArt(EN(s,en),(x,y,W1,H)=>nearest(left.map(q=>[q,...eggAt(q,W1,H)]),x,y,110*Math.min(1,W1/400)));if(a==k)used(s);else await tell(EX(s,en));left.splice(left.indexOf(k),1);art('eggs',null,{left});if(a==k){after(s);await stay()}return a==k});return n},
 /* Hear a sentence and put it down. */
 async dictation(){const i=ORDER.indexOf(G.stage),W1=ORDER.slice(Math.max(0,i-1),i+1).flatMap(s=>stageWords(s)),count=k=>DICT[k].ex[0].split(' ').length,own=W1.filter(k=>count(k)>2&&count(k)<8&&!unmet(k)),L=pickWords(own.length>7?own:W1.filter(k=>count(k)<7),4);
  return series(L,async k=>{const [s,en]=DICT[k].ex,words=s.replace(/[.!?]$/,'').replace(/[,:!]/g,'').split(' '),extra=three('',shuffle(W1).flatMap(q=>DICT[q].ex[0].replace(/[.,!?:]/g,'').split(' ').slice(1)).filter(x=>!words.includes(x)),x=>x,2),end=`<div class="say"><p>${de(s)}</p><span class="ens">${esc(t(en))}</span></div>`;sayNow(s);
   const top=earHTML(s),ok=await writeOr(k,.9,()=>write(top,words.join(' '),{why:end}),()=>sequence(top,words,end,x=>x,extra,s));if(ok){used(s);credit(k)}return ok})},
 /* Who or what is speaking? One clue after another. */
 async who(k){const all=DATA.riddle[k];return series(shuffle(all).slice(0,4),async r=>{const L=shuffle([r,...three(r,all.filter(x=>x!=r),x=>x.w,5)]);let n=1,ok=true;const clues=m=>`<div class="say">${r.clues.slice(0,m).map(c=>`<p>${de(c[0])}</p>`).join('')}${enBtn(r.clues.slice(0,m).map(c=>t(c[1])).join(' '),r.clues[m-1][0],1)}</div>`;
   for(;;){ANS=L.find(x=>x==r);const a=await ask(clues(n),L.map(x=>[`${picture(x.w,'pt mid')}<small class="de">${esc(x.w)}</small>`,x,'tile']),{cls:'by3 whos',bar:n<4?`<button class="btn wide ghost" data-next>${t('Another clue')}</button>`:''});
    if(!a){n++;continue}if(a==r)break;ok=false;await mark(false);L.splice(L.indexOf(a),1);n=Math.min(4,n+1)}
   for(const c of r.clues.slice(0,n))used(c[0]);credit(r.w);sayNow(DICT[r.w]?wordTxt(r.w):r.w);await tell(card(r.w),t('Next'));return ok})},
 /* A small case: read what they say and what was found, then name the one whose story does not fit. */
 async tatort(){const L=DATA.file,F=L[(G.fun.tatort?.n||0)%L.length],head=`<h2 class="mid">${de(F.de)}</h2>`,seen=new Set,items=[...F.who.map(w=>({pic:w[1],n:w[0],s:w[2],en:w[3]})),...F.clues.map((c,i)=>({pic:'🔎',n:W('Spur')+' '+(i+1),s:c[0],en:c[1]}))];art('board',null,F);
  await tell(head+EN(...F.crime),t('Next'));
  for(;;){const all=seen.size==items.length;ANS=items.find(x=>!seen.has(x));const a=await ask(head,items.map(x=>[`<span class="pt mid">${x.pic}</span><small class="de">${esc(x.n)}</small>${seen.has(x)?'<em>✓</em>':''}`,x,'tile']),{cls:'by3 stock',bar:all?`<button class="btn main wide" data-next>${esc(W('Wer war es?'))}</button>`:''});if(!a)break;seen.add(a);await tell(`<div class="reveal"><span class="pic sm">${a.pic}</span><p class="de">${esc(a.n)}</p></div>`+EN(a.s,a.en))}
  const notes=`<div class="slip">${items.map(x=>`<p>${x.pic} ${de(x.s)}</p>`).join('')}</div>`,by=n=>F.who.find(w=>w[0]==n),ok=await pick(`<div class="ask1">${de(W('Wer war es?'))}</div>`,F.end[0],F.who.map(w=>w[0]).filter(n=>n!=F.end[0]),{html:n=>`${by(n)[1]} ${plain(n)}`,cls:'pics words',bar:notes,why:EX(F.end[1],F.end[2])});
  if(ok){for(const x of items)used(x.s);await tell(`<div class="reveal"><span class="pic">${by(F.end[0])[1]}</span></div>`+EX(F.end[1],F.end[2]))}return ok?1:.5},
 /* The cleaning rota: a new one every time. */
 async rota(){const N=shuffle(['Emre','Lena','Jonas','Mia']),C=shuffle(CHORES).slice(0,4),Q=[[W('diese Woche'),'this week'],[W('nächste Woche'),'next week'],[W('in zwei Wochen'),'in two weeks']],who=(w,c)=>N[(w+c)%4],table=`<table class="rota"><tr><td></td>${C.map(c=>`<th>${c[0]}</th>`).join('')}</tr>${Q.map((q,w)=>`<tr><th class="de">${esc(q[0])}</th>${C.map((c,i)=>`<td>${who(w,i)}</td>`).join('')}</tr>`).join('')}</table>`;
  return series([0,1,2,0,1],async(m,i)=>{const w=rnd(3),c=rnd(4),[pic,ask1,does,doing]=C[c],n=who(w,c);
   if(m==0){const s=`${W('Wer')} ${ask1.replace('@',Q[w][0])}?`;return pick(table+EN(s,`Who is ${doing} ${Q[w][1]}?`),n,N.filter(x=>x!=n),{html:plain,cls:'pics words',text:s,why:table+EX(s,`Who is ${doing} ${Q[w][1]}?`)+line(n,'sm')})}
   if(m==1){const s=`${W('Was macht')} ${n} ${Q[w][0]}?`;return pick(table+EN(s,`What is ${n} doing ${Q[w][1]}?`),does,C.map(x=>x[2]).filter(x=>x!=does),{html:plain,cls:'opts',text:s,why:table+EX(s,`What is ${n} doing ${Q[w][1]}?`)+line(de(`${n} ${does}.`),'sm')})}
   const s=`${W('Wann')} ${ask1.replace(/^(\S+) @ /,`$1 ${n} `)}?`;return pick(table+EN(s,`When is ${n} ${doing}?`),w,[0,1,2].filter(x=>x!=w),{html:x=>plain(Q[x][0]),cls:'opts',text:s,why:table+EX(s,`When is ${n} ${doing}?`)+line(de(Q[w][0]),'sm')})})},
 polite:()=>PLAY.cases('polite'),
 /* Every line of a CV under its heading. */
 async cv(){const H=[...new Set(DATA.cv.map(c=>c[2]))],L=shuffle(DATA.cv).slice(0,7),done=[],sheet1=()=>`<div class="slip cv"><h3 class="mid">${de(W('Lebenslauf'))}</h3>${H.map(h=>{const R=done.filter(c=>c[2]==h);return R.length?`<b class="de">${esc(h)}</b>${R.map(c=>`<p>${de(c[0])}</p>`).join('')}`:''}).join('')}</div>`;
  const n=await series(L,async c=>{const ok=await pick(EN(c[0],c[1]),c[2],three(c[2],H),{html:plain,cls:'pics words',text:c[0],why:EX(c[0],c[1])+line(plain(c[2]),'sm')});done.push(c);return ok});await tell(sheet1());return n},
 async fest(k){const f=DATA.fest.find(f=>f.k==k),m=/^(\d+)\. (\S+)$/.exec(f.date),show=()=>art('fest',null,f);show();
  await tell(`<div class="fest"><div class="leaf"><i class="de">${esc(m?m[2]:f.date)}</i><b>${m?m[1]:f.pic}</b></div><h2>${de(f.de)}</h2><p class="mute">${esc(t(f.en))}</p></div>`+talk(...f.say),t('Start'));
  for(const w of f.words)if(!G.sk[w]?.in){const s=skill(w);s.n++;s.in=1;await tell(card(w),t('Next'))}
  const a=await series(shuffle(f.words),async w=>{const ok=DICT[w].pl&&Math.random()<.4?await askArticle(w):await picToWord(w,f.words);if(ok)credit(w);else miss(w);return ok}),b=f.game?await PLAY[f.game]():1;show();
  const c=await series(f.q,([q,en,...A])=>pick(EN(q,en),A[0],A.slice(1),{html:plain,text:q,why:EX(q,en)+line(de(A[0]),'sm')}));
  const N='fest'+k;if(!G.notes[N])await noteScene(N);return (a+b*(f.game?1:0)+c)/(f.game?3:2)},
 /* New Year's Eve: from ten to one, then the sky lights up. */
 async countdown(){const L=[10,9,8,7,6,5,4,3,2,1],mix=shuffle(L),off=new Set;let bad=0;for(const n of L){ANS=n;for(;;){const a=await ask(line(off.size?plain(numDe(n+1)+' …'):'🕛'),mix.filter(x=>!off.has(x)).map(x=>[plain(numDe(x)),x,'tile']),{cls:'by3 words'});if(a==n)break;bad++;await mark(false)}off.add(n)}
  const p=tell(line(qde(W('Frohes neues Jahr!'))));await flames(2.6);await p;return bad<3?1:.6},
 /* The Advent calendar: find the door from its number in words. */
 async doors(){const D=shuffle(Array.from({length:24},(_,i)=>i+1)),open=new Map,gifts=shuffle(['🍫','🧸','⭐','🥨','🎁','🍪','🛷','🧣','🔔']);return series(shuffle([rnd(12)+1,13+rnd(7),20,21,22,23]).slice(0,4).concat(24),async n=>{const s=`${W('Öffne die Nummer')} ${numDe(n)}!`,row=()=>D.map(d=>[open.has(d)?open.get(d):`<b>${d}</b>`,d,'tile']);ANS=n;const a=await ask(EN(s,`Open number ${n}!`),row(),{cls:'doors'});if(a!=n)return mark(false,EX(s,`Open number ${n}!`)+line(n));open.set(n,n==24?'🎄':gifts.pop());used(s);ask(EN(s,`Open number ${n}!`),row(),{cls:'doors',leave:false});after(s);await stay();return true})}
});
const CHORES=[['🛁',W('putzt @ das Bad'),W('putzt das Bad'),'cleaning the bathroom'],['🍳',W('putzt @ die Küche'),W('putzt die Küche'),'cleaning the kitchen'],['🗑️',W('bringt @ den Müll raus'),W('bringt den Müll raus'),'taking out the rubbish'],['🧹',W('kehrt @ die Treppe'),W('kehrt die Treppe'),'sweeping the stairs'],['🛒',W('kauft @ das Klopapier'),W('kauft das Klopapier'),'buying the toilet paper']];

const ROTA=()=>CHORES.flatMap(([,a])=>[...['diese Woche','nächste Woche','in zwei Wochen'].map(w=>`Wer ${a.replace('@',w)}?`),...['Emre','Lena','Jonas','Mia'].map(n=>`Wann ${a.replace(/^(\S+) @ /,`$1 ${n} `)}?`)]);

/* ---------- things that fall ----------
   S: {x of the basket, P pieces, hearts, n of N done, v speed, next(need) a new piece, good(text), fx the last catch}. Resolves with the text caught. */
function catchOne(S,top){art('fall',null,S);const p=askArt(top,()=>null),res=artHit.res;ANS=S.next(true).s;let on=PACE>0,last1=performance.now();
 const step=now=>{if(!on)return;const dt=Math.min(.05,(now-last1)/1000);last1=now;let c=null;if(!halted())c=fallStep(S,dt);paintArt();if(c!=null)return res(c);requestAnimationFrame(step)};requestAnimationFrame(step);return p.finally(()=>{on=false})}
function fallStep(S,dt){const W=ac.clientWidth,H=ac.clientHeight,k=clamp(W/400,.75,1.2);S.x??=W/2;S.t=(S.t??.2)-dt;if(S.fx&&(S.fx.t-=dt)<=0)S.fx=null;
 if(S.t<=0){const need=!S.P.some(p=>S.good(p.s))&&Math.random()<.75,q=S.next(need||Math.random()<.3);A.font=`700 ${20*k}px ${FN}`;q.w=A.measureText(q.s).width+(q.e?34:22)*k;let x;for(let i=0;i<8;i++){x=q.w/2+6+Math.random()*(W-q.w-12);if(!S.P.some(p=>p.y<70&&Math.abs(p.x-x)<(p.w+q.w)/2+8)&&(S.good(q.s)||Math.abs(x-S.x)>q.w*.3+44*k))break}S.P.push({...q,x,y:-20,v:S.v*(.85+Math.random()*.35)*H/420});S.t=84/S.v}
 let hit=null;for(const p of S.P){p.y+=p.v*dt;if(hit==null&&p.y>H-112*k&&p.y<H-80*k&&Math.abs(p.x-S.x)<p.w*.3+20*k){hit=p.s;p.y=1e5}}S.P=S.P.filter(p=>p.y<H+30);return hit}
/* Lets the rest fall while the finished sentence is read. */
const fallOn=(S,sec)=>new Promise(r=>{if(!PACE)return r();S.P=[];const t0=performance.now(),go=now=>{S.fx=null;paintArt();now-t0>sec*1000?r():requestAnimationFrame(go)};requestAnimationFrame(go)});
for(const ev of ['pointerdown','pointermove'])$('scene').addEventListener(ev,e=>{if(curArt?.[0]=='fall'&&artHit&&curArt[2])curArt[2].x=clamp(e.clientX-ac.getBoundingClientRect().left,20,ac.clientWidth-20)});
addEventListener('keydown',e=>{const d={ArrowLeft:-34,ArrowRight:34}[e.key];if(d&&curArt?.[0]=='fall'&&artHit)curArt[2].x=clamp((curArt[2].x??ac.clientWidth/2)+d,20,ac.clientWidth-20)});
const flames=sec=>new Promise(r=>{const F={t:2,B:[]};art('fire',null,F);if(!PACE)return r();const t0=performance.now();let l=t0;F.t=0;const go=now=>{F.t+=(now-l)/1000;l=now;if(curArt[2]!=F)return r();paintArt();now-t0>sec*1000?r():requestAnimationFrame(go)};requestAnimationFrame(go)});
const EGGS={baum:[.155,.485,W('hinter dem Baum'),'behind the tree'],bank:[.66,.60,W('unter der Bank'),'under the bench'],korb:[.45,.84,W('im Korb'),'in the basket'],blumen:[.86,.86,W('zwischen den Blumen'),'between the flowers'],dach:[.7,.165,W('auf dem Dach'),'on the roof'],stein:[.29,.65,W('neben dem Stein'),'next to the stone'],hase:[.12,.9,W('vor dem Hasen'),'in front of the hare'],tuer:[.88,.42,W('vor der Tür'),'outside the door']};
const eggAt=(k,W,H)=>[EGGS[k][0]*W,EGGS[k][1]*H];
Object.assign(ARTS,{
 fall(c,W,H,S){ARTS.out(c,W,H);const k=clamp(W/400,.75,1.2);S.x??=W/2;for(const p of S.P){rr(c,p.x-p.w/2,p.y-17*k+2,p.w,34*k,9,'rgba(0,0,0,.25)');rr(c,p.x-p.w/2,p.y-17*k,p.w,34*k,9,'#fffdf6');if(p.e){big(c,p.e,p.x-p.w/2+15*k,p.y+6*k,17*k);txt(c,p.s,p.x+11*k,p.y+1,18*k,'#1d1d1b')}else txt(c,p.s,p.x,p.y+1,20*k,'#1d1d1b')}
  c.save();c.translate(S.x,H-6);c.scale(1.75*k,1.75*k);person(c,0,0,myLook(),{dir:1});c.restore();const y=H-100*k;c.fillStyle='#8a5d31';c.beginPath();c.moveTo(S.x-34*k,y);c.lineTo(S.x+34*k,y);c.lineTo(S.x+24*k,y+28*k);c.lineTo(S.x-24*k,y+28*k);c.fill();rr(c,S.x-37*k,y-4*k,74*k,8*k,4,'#b98552');c.strokeStyle='rgba(255,255,255,.18)';c.lineWidth=2;for(const d of [-14,0,14]){c.beginPath();c.moveTo(S.x+d*k*1.2,y+5*k);c.lineTo(S.x+d*k,y+26*k);c.stroke()}
  if(S.fx)txt(c,S.fx.s,clamp(S.x,60,W-60),y-20*k,21*k,S.fx.bad?'#c0302a':'#1f7a43');for(let i=0;i<3;i++)big(c,i<S.hearts?'❤️':'🖤',24+i*28,32,21);rr(c,16,42,84,7,4,'rgba(0,0,0,.18)');rr(c,16,42,84*S.n/S.N,7,4,'#ffcc00')},
 eggs(c,W,H,{left=[]}={}){const k=Math.min(W/400,H/400),E=(e,x,y,s)=>big(c,e,x*W,y*H,s*k),egg=q=>{if(!left.includes(q))return;const [x,y]=eggAt(q,W,H),i=Object.keys(EGGS).indexOf(q);c.save();c.translate(x,y);c.fillStyle=['#e2574c','#4f86c6','#f2b632','#b8478a','#7dbb42','#f08a3c','#2f9e8f','#c9527a'][i];c.beginPath();c.ellipse(0,0,13*k,17*k,0,0,7);c.fill();c.strokeStyle='rgba(255,255,255,.8)';c.lineWidth=3*k;c.beginPath();c.moveTo(-12*k,-2*k);c.lineTo(-4*k,4*k);c.lineTo(4*k,-2*k);c.lineTo(12*k,4*k);c.stroke();c.restore()};
  c.fillStyle='#bfe0ea';c.fillRect(0,0,W,H*.4);c.fillStyle='#93c572';c.fillRect(0,H*.36,W,H);c.fillStyle='rgba(255,255,255,.13)';for(let i=0;i<9;i++){c.beginPath();c.ellipse((i*97)%W,H*(.45+(i*37%50)/100),40*k,9*k,0,0,7);c.fill()}
  rr(c,W*.5,H*.2,W*.5+5,H*.2,0,'#f3e3b8');egg('dach');c.fillStyle='#b5492f';c.beginPath();c.moveTo(W*.46,H*.215);c.lineTo(W*.56,H*.2);c.lineTo(W+9,H*.2);c.lineTo(W+9,H*.24);c.lineTo(W*.46,H*.24);c.fill();rr(c,W*.83,H*.26,W*.1,H*.14,4,'#4d7a4a');for(const x of [.54,.68]){rr(c,W*x,H*.27,W*.09,H*.07,2,'#fff');rr(c,W*x+3,H*.27+3,W*.09-6,H*.07-6,1,'#8fbdcb')}egg('tuer');
  egg('baum');E('🌳',.12,.47,120);E('🪨',.2,.69,46);egg('stein');rr(c,W*.55,H*.5,W*.24,9*k,3,'#a5733f');rr(c,W*.55,H*.445,W*.24,9*k,3,'#a5733f');for(const x of [.57,.76])rr(c,W*x,H*.45,6*k,H*.17,2,'#6d4a28');egg('bank');
  E('🐇',.12,.85,50);egg('hase');egg('korb');c.fillStyle='#b98552';c.beginPath();c.moveTo(W*.45-34*k,H*.84);c.lineTo(W*.45+34*k,H*.84);c.lineTo(W*.45+25*k,H*.84+34*k);c.lineTo(W*.45-25*k,H*.84+34*k);c.fill();c.strokeStyle='#8a5d31';c.lineWidth=5*k;c.beginPath();c.arc(W*.45,H*.84,32*k,Math.PI,0);c.stroke();E('🌷',.76,.9,46);E('🌷',.96,.9,46);egg('blumen')},
 /* Photos and threads on a cork board. */
 board(c,W,H,F){c.fillStyle='#c79a63';c.fillRect(0,0,W,H);c.fillStyle='rgba(90,50,20,.12)';for(let i=0;i<90;i++)c.fillRect((i*71)%W,(i*43)%H,3,2);const L=[...F.who.map(w=>w[1])],s=Math.min(64,H*.42),y=H*.52,pos=i=>[W*(i+.5)/L.length,y+(i%2?8:-6)];c.strokeStyle='#c0302a';c.lineWidth=2;L.forEach((e,i)=>{c.beginPath();c.moveTo(W/2,H*.16);c.lineTo(...pos(i));c.stroke()});
  L.forEach((e,i)=>{const [x,y1]=pos(i);c.save();c.translate(x,y1);c.rotate([-.05,.04,-.03,.06][i%4]);rr(c,-s*.6,-s*.6,s*1.2,s*1.3,3,'#fff');rr(c,-s*.52,-s*.52,s*1.04,s*.95,2,'#dfe6e8');big(c,e,0,s*.32,s*.8);c.fillStyle='#c0302a';c.beginPath();c.arc(0,-s*.55,5,0,7);c.fill();c.restore()});rr(c,W/2-24,2,48,H*.24,3,'#fffdf6');big(c,F.pic,W/2,H*.2,H*.15)},
 manners(c,W,H,e){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#ffe58a');g.addColorStop(1,'#fff6d8');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='rgba(208,50,44,.10)';for(const [x,y,r] of [[.12,.3,.3],[.88,.75,.42],[.7,.1,.16]]){c.beginPath();c.arc(W*x,H*y,H*r,0,7);c.fill()}big(c,e,W/2,H*.72,H*.56)},
 fest(c,W,H,f){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,f.sky);g.addColorStop(1,dark(f.sky,1.35));c.fillStyle=g;c.fillRect(0,0,W,H);const night=parseInt(f.sky.slice(1,3),16)<100,snow=/koenige|abend|advent|silvester/.test(f.k);if(night){c.fillStyle='#fff';for(let i=0;i<34;i++)c.fillRect((i*83+17)%W,(i*47+9)%(H*.75),2,2)}
  c.fillStyle=snow?'#eef3f6':'#85b86a';c.beginPath();c.ellipse(W*.3,H+8,W*.7,46,0,0,7);c.ellipse(W*.85,H+10,W*.5,40,0,0,7);c.fill();const K=['#e2574c','#ffcc00','#4f86c6','#7dbb42'];c.strokeStyle='rgba(255,255,255,.7)';c.lineWidth=1.5;c.beginPath();c.moveTo(0,16);c.quadraticCurveTo(W/2,46,W,16);c.stroke();for(let i=0;i<12;i++){const x=(i+.5)*W/12,y=16+30*(1-(2*x/W-1)**2)*.5*1;c.fillStyle=K[i%4];c.beginPath();c.moveTo(x-8,y);c.lineTo(x+8,y);c.lineTo(x,y+15);c.fill()}
  const P=[...new Set([f.pic,...f.words.map(w=>DICT[w].pic)])],s=Math.min(96,H*.5);big(c,P[0],W/2,H-14,s);P.slice(1,5).forEach((e,i)=>big(c,e,W*[.17,.83,.33,.68][i],H-(i<2?16:H*.5),s*(i<2?.6:.4)))},
 fire(c,W,H,{t}){c.fillStyle='#141c3a';c.fillRect(0,0,W,H);for(let i=0;i<9;i++){const a=t*1.1-i*.28;if(a<0)continue;const x=W*((i*37%80+10)/100),y=H*((i*23%45+15)/100),u=a%1.6,r=Math.min(1,u*1.6)*H*.26,al=clamp(1.5-u,0,1);c.globalAlpha=al;c.fillStyle=['#ffcc00','#ff6b5e','#7fd0ff','#a6f07a','#ff9ae0'][i%5];for(let j=0;j<18;j++){const q=j/18*Math.PI*2;for(const m of [1,.6]){c.beginPath();c.arc(x+Math.cos(q)*r*m,y+Math.sin(q)*r*m+u*u*8,2.6,0,7);c.fill()}}}c.globalAlpha=1;c.fillStyle='#0a0f22';for(let x=0,i=0;x<W;x+=34,i++){const h=24+(i*29)%38;c.fillRect(x,H-h,32,h);c.fillStyle='#ffe9a0';if(i%2)c.fillRect(x+8,H-h+8,5,6);c.fillStyle='#0a0f22'}}
});
Object.assign(TITLE,{order:['🧩','Wohin mit dem Verb?','Sentence builder'],sep:['🧺','Fang das Verb!','Split verbs'],kamelle:['🍬','Kamelle!','Catch the sweets'],eggs:['🥚','Eier suchen','The egg hunt'],dictation:['👂','Diktat','Dictation'],who:['🎭','Wer bin ich?','Who am I?'],tatort:['🔎','Tatort','Crime scene'],rota:['🧽','Der Putzplan','The cleaning rota'],polite:['🎩','Könnten Sie …?','Being polite'],cv:['📃','Der Lebenslauf','The CV'],knigge:['🎩','Was macht man da?','Manners']});
Object.assign(TEACH,{polite:'polite',kamelle:'gender'});
const titleOf=id=>{const [g,a]=id.split(' ');if(g=='muster'){const m=MUSTER.find(m=>m.k==a);return m&&['🧩',m.de,m.en]}if(g=='folge'){const f=FOLGE[a];return f&&[f.pic,f.de,f.en]}if(g!='fest'&&g!='tour')return TITLE[g];const f=DATA[g].find(f=>f.k==a);return f&&[f.pic,f.de,f.en]};
/* Every game there is, by the id it is started with. */
const GAMES=()=>[...new Set(ORDER.flatMap(s=>Object.values(STAGES[s].place).flatMap(p=>p.play))),...DATA.fest.map(f=>'fest '+f.k),'tier','wendung',...DATA.folge.map(f=>'folge '+f.k),...DATA.muster.map(m=>'muster '+m.k)];

/* ---------- the year ----------
   The calendar of the game skips ahead: every few game days the next festival is there, from childhood on. */
const nextFest=()=>DATA.fest[G.fest.n%DATA.fest.length];
const festDue=()=>G.stage!='baby'&&G.d-G.since>0&&G.d-G.fest.d>=(G.fest.n<DATA.fest.length?3:5);
const festReq=()=>{const f=nextFest();return {k:'fest',at:'home',who:f.say[0],de:f.say[1],en:f.say[2]}};
async function festScene(){const id='fest '+nextFest().k,whole=await scene(async()=>{art(...gameArt(id));await playIn(id);need('mood',14);spend(8)});if(whole){G.fest={n:G.fest.n+1,d:G.d};done('fest')}else planSoon()}
/* The loose verb follows the finger and snaps to the nearest gap. */
{let el=null,x0=0,y0=0,gap=null;const B=$('body');B.addEventListener('pointerdown',e=>{el=e.target.closest('.loose');if(!el)return;x0=e.clientX;y0=e.clientY;el.setPointerCapture(e.pointerId);el.classList.add('drag')});
 B.addEventListener('pointermove',e=>{if(!el)return;el.style.translate=`${e.clientX-x0}px ${e.clientY-y0}px`;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let d=70;gap?.classList.remove('near');gap=null;for(const g of B.querySelectorAll('.build .tile')){const q=g.getBoundingClientRect(),D=Math.hypot(q.left+q.width/2-cx,(q.top+q.height/2-cy)*1.4);if(D<d){d=D;gap=g}}gap?.classList.add('near')});
 for(const ev of ['pointerup','pointercancel'])B.addEventListener(ev,()=>{if(!el)return;const g=gap;el.classList.remove('drag');el.style.translate='';el=gap=null;if(g&&ev=='pointerup')g.click()})}
