/* ---------- the twins ----------
   A younger sister and brother, Ida and Max, born when school begins. Their story runs beside the others, at most one episode in three days of the
   game; who starts further on meets them there. State: G.zwi {ch: episodes done, d: day of the last one, f: what was said}. */
const ZWIAB=['kind','kind','kind','teen','student','karriere','liebe','gross'];
const zwiNext=()=>{if(G.stage=='baby')return 0;const now=ORDER.indexOf(G.stage),z=G.zwi,n=z?z.ch:ZWIAB.findIndex(s=>ORDER.indexOf(s)>=now);return n>=0&&n<ZWIAB.length&&now>=ORDER.indexOf(ZWIAB[n])&&(z?G.d>z.d+2:n||G.d>=G.since)?n+1:0};
const zwiReq=()=>{const n=zwiNext(),[s,en]=satz(n==1?'zwi_ruf':G.stage=='kind'||G.stage=='teen'?'zwi_zu':'zwi_da');return {k:'zwi',at:'home',who:G.stage=='kind'||G.stage=='teen'?'papa':'',de:s,en}};
async function zwiFolge(){const n=zwiNext();if(!n){G.req=null;return planSoon()}const S=structuredClone(G.zwi||{ch:0,d:0,f:{}});if(await kapitel(FOLGE['zwi'+n],`${n} / ${ZWIAB.length}`,S,()=>{G.zwi={...S,ch:n,d:G.d}})){if(G.req?.k=='zwi')G.req=null;if(n==1)for(const k of ['Bruder','Schwester','Geschwister','Zwilling'])met(k);useStreet();useMap(MAPS[G.stage]);bake();hud()}planSoon()}
/* On the street they run about between home and the next house. */
function zwiNpc(){return !G.zwi||G.stage=='baby'?[]:['ida','max'].map((k,i)=>({L:{...lookOf(k),s:{kind:.5,teen:.72,student:.9}[G.stage]||.97},x:3+i*2,y:6.9+i*.7,v:i?.55:-.45,a:1.4,b:11,ph:i*2}))}
