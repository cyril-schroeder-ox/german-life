/* ---------- notes from one player to another ----------
   NOTE (11d-note.js, the same file in all three games) turns a note into a code and back. It travels in a message as a link; the game of its language
   opens it. Notes stay on this phone. */
const GAMES3={de:['Lebenslauf','german-life','Deutsch'],es:['Chisme','mexican-spanish-stories','Español'],zh:['人生','mandarin-city','中文']};
const noteLink=c=>`https://cyril-schroeder-ox.github.io/${GAMES3[/note-(..)/.exec(c)[1]][1]}/#${c}`;
const noteText=(l,c)=>`💌 ${{de:'Für dich! Zum Öffnen antippen:',es:'¡Para ti! Tócalo para abrirlo:',zh:'给你的！点一下打开：'}[l]}\n${noteLink(c)}`;
/* Somebody else's German: words the dictionary knows can be tapped, the rest is plain text. */
const freeDe=s=>`<span class="de" lang="de">${parseDe(s.replace(/[{}]/g,'')).map(x=>x.w&&(x.w[0]=='#'||DICT[x.w])?`<span class="z" data-w="${esc(x.w)}" data-f="${esc(x.t)}">${esc(x.t)}</span>`:esc(x.t).replace(/\n/g,'<br>')).join('')}</span>`;
ARTS.letter=(c,W1,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#e98aa6');g.addColorStop(1,'#f8d3c4');c.fillStyle=g;c.fillRect(0,0,W1,H);for(let i=0;i<9;i++){c.globalAlpha=.35;txt(c,'♥',(i*97+30)%W1,(i*53+24)%H,18+i%3*8,'#fff')}c.globalAlpha=1;const s=Math.min(1,H/130);c.save();c.translate(W1/2,H/2);c.rotate(-.06);c.scale(s,s);rr(c,-64,-38,132,84,8,'rgba(0,0,0,.15)');rr(c,-66,-42,132,84,8,'#fffdf6');c.strokeStyle='#d9cfb8';c.lineWidth=2.5;c.beginPath();c.moveTo(-64,-38);c.lineTo(0,12);c.lineTo(64,-38);c.stroke();c.fillStyle='#d0342c';c.beginPath();c.arc(0,10,15,0,7);c.fill();txt(c,'♥',0,11,17,'#fff');c.restore()};
const NOTEKIND={n:['💌','A note'],g:['🧩','A missing word'],o:['🔀','Words to put in order'],q:['❓','A question']};
/* Plays one note; it can be opened again later. */
async function playNote(m){const x=m.x,why=`<div class="say"><p>${freeDe(x.t)}</p></div>`,head=x.f?`<h3 class="kap">${t('From %1',esc(x.f))}</h3>`:'';let end=0;art('letter');enOpen='';
 if(x.k=='g'){const [,a,r,b]=/^([^]*)\{(.+)\}([^]*)$/.exec(x.t),top=`${head}<div class="say"><p>${freeDe(a)}<span class="blank"></span>${freeDe(b)}</p></div>`,up=r[0]!=r[0].toLowerCase();let ok=await write(top,r,{why});if(ok===null)ok=await pick(top,r,three(r,Object.keys(DICT).filter(k=>k!=r&&!k.includes(' ')&&(k[0]!=k[0].toLowerCase())==up&&Math.abs(k.length-r.length)<4)),{html:plain,cls:'pics words',why});end=ok}
 else if(x.k=='o'){await sequence(head+`<div class="say"><p>${t('Put the words in order.')}</p></div>`,x.t.split(/\s+/),(x.m?`<div class="say me"><p>${freeDe(x.m)}</p></div>`:''));end=2}
 else if(x.k=='q')end=await pick(`${head}<div class="say"><p>${freeDe(x.t)}</p></div>`,x.a[0],x.a.slice(1),{html:plain,why:line(plain(x.a[0]),'sm')});
 m.d=m.d||dkey(0);if(parseDe(x.t).some(y=>y.w))dayMark();save();
 if(end!==2)await tellEnd(head+(x.k=='q'?'':why)+(x.m?`<div class="say me"><p>${freeDe(x.m)}</p></div>`:x.k=='q'?line(plain(x.a[0]),'sm'):''))}
const openNote=m=>scene(()=>playNote(m)).then(whole=>{if(whole)notesSheet();else planSoon()});
/* From a link or pasted text. What does not fit here says why. */
function takeNote(s){const r=NOTE.from(s);if(r.error||r.lang!='de')return r;const id=JSON.stringify(r.note);let m=G.mail.find(m=>JSON.stringify(m.x)==id);if(!m){m={x:r.note,on:dkey(0)};G.mail.unshift(m);G.mail.length=Math.min(G.mail.length,100);save()}return {m}}
const noteSays=r=>r.error=='none'?t('There is no note in this text.'):r.error=='broken'?t('This note did not arrive whole. Copy the message once more.'):r.error=='newer'?t('This note needs a newer version of the game.'):`${t('This note opens in %1.',GAMES3[r.lang][0])}`;
/* The address of the game may carry a note. True when one was there. */
let noteWait=null;
function noteHash(){let h=location.hash;if(!/note-/.test(h))return false;try{h=decodeURIComponent(h)}catch(e){}history.replaceState(history.state,'',location.pathname+location.search);noteWait=takeNote(h);return noteOpen()}
function noteOpen(){const r=noteWait;if(!r||!G.seenIntro)return false;noteWait=null;if(r.m){if($('scene').classList.contains('on'))toast(`💌 ${t('A new note is in the book')}`);else openNote(r.m)}else toast(noteSays(r));return true}
addEventListener('hashchange',noteHash);
const newMail=()=>G.mail.filter(m=>!m.d).length;
function notesSheet(msg=''){const p=sheet(`<h2>${t('Notes')}</h2><button class="btn main wide" id="nnew">${t('Write a note')}</button><div class="paste"><input id="nin" placeholder="${t('Paste a note here')}" aria-label="${t('Paste a note here')}" autocomplete="off"></div><p id="nmsg" class="mute" role="status">${msg}</p>${G.mail.map((m,i)=>`<button class="cr" data-m="${i}"><b>${NOTEKIND[m.x.k][0]} ${esc(m.x.f||t(NOTEKIND[m.x.k][1]))}</b><i>${m.d?esc(m.x.t.replace(/[{}]/g,'').slice(0,60)):t('New')}</i></button>`).join('')}`,'tall');
 $('nnew').onclick=writeNote;$('nin').oninput=e=>{const v=e.target.value.trim();if(!v)return;const r=takeNote(v);if(r.m)openNote(r.m);else if(r.error!='none'||v.length>12)$('nmsg').textContent=noteSays(r)};
 $('sheet').querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>openNote(G.mail[b.dataset.m]));return p}
/* Writing: who it is for decides the language, then the kind, then the text. */
function writeNote(){const D={l:G.pen.l||'es',k:'n',t:'',m:'',f:G.pen.f||'',gap:-1},sp=(a,k,cur)=>`<div class="tabs" data-set="${k}">${a.map(([v,n])=>`<button data-v="${v}" aria-pressed="${v==cur}">${n}</button>`).join('')}</div>`;
 const words=()=>D.l=='zh'&&!/\s/.test(D.t.trim())?[...D.t.trim()]:D.t.trim().split(/\s+/).filter(Boolean),bits=w=>/^([^\p{L}\p{N}]*)(.*?)([^\p{L}\p{N}]*)$/u.exec(w);
 const note=()=>{const s=D.t.replace(/[{}]/g,'').trim(),W1=words();let x=s;if(D.k=='g'){if(D.gap<0||!W1[D.gap])return null;const j=D.l=='zh'&&!/\s/.test(s)?'':' ';x=W1.map((w,i)=>{if(i!=D.gap)return w;const [,a,b,c]=bits(w);return `${a}{${b}}${c}`}).join(j)}else if(D.k=='o'){if(s.split(/\s+/).length<3)return null;x=s.split(/\s+/).join(' ')}return s?{k:D.k,t:x,f:D.f.trim(),m:D.k=='n'?'':D.m.trim()}:null};
 const chips1=()=>{$('ngap').innerHTML=D.k=='g'&&D.t.trim()?`<p class="mute">${t('Which word is missing?')}</p><div class="chips">${words().map((w,i)=>bits(w)[2]?`<button class="${i==D.gap?'on':''}" data-gap="${i}">${esc(w)}</button>`:'').join('')}</div>`:D.k=='o'&&D.l=='zh'?`<p class="mute">${t('Put a space between the words.')}</p>`:'';$('nsend').disabled=!note()};
 const draw=()=>{sheet(`<h2>${t('Write a note')}</h2>${sp(Object.entries(GAMES3).map(([k,g])=>[k,g[2]]),'l',D.l)}${sp(['n','g','o'].map(k=>[k,`${NOTEKIND[k][0]}<small>${t({n:'Note',g:'Missing word',o:'Word order'}[k])}</small>`]),'k',D.k)}<textarea id="nt" rows="3" maxlength="280" lang="${D.l}" placeholder="${{de:'Ich freue mich auf dich!',es:'¡Tengo ganas de verte!',zh:'我想你！'}[D.l]}" aria-label="${t('Your note')}">${esc(D.t)}</textarea><div id="ngap"></div>${D.k=='n'?'':`<input id="nm" maxlength="280" lang="${D.l}" value="${esc(D.m)}" placeholder="${t('Shown once it is solved')}" aria-label="${t('Shown once it is solved')}" autocomplete="off">`}<input id="nf" maxlength="20" value="${esc(D.f)}" placeholder="${t('Your name')}" aria-label="${t('Your name')}" autocomplete="off"><button class="btn main wide" id="nsend">${t('Send')}</button>`,'write');
  $('sheet').querySelectorAll('[data-set]').forEach(e=>e.onclick=ev=>{const b=ev.target.closest('[data-v]');if(!b)return;D[e.dataset.set]=b.dataset.v;D.gap=-1;draw()});$('nt').oninput=e=>{D.t=e.target.value;D.gap=-1;chips1()};if($('nm'))$('nm').oninput=e=>{D.m=e.target.value};$('nf').oninput=e=>{D.f=e.target.value};$('ngap').onclick=e=>{const b=e.target.closest('[data-gap]');if(b){D.gap=+b.dataset.gap;chips1()}};$('nsend').onclick=()=>{G.pen={l:D.l,f:D.f.trim()};save();sendNote(D.l,NOTE.make(D.l,note()))};chips1()};
 draw()}
/* The phone's own share sheet; without one the message is copied. */
async function sendNote(l,c){const text=noteText(l,c);if(navigator.share)try{await navigator.share({text});return notesSheet()}catch(e){if(e.name=='AbortError')return}
 try{await navigator.clipboard.writeText(text);notesSheet(t('Copied. Paste it into a message.'))}catch(e){notesSheet();$('nmsg').innerHTML=`<textarea readonly rows="4">${esc(text)}</textarea>`}}
