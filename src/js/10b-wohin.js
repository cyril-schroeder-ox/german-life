/* ---------- where to go ----------
   Whoever has been out and about for two minutes on the same request without getting anywhere sees a dotted line to it. Time with a page or a scene
   open, or with the app in the background, does not count. */
const STUCK=120,since9={r:null,t:0};
function lost9(dt){if(G.req!=since9.r){since9.r=G.req;since9.t=0}if(G.req&&!paused)since9.t+=dt}
const leads=()=>{const r=G.req;return !!r&&!paused&&r==since9.r&&since9.t>=STUCK&&(MAP==HOME?!!r.w:!!MAP.door[r.at])};
let spur9={};
function spurZu(c,x,y,end){const id=[G.stage,x,y,Math.round(G.x),Math.round(G.y)].join();if(spur9.id!=id)spur9={id,L:route(x,y)};let [a,b]=[G.x,G.y],left=.6;c.fillStyle='#ffcc00';c.strokeStyle='#1d1d1b';c.lineWidth=1.5;const go=1-ph*1.4%1;
 for(const [p,q] of [...spur9.L,...(end?[end]:[])]){const l=Math.hypot(p-a,q-b);for(let d=left+(1-go)*.6-.6;d<l;d+=.6)if(d>=0){const s=iso(a+(p-a)*d/l,b+(q-b)*d/l,1);c.beginPath();c.ellipse(s[0],s[1],5,3,0,0,7);c.fill();c.stroke()}left=((left-l)%.6+.6)%.6;a=p;b=q}}
function arrowAt(c,x,y0){const y=y0+Math.sin(ph*5)*4;poly(c,[[x-13,y-15],[x+13,y-15],[x,y+5]],'#1d1d1b');poly(c,[[x-9,y-13],[x+9,y-13],[x,y+1]],'#ffcc00')}
