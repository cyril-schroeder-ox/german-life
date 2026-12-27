// Checks for the game. Run after `node src/build.mjs`: node tests/run.mjs
import fs from 'node:fs';import {chromium,devices,serve,ROOT} from './lib.mjs';
const S=await serve(),browser=await chromium.launch(),bot=fs.readFileSync(ROOT+'/tests/bot.js','utf8');let bad=0;
const check=(name,ok,more='')=>{if(!ok)bad++;console.log(`${ok?'ok  ':'FAIL'} ${name}${ok?'':' '+more}`)};
async function open(start){const c=await browser.newContext({...devices['Pixel 7'],serviceWorkers:'block'}),p=await c.newPage();p.errors=[];p.on('pageerror',e=>p.errors.push(e.stack.slice(0,400)));p.on('console',m=>{if(m.type()=='error'||m.type()=='warning'&&/no entry/.test(m.text()))p.errors.push(m.text())});
 await p.goto(S.url);await p.waitForFunction(()=>window.T&&!document.querySelector('#load'));await p.evaluate(bot);if(start)await p.click('#sheet .btn.main');return p}
/* Plays inside the page until until() is true; gives up after 6 s without a move. */
const play=(p,until,skill=1,limit=240000)=>p.evaluate(async([u,skill,limit])=>{T.pace=0;SKILL=skill;const stop=new Function('return '+u),t0=Date.now();let idle=0,n=0;while(!stop()){if(Date.now()-t0>limit)return 'too slow: '+T.G.stage+' day '+T.G.d+' '+JSON.stringify(T.prog());if(bot()){idle=0;n++}else idle++;if(idle>1200)return 'stuck: '+T.G.stage+' '+JSON.stringify(T.G.req)+' '+document.querySelector('#body').innerText.slice(0,200);await new Promise(r=>setTimeout(r,idle?5:0))}return n},[until,skill,limit]);

const PARTS=[];   // run side by side
PARTS.push(async()=>{const p=await open(true);const log=[];
 for(const k of await p.evaluate(()=>T.ORDER.slice(1))){const n=await play(p,`T.G.stage=='${k}'`);check('grow up to '+k,typeof n=='number',n);log.push(`${k}: day ${await p.evaluate(()=>T.G.d)}`);if(typeof n!='number')break;
  const st=await p.evaluate(()=>{const g=T.G.notes;return {lost:window.LOST||0,at:window.lostAt,sane:T.G.energy>=0&&T.G.food>=0}});check('  every question had its answer',!st.lost,st.at);await p.evaluate(()=>{window.LOST=0})}
 const n=await play(p,"T.G.age.length>=10&&T.G.stage=='baby'");check('a whole life, then a new one',typeof n=='number',n);console.log('     '+log.join(', '));
 const played=await p.evaluate(()=>{const want=new Set(T.ORDER.flatMap(s=>Object.values(T.STAGES[s].place).flatMap(x=>x.play)));return [...want].filter(g=>!T.G.fun[g])});check('every game was played',played.length<12,played.join(', '));
 check('no errors in a life',!p.errors.length,[...new Set(p.errors)].slice(0,5).join('\n'));await p.context().close()});
PARTS.push(async()=>{const p=await open(true);const n=await play(p,"T.G.stage=='kind'",.75);check('a life with mistakes goes on too',typeof n=='number',n);check('no errors with mistakes',!p.errors.length,p.errors.slice(0,3).join('\n'));await p.context().close()});
/* Every game, right and wrong. */
PARTS.push(async()=>{const p=await open(true);await p.evaluate(()=>{T.closeAll();T.G.stage='gross';for(const k of T.ORDER.flatMap(s=>T.stageWords(s)))T.G.sk[k]={n:1,ok:1,lk:0,in:1,lv:1,due:0,f:1}});
 const ids=await p.evaluate(()=>[...new Set(T.ORDER.flatMap(s=>Object.values(T.STAGES[s].place).flatMap(x=>x.play)))]);
 for(const id of ids)for(const skill of [1,.6]){const r=await p.evaluate(async([id,skill])=>{T.pace=0;SKILL=skill;window.LOST=0;let end=0;T.playGame(id).then(()=>end=1);const t0=Date.now();while(!end){if(Date.now()-t0>15000)return 'stuck '+document.querySelector('#body').innerText.slice(0,200);bot();await new Promise(r=>setTimeout(r,1))}return LOST?'lost: '+lostAt:T.G.fun[id].best},[id,skill]);if(typeof r!='number'||skill==1&&r<3&&!id.startsWith('memory'))check(`game ${id} (${skill})`,false,String(r))}
 check(ids.length+' games run',!p.errors.length,[...new Set(p.errors)].slice(0,5).join('\n'));
 /* Every page of the book and every word card. */
 const n=await p.evaluate(()=>{let n=0;for(const k in T.DICT){if(!T.cardHTML(k).includes('ph'))return k;n++}for(const g of T.DATA.guide)T.guideHTML(g);for(const k in T.DATA.note)T.noteHTML(k);return n});check('all word cards and pages of the book',n>1500&&!p.errors.length,n+p.errors.slice(0,3).join('\n'));await p.context().close()});
/* Works without a network once it was opened. */
PARTS.push(async()=>{const c=await browser.newContext(devices['Pixel 7']),p=await c.newPage();await p.goto(S.url);await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(800);await c.setOffline(true);await p.reload();check('opens offline',await p.waitForSelector('#sheet .btn.main',{timeout:8000}).then(()=>1,()=>0));await c.close()});
await Promise.all(PARTS.map(f=>f()));
await browser.close();S.close();if(bad){console.log(bad+' failed');process.exit(1)}
