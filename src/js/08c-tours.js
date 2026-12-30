/* ---------- tours ----------
   A country where German is spoken: arrival, the local words beside those of Germany, what people do there, and questions about it. */
const TOUR=k=>DATA.tour.find(x=>x.k==k);
/* A situation: what do you do? The reason follows every answer. */
async function manner(x){art('manners',null,x.pic);ANS=x.a[0];const a=await ask(talk('',x.de,x.en),shuffle(x.a).map(s=>[de(s),s]),{cls:'all',nix:1}),ok=a==x.a[0];if(ok){used(x.de);used(a)}sayNow(x.a[0]);await mark(ok,'',350);await tell(`<div class="say on"><p>${ok?'✓':'✗'} ${de(x.a[0])}</p></div><p class="why">${mixed(t(x.why))}</p>`,t('Next'));return ok}
Object.assign(PLAY,{
 knigge:k=>series(frisch(DATA.custom.find(c=>c.k==k).L).slice(0,5),manner),
 async tour(k){const T=TOUR(k),show=()=>art('tour',null,T),W1=shuffle(T.w).slice(0,T.w.length>8?9:6);show();
  await tell(`<h2>${de(T.de)}</h2>`+talk('',...T.say),t('Next'));
  for(const f of T.facts)await tell(EN(...f),t('Next'));
  let a=0,m=0;for(let i=0;i<W1.length;i+=3){const L=W1.slice(i,i+3);show();
   await tell(L.map(([w,d,en,pic,c])=>`<div class="loc"><span>${pic}</span><div><b class="de" lang="de">${esc(w)}</b><i>${c=='w'?t('written and spoken'):k=='lu'?t('Luxembourgish'):t('only spoken')}</i><p>${de(d)}</p></div></div>`).join(''),t('Next'));
   a+=await series(shuffle(L),([w,d,en,pic])=>{const back=Math.random()<.5,no=x=>three(null,T.w.filter(y=>y[0]!=w&&y[1]!=d).map(y=>y[x]),y=>y,2);return pick(`<p class="mid mute de" lang="de">${back?de(`${W('Wie sagt man hier?')}`):de(W('Wie heißt das in Deutschland?'))}</p>`+line(back?de(d):plain(w))+`<div class="mid">${enBtn(en)}</div>`,back?w:d,no(back?0:1),{html:plain,cls:'opts mid',why:`<div class="reveal"><span class="pic">${pic}</span><b>${plain(w)}</b><p>${de(d)}</p></div>`})});m++}
  const b=await series(shuffle(T.L).slice(0,4),manner);show();
  const c=await series(shuffle(T.q).slice(0,3),([q,en,...A])=>pick(EN(q,en),A[0],A.slice(1),{html:plain,text:q,why:EX(q,en)+line(de(A[0]),'sm')}));
  await tellEnd(stampOf(T));return (a/m+b+c)/3}
});
/* The stamp in the passport: the country and the day of this life. */
const stampOf=T=>`<div class="stamp"><i>${T.pic}</i><b class="de" lang="de">${esc(T.de)}</b><small>${t('Day %1',G.d)}</small></div>`;
Object.assign(ARTS,{tour(c,W,H,T){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#8ecbe6');g.addColorStop(1,'#e4f3f4');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#a9bcc9';for(const [x,h,w] of [[.12,.62,.3],[.42,.78,.34],[.78,.66,.4]]){c.beginPath();c.moveTo(W*(x-w/2),H);c.lineTo(W*x,H*(1-h));c.lineTo(W*(x+w/2),H);c.fill();c.save();c.clip();c.fillStyle='#fff';c.fillRect(W*(x-w/2),H*(1-h),W*w,H*.14);c.restore();c.fillStyle='#a9bcc9'}
  c.fillStyle='#86b96c';c.beginPath();c.ellipse(W*.25,H+10,W*.6,H*.3,0,0,7);c.ellipse(W*.85,H+14,W*.55,H*.36,0,0,7);c.fill();
  const s=Math.min(84,H*.42),fw=s*1.25,fh=s*.8,x=W/2-fw/2,y=H*.14,[how,...K]=T.flag;c.fillStyle='#6b5a48';c.fillRect(x-5,y-6,4,H-y);c.save();c.shadowColor='rgba(0,0,0,.3)';c.shadowBlur=6;c.fillStyle='#fff';c.fillRect(x,y,fw,fh);c.restore();
  if(how=='cross'){c.fillStyle=K[0];c.fillRect(x,y,fw,fh);c.fillStyle=K[1];c.fillRect(x+fw/2-fh*.1,y+fh*.18,fh*.2,fh*.64);c.fillRect(x+fw/2-fh*.32,y+fh*.4,fh*.64,fh*.2)}
  else K.forEach((q,i)=>{c.fillStyle=q;how=='h'?c.fillRect(x,y+fh*i/K.length,fw,fh/K.length+.5):c.fillRect(x+fw*i/K.length,y,fw/K.length+.5,fh)});
  T.view.forEach((e,i)=>big(c,e,W*[.13,.87,.32,.7][i],H-(i<2?H*.12:H*.06),s*(i<2?.8:.55)))}});
