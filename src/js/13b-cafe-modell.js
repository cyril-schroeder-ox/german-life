/* A café over many weeks, without any text: both games use this file unchanged. rnd is a function like Math.random.
   State: {geld, ruf, ort, preis, karte: [item ids], lager: {id: portions}, team: [ids], wo: weeks done, last: the report of the last week}. */
const CAFE=(()=>{
 /* price, cost, weight in warm and in cold weather, k: keeps until next week */
 const ITEMS={kaffee:{p:3,c:.8,h:.7,w:1.3,k:1},tee:{p:3,c:.5,h:.3,w:1.2,k:1},limo:{p:3,c:.9,h:1.6,w:.4,k:1},eis:{p:4,c:1.2,h:1.8,w:.15,k:1},kuchen:{p:4,c:1.4,h:.8,w:1.1},suppe:{p:6,c:1.9,h:.25,w:1.3},salat:{p:7,c:2.4,h:1.1,w:.35},brot:{p:5,c:1.7,h:.9,w:.9},waffel:{p:5,c:1.4,h:.6,w:1.2}};
 /* seats: guests at most, rent per week, money: how much a high price puts guests off */
 const ORTE={uni:{seats:110,rent:240,money:1.4},markt:{seats:130,rent:380,money:.9},park:{seats:80,rent:160,money:1}};
 const WX={heiss:1,warm:.7,regen:.25,kalt:0},EV={normal:1,fest:1.45,ferien:.7,baustelle:.65,messe:1.25};
 const neu=()=>({geld:3000,ruf:50,ort:'park',preis:1,karte:[],lager:{},team:[],wo:0,last:null});
 const guests=(S,wx,ev)=>{const o=ORTE[S.ort],p=1-(S.preis-1)*.16*o.money-(S.preis<1?.02:0);return Math.round(o.seats*clampC(.42+S.ruf/150,.4,1.05)*EV[ev]*p*(ev=='fest'&&wx=='regen'?.8:1))};
 const clampC=(v,a,b)=>Math.min(b,Math.max(a,v));
 /* What guests will want of each thing on the menu: 2.4 things a guest. */
 const wants=(S,wx,ev)=>{const f=WX[wx],W=S.karte.map(i=>ITEMS[i].w+(ITEMS[i].h-ITEMS[i].w)*f),sum=W.reduce((a,b)=>a+b,0)||1,n=guests(S,wx,ev)*2.4;return Object.fromEntries(S.karte.map((i,j)=>[i,Math.round(n*Math.min(.45,W[j]/sum))]))};
 const price=(S,i)=>Math.round(ITEMS[i].p*[.85,1,1.25][S.preis]*2)/2;
 /* One week: order is {id: portions}. Returns the report and changes S. */
 function week(S,order,wx,ev,rnd=Math.random){const w=wants(S,wx,ev),R={wx,ev,guests:guests(S,wx,ev),sold:{},miss:{},waste:{},rev:0,buy:0,rent:ORTE[S.ort].rent,pay:S.team.length*170,extra:S.extra||0};
  for(const i of S.karte){const have=(S.lager[i]||0)+(order[i]||0),want=Math.round(w[i]*(.92+rnd()*.16)),sold=Math.min(have,want);R.sold[i]=sold;R.miss[i]=want-sold;R.rev+=sold*price(S,i);R.buy+=(order[i]||0)*ITEMS[i].c;const rest=have-sold;S.lager[i]=ITEMS[i].k?rest:0;R.waste[i]=ITEMS[i].k?0:rest}
  R.rev=Math.round(R.rev);R.buy=Math.round(R.buy);R.gain=R.rev-R.buy-R.rent-R.pay-R.extra;S.extra=0;
  const all=Object.values(w).reduce((a,b)=>a+b,0)||1,miss=Object.values(R.miss).reduce((a,b)=>a+b,0)/all;R.slow=R.guests>50+S.team.length*45;
  /* What people will write about: the thing most missed, waiting, prices, or praise. */
  R.why=[];const top=Object.entries(R.miss).sort((a,b)=>b[1]-a[1])[0];if(top&&top[1]>5)R.why.push(['fehlt',top[0]]);if(R.slow)R.why.push(['langsam']);if(S.preis>1&&ORTE[S.ort].money>1)R.why.push(['teuer']);const best=Object.entries(R.sold).filter(x=>x[0]!=top?.[0]&&x[1]).sort((a,b)=>b[1]-a[1])[0];if(best&&R.why.length<3)R.why.push(['gut',best[0]]);
  S.ruf=Math.round(clampC(S.ruf+(miss<.08?7:miss<.2?3:-5)-(R.slow?4:0)-(S.preis>1&&ORTE[S.ort].money>1?3:0),5,100));S.geld=Math.round(S.geld+R.gain);S.wo++;S.last=R;return R}
 return {ITEMS,ORTE,WX,EV,neu,guests,wants,price,week}})();
