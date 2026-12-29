/* ---------- where to go ----------
   Until something was done once, a dotted line leads to it. In the family home an arrow stands over it every time, because what is said there does not
   always name the thing. G.went: what was found already. */
const wentKey=r=>(G.stage=='baby'?'baby':G.stage+'.'+(r.at||''))+'.'+r.k;
const leads=()=>{const r=G.req;return !!r&&!paused&&(MAP==HOME?r.kind=='go':!!MAP.door[r.at])&&!G.went[wentKey(r)]};
const found=k=>{const r=G.req;if(r&&r.kind!='show'&&r.kind!='find'&&(r.k==k||r.at==k))G.went[wentKey(r)]=1};
let spur9={};
function spurZu(c,x,y,end){const id=[G.stage,x,y,Math.round(G.x),Math.round(G.y)].join();if(spur9.id!=id)spur9={id,L:route(x,y)};let [a,b]=[G.x,G.y],left=.6;c.fillStyle='#ffcc00';c.strokeStyle='#1d1d1b';c.lineWidth=1.5;const go=1-ph*1.4%1;
 for(const [p,q] of [...spur9.L,...(end?[end]:[])]){const l=Math.hypot(p-a,q-b);for(let d=left+(1-go)*.6-.6;d<l;d+=.6)if(d>=0){const s=iso(a+(p-a)*d/l,b+(q-b)*d/l,1);c.beginPath();c.ellipse(s[0],s[1],5,3,0,0,7);c.fill();c.stroke()}left=((left-l)%.6+.6)%.6;a=p;b=q}}
function arrowAt(c,x,y0){const y=y0+Math.sin(ph*5)*4;poly(c,[[x-13,y-15],[x+13,y-15],[x,y+5]],'#1d1d1b');poly(c,[[x-9,y-13],[x+9,y-13],[x,y+1]],'#ffcc00')}
