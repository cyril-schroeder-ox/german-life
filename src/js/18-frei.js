
/* ---------- hands-free practice ----------
   Learning by repetition with the phone locked or out of reach: a question, time to think, the answer. Nothing is graded, and what is due for
   revision plays no part. New words and those met not long ago, topics in focus first; a new one is presented before it is asked, and each
   one is asked four times with growing gaps. G.fh: how often a word went through all four.
   e: “How would you say: X”, then the German. d: “What does X mean, as in: a sentence with X”, then the English.
   Once the player knows its words, the question is asked in German. Everything is a recording: the English ones carry E: before the text.
   Adapted from 人生; both games keep the same rules. */
const ENQ={how:'How would you say:',what:'What does',as:'mean, as in:',mean:'mean?'},DEQ={how:W('Wie sagt man:'),end:W('auf Deutsch?'),what:W('Was bedeutet:'),as:W('wie in:')};
const enPart=s=>s.replace(/["“”]/g,'').replace(/’/g,"'").replace(/\bsb\.?(?!\w)/g,'somebody').replace(/\bsth\.?(?!\w)/g,'something').replace(/\s+/g,' ').replace(/\s([,.;!?])/g,'$1').replace(/^[\s,;:]+|[\s,;:]+$/g,'');
/* Two meanings at most; what stands in brackets only where another word would have the same question. */
const enShort=k=>{const a=mean(k).replace(/\([^()]*\)/g,'').split('; ').map(enPart).filter(Boolean).slice(0,2);if(a[1]&&a.join().length>50)a.pop();return a.join(', ')};
const ENTWIN=new Map();for(const k of LEARN)ENTWIN.set(enShort(k),(ENTWIN.get(enShort(k))||0)+1);
const enMean=k=>{const s=enShort(k);return s&&ENTWIN.get(s)<2?s:enPart(mean(k).split('; ').slice(0,2).join(', ').replace(/[()]/g,', ').replace(/(, )+/g,', '))};
const freiSays=()=>[...Object.values(ENQ),...[...LEARN].map(enMean),...WD.map(w=>enPart(w.L[1]))].map(s=>'E:'+s);
/* One endless stream: the clips go through an AudioContext into a single playing <audio>, silence included, so a locked phone never has to start anything new. */
const FA={ac:null,dst:null,el:null,wake:null};
function faOpen(){try{if(!FA.ac){FA.ac=new AudioContext();FA.dst=FA.ac.createMediaStreamDestination();FA.el=new Audio();FA.el.srcObject=FA.dst.stream}FA.ac.resume().catch(()=>{});FA.el.play().catch(()=>{})}catch(e){}}
const faPlay=b=>new Promise(res=>{const n=FA.ac.createBufferSource();n.buffer=b;n.connect(FA.dst);let d=0;const end=()=>{if(!d){d=1;n.onended=null;clearTimeout(h);res()}},h=setTimeout(end,b.duration*1000+3000);n.onended=end;FA.wake=()=>{try{n.stop()}catch(e){}end()};n.start()});
const faNap=ms=>FA.ac?faPlay(FA.ac.createBuffer(1,Math.max(1,FA.ac.sampleRate*ms*Math.min(1,PACE)/1000|0),FA.ac.sampleRate)):new Promise(r=>setTimeout(r,ms));
/* Slower or faster at the same pitch: short windows laid over each other where they match best. */
function faStretch(buf,r){if(Math.abs(r-1)<.02)return buf;const sr=buf.sampleRate,N=Math.round(sr*.04)&~1,Hs=N/2,tol=Math.round(sr*.008),x=buf.getChannelData(0),L=x.length,w=new Float32Array(N);for(let i=0;i<N;i++)w[i]=.5-.5*Math.cos(2*Math.PI*i/N);
 const cap1=Math.ceil(L/r)+2*N,y=new Float32Array(cap1),ws=new Float32Array(cap1);let prev=0,end=0;
 for(let k=0;;k++){const so=k*Hs,ideal=Math.round(so*r);if(ideal+N>L||so+N>cap1)break;let best=ideal;if(k&&prev+Hs+N<=L){let bc=-Infinity;for(let d=-tol;d<=tol;d+=2){const p=ideal+d;if(p<0||p+N>L)continue;let c=0;for(let i=0;i<N;i+=4)c+=x[p+i]*x[prev+Hs+i];if(c>bc){bc=c;best=p}}}
  for(let i=0;i<N;i++){y[so+i]+=x[best+i]*w[i];ws[so+i]+=w[i]}prev=best;end=so+N}
 if(!end)return buf;const out=FA.ac.createBuffer(1,end,sr);for(let i=0;i<end;i++)if(ws[i]>.05)y[i]/=ws[i];out.copyToChannel(y.subarray(0,end),0);return out}
async function faSay(s,l){const en=l=='en';if(!en)s=spoken(s);const b=await clip(en?'E:'+s:s);if(b&&FA.ac)try{return await faPlay(faStretch(await FA.ac.decodeAudioData(await b.arrayBuffer()),en?1:G.speed))}catch(e){}
 return new Promise(res=>{let d=0;const end=()=>{if(!d){d=1;clearTimeout(h);res()}},h=setTimeout(end,1500+s.length*120);FA.wake=()=>{try{speechSynthesis.cancel()}catch(e){}end()};try{const u=new SpeechSynthesisUtterance(s),v=speechSynthesis.getVoices().find(v=>(en?/^en/i:/^de/i).test(v.lang));u.lang=en?'en-GB':'de-DE';if(v)u.voice=v;u.rate=en?1:G.speed;u.onend=u.onerror=end;speechSynthesis.speak(u)}catch(e){}})}

let FREI=null;
const freiKey=w=>typeof w=='string'?w:w.k,freiNew=w=>typeof w=='string'&&unmet(w);
function freiPool(){const C=G.fh??={},sort=(L,lv)=>L.map(w=>[(C[freiKey(w)]||0)*2+lv(w)+Math.random()-(typeof w=='string'&&inFocus(w)?20:0),w]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]),
  far=new Map(ORDER.slice(0,ORDER.indexOf(G.stage)+1).flatMap((s,i,A)=>stageWords(s).filter(k=>LEARN.has(k)&&unmet(k)).map(k=>[k,A.length-i]))),neu=sort([...far.keys()],k=>far.get(k)),alt=sort([...recallable().filter(k=>LEARN.has(k)&&!unmet(k)),...wdMet()],w=>typeof w=='string'?G.sk[w]?.lv||0:wd(w).lv||0),out=[];
 for(let i=0;i<Math.max(neu.length,alt.length);i++)out.push(...[alt[i],neu[i]].filter(Boolean));return out}
const GAPS=[2,3,6,12];
const freiKnown=(...L)=>L.every(s=>parseDe(s).every(x=>!x.word||(LEARN.has(x.w)?(G.sk[x.w]?.ok||0)>2||(G.sk[x.w]?.lv||0)>1:seen(x.w))));
/* w: a word, or an expression from DATA.wendung. Time to think: longer for longer answers, and with slower speech. */
function freiItem(w,neu){const word=typeof w=='string',e=G.frei!='d',say=word?wordTxt(w):w.k,en=word?enMean(w):enPart(w.L[1]),c=word?DICT[w].ex:null,slow=clamp(G.speed/.85,.6,1.3);
 if(neu)return {w,word,neu,e,en,say,c,q:[[say,'de'],[en,'en'],[c[0],'de'],[say,'de']],a:[],wait:600};
 if(e){const dq=freiKnown(DEQ.how,DEQ.end);return {w,word,e,en,say,dq,q:dq?[[DEQ.how,'de'],[en,'en'],[DEQ.end,'de']]:[[ENQ.how,'en'],[en,'en']],a:[[say,'de']],wait:Math.min(10000,2000+say.length*170)/slow}}
 const dq=freiKnown(DEQ.what,DEQ.as);return {w,word,e,en,say,c,dq,q:[dq?[DEQ.what,'de']:[ENQ.what,'en'],[say,'de'],...(c?[dq?[DEQ.as,'de']:[ENQ.as,'en'],[c[0],'de']]:dq?[]:[[ENQ.mean,'en']])],a:[[en,'en']],wait:Math.min(9000,1500+en.split(' ').length*350+(c?c[0].length*30:0))/slow}}
/* What is due again, else one more, eight at most on the way; with too few words the one that comes up soonest. */
function freiNext(){const H=FREI,by=(a,b)=>a.at-b.at;H.step++;let x=H.act.filter(x=>x.at<=H.step).sort(by)[0];
 if(!x&&H.act.length<8){if(!H.pool.length){const L=freiPool().filter(w=>!H.act.some(x=>freiKey(x.w)==freiKey(w))),f=L.filter(w=>!H.done.has(freiKey(w)));if(!f.length)H.done.clear();H.pool=f.length?f:L}const w=H.pool.shift();if(w){H.done.add(freiKey(w));H.act.push(x={w,n:freiNew(w)?0:1,at:0})}}
 x??=H.act.filter(x=>x!=H.last).sort(by)[0]||H.act[0];if(!x)return null;H.last=x;const neu=!x.n;x.at=H.step+GAPS[x.n];if(x.n++>3){H.act=H.act.filter(y=>y!=x);const k=freiKey(x.w);G.fh[k]=(G.fh[k]||0)+1;save()}return freiItem(x.w,neu)}
async function freiLoop(){const H=FREI,tok=++H.tok,live=()=>FREI==H&&H.on&&H.tok==tok;while(live()){const it=H.it=H.redo&&H.it||freiNext();H.redo=false;if(!it)return freiStop();H.jump=false;H.ph='q';freiDraw();
  for(const [s,l] of it.q){if(H.jump)break;await faSay(s,l);if(!live())return;if(!H.jump)await faNap(200)}if(!H.jump)await faNap(it.wait);if(!live())return;
  if(!it.neu)H.jump=false;H.ph='a';freiDraw();for(const [s,l] of it.a){await faSay(s,l);if(!live())return;if(H.jump)break}if(!H.jump)await faNap(1300);if(!live())return}}
async function freiLock(){try{FREI.lock=await navigator.wakeLock?.request('screen')}catch(e){}}
function freiPlay(){hush();faOpen();FREI.on=true;freiLock();freiLoop()}
function freiStop(){const H=FREI;if(!H)return;H.on=false;H.tok++;H.redo=true;FA.wake?.();try{FA.el?.pause()}catch(e){}H.lock?.release?.().catch(()=>{});H.lock=null;freiDraw()}
/* Playing: skip the wait, then the word. Paused: turn the card over. */
function freiSkip(){const H=FREI;if(H.on){H.jump=true;return FA.wake?.()}if(H.ph=='q'&&!H.it?.neu)H.ph='a';else{H.it=freiNext();H.ph='q'}freiDraw()}
async function freiAgain(){const H=FREI,it=H.it;if(!it)return;if(H.on&&H.ph=='q'){H.redo=true;H.tok++;FA.wake?.();return freiLoop()}faOpen();const on=H.on,ph=H.ph;if(on)freiStop();for(const [s,l] of ph=='a'&&!it.neu?it.a:it.q)await faSay(s,l);if(on&&FREI==H){H.redo=false;freiPlay()}}
function freiDraw(){const H=FREI,b=$('frei');if(!H||!b)return;const it=H.it,a=H.ph=='a';if(it){const de1=`<h2 class="de" lang="de">${it.word?wordHTML(it.w):qde(it.say)}</h2>`,en1=`<h2>${esc(it.en)}</h2>`,de2=it.c?`<p>${qde(it.c[0])}</p>`:'',ask1=(d,e)=>`<p class="mute">${it.dq?qde(d):e}</p>`;
  b.innerHTML=it.neu?`<p class="mute">${t('New word')}</p>${de1}<h2>${esc(it.en)}</h2>${de2}`:(it.e?ask1(DEQ.how.slice(0,-1),'How would you say')+en1:ask1(DEQ.what.slice(0,-1),'What does this mean')+de1+de2)+`<div class="fa">${a?it.e?de1:en1:H.on?'<i></i>':''}</div>`}
 $('fplay').innerHTML=svg(H.on?'<path d="M7 5h4v14H7zM13 5h4v14h-4z"/>':'<path d="M7 4l13 8-13 8z"/>');$('fplay').setAttribute('aria-label',t(H.on?'Pause':'Play'));
 try{const s=navigator.mediaSession;if(s){s.playbackState=H.on?'playing':'paused';s.setActionHandler('play',()=>FREI&&!FREI.on&&freiPlay());s.setActionHandler('pause',()=>FREI?.on&&freiStop());s.setActionHandler('nexttrack',()=>FREI&&freiSkip());s.setActionHandler('previoustrack',()=>FREI&&freiAgain());if(it&&window.MediaMetadata)s.metadata=new MediaMetadata({title:it.e&&!a&&!it.neu?it.en:it.say,artist:'Lebenslauf'})}}catch(e){}}
function openFrei(){hush();const H=FREI={on:false,tok:0,pool:[],done:new Set(),act:[],step:0,it:null,ph:'q',redo:true};H.it=freiNext();
 sheet(`<div class="frei"><div class="tabs two" id="fdir"><button data-d="e" aria-pressed="${G.frei!='d'}">EN → DE</button><button data-d="d" aria-pressed="${G.frei=='d'}">DE → EN</button></div><div id="frei"></div><div class="fbar"><button class="ic" id="fagain" aria-label="${t('Once more')}">${svg('<path d="M5 12a7 7 0 1 0 2.200-5.100M5 4v4h4" class="s"/>')}</button><button id="fplay"></button><button class="ic" id="fnext" aria-label="${t('Next')}">${svg('<path d="M5 5l9 7-9 7zM16 5h3v14h-3z"/>')}</button></div>${dialHTML()}</div>`,'tall').then(()=>{if(FREI==H){freiStop();FREI=null}});freiDraw();
 $('fplay').onclick=()=>FREI.on?freiStop():freiPlay();$('fnext').onclick=freiSkip;$('fagain').onclick=freiAgain;
 $('fdir').onclick=e=>{const d=e.target.closest('[data-d]')?.dataset.d;if(!d||d==(G.frei||'e'))return;G.frei=d;save();for(const b of $('fdir').children)b.setAttribute('aria-pressed',b.dataset.d==d);const w=H.it?.w,on=H.on;if(on)freiStop();H.it=w?freiItem(w,H.it.neu):freiNext();H.ph='q';H.redo=true;freiDraw();if(on)freiPlay()}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='visible'&&FREI?.on)freiLock()});
