/* ---------- German text: from the words in a sentence to their dictionary entries ----------
   Used by the page and by the build, which stops when a word in any text has no entry.
   FORMS: form → entry. SEP: verb form → {prefix: entry} for separable verbs. */
const PREFIX=new Set('ab an auf aus bei ein fest fern fort her hin los mit nach statt teil vor weg weiter zu zurück zusammen um vorbei entgegen kennen weh herunter herein rein raus rum wieder hoch heraus stecken'.split(' '));
const UNITS=['null','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn'],TENS=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig'];
/* 47 → siebenundvierzig */
const numDe=(n,end=true)=>n==1&&end?'eins':n<20?UNITS[n]:n<100?(n%10?UNITS[n%10]+'und':'')+TENS[n/10|0]:n<1000?UNITS[n/100|0]+'hundert'+(n%100?numDe(n%100):''):UNITS[n/1000|0]+'tausend'+(n%1000?numDe(n%1000):'');
const NUMBER=new Map();for(let n=0;n<1000;n++)NUMBER.set(numDe(n),n);for(let n=1;n<10;n++)NUMBER.set(numDe(n*1000),n*1000);
/* [{t: text, w: entry or nothing}] for a sentence. A form that is not clear can be marked: Wagen{Wagen}. */
function parseDe(s){const out=[];let last=0;
 for(const m of s.matchAll(/([\p{L}][\p{L}’'-]*)(?:\{([^}]+)\})?/gu)){if(m.index>last)out.push({t:s.slice(last,m.index)});out.push({t:m[1],word:1,w:m[2]||lookup(m[1])});last=m.index+m[0].length}
 if(last<s.length)out.push({t:s.slice(last)});
 /* A separable verb: its prefix stands at the end of the clause. */
 let from=0;const close=to=>{const W=out.slice(from,to).filter(x=>x.word),p=W.at(-1);if(p&&W.length>1&&PREFIX.has(p.t))for(const x of W.slice(0,-1)){const k=(SEP[x.t]||SEP[x.t.toLowerCase()])?.[p.t];if(k){x.w=p.w=k;x.sep=p.sep=1;break}}from=to};
 out.forEach((x,i)=>{if(!x.word&&/[.,!?;:…“]/.test(x.t)||x.word&&/^(und|oder|aber)$/.test(x.t))close(i)});close(out.length);
 /* Its verb alone, without the prefix, as on a tile. */
 for(const x of out)if(x.word&&!x.w)x.w=Object.values(SEP[x.t]||SEP[x.t.toLowerCase()]||{})[0]||null;return out}
function lookup(t){if(Object.hasOwn(FORMS,t))return FORMS[t];const l=t.toLowerCase();if(l!=t&&Object.hasOwn(FORMS,l))return FORMS[l];if(NUMBER.has(l))return '#'+l;return null}
