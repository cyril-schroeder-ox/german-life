/* ---------- answers to write ----------
   From childhood on a word that has been right three times may be written instead of tapped, and that happens more often with every stage of life.
   ae, oe, ue and ss stand for ä, ö, ü and ß. A slip of the finger still counts; a wrong form does not. */
const WRITES=[0,.25,.35,.45,.5,.6,.65,.7,.75,.8,.8],WRITE_SET=[['','By age'],['on','Always'],['off','Never']];
const writes=(f=1)=>G.write?G.write=='on':dice()<WRITES[ORDER.indexOf(G.stage)]*f;
const canWrite=k=>G.stage!='baby'&&Math.max(G.sk[k]?.ok||0,G.sk[k]?.lv||0)>2;
const bareText=s=>s.replace(/[.,!?:;„“”"…]/g,' ').replace(/[’`´]/g,"'").replace(/\s+/g,' ').trim();
const ae=s=>s.toLowerCase().replace(/[äöüß]/g,c=>({ä:'ae',ö:'oe',ü:'ue',ß:'ss'})[c]),noDots=s=>s.toLowerCase().replace(/[äöü]/g,c=>({ä:'a',ö:'o',ü:'u'})[c]);
/* One letter too many, too few or beside the right key, or two swapped. Not a slip: another German word, a changed ending, and with strict another vowel, because there the vowel is what counts. */
function slip(a,b,strict){a=a.toLowerCase();b=b.toLowerCase();if(lookup(a)||lookup(cap(a)))return false;const V=/[aeiouyäöü]/;if(noDots(a)==noDots(b))return !strict;if(b.length<4)return false;
 let i=0;while(i<a.length&&a[i]==b[i])i++;const x=a.slice(i),y=b.slice(i),v=c=>strict&&V.test(c||'');
 if(x.length>1&&x[0]==y[1]&&x[1]==y[0]&&x.slice(2)==y.slice(2))return !v(x[0])&&!v(x[1]);
 if(x.slice(1)==y)return y.length>1&&!v(x[0]);if(x==y.slice(1))return y.length>1&&!v(y[0]);
 return x.slice(1)==y.slice(1)&&y.length>1&&!(V.test(x[0])&&V.test(y[0]))}
/* 2 right, 1 right but for the spelling, 0 wrong */
function judge(v,right,strict){const A=bareText(v).split(' '),B=bareText(right).split(' ');if(A.length!=B.length)return 0;let n=0;for(const [i,a] of A.entries()){const b=B[i];if(a==b||a.toLowerCase()==b.toLowerCase()&&(b==b.toLowerCase()||!i&&B.length>1))continue;if(ae(a)!=ae(b)){if(!slip(a,b,strict))return 0;n+=2}else n+=ae(b)==b.toLowerCase()&&a.toLowerCase()==b.toLowerCase()?1:0}
 return n>(B.length>5?4:2)?0:n?1:2}
/* top holds a .blank that fills with what is written, word by word if there are several; without one the text is repeated below. first: letters given away. Resolves with true or false, or with null when the player would rather tap. */
async function write(top,right,{also=[],why='',strict,first='',text,say=text}={}){quit();const F=$('type'),B=$('body');if(!F.firstChild)writeForm();ANS=right;nixed=false;
 const blank=h=>/class="blank/.test(h),head=blank(top)?top:top+line('<span class="blank"></span>','sm');$('leave').hidden=false;B.innerHTML=head;hud();F.hidden=false;F.classList.remove('good');const I1=F.querySelector('input');I1.value='';
 const fill=(s,cls)=>{const E=[...B.querySelectorAll('.blank')],W1=E.length>1?s.split(' '):[s];E.forEach((e,i)=>{const x=i==E.length-1?W1.slice(i).join(' '):W1[i]||'';e.classList.toggle('live',!!x);if(cls)e.classList.add(...cls);e.textContent=x||(first&&first+' …')})},show=()=>fill(I1.value);show();I1.oninput=show;roomForKeys();I1.focus({preventScroll:true});
 let v;try{v=await new Promise((res,rej)=>{askRes={rows:[],write:res,pick(){},next(){},leave:()=>rej(LEFT)}})}catch(e){F.hidden=true;roomForKeys();throw e}
 if(v===null){F.hidden=true;roomForKeys();return null}
 const [n,m]=[right,...also].map(r=>[v&&judge(v,r,strict),r]).sort((a,b)=>b[0]-a[0])[0];if(say)after(say);
 if(n){fill(bareText(m),n<2?['right','spelt']:['right']);F.classList.add('good');if(text)used(text);if(!say)after(lineSaid());await stay(n<2?1500:0);return true}
 wrongSay();F.hidden=true;roomForKeys();await tell((why.call?why(v):why)+(v?`<p class="wrote">✗ ${plain(v)}</p>`:''));return false}
/* Written when it is time for that, otherwise tapped. */
async function writeOr(k,f,w,tap){if(keep('w',()=>canWrite(k)&&writes(f))){const r=await w();if(r!==null)return r;if(REP)REP.w=false;enOpen=''}return tap()}
function writeForm(){const F=$('type');F.innerHTML=`<div>${['ä','ö','ü','ß'].map(c=>`<button type="button" class="tile" data-c="${c}">${c}</button>`).join('')}<button type="button" class="tile" id="totap" aria-label="${t('Show answers to choose from')}">${svg('<rect x="3" y="4" width="8" height="7" rx="2"/><rect x="13" y="4" width="8" height="7" rx="2"/><rect x="3" y="13" width="8" height="7" rx="2"/><rect x="13" y="13" width="8" height="7" rx="2"/>')}</button><button type="button" class="tile nix" id="nixw">${t("I don't know")}</button></div><input type="text" lang="de" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" aria-label="${t('Your answer')}"><button class="btn main">OK</button>`;
 const I1=F.querySelector('input');
 /* The buttons leave the keyboard open. */
 F.addEventListener('pointerdown',e=>{if(e.target!=I1)e.preventDefault()});F.addEventListener('mousedown',e=>{if(e.target!=I1)e.preventDefault()});
 F.addEventListener('click',e=>{const c=e.target.closest('[data-c]');if(c){const big1=!I1.value&&/^[A-ZÄÖÜ]/.test(ANS||'')&&c.dataset.c!='ß';I1.setRangeText(big1?c.dataset.c.toUpperCase():c.dataset.c,I1.selectionStart,I1.selectionEnd,'end');I1.oninput()}else if(e.target.closest('#totap'))answer('write',null);else if(e.target.closest('#nixw')){nixed=true;answer('write','')}});
 F.addEventListener('submit',e=>{e.preventDefault();if(bareText(I1.value))answer('write',I1.value.trim())})}
/* With the keyboard open the scene takes the room above it, and a drawing that would leave no space for the question makes way. */
function roomForKeys(){const s=$('scene'),on=!$('type').hidden,v=window.visualViewport,h=on&&v?v.height:innerHeight,up=on&&v&&h<innerHeight-60;s.style.height=up?h+'px':'';s.style.top=up?v.offsetTop+'px':'';s.style.bottom=up?'auto':'';const c=s.classList.contains('keys');s.classList.toggle('keys',on&&h<430);if(c!=s.classList.contains('keys'))requestAnimationFrame(paintArt);if(on)$('body').querySelector('.blank')?.scrollIntoView({block:'nearest'})}
window.visualViewport?.addEventListener('resize',roomForKeys);window.visualViewport?.addEventListener('scroll',roomForKeys);addEventListener('resize',roomForKeys);
/* A German sentence with one word to write: a word the player has read before, long enough to be worth it. */
function gapIn(s){const L=parseDe(s).filter(x=>x.word&&x.w&&!x.sep&&x.t.length>3&&x.t.length<13&&canWrite(x.w));return L.length?any(L):null}
const gapHTML=(s,g)=>{let done=0;return `<span class="de" lang="de">${parseDe(s).map(x=>x.word&&x.t==g.t&&!done++?'<span class="blank sm"></span>':esc(x.t)).join('')}</span>`};

/* ---------- verbs that were wrong ----------
   A form that was wrong comes back in the same round, in later games and in the daily revision, until it was right twice.
   c0 to c4: ich to ihr; p: perfect; s: simple past. */
const verbDone=(k,f,ok)=>{const V=G.vb,x=k+' '+f;if(!ok)V[x]=2;else if(V[x]&&!--V[x])delete V[x];return ok};
const missedVerbs=(f='')=>shuffle(Object.keys(G.vb)).filter(x=>DICT[x.slice(0,x.lastIndexOf(' '))]?.v).map(x=>[x.slice(0,x.lastIndexOf(' ')),x.slice(x.lastIndexOf(' ')+1)]).filter(x=>x[1].startsWith(f));
const WEN=['ich','du','er','wir','ihr'];
const verbCue=k=>`<p class="hint mid">${wordHTML(k)}</p><div class="mid">${enBtn(mean1(k),'',1)}</div>`;
/* A verb form as it is heard: er ist gegangen, er stand auf, ihr kauft ein. */
/* ref: with its sich, which stands right after the verb: er stellt sich vor. */
function verbSay(k,f,ref){const [pre,...v]=DICT[k].v,s=ref?' sich':'',end=s+(pre?' '+pre:'');return f=='p'?`er ${v[8]?'ist':'hat'}${s} ${v[7]}`:f=='s'?`er ${v[6]}${end}`:`${WEN[+f[1]]} ${v[+f[1]]}${end}`}
async function verbForm(k,f){await zeig(k);const [pre,...v]=DICT[k].v,b=k.slice(pre.length),st=b.replace(/e?n$/,''),end=pre?` … ${pre}`:'',one=(who,x)=>`<span class="de">${who} ${x}</span>`;let right,L,top,why,opt={html:plain,cls:'pics words'},also=[];
 if(f=='p'){const aux=x=>x?'ist':'hat',pp=v[7],s=v[8],reg=pre+'ge'+st+'t';right=`${aux(s)} ${pp}`;L=three(right,[`${aux(!s)} ${pp}`,`${aux(s)} ${reg}`,`${aux(s)} ${k}`,`${aux(!s)} ${k}`,`${aux(s)} ${pre}ge${b}`]);top=line(one('er','<span class="blank"></span>'),'sm')+verbCue(k);opt.html=x=>plain(x.replace(' ',' … '));
  why=line(one('er',`<b>${right}</b>`),'sm')+rowOf(k)+(s?`<p class="hint">${rich((/^(sein|bleiben|zurückbleiben|passieren)$/.test(k)?'This one takes _sein_: learn it by heart.':'Another place or another state: _sein_.'))}</p>`:'')}
 else if(f=='s'){right=v[6];L=three(right,[st+'te',v[2],v[7],st+'t','ge'+st+'t',b]);top=line(one('er','<span class="blank sm"></span>'+end),'sm')+`<p class="hint mid">${wordHTML(k)} · ${t('in a story')}</p><div class="mid">${enBtn(mean1(k),'',1)}</div>`;why=line(one('er',`<b>${esc(right)}</b>${end}`),'sm')+rowOf(k)}
 else{const i=+f[1],s=v[3].replace(/e?n$/,'');right=v[i];L=three(right,[...v.slice(0,5),s+'t',s+'st',s+'e',b]);top=line(one(WEN[i],'<span class="blank sm"></span>'+end),'sm')+verbCue(k);why=line(one(WEN[i],`<b>${esc(right)}</b>${end}`),'sm')+`<div class="cs">${rowOf(k)}</div>`}
 return verbDone(k,f,await writeOr(k,1.2,()=>write(top,right,{why,strict:1,also,say:verbSay(k,f)}),()=>pick(top,right,L,{...opt,why,met:1,say:verbSay(k,f)})))}
