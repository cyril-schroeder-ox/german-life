/* ---------- the motorway ----------
   Three lanes. A sign comes closer: a gantry with a place over each lane, or a warning about the road. When it is reached, the lane
   the car is in counts. S: {lane, x, z 0 far … 1 here, q the sign, sec, hearts, n of N, t, fx} */
Object.assign(PLAY,{
 async autobahn(){const all=[...new Set(DATA.autobahn.map(r=>r[2]))],go=shuffle(DATA.autobahn).slice(0,6).map(([s,en,to,also])=>({s,en,L:shuffle([to,...three(to,all.filter(x=>!also.split(',').includes(x)),x=>x,2)]),to})),warn=shuffle(DATA.spuren).slice(0,4).map(([s,en,free])=>({s,en,free:[...free].map(x=>'lmr'.indexOf(x))}));
  const Q=go.flatMap((g,i)=>i%3==2||i>4||!warn[i-(i/3|0)]?[g]:[g,warn[i-(i/3|0)]]),S={lane:1,x:1,z:0,hearts:3,n:0,N:Q.length,t:0},seen=[];let good=0;$('scene').classList.add('close-up','arcade');
  for(const q of Q){enOpen='';q.free??=[q.L.indexOf(q.to)];S.sec=(4.5+.075*(q.s+(q.L||[]).join('')).length)/tempo('road');const a=await driveOne(S,q,q.L?talk('',q.s,q.en):`<p class="mid mute de" lang="de">${de(W('Lies das Schild!'))}</p><div class="mid">${enBtn(q.en)}</div>`),ok=q.free.includes(a);seen.push(q);S.n++;
   if(ok){good++;used(q.s);S.fx={s:'✓',t:.8}}else{S.hearts--;S.fx={s:q.L?q.L[a]:'💥',bad:1,t:1.3};if(!S.hearts)break}}
  $('scene').classList.remove('close-up','arcade');art('road',null,S);await tell(`<h2 class="mid">${good} / ${Q.length}</h2>`+seen.map(q=>EX(q.s,q.en)+(q.to?line('🛣️ '+de(q.to),'sm'):'')).join(''));return setTempo('road',good/Q.length)}
});
function driveOne(S,q,top){S.q=q;S.z=0;art('road',null,S);const p=askArt(top,()=>null),res=artHit.res;ANS=q.free[0];let on=PACE>0,last1=performance.now();
 const step=now=>{if(!on)return;const dt=Math.min(.05,(now-last1)/1000);last1=now;if(!halted()){S.t+=dt;S.z+=dt/S.sec;S.x+=(S.lane-S.x)*Math.min(1,dt*9);if(S.fx&&(S.fx.t-=dt)<=0)S.fx=null;paintArt()}if(S.z>=1)return res(S.lane);requestAnimationFrame(step)};requestAnimationFrame(step);return p.finally(()=>{on=false})}
/* On a wide screen the road keeps its shape and the fields beside it get wider. */
const roadW=(W,H)=>Math.min(W,H*1.3);
const steer=l=>{const S=curArt?.[0]=='road'&&artHit&&curArt[2];if(S)S.lane=clamp(l(S.lane),0,2)};
for(const ev of ['pointerdown','pointermove'])$('scene').addEventListener(ev,e=>{if(e.target!=ac)return;const r=ac.getBoundingClientRect();steer(()=>Math.floor((e.clientX-r.left-r.width/2)/roadW(r.width,r.height)*3+1.5))});
addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d)steer(l=>l+d)});
Object.assign(ARTS,{road(c,W,H,S){const R=roadW(W,H),z1=clamp(R/400,1,1.8),hy=H*.46,by=H,far=R*.2,q=S.q||{},z=S.z;let g=c.createLinearGradient(0,0,0,hy);g.addColorStop(0,'#79bfe4');g.addColorStop(1,'#dff1f5');c.fillStyle=g;c.fillRect(0,0,W,hy);c.fillStyle='#8fb7a0';c.beginPath();c.ellipse(W*.2,hy+4,W*.4,H*.09,0,0,7);c.ellipse(W*.85,hy+4,W*.36,H*.12,0,0,7);c.fill();c.fillStyle='#86b96c';c.fillRect(0,hy,W,H-hy);
  /* at(u): 0 at the horizon, 1 at the car */
  const at=u=>{const y=hy+(by-hy)*u,w=far+(R*1.06-far)*u;return [y,W/2-w/2,w]},near=d=>Math.pow(1-d,2.6),[,x0,w0]=at(0),[,x1,w1]=at(1);
  for(let i=0;i<8;i++){const d=(i/8-S.t*.55%.125+1)%1,u=near(d);if((i%2)==0){const [y0,a,w]=at(u);c.fillStyle='rgba(255,255,255,.10)';c.fillRect(0,y0,W,3+u*16)}}
  c.fillStyle='#55585e';c.beginPath();c.moveTo(x0,hy);c.lineTo(x0+w0,hy);c.lineTo(x1+w1,by);c.lineTo(x1,by);c.fill();c.strokeStyle='#fff';c.lineWidth=3;for(const f of [.02,.98]){c.beginPath();c.moveTo(x0+w0*f,hy);c.lineTo(x1+w1*f,by);c.stroke()}
  c.fillStyle='#fff';for(const f of [1/3,2/3])for(let i=0;i<9;i++){const d=((i/9-S.t*.5)%1+1)%1,u=near(d),v=near(Math.min(1,d+.045)),[ya,xa,wa]=at(v),[yb,xb,wb]=at(u);c.beginPath();c.moveTo(xa+wa*f-1,ya);c.lineTo(xa+wa*f+1,ya);c.lineTo(xb+wb*f+1+3*u,yb);c.lineTo(xb+wb*f-1-3*u,yb);c.fill()}
  /* trees at the side */
  for(let i=0;i<6;i++){const d=((i/6-S.t*.32)%1+1)%1,u=near(d);if(u<.02)continue;const [y,x,w]=at(u);big(c,i%3?'🌲':'🌳',i%2?x-14-60*u:x+w+14+60*u,y,8+74*u)}
  if(S.q&&z<1){if(!q.L){const u=near(1-Math.max(0,z-.45)/.55*.86);if(z>.5)for(const l of [0,1,2])if(!q.free.includes(l)){const [y,x,w]=at(Math.min(.92,u));big(c,'🚧',x+w*(l+.5)/3,y,10+w*.2)}}
   const k=.52+.48*z*z,pw=R*.97*k,ph=H*.17*k+8,y=hy-H*.02-ph+(46-hy+H*.02+ph)*(.15+.85*z),x=W/2-pw/2;c.fillStyle='#8c9096';c.fillRect(x-4*k,y+ph*.4,5*k,hy+(H*.12*z)-y);c.fillRect(x+pw-k,y+ph*.4,5*k,hy+(H*.12*z)-y);c.fillRect(x,y+ph*.42,pw,4*k);
   const fit1=(s,w,sz)=>{c.font=`700 ${sz}px ${FN}`;const m=c.measureText(s).width;return m>w?sz*w/m:sz};
   if(q.L)q.L.forEach((s,i)=>{const w=pw/3-5*k,xx=x+pw*i/3+2.5*k;rr(c,xx,y,w,ph,5*k,'#fff');rr(c,xx+2,y+2,w-4,ph-4,4*k,'#1f5fa8');txt(c,s,xx+w/2,y+ph*.36,fit1(s,w-9*k,21*k*z1),'#fff');txt(c,'↓',xx+w/2,y+ph*.74,18*k*z1,'#fff')});
   else{rr(c,x+pw*.03,y,pw*.94,ph,5*k,'#17191c');const M=q.s.length>21?q.s.split(' '):0,h=M?Math.ceil(M.length/2):0,L=M?[M.slice(0,h).join(' '),M.slice(h).join(' ')]:[q.s];L.forEach((s,i)=>txt(c,s,W/2,y+ph*(L.length>1?.3+.42*i:.52),fit1(s,pw*.86,(L.length>1?20:25)*k*z1),'#ffb52e'))}}
  /* the car */
  const cx=x1+w1*(S.x+.5)/3,cy=H-12,s=R*.23,tilt=clamp((S.lane-S.x)*.12,-.1,.1);c.save();c.translate(cx,cy);c.rotate(tilt);c.fillStyle='rgba(0,0,0,.28)';c.beginPath();c.ellipse(0,0,s*.56,s*.1,0,0,7);c.fill();rr(c,-s*.46,-s*.16,s*.2,s*.18,4,'#1d1d1b');rr(c,s*.26,-s*.16,s*.2,s*.18,4,'#1d1d1b');rr(c,-s*.38,-s*.68,s*.76,s*.4,s*.14,'#c7332c');rr(c,-s*.31,-s*.61,s*.62,s*.26,s*.08,'#bfe0ea');rr(c,-s*.5,-s*.42,s,s*.34,s*.1,'#e2443c');rr(c,-s*.46,-s*.34,s*.17,s*.1,3,'#ffd9d4');rr(c,s*.29,-s*.34,s*.17,s*.1,3,'#ffd9d4');rr(c,-s*.17,-s*.25,s*.34,s*.11,2,'#fff');txt(c,'LEBEN',0,-s*.19,s*.085,'#1d1d1b');c.restore();
  if(S.fx)txt(c,S.fx.s,clamp(cx,70,W-70),cy-s*.95,26,S.fx.bad?'#c0302a':'#1f7a43');for(let i=0;i<3;i++)big(c,i<S.hearts?'❤️':'🖤',24+i*26,26,19);rr(c,16,34,78,6,3,'rgba(0,0,0,.18)');rr(c,16,34,78*S.n/S.N,6,3,'#ffcc00')}});
Object.assign(TITLE,{autobahn:['🛣️','Auf der Autobahn','On the motorway']});
