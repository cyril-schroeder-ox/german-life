/* ---------- where to go ----------
   Whoever has been out and about for two minutes on the same request without getting anywhere sees a dotted line to it. Time with a page or a scene
   open, or with the app in the background, does not count. */
const STUCK=120,since9={r:null,t:0};
function lost9(dt){if(G.req!=since9.r){since9.r=G.req;since9.t=0}if(G.req&&!paused)since9.t+=dt}
const leads=()=>{const r=G.req;return !!r&&!paused&&r==since9.r&&since9.t>=STUCK&&(MAP==HOME?!!r.w:!!MAP.door[r.at])};
/* The dots are laid once, from where the player stood, and stay where they are; those already passed are gone. They are laid again only for another goal or when the player has gone well off the way. */
let spur9={};
function legeSpur(x,y,end){const D=[];let [a,b]=[G.x,G.y],left=.6;for(const [p,q] of [...route(x,y),...(end?[end]:[])]){const l=Math.hypot(p-a,q-b);let d=left;for(;d<l;d+=.6)D.push([a+(p-a)*d/l,b+(q-b)*d/l]);left=d-l;a=p;b=q}return D}
function spurZu(c,x,y,end){if(G.spur)return;const id=[G.stage,x,y].join(),near=()=>{let n=-1,m=1e9;spur9.D.forEach((d,i)=>{const e=Math.hypot(d[0]-G.x,d[1]-G.y);if(e<m){m=e;n=i}});return [n,m]};
 if(spur9.id!=id)spur9={id,D:legeSpur(x,y,end)};let [n,m]=near();if(n>=0&&m>2.5){spur9.D=legeSpur(x,y,end);[n,m]=near()}if(n>=0&&m<1.6)spur9.D.splice(0,m<.55?n+1:n);
 c.fillStyle='#ffcc00';c.strokeStyle='#1d1d1b';c.lineWidth=1.5;for(const d of spur9.D){const s=iso(...d,1);c.beginPath();c.ellipse(s[0],s[1],5,3,0,0,7);c.fill();c.stroke()}}
function arrowAt(c,x,y0){const y=y0+Math.sin(ph*5)*4;poly(c,[[x-13,y-15],[x+13,y-15],[x,y+5]],'#1d1d1b');poly(c,[[x-9,y-13],[x+9,y-13],[x,y+1]],'#ffcc00')}
