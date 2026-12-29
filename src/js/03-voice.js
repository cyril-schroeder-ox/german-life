/* ---------- speech: recorded clips, else the German voice of the device ---------- */
/* The recordings live in the repository german-life-audio, served next to this one (in the Claude artifact: beside the page): index.json {packs:[{f,n}],c:{hash of the text:[pack,offset,length]}}
   and packs of Opus clips. All of them are downloaded, so that the game speaks without a network; what is missing is fetched on the next opening or
   as soon as there is a network again. Only the data saver of the phone holds this back: then a pack is loaded when it is needed. */
const VOICE={log:new Map,asked:0,base:window.claude?'audio/':'../german-life-audio/audio/',idx:null,packs:{},el:null,turn:0,have:0,busy:false},ACACHE='lebenslauf-audio';
const spoken=s=>named(s).replace(/\{[^}]*\}/g,'').replace(/\s+/g,' ').trim();
/* What is ordered in a shop has too many combinations to record: it is put together from its parts. */
const pieces=s=>{const g=s.match(/^Das macht (\d+),(\d\d) Euro\.$/);if(g)return [`Das macht ${numDe(+g[1],false)} Euro${+g[2]?' '+numDe(+g[2]):''}.`];const k=s.match(/^(.+:) (Kaffee|Tee|Limonade|Eis|Kuchen|Suppe|Salat|belegte Brötchen|Waffeln)$/);if(k)return k.slice(1);const z=s.match(/^(Es ist zwischen .+) (und .+)\.$/);if(z)return z.slice(1);const e=s.match(/^(.+?[.!?]) (\S+ Euro), bitte\.$/)||s.match(/^(Na gut, ich gehe runter auf) (\S+ Euro)\.$/)||s.match(/^(Treffen wir uns in der Mitte:) (\S+ Euro)!$/);if(e)return [e[1],e[2][0].toLowerCase()+e[2].slice(1),...(s.endsWith('bitte.')?['bitte']:[])];
 const m=s.match(/^(?:(Guten Tag!|Hallo!|Moin!) )?(Ich hätte gern|Ich nehme|Für mich) (.+?)(, bitte)?\.$/);return m&&(m[4]||!m[1]&&m[2]=='Ich hätte gern')?[...(m[1]?[m[1]]:[]),m[2],...m[3].split(/, (?!aber)| (?=und )/),...(m[4]?['bitte']:[])]:[s]};
const acache=()=>window.caches?caches.open(ACACHE).catch(()=>null):null;
async function voiceLoad(){if(VOICE.busy||VOICE.idx&&VOICE.have==VOICE.idx.packs.length||!document.createElement('audio').canPlayType('audio/webm; codecs=opus'))return;VOICE.busy=true;try{const c=await acache();
  try{const r=await fetch(VOICE.base+'index.json',{cache:'no-cache'});if(r.ok){const x=await r.clone().json();if(x.packs){VOICE.idx=x;if(c)await c.put('index.json',r)}}}catch(e){}
  if(!VOICE.idx){const r=c&&await c.match('index.json');if(!r)return;VOICE.idx=await r.json()}
  if(!c)return;const P=VOICE.idx.packs,save=navigator.connection?.saveData;navigator.storage?.persist?.().catch(()=>{});let n=0;
  for(const p of P){if((await c.match(p.f))||!save&&(await voicePack(p.f))&&(await c.match(p.f)))n++;VOICE.have=n}
  if(n==P.length)for(const k of await c.keys())if(!k.url.endsWith('/index.json')&&!P.some(p=>k.url.endsWith('/'+p.f)))c.delete(k);
  /* A broken connection: a few more tries, half a minute apart. */if(n<P.length&&!save&&(VOICE.again=(VOICE.again||0)+1)<7)setTimeout(voiceLoad,3e4)}finally{VOICE.busy=false}}
addEventListener('online',()=>voiceLoad());document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible')voiceLoad()});
/* Shown in the book until everything is on the phone. */
const voiceLeft=()=>VOICE.idx&&VOICE.have<VOICE.idx.packs.length?t('Recordings: %1 of %2 on this device',VOICE.have,VOICE.idx.packs.length):'';
function voicePack(f){return VOICE.packs[f]||=(async()=>{try{const c=await acache();let r=c&&await c.match(f);if(!r){r=await fetch(VOICE.base+f);if(!r.ok)throw 0;if(c)await c.put(f,r.clone()).catch(()=>{})}return await r.blob()}catch(e){delete VOICE.packs[f];return null}})()}
async function clip(t){const e=VOICE.idx?.c[fnv(t).toString(16).padStart(8,'0')];if(!e)return null;const b=await voicePack(VOICE.idx.packs[e[0]].f);return b&&b.slice(e[1],e[1]+e[2],'audio/webm')}
const playClip=b=>new Promise((res,rej)=>{const a=VOICE.el||=new Audio(),u=URL.createObjectURL(b);a.src=u;a.preservesPitch=true;a.defaultPlaybackRate=a.playbackRate=VOICE.rate||1;a.onended=()=>{URL.revokeObjectURL(u);res()};a.onerror=rej;a.play().catch(rej)});
/* ♀ or ♂ in front of a line of a conversation asks for that voice. */
const hush=()=>{VOICE.turn++;VOICE.on=VOICE.soon=0;VOICE.last=null;try{VOICE.el?.pause();speechSynthesis.cancel()}catch(e){}};
/* VOICE.on while something is heard: a right answer stays that long. */
async function speak(s,slow=1){const turn=++VOICE.turn;VOICE.on=1;try{await speak1(s,slow,turn)}finally{if(turn==VOICE.turn)VOICE.on=0}}
async function speak1(s,slow,turn){VOICE.rate=G.speed*slow;s=spoken(VOICE.last=s);if(VOICE.log.size>200)VOICE.log.clear();VOICE.log.set(plainSaid(s),performance.now());try{VOICE.el?.pause();speechSynthesis.cancel()}catch(e){}
 let L=[await clip(s)];if(!L[0])L=await Promise.all(pieces(s).map(clip));if(turn!=VOICE.turn)return;
 if(!L.every(Boolean))return deviceSay(s);try{for(const b of L){if(turn!=VOICE.turn)return;await playClip(b)}}catch(e){if(e?.name!='AbortError'&&turn==VOICE.turn)deviceSay(s)}}
function deviceSay(s){s=s.replace(/^[♀♂]/,'');try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='de-DE';u.rate=VOICE.rate||1;const V=speechSynthesis.getVoices().filter(v=>/^de/i.test(v.lang)),v=V.find(v=>/de[-_]DE/i.test(v.lang)&&/natural|neural|google/i.test(v.name))||V.find(v=>/de[-_]DE/i.test(v.lang))||V[0];if(v)u.voice=v;return new Promise(res=>{u.onend=u.onerror=res;speechSynthesis.speak(u);setTimeout(()=>{if(!speechSynthesis.speaking&&!speechSynthesis.pending)res()},900);setTimeout(res,1500+s.length*120)})}catch(e){}}
