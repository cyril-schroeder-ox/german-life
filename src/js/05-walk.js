/* ---------- walking, camera, time ---------- */
const free=(x,y)=>MAP.free(x,y);
let path=[],arrive=null,ph=0,mdir=1,mback=false,moving=false,cam={x:0,y:0,z:1.35,free:0},paused=0,VW=0,VH=0;
function route(tx,ty){const N=2,k=(a,b)=>a*1000+b,s=[Math.round(G.x*N),Math.round(G.y*N)];let g=null,bd=1e9;
 for(let a=0;a<=MW*N;a++)for(let b=0;b<=MH*N;b++)if(free(a/N,b/N)){const d=(a/N-tx)**2+(b/N-ty)**2;if(d<bd){bd=d;g=[a,b]}}
 if(!free(s[0]/N,s[1]/N)){let sd=1e9,ss=s;for(let a=s[0]-3;a<=s[0]+3;a++)for(let b=s[1]-3;b<=s[1]+3;b++)if(free(a/N,b/N)){const d=(a/N-G.x)**2+(b/N-G.y)**2;if(d<sd){sd=d;ss=[a,b]}}s[0]=ss[0];s[1]=ss[1]}
 const D=new Map([[k(...s),0]]),P=new Map(),Q=[[0,...s]];
 while(Q.length){let m=0;for(let i=1;i<Q.length;i++)if(Q[i][0]<Q[m][0])m=i;const [,a,b]=Q.splice(m,1)[0];if(a==g[0]&&b==g[1])break;const d=D.get(k(a,b));
  for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){if(!i&&!j)continue;const A=a+i,B=b+j;if(!free(A/N,B/N))continue;const e=d+Math.hypot(i,j);if(e<(D.get(k(A,B))??1e9)){D.set(k(A,B),e);P.set(k(A,B),[a,b]);Q.push([e+Math.hypot(A-g[0],B-g[1]),A,B])}}}
 const out=[];let q=g;while(q&&(q[0]!=s[0]||q[1]!=s[1])){out.unshift([q[0]/N,q[1]/N]);q=P.get(k(...q))}return straight(out)}
/* Skip waypoints that can be passed in a straight line, so people do not zigzag from tile to tile. */
function clear(a,b){const n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])*5);for(let i=0;i<=n;i++)if(!free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true}
function straight(p){const out=[];let at=[G.x,G.y],i=0;while(i<p.length){let j=p.length-1;while(j>i&&!clear(at,p[j]))j--;out.push(at=p[j]);i=j+1}return out}
/* Walk as near as possible to a spot, then do something there. */
function walkNear(x,y,fn){cam.free=0;path=route(x,y);arrive=fn;if(!path.length){arrive=null;fn()}}
function walkTo(k){const d=MAP.door[k];cam.free=0;path=route(...d);path.push(d);arrive=()=>enter(k);if(Math.hypot(G.x-d[0],G.y-d[1])<.4){path=[];arrive=null;enter(k)}}
const toW=(sx,sy)=>{const x=(sx-VW/2)/cam.z+cam.x,y=(sy-VH/2)/cam.z+cam.y;return [x,y]};
const unIso=(x,y)=>[(x/32+y/16)/2,(y/16-x/32)/2];
const inP=(p,q)=>{let r=false;for(let i=0,j=q.length-1;i<q.length;j=i++)if((q[i][1]>p[1])!=(q[j][1]>p[1])&&p[0]<(q[j][0]-q[i][0])*(p[1]-q[i][1])/(q[j][1]-q[i][1])+q[i][0])r=!r;return r};
function tapWorld(sx,sy){const p=toW(sx,sy);if(MAP.tap)return MAP.tap(p);if(petTap(p))return;
 for(const s of MAP.signs){const q=iso(s[0]+0,s[1]-.1);if(Math.abs(p[0]-q[0])<s[2].length*6&&p[1]<q[1]-34&&p[1]>q[1]-74){sign(s);return}}
 for(let i=MAP.hit.length-1;i>=0;i--){const [k,a,b,c,d,h]=MAP.hit[i];if(inP(p,[iso(a,d),iso(c,d),iso(c,b),iso(c,b,h),iso(a,b,h),iso(a,d,h)])){walkTo(k);return}}
 const [x,y]=unIso(...p);if(x<-1||y<-1||x>MW+1||y>MH+1)return;cam.free=0;arrive=null;path=route(x,y)}
function sign(s){sheet(`<div class="plate">${de(s[2],s[3])}</div>`);used(s[2])}

/* Drag to look around, pinch or wheel to zoom, tap to walk. */
{const P=new Map();let mv=0,pd=0;
 cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==1)mv=0;pd=0});
 cv.addEventListener('pointermove',e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);mv+=Math.abs(dx)+Math.abs(dy);
  if(P.size==1&&mv>10){cam.free=1;cam.x-=dx/cam.z;cam.y-=dy/cam.z;const q=unIso(cam.x,cam.y);const r=iso(clamp(q[0],0,MW),clamp(q[1],0,MH));cam.x=r[0];cam.y=r[1]}
  else if(P.size==2){const [a,b]=[...P.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)cam.z=clamp(cam.z*d/pd,.6,2.4);pd=d;mv=99}});
 const up=e=>{if(P.delete(e.pointerId)&&!P.size&&mv<=10&&e.type=='pointerup')tapWorld(e.clientX,e.clientY)};cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
 cv.addEventListener('wheel',e=>{e.preventDefault();cam.z=clamp(cam.z*(e.deltaY<0?1.1:.9),.6,2.4)},{passive:false})}

function shade(){const h=G.t/60;const S=[[5,.55,'18,24,70'],[6.5,.22,'255,150,90'],[8,0,'255,200,140'],[16.5,0,'255,170,90'],[18.3,.24,'240,110,60'],[19.6,.46,'50,40,110'],[21,.56,'16,20,66'],[29,.56,'16,20,66']];let i=0;while(i<S.length-2&&h>S[i+1][0])i++;const a=S[i],b=S[i+1],f=clamp((h-a[0])/(b[0]-a[0]),0,1);const ca=a[2].split(',').map(Number),cb=b[2].split(',').map(Number);return [a[1]+(b[1]-a[1])*f,ca.map((v,j)=>v+(cb[j]-v)*f|0).join(',')]}
let last=0,tdir=1,tback=false,turnFor=0;
/* The way someone faces changes only once a new direction has lasted a moment, so that short bends do not make the head flicker. */
function turn(dx,dy,dt){const d=Math.hypot(dx,dy);if(!d)return;const sx=(dx-dy)/d,sy=(dx+dy)/d,w=Math.abs(sx)>.2?sx>0?1:-1:mdir,b=sy<-.35||sy<.1&&mback;if(w==mdir&&b==mback){turnFor=0;tdir=w;tback=b;return}if(w!=tdir||b!=tback){tdir=w;tback=b;turnFor=0}turnFor+=dt;if(turnFor>=(path.length>1?.16:.05)){mdir=w;mback=b;turnFor=0}}
/* Up or down, the view stops at the edge of the place, so that the screen is not half empty. The cards at the top cover the first 150 pixels. */
function inView(y){const h=VH/2/cam.z,a=-110+h-150/cam.z,b=(MW+MH)*16+50-h;return a<b?clamp(y,a,b):(a+b)/2}
function step(dt){ph+=dt;lost9(dt);moving=false;petStep(dt);
 if(!walkOn(dt)&&!paused){if(path.length){let s=(G.energy<15?2.3:3.9)*dt;const fx=G.x,fy=G.y;while(s>0&&path.length){const [tx,ty]=path[0],dx=tx-G.x,dy=ty-G.y,d=Math.hypot(dx,dy);if(d<=s){G.x=tx;G.y=ty;path.shift();s-=d}else{G.x+=dx/d*s;G.y+=dy/d*s;s=0}}moving=true;turn(G.x-fx,G.y-fy,dt);if(!path.length&&arrive){const a=arrive;arrive=null;moving=false;a()}}
  }
 for(const n of MAP.npc){n.x+=n.v*dt;n.ph+=dt*.6;if(n.x>(n.b||MW-1)&&n.v>0||n.x<(n.a||1)&&n.v<0)n.v*=-1}for(const v of MAP.cars){v.x+=v.v*dt;if(v.x>MW+7)v.x=-7;if(v.x<-7)v.x=MW+7}
 const L=!moving&&!path.length&&MAP.look&&MAP.look(),q=L?iso((G.x+L[0]*2)/3,(G.y+L[1]*2)/3,30):iso(G.x,G.y,30);if(!cam.free){const e=Math.pow(.002,dt);q[1]=inView(q[1]);cam.x=follow(cam.x,q[0],cam.qx,e,dt);cam.y=follow(cam.y,q[1],cam.qy,e,dt);cam.qx=q[0];cam.qy=q[1]}else cam.qx=cam.qy=NaN}
/* The view follows someone who walks at an even speed by the same distance however long the frames are; otherwise the street would tremble when they differ. */
const follow=(c,q,was,e,dt)=>{const d=q-was,v=dt>0&&Math.abs(d)<60?d/dt/6.2146:0;return q-v+(c-(v?was:q)+v)*e};
let sky0='',shade0='',zoomed=0,zAt=0;
function draw(){const dpr=DPR()*fine,w=Math.round(VW*dpr),H=Math.round(VH*dpr);for(const c of [cv,fx])if(c.width!=w||c.height!=H){c.width=w;c.height=H}
 const h=G.t/60,sky=h<6||h>19.5?'#1d2b4a':h<7.5?'#e2a48c':h>17.8?'#d98a6b':G.wx!='rain'?'#8cc8cf':'#9fb3b6',s=dpr*cam.z,now=performance.now(),/* whole pixels, for the ground and all on it alike */ox=Math.round((VW/2-(cam.x+OX)*cam.z)*dpr),oy=Math.round((VH/2-(cam.y+OY)*cam.z)*dpr),where=`translate(${ox/dpr}px,${oy/dpr}px) scale(${cam.z})`,world=c=>c.setTransform(s,0,0,s,ox+OX*s,oy+OY*s);if(s!=zoomed){zoomed=s;zAt=now;STILL.clear()}stillN=now-zAt<250&&now>999?1:0;if(sky!=sky0)document.body.style.background=sky0=sky;
 $('ground').style.transform=where;cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,w,H);world(cx);
 const near=p=>{const q=iso(p[0],p[1]);return Math.abs(q[0]-cam.x)<VW/2/cam.z+300&&q[1]>cam.y-VH/2/cam.z-100&&q[1]<cam.y+VH/2/cam.z+350},Z=MAP.props.filter(near).map(p=>[p[0]+p[1],p[2],p]);const rain=G.wx=='rain';for(const n of MAP.npc)if(h>6&&h<23)Z.push([n.x+n.y,c=>person(c,n.x,n.y,n.L,{walk:1,ph:n.ph,dir:n.v>0?1:-1,umb:rain})]);for(const v of MAP.cars)if(v.x>-.5&&v.x<MW+.5)Z.push([v.x+v.y,c=>scooter(c,v)]);
 Z.push([G.x+G.y,c=>person(c,G.x,G.y,myLook(),{walk:moving,ph,dir:mdir,back:mback&&moving,umb:rain})]);Z.push(...petSprite());if(MAP.sprites)Z.push(...MAP.sprites());Z.sort((a,b)=>a[0]-b[0]);for(const z of Z)z[2]?still(cx,z[1],z[2][0],z[2][1],s,ox,oy):z[1](cx);
 const [a,k]=shade(),m=a>.01?`rgb(${k.split(',').map(v=>255-(255-v)*a|0)})`:'',dark=m&&(h<6.5||h>18);if(m!=shade0){$('shade').hidden=!m;$('shade').style.background=shade0=m}
 lampsOn(dark?clamp(h<6.5?6.5-h:(h-18)/1.5,0,1):0,where);const front=!!(rain||byKeys||MAP.over&&(MAP==HOME||!moving||leads()));if(fx.hidden==front)fx.hidden=!front;if(!front)return;fc.setTransform(1,0,0,1,0,0);fc.clearRect(0,0,w,H);world(fc);if(MAP.over)MAP.over(fc);keyMark(fc);
 if(rain){fc.setTransform(dpr,0,0,dpr,0,0);fc.strokeStyle='rgba(220,235,245,.4)';fc.lineWidth=1.2;fc.beginPath();for(let i=0;i<90;i++){const x=(i*97+ph*60)%VW,y=(i*53+ph*900*(1+i%3*.2))%VH;fc.moveTo(x,y);fc.lineTo(x-3,y+13)}fc.stroke()}}
/* Slow frames are walked in several short steps, so that people keep their speed on a slow phone; after a real stop the rest is let go.
   When walking stays below about 45 frames a second, the street is drawn with fewer pixels, a step at a time; the next time the page opens it tries one step more again. Where fewer pixels do not help (a phone that saves power), the last step is taken back and that is that. */
const FINE='leben1fine';let fine=1,slowT=0,slowN=0,slow0=0;try{fine=clamp((+localStorage.getItem(FINE)||1)/.8,.5,1)}catch(e){}
function easier(raw){if(!moving||raw>.25){slowT=slowN=0;return}slowT+=raw;if(++slowN<45)return;const f=slowT/slowN;slowT=slowN=0;let q=fine;if(slow0>0&&f>slow0*.93){q/=.8;slow0=-1}else if(slow0>=0&&f>.0222&&DPR()*q*.8>1.4){slow0=f;q*=.8}else if(slow0>0)slow0=0;if(q!=fine){fine=q;try{localStorage.setItem(FINE,q)}catch(e){}}}
/* Behind an open page or a full scene the street stands still, is painted only now and then, and asks for no frames of its own, which spares the battery. */
let rest0=0;
function loop(t){const raw=(t-last)/1000||0,full=()=>$('scene').classList.contains('full');/* standing still, a fast screen gets every other picture */if(!moving&&!path.length&&raw>0&&raw<.01&&!heading())return requestAnimationFrame(loop);last=t;if(paused||full()){if(!full()&&t-rest0>400){rest0=t;step(0);draw()}return setTimeout(()=>loop(performance.now()),50)}{let d=clamp(raw,0,.15);do{const k=d>.05?d/Math.ceil(d/.05):d;step(k);d-=k}while(d>1e-4&&!paused&&!full());easier(raw);draw()}requestAnimationFrame(loop)}
function size(){VW=innerWidth;VH=innerHeight}
addEventListener('resize',size);
/* A phone may drop the memory of canvases while another app is in front: paint the ground and the picture of the scene anew on the way back. */
const repaint=()=>{if(document.visibilityState=='visible'&&MAP){bake();paintArt()}};
document.addEventListener('visibilitychange',repaint);addEventListener('pageshow',e=>{if(e.persisted)repaint()});for(const id of ['ground','art'])$(id).addEventListener('contextrestored',repaint);
