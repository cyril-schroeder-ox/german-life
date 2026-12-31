// Lists every German text the game offers to read aloud: node src/audio/strings.mjs > /tmp/strings.json
// All words, their plurals and examples come from the data; what the games put together is collected by playing each game many times.
import fs from 'node:fs';import {chromium,serve,ROOT} from '../../tests/lib.mjs';
const S=await serve(),browser=await chromium.launch(),bot=fs.readFileSync(ROOT+'/tests/bot.js','utf8'),all=new Set,PAGES=4,ROUNDS=+process.argv[2]||12;
const add=L=>{for(const s of L)all.add(s)};
await Promise.all([...Array(PAGES).keys()].map(async w=>{const c=await browser.newContext({viewport:{width:400,height:800},serviceWorkers:'block'});
 await c.addInitScript(n=>{let s=n*7919+13;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}},w);
 const p=await c.newPage();await p.goto(S.url);await p.waitForFunction(()=>window.T&&!document.querySelector('#load'));await p.evaluate(bot);
 if(!w)add(await p.evaluate(()=>{const L=[];for(const k in T.DICT){const e=T.DICT[k];L.push((e.g?e.g+' ':e.ref?'sich ':'')+k);if(e.ex)L.push(e.ex[0])}for(const U of Object.values(T.DATA.klein))for(const u of U)L.push(u[1]);for(const s of Object.values(T.DATA.song))for(const l of s.lines)L.push(l[0]);for(const k in T.DATA.note)L.push(...[...T.noteHTML(k).matchAll(/data-say="([^"]+)"/g)].map(m=>new DOMParser().parseFromString(m[1],'text/html').body.textContent));
  /* Orders in a shop are put together from pieces. */
  for(const S of Object.values(T.DATA.shop))for(const i of S.items)for(const n of [1,2,3])if(n==1||i.pl!='-')for(const u of ['','und '])L.push(u+T.count(i,n));
  L.push(...T.streetSays(),...T.moreSays(),...T.toySays(),...T.regionSays());
  return [...L.map(T.spoken),...T.pieces('Ich hätte gern zwei Eier, bitte.')]}));
 add(await p.evaluate(async([w,PAGES,ROUNDS])=>{const got=new Set;window.HEARD=s=>{for(const x of T.pieces(T.spoken(s)))got.add(x)};new MutationObserver(M=>{for(const m of M)for(const n of m.addedNodes)if(n.querySelectorAll)for(const e of [n,...n.querySelectorAll('[data-say]')])if(e.dataset?.say)for(const x of T.pieces(T.spoken(e.dataset.say)))got.add(x)}).observe(document.body,{childList:true,subtree:true});
  T.closeAll();T.pace=0;SKILL=1;const ids=[...Object.keys(T.baby),...T.GAMES()].filter((x,i)=>i%PAGES==w);
  for(let r=0;r<ROUNDS;r++){T.G.stage=r%3?'gross':'teen';for(const k of T.ORDER.flatMap(s=>T.stageWords(s)))T.G.sk[k]={n:r%2,ok:r%2,lk:0,in:1,lv:r%2,due:0,f:1};
   for(const id of ids){let end=0;const t0=Date.now();(T.baby[id]?T.baby[id]():T.playGame(id)).then(()=>end=1);while(!end&&Date.now()-t0<8000){if(!bot())await new Promise(r=>setTimeout(r,1));else await 0}if(!end){document.querySelector('#leave').click();await new Promise(r=>setTimeout(r,20))}}}
  /* And one life each, for what is said on the way. */
  T.closeAll();const end=Date.now()+4e4;let n=0;while(T.G.age.length<10&&Date.now()<end){if(bot())n++;else await new Promise(r=>setTimeout(r,2));if(n%50==0)await new Promise(r=>setTimeout(r))}
  return [...got]},[w,PAGES,ROUNDS]));await c.close()}));
await browser.close();S.close();
const L=[...all].filter(s=>s&&!s.startsWith('Ich hätte gern ')).sort();console.log(JSON.stringify(L));console.error(L.length+' texts, '+L.join('').length+' characters');
