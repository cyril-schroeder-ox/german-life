/* The street lies in layers: the ground, drawn once and only moved about by the browser; people, houses and cars, drawn in every frame; the shade of the evening; and what shines or falls in front of it. Drawing the ground anew each time was what made large screens stutter. */
const cv=$('world'),cx=cv.getContext('2d'),fx=$('fx'),fc=fx.getContext('2d');
const iso=(x,y,z=0)=>[(x-y)*32,(x+y)*16-z];
/* MAP is the world of the current stage of life: size, ground, props, doors (where to stand), hit boxes, free(x,y), signs, passers-by, cars. */
let MAP=null,MW=0,MH=0,OX=0,OY=215,BW=0,BH=0;
function useMap(m){MAP=m;MW=m.w;MH=m.h;OX=MH*32+20;BW=(MW+MH)*32+40;BH=(MW+MH)*16+OY+40}
function poly(c,p,f){c.fillStyle=f;c.beginPath();p.forEach((q,i)=>i?c.lineTo(q[0],q[1]):c.moveTo(q[0],q[1]));c.closePath();c.fill()}
const tile=(c,x0,y0,x1,y1,f,z=0)=>poly(c,[iso(x0,y0,z),iso(x1,y0,z),iso(x1,y1,z),iso(x0,y1,z)],f);
function box(c,x0,y0,x1,y1,z0,z1,top,left,right){poly(c,[iso(x0,y1,z0),iso(x1,y1,z0),iso(x1,y1,z1),iso(x0,y1,z1)],left);poly(c,[iso(x1,y1,z0),iso(x1,y0,z0),iso(x1,y0,z1),iso(x1,y1,z1)],right);tile(c,x0,y0,x1,y1,top,z1)}
/* Draw flat on a wall: local units are 40 per tile across, pixels down from height z. south = the face towards the street. */
function south(c,x0,y,z,fn){c.save();const p=iso(x0,y,z);c.transform(.8,.4,0,1,p[0],p[1]);fn(c);c.restore()}
function east(c,x,y1,z,fn){c.save();const p=iso(x,y1,z);c.transform(.8,-.4,0,1,p[0],p[1]);fn(c);c.restore()}
const FN='"Barlow",system-ui,sans-serif';
function txt(c,s,x,y,sz,f,al='center',fam=FN){c.fillStyle=f;c.font=`700 ${sz}px ${fam}`;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y)}
const rr=(c,x,y,w,h,r,f)=>{c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
let RS=7;const sr=()=>(RS=(RS*16807)%2147483647)/2147483647;   // fixed seed: the street looks the same every time

/* Sprites that people can walk behind: [x,y,draw]. */
function tree(x,y,s=1,k=0){return [x,y,c=>{const p=iso(x,y),C=[['#3f7d3a','#57994a','#79b760'],['#c98a2b','#e0a63d','#f0c365'],['#d97f97','#eba0b2','#f7c6d0']][k];c.fillStyle='rgba(20,40,30,.22)';c.beginPath();c.ellipse(p[0]+10,p[1]+2,26*s,11*s,0,0,7);c.fill();c.fillStyle='#6b4a32';c.fillRect(p[0]-3,p[1]-30*s,6,30*s);
  [[0,-52,22,0],[-13,-42,16,0],[13,-40,17,0],[-4,-58,16,1],[8,-50,13,1],[-9,-62,8,2],[-14,-48,6,2]].forEach(q=>{c.fillStyle=C[q[3]];c.beginPath();c.arc(p[0]+q[0]*s,p[1]+q[1]*s,q[2]*s,0,7);c.fill()})}]}
function lamp(x,y){return [x,y,c=>{const p=iso(x,y);c.fillStyle='#39434a';c.fillRect(p[0]-1.5,p[1]-74,3,74);c.fillRect(p[0]-1,p[1]-74,18,3);c.fillStyle='#fff3c9';c.fillRect(p[0]+10,p[1]-71,9,4)},'lamp']}
function bench(x,y){return [x,y,c=>{box(c,x-.8,y-.2,x+.8,y+.2,8,11,'#b98552','#996a3d','#7d5530');box(c,x-.8,y-.26,x+.8,y-.2,11,24,'#a8764a','#b98552','#7d5530')}]}
function plate(x,y,s,bg='#1d5fa8',w=0){return [x,y,c=>{const p=iso(x,y),W=w||s.length*8.6+18;c.fillStyle='#59636a';c.fillRect(p[0]-1.5,p[1]-58,3,58);rr(c,p[0]-W/2,p[1]-66,W,22,3,'#fff');rr(c,p[0]-W/2+1.5,p[1]-64.5,W-3,19,2,bg);txt(c,s,p[0],p[1]-54.5,14,'#fff')}]}

let BS=2;
function bake(){BS=Math.min(2.2,Math.max(1.5,(devicePixelRatio||1)*.95));RS=7;const g=$('ground');g.width=BW*BS;g.height=BH*BS;g.style.width=BW+'px';g.style.height=BH+'px';const c=g.getContext('2d');c.setTransform(BS,0,0,BS,OX*BS,OY*BS);MAP.ground(c);STILL.clear();lampS=0}
/* Things that never move (trees, lamps, furniture) are painted once each, at the size they have on the screen, and then only copied: on a phone that costs far less than painting their shapes again in every frame. At most one is painted per frame. What moves has live=1. */
const DPR=()=>Math.min(devicePixelRatio||1,3),STILL=new Map(),probe=document.createElement('canvas'),PW=350,PH=260;let stillN=0,lampS=0,lampA=-1;
function outline(f,x,y){probe.width=PW;probe.height=PH;const c=probe.getContext('2d',{willReadFrequently:true}),q=iso(x,y),X=q[0]-PW,Y=q[1]-PH*1.5;c.setTransform(.5,0,0,.5,-X/2,-Y/2);f(c);const D=c.getImageData(0,0,PW,PH).data;let a=PW,b=PH,d=-1,e=-1;for(let j=0,i=3;j<PH;j++)for(let k=0;k<PW;k++,i+=4)if(D[i]){if(k<a)a=k;if(k>d)d=k;if(j<b)b=j;e=j}
 return d<0||!a||!b||d==PW-1||e==PH-1?null:[X+a*2-3,Y+b*2-3,X+d*2+5,Y+e*2+5]}
/* c is set to the world (scale s, origin at ox+OX*s); the copy lies on whole pixels, exactly where the shapes would be. */
function still(c,f,x,y,s,ox,oy){if(f.live)return f(c);let p=STILL.get(f);if(!p){if(stillN)return f(c);stillN=1;const b=outline(f,x,y);p={};if(b){const l=Math.floor((b[0]+OX)*s),t=Math.floor((b[1]+OY)*s),k=document.createElement('canvas');k.width=Math.ceil((b[2]+OX)*s)-l;k.height=Math.ceil((b[3]+OY)*s)-t;const g=k.getContext('2d');g.setTransform(s,0,0,s,OX*s-l,OY*s-t);f(g);Object.assign(p,{k,l,t})}STILL.set(f,p)}
 if(!p.k)return f(c);c.setTransform(1,0,0,1,0,0);c.drawImage(p.k,ox+p.l,oy+p.t);c.setTransform(s,0,0,s,ox+OX*s,oy+OY*s)}
/* A font may come late. */
document.fonts?.addEventListener?.('loadingdone',()=>STILL.clear());
/* The lights of the night are a picture of their own, moved along with the ground; dusk and dawn only change how strong it is. */
function lampsOn(a,where){const L=$('lamps');if(L.hidden==a>0)L.hidden=!(a>0);if(!(a>0)){if(lampS){lampS=0;L.width=L.height=1}return}
 if(!lampS){const s=lampS=Math.min(BS,1.6);L.width=Math.ceil(BW*s);L.height=Math.ceil(BH*s);L.style.width=BW+'px';L.style.height=BH+'px';const c=L.getContext('2d');c.setTransform(s,0,0,s,OX*s,OY*s);lights(c,1)}
 if(a!=lampA)L.style.opacity=lampA=a;L.style.transform=where}
/* Night: a glow under each street lamp. */
function lights(c,a){c.save();c.globalAlpha=a;for(const p of MAP.props)if(p[3]=='lamp'){const q=iso(p[0],p[1]);glow(c,q[0]+14,q[1]-66,46,'255,225,150');glow(c,q[0]+14,q[1],60,'255,215,130',.35,.5)}c.restore()}
function glow(c,x,y,r,k,a=.6,f=1){c.save();c.translate(x,y);c.scale(1,f);const g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,`rgba(${k},${a})`);g.addColorStop(1,`rgba(${k},0)`);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()}

/* ---------- people ---------- */
const LOOKS={};
function person(c,x,y,L,o={}){const [px,py]=iso(x,y);c.save();c.translate(px,py);c.fillStyle='rgba(20,25,35,.25)';c.beginPath();c.ellipse(0,0,L.baby?17:11,5,0,0,7);c.fill();const s=o.walk?Math.sin(o.ph*9):0,b=o.walk?Math.abs(Math.sin(o.ph*9))*2:0;if(o.dir<0)c.scale(-1,1);const back=o.back;if(L.s)c.scale(L.s,L.s);if(L.baby)return crawler(c,L,o,s);
 c.fillStyle=L.leg;rr(c,-6+s*2,-13-Math.max(0,s)*3,5,13,2,L.leg);rr(c,1-s*2,-13-Math.max(0,-s)*3,5,13,2,L.leg);c.translate(0,-b);
 if(L.bag&&!back)rr(c,-11,-29,8,15,3,L.bag);rr(c,-8.5,-31,17,20,6,L.top);if(L.apron&&!back)rr(c,-5,-25,10,14,2,L.apron);if(L.bag&&back)rr(c,-7,-30,14,16,4,L.bag);
 c.save();c.translate(6.5,-28);c.rotate(-s*.5);rr(c,-2,0,5,14,2.5,L.top);c.restore();
 c.fillStyle=L.skin;c.beginPath();c.arc(0,-40,11,0,7);c.fill();c.fillStyle=L.hair;c.beginPath();if(back)c.arc(0,-41,11.5,0,7);else{c.arc(0,-41,11.5,Math.PI*.95,Math.PI*2.02);c.quadraticCurveTo(4,-46,-3,-45);c.quadraticCurveTo(-9,-44,-11,-38)}c.fill();
 if(L.bun){c.beginPath();c.arc(-5,-52,5.5,0,7);c.fill()}if(L.lang&&!back){c.beginPath();c.roundRect(-13,-46,8,24,4);c.fill()}if(L.lang&&back){c.beginPath();c.roundRect(-11,-46,22,24,6);c.fill()}if(L.cap){c.fillStyle=L.cap;c.beginPath();c.arc(0,-43,11.8,Math.PI,0);c.fill();if(!back)c.fillRect(4,-45,13,3)}
 if(!back){c.fillStyle='#2a1d18';c.fillRect(1.5,-40,2.2,3.5);c.fillRect(6.8,-40,2.2,3.5);c.fillStyle='rgba(220,90,70,.35)';c.beginPath();c.arc(-1,-34.5,2.2,0,7);c.arc(9,-34.5,1.8,0,7);c.fill()}
 if(L.wear){c.save();c.translate(0,-33.3);c.scale(.42,.42);dressUp(c,L,{back,side:10});c.restore()}
 if(o.umb){c.fillStyle='#444';c.fillRect(7,-66,1.5,44);c.fillStyle='#d0342c';c.beginPath();c.moveTo(-16,-58);c.quadraticCurveTo(8,-86,32,-58);c.quadraticCurveTo(24,-62,16,-58);c.quadraticCurveTo(8,-62,0,-58);c.quadraticCurveTo(-8,-62,-16,-58);c.fill()}
 c.restore()}
/* A baby on hands and knees. */
function crawler(c,L,o,s){const b=o.back;c.fillStyle=L.skin;rr(c,5+s*3,-9,5,9,2.5,L.skin);rr(c,-13-s*3,-6,11,6,3,L.leg);rr(c,-14,-20,25,14,7,L.top);c.fillStyle='#fff';c.beginPath();c.arc(-10,-14,8,0,7);c.fill();rr(c,8-s*3,-10,5,10,2.5,L.skin);rr(c,-9+s*3,-6,11,6,3,L.leg);
 c.fillStyle=L.skin;c.beginPath();c.arc(12,-26,12,0,7);c.fill();c.fillStyle=L.hair;c.beginPath();if(b)c.arc(12,-27,12.3,0,7);else c.ellipse(10,-36,7,4,-.2,0,7);c.fill();c.strokeStyle=L.hair;c.lineWidth=2;c.beginPath();c.moveTo(11,-38);c.quadraticCurveTo(12,-44,16,-42);c.stroke();
 if(!b){c.fillStyle='#2a1d18';c.fillRect(13,-27,2.4,3.6);c.fillRect(19,-27,2.4,3.6);c.fillStyle='rgba(220,90,70,.35)';c.beginPath();c.arc(11,-20.500,2.6,0,7);c.arc(21,-20.500,2,0,7);c.fill()}if(L.wear){c.translate(12,-19);c.scale(.46,.46);dressUp(c,{wear:{h:L.wear.h,f:L.wear.f}},{back:b,side:11})}c.restore()}
function scooter(c,v){const [px,py]=iso(v.x,v.y);c.save();c.translate(px,py);c.fillStyle='rgba(0,0,0,.22)';c.beginPath();c.ellipse(0,2,24,9,0,0,7);c.fill();const f=v.v>0?1:-1;c.scale(f,1);
 if(v.car){c.transform(1,.5*f,0,1,0,0);rr(c,-34,-22,68,20,6,v.k);rr(c,-20,-36,38,17,6,v.k);rr(c,-16,-33,14,11,2,'#bfe0e6');rr(c,1,-33,14,11,2,'#bfe0e6');c.fillStyle='#23282b';for(const w of [-20,20]){c.beginPath();c.arc(w,-2,7,0,7);c.fill()}rr(c,30,-17,4,5,1,'#fff3c0');if(v.taxi){rr(c,-7,-41,12,5,1,'#fff');c.save();c.scale(f,1);txt(c,'TAXI',0,-12,9,'#fff');c.restore()}}
 else{c.transform(1,.5*f,0,1,0,0);c.fillStyle='#23282b';for(const w of [-13,14]){c.beginPath();c.arc(w,-4,5.5,0,7);c.fill()}rr(c,-14,-14,24,8,3,'#f2b632');rr(c,-20,-32,15,17,2,'#2f7fd0');c.fillStyle='#444';c.fillRect(11,-26,2,20);rr(c,-4,-34,10,18,4,'#2f7fd0');c.fillStyle='#f2b632';c.beginPath();c.arc(2,-40,7,0,7);c.fill()}
 c.restore()}
