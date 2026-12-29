/* ---------- the architect ----------
   A plan has two rows of rooms: above is north, on the left is west. The clients say what they want, and every wish is true of one plan
   that was drawn first, so it can always be done. Tap a room, then a place. After two tries what is wrong stays wrong and costs goodwill. */
Object.assign(LOOKS,{sommer:{hair:'#d8d2c8',top:'#33363f',leg:'#4a4238',skin:'#f3cba8',bun:1},deniz:{hair:'#1d1a1c',top:'#5b8c6a',leg:'#33507a',skin:'#dba87c'},polier:{hair:'#7a4a24',top:'#f08a3c',leg:'#33507a',skin:'#e6b48c',cap:'#f2c94c'}});
Object.assign(WHO,{sommer:'Frau Sommer',deniz:'Deniz',polier:'Polier'});
const RAEUME=[['Küche','🍳'],['Bad','🛁'],['Schlafzimmer','🛏️'],['Wohnzimmer','🛋️'],['Kinderzimmer','🧸'],['Arbeitszimmer','💻'],['Esszimmer','🍽️'],['Gästezimmer','🧳']].map(([k,e])=>({k,e})),datR=k=>`${DICT[k].g=='die'?'der':'dem'} ${k}`,nomR=k=>`${DICT[k].g} ${k}`,genau=(a,b)=>`${cap(nomR(a))} ${b}`;
/* The wishes: [who fits, German, English, is it so on plan p with n columns?] p[i] is the room at place i. */
const bauSays=()=>RAEUME.flatMap(({k:a})=>[...['sued','nord','ost','west'].map(f=>WUNSCH[f](a)[0]),...RAEUME.filter(r=>r.k!=a).flatMap(({k:b})=>['neben','nicht','gegen'].map(f=>WUNSCH[f](a,b)[0]).concat(AENDERN(a,b).map(x=>x[0])))]);
const nebenan=(p,n,a,b)=>{const i=p.indexOf(a),j=p.indexOf(b);return Math.floor(i/n)==Math.floor(j/n)&&Math.abs(i-j)==1};
const enR=k=>'the '+mean1(k).split(', ')[0];
const WUNSCH={
 neben:(a,b)=>[genau(a,`soll neben ${datR(b)} liegen.`),`${cap(enR(a))} should be next to ${enR(b)}.`,(p,n)=>nebenan(p,n,a,b)],
 nicht:(a,b)=>[genau(a,`darf nicht neben ${datR(b)} liegen.`),`${cap(enR(a))} must not be next to ${enR(b)}.`,(p,n)=>!nebenan(p,n,a,b)],
 sued:a=>[genau(a,'soll im Süden liegen.'),`${cap(enR(a))} should be in the south.`,(p,n)=>p.indexOf(a)>=n],
 nord:a=>[genau(a,'soll im Norden liegen.'),`${cap(enR(a))} should be in the north.`,(p,n)=>p.indexOf(a)<n],
 ost:a=>[genau(a,'soll ganz im Osten liegen.'),`${cap(enR(a))} should be at the eastern end.`,(p,n)=>p.indexOf(a)%n==n-1],
 west:a=>[genau(a,'soll ganz im Westen liegen.'),`${cap(enR(a))} should be at the western end.`,(p,n)=>p.indexOf(a)%n==0],
 gegen:(a,b)=>[genau(a,`soll genau gegenüber von ${datR(b)} liegen.`),`${cap(enR(a))} should be exactly opposite ${enR(b)}.`,(p,n)=>Math.abs(p.indexOf(a)-p.indexOf(b))==n]};
function wuensche(R,n,m){for(;;){const p=shuffle(R),L=[],K=new Set;for(let i=0;i<80&&L.length<m;i++){const f=any(Object.keys(WUNSCH)),[a,b]=shuffle(R),w=WUNSCH[f](a,b),key=WUNSCH[f].length>1?[a,b].sort().join():f+a;if(K.has(key)||L.filter(x=>x.f==f).length>1||L.filter(x=>x.a==a).length>1||!w[2](p,n))continue;K.add(key);L.push({f,a,de:w[0],en:w[1],ok:w[2]})}if(L.length==m)return {L,p}}}
const planHTML=(p,n,on,bad=[])=>p.map((k,i)=>[`<span class="rm9${on==i?' on':''}${bad.includes(i)?' no':''}">${k?`<i>${RAEUME.find(r=>r.k==k).e}</i><small class="de" lang="de">${esc(k)}</small>`:''}</span>`,'p'+i,'tile']);
const kompass=`<div class="nord9"><span>N ↑</span></div>`;
SPIEL.plan=async(S,k='6',m='4')=>{const n=+k/2,R=shuffle(RAEUME.map(r=>r.k)).slice(0,+k),{L,p:sol}=wuensche(R,n,+m),p=Array(+k).fill(''),kopf='<h3 class="mid">📐</h3>',box=res=>`<div class="sign9 doc wun9">${L.map((w,i)=>`<div class="zl9"><p>${res?res[i]?'✅ ':'❌ ':''}${de(w.de)}</p>${enBtn(w.en,w.de)}</div>`).join('')}</div>`;let tries=0,on=null,res=null;await zeig(...R);$('scene').classList.add('noart');
 try{for(;;){const frei=R.filter(r=>!p.includes(r)),full=!frei.length;/* the test plays the plan that was drawn first */ANS=on==null&&full&&p.every((r,i)=>r==sol[i])?'ok':on!=null&&on[0]=='r'?'p'+sol.indexOf(on.slice(1)):on!=null?'p'+sol.indexOf(p[+on.slice(1)]):frei.length?'r'+frei[0]:'p'+p.findIndex((r,i)=>r!=sol[i]);
   const a=await ask(kopf+box(res)+kompass,[...planHTML(p,n,on?.[0]=='p'?+on.slice(1):null),...frei.map(r=>[`${RAEUME.find(x=>x.k==r).e} ${plain(r)}`,'r'+r,'tile']),...(full&&!on?[[`<b class="ok9">${t('Done')}</b>`,'ok','tile']]:[])],{cls:`plan9 c${n}`,met:1});
   if(a=='ok'){tries++;res=L.map(w=>w.ok(p,n));if(res.every(Boolean)||tries>1)break;continue}
   if(a[0]=='r'){on=on==a?null:a;continue}
   const i=+a.slice(1);if(on==null){on=p[i]?a:null;continue}if(on[0]=='r'){p[i]=on.slice(1);on=null}else{const j=+on.slice(1);[p[i],p[j]]=[p[j],p[i]];on=null}}
  L.forEach((w,i)=>{if(res[i])used(w.de)});const s=res.filter(Boolean).length/L.length;S.ruf=clamp((S.ruf??50)+(s==1?4:s>.5?0:-4),0,100);enOpen='';ANS=null;await tell(kopf+`<div class="plan9 c${n} rows still9">${planHTML(p,n).map(x=>`<div class="tile">${x[0]}</div>`).join('')}</div>`+box(res),t('Next'));return s}finally{$('scene').classList.remove('noart')}};
const akkR=x=>`${DICT[x].g=='der'?'den':DICT[x].g} ${x}`,AENDERN=(a,b)=>[[`Tauschen Sie bitte ${akkR(a)} und ${akkR(b)}!`,`Please swap ${enR(a)} and ${enR(b)}.`],[`${cap(nomR(a))} soll dahin, wo jetzt ${nomR(b)} ist.`,`${cap(enR(a))} should go where ${enR(b)} is now.`],[`Statt ${genR(a)} hätte ich an dieser Stelle lieber ${akkR(b)}.`,`Instead of ${enR(a)} I would rather have ${enR(b)} in this place.`]];
/* Changes to a finished plan: two rooms change places. */
SPIEL.aendern=async(S,k='3')=>{let good=0;const n=3,R=shuffle(RAEUME.map(r=>r.k)).slice(0,6);await zeig(...R);$('scene').classList.add('noart');try{for(let q=0;q<+k;q++){const [i,j]=shuffle([0,1,2,3,4,5]),a=R[i],b=R[j],[s,en]=any(AENDERN(a,b)),two=[];enOpen='';
   while(two.length<2){ANS='p'+[i,j].find(x=>!two.includes(x));const v=+(await ask(`<h3 class="mid">${q+1} / ${k}</h3>${EN(s,en)}`,planHTML(R,n,two[0]),{cls:'plan9 c3',met:1})).slice(1);two.includes(v)?two.pop():two.push(v)}
   const ok=two.includes(i)&&two.includes(j);if(ok){[R[i],R[j]]=[R[j],R[i]];good++;used(s)}after(s);await mark(ok,EX(s,en))}}finally{$('scene').classList.remove('noart')}return good/ +k};
const genR=k=>DICT[k].g=='die'?`der ${k}`:`des ${k=='Bad'?'Bads':k+'s'}`;
ALLTAG.bau=async S=>{await SPIEL.plan(S,'6','4');await SPIEL.aendern(S,'2')};
/* The build looks up the words of these. */
const BAUWORT=[W('soll neben liegen'),W('darf nicht'),W('im Süden Norden Osten Westen ganz genau gegenüber von'),W('Tauschen Sie bitte und soll dahin, wo jetzt ist.'),W('Statt hätte ich an dieser Stelle lieber'),W('Küche Bad Schlafzimmer Wohnzimmer Kinderzimmer Arbeitszimmer Esszimmer Gästezimmer Schlafzimmers')];
