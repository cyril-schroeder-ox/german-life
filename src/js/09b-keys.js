/* ---------- walking with keys or a joystick ----------
   Arrows and WASD on a computer, a joystick on a touch screen (right, left or off, G.stick). Up is up on the screen; two arrows at once follow the streets.
   Walking on against a building beside its door goes in. With keys, the thing or door in reach gets a mark, and Enter or the space bar uses it. Tapping stays as it was. */
const KEYDIR={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]},held=new Set();
let pull=null,letGo=false,pushing=0,byKeys=false;   // the joystick's pull, whether it must be let go first, how long someone has pushed against a wall
const onStreet=()=>!paused&&!$('pop').classList.contains('on')&&!/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName);
/* The direction on the ground, of length one or less. */
function heading(){if(paused||$('pop').classList.contains('on')){held.clear();if(pull){pull=null;letGo=true;knob()}return null}
 if(held.size){let a=0,b=0;for(const k of held){a+=KEYDIR[k][0];b+=KEYDIR[k][1]}const x=a+b,y=b-a,d=Math.hypot(x,y);return d?[x/d,y/d,1]:null}
 if(!pull)return null;const [x,y]=unIso(...pull),d=Math.hypot(x,y);return d?[x/d,y/d,Math.min(1,.4+.6*Math.hypot(...pull))]:null}
/* What is in reach: [distance, x, y, height of the mark, what it does]. */
function inReach(){const L=MAP.signs.map(q=>[Math.hypot(q[0]-G.x,q[1]-G.y),q[0],q[1],74,()=>sign(q)]);
 if(MAP==HOME)for(const o of things()){const n=o.near||[o.x,o.y+.6];L.push([Math.min(Math.hypot(o.x-G.x,o.y-G.y),Math.hypot(n[0]-G.x,n[1]-G.y)),o.x,o.y,(o.z||0)+o.r*.7+12,()=>touch(o)])}else for(const k in MAP.door){const d=MAP.door[k];L.push([Math.hypot(d[0]-G.x,d[1]-G.y),d[0],d[1],70,()=>enter(k)])}
 return L.filter(l=>l[0]<1.3).sort((a,b)=>a[0]-b[0])[0]}
/* The door beside which someone pushes against its building. */
function pushedDoor(x,y){for(const h of MAP.hit){const d=MAP.door[h[0]];if(d&&Math.hypot(d[0]-G.x,d[1]-G.y)<1.9&&x>h[1]-.2&&x<h[3]+.2&&y>h[2]-.2&&y<h[4]+1)return h[0]}}
function walkOn(dt){const d=heading();if(!d){pushing=0;return false}path=[];arrive=null;cam.free=0;const s=(G.energy<15?2.3:3.9)*dt*d[2],fx=G.x,fy=G.y,go=(x,y)=>{if(!free(x,y))return false;G.x=x;G.y=y;return true};
 if(!free(fx,fy)){/* in a doorway: out to the nearest free spot first */let b=null,m=9;for(let i=-8;i<9;i++)for(let j=-8;j<9;j++){const e=Math.hypot(i,j)/4;if(e<m&&free(fx+i/4,fy+j/4)){m=e;b=[fx+i/4,fy+j/4]}}if(b){const k=Math.min(1,s/(m||1));G.x+=(b[0]-fx)*k;G.y+=(b[1]-fy)*k}}
 else if(!go(fx+d[0]*s,fy+d[1]*s)){const X=Math.abs(d[0])>.3&&go(fx+d[0]*s,fy),Y=!X&&Math.abs(d[1])>.3&&go(fx,fy+d[1]*s),k=pushedDoor(fx+(X?0:d[0]),fy+(Y?0:d[1]));
  if(k&&(pushing+=dt)>.18){pushing=0;letGo=!!pull;pull=null;knob();held.clear();enter(k);return true}}
 else pushing=0;
 if(G.x!=fx||G.y!=fy){moving=true;turn(G.x-fx,G.y-fy,dt)}return true}
function keyMark(c){if(!byKeys||paused||moving)return;const r=inReach();if(!r)return;const p=iso(r[1],r[2],r[3]),y=p[1]+Math.sin(ph*5)*3;rr(c,p[0]-15,y-30,30,28,8,'#fffdf8');poly(c,[[p[0]-6,y-3],[p[0]+6,y-3],[p[0],y+6]],'#fffdf8');c.strokeStyle='#1d1d1b';c.lineWidth=2.6;c.lineCap=c.lineJoin='round';c.beginPath();c.moveTo(p[0]+7,y-22);c.lineTo(p[0]+7,y-14);c.lineTo(p[0]-7,y-14);c.moveTo(p[0]-3,y-18.5);c.lineTo(p[0]-7.5,y-14);c.lineTo(p[0]-3,y-9.5);c.stroke()}
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!onStreet())return;if(KEYDIR[e.code]){e.preventDefault();byKeys=true;if(!e.repeat)held.add(e.code)}
 else if((e.code=='Enter'||e.code=='Space')&&byKeys&&!e.repeat){const r=inReach();if(r){e.preventDefault();document.activeElement?.blur();path=[];arrive=null;r[4]()}}});
addEventListener('keyup',e=>held.delete(e.code));addEventListener('blur',()=>{held.clear();pull=null;knob()});
/* the joystick */
const TOUCH=matchMedia('(pointer:coarse)');
function knob(){$('stick').firstChild.style.transform=pull?`translate(${pull[0]*18}px,${pull[1]*18}px)`:''}
function stickOn(){const s=TOUCH.matches?G.stick||'r':'';$('stick').hidden=!s||s=='0';document.body.classList.toggle('stickr',s=='r')}
/* The knob stays under the finger up to its edge, and there the walk is at full speed. Only the latest place of the finger counts, and the newest finger. */
{const S=$('stick');let id=null,mx=0,my=0;const at=e=>{const x=(e.clientX-mx)/18,y=(e.clientY-my)/18,d=Math.hypot(x,y),k=d>1?1/d:1;if(!letGo){pull=d<.2?null:[x*k,y*k];knob()}};
 S.addEventListener('pointerdown',e=>{id=e.pointerId;const b=S.getBoundingClientRect();mx=b.left+b.width/2;my=b.top+b.height/2;letGo=false;byKeys=false;at(e);try{S.setPointerCapture(id)}catch(e){}});S.addEventListener('pointermove',e=>{if(e.pointerId==id)at(e)});
 const up=e=>{if(e.pointerId==id){id=null;pull=null;letGo=false;knob()}};for(const k of ['pointerup','pointercancel','lostpointercapture'])S.addEventListener(k,up);S.addEventListener('contextmenu',e=>e.preventDefault())}
TOUCH.addEventListener('change',stickOn);
const STICKS=[['r','right'],['l','left'],['0','off']],stickText=()=>`${t('Joystick')}: ${t(STICKS.find(x=>x[0]==(G.stick||'r'))[1])}`,nextStick=()=>{G.stick=STICKS[(STICKS.findIndex(x=>x[0]==(G.stick||'r'))+1)%3][0];stickOn();save()};
