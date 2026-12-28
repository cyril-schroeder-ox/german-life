/* Every English explanation in the content and the code, so that the build can tell what a language file (src/lang/xx.json) lacks. */
export function english(DICT,D,js,games=''){
 const S=new Set(),add=(...a)=>{for(const x of a)if(typeof x=='string'&&/[a-z]{2}/i.test(x))S.add(x)};
 for(const e of Object.values(DICT))add(e.en,e.ex?.[1]);
 for(const s of D.stages){add(s.en,...Object.values(s.group),...Object.values(s.lines).map(l=>l.length>1&&/ /.test(l.at(-1))?l.at(-1):0));for(const p of Object.values(s.place).concat(s.mile||[]))for(const x of ['ask','bye','start','pass','fail','title'])if(p[x])add(p[x].at(-1))}
 for(const s of Object.values(D.shop)){add(s.hi[1]);for(const i of s.items)add(i.en)}
 for(const s of Object.values(D.menu))for(const i of s.items)add(i.en);
 for(const x of D.trash)add(x[1]);
 for(const c of Object.values(D.cases).flat())add(c[1],c[3]);
 for(const c of Object.values(D.order).flat())add(c[1]);
 for(const c of Object.values(D.compounds).flat())add(c[1],c[2]);
 for(const x of Object.values(D.train).flat())for(const c of x.cars)add(c.en);
 for(const r of Object.values(D.riddle).flat())for(const c of r.clues)add(c[1]);
 for(const f of D.file)add(f.en,f.crime[1],f.end[2],...f.who.map(w=>w[3]),...f.clues.map(c=>c[1]));
 for(const f of D.fest)add(f.en,f.say[2],...f.q.map(q=>q[1]));
 for(const c of D.cv)add(c[1]);
 for(const c of D.custom){add(c.en);for(const x of c.L)add(x.en,x.why)}
 for(const f of D.tour){add(f.en,f.say[1],...f.facts.map(x=>x[1]),...f.q.map(x=>x[1]),...f.w.map(x=>x[2]));for(const x of f.L)add(x.en,x.why)}
 for(const r of [...D.autobahn,...D.spuren])add(r[1]);
 for(const b of Object.values(D.bau).flat())add(b.en);
 for(const o of D.schatz)add(...o.L.map(x=>x[1]));
 for(const P of Object.values(D.teile))add(...P.map(p=>p[2]).filter(Boolean));add(...Object.values(D.prefix));
 for(const o of D.akzent)add(...o.L.flatMap(x=>x.slice(2,4)));
 for(const k of D.saga)add(k.en,...k.P.map(p=>p[2]));
 for(const d of D.dialog)add(...d.L.map(x=>x[1]),...d.q.map(q=>q[1]));
 for(const g of D.gruppe)add(g.en,...g.M.map(m=>m[2]),...g.Q.map(q=>q[1]));
 for(const r of D.ansage)add(r.en,r.qen,...r.V.map(v=>v[1]));
 for(const r of D.umgang)add(r[2],r[3]);
 for(const f of D.folge){add(f.en);for(const l of f.L){if(l.en)add(l.en);for(const o of l.O||[]){add(o.en);if(o.ren)add(o.ren)}}}
 for(const k in D.satz)add(...D.satz[k].map(s=>s[1]));
 for(const r of D.gast)add(r[1]);
 for(const x of D.text)add(x.en,...x.P.map(p=>p[1]),...x.q.map(q=>q[1]),x.own[1]);
 for(const x of D.eigen)add(x.en,x.own.qe,x.own.en);
 for(const x of D.klemme)add(x.en,x.sit[1],x.own.qe,x.own.en,...x.S.flatMap(s=>[s.en,...s.a.flatMap(a=>[a[1],a[3],...(a[4]?[a[4]]:[])])]));
 for(const m of D.muster)add(m.en,m.info,...m.L.map(l=>l[1]));
 for(const r of D.tier)add(r[3],r[5]);
 for(const r of D.bedarf)add(r[2],r[7]);
 for(const r of D.befehl)add(r[3]);
 for(const r of D.versteck)add(r[2]);
 for(const r of D.antwort)add(r[1]);
 for(const a of D.app)add(a.goal[1]);
 for(const x of D.ausflug)add(x[2],x[5],x[10]);
 for(const b of D.brief)add(b.en,...b.L.map(l=>l[2]),...[...b.Q,b.A].map(q=>q[1]));
 for(const d of D.tag)add(d.Q[1],...d.L.map(l=>l[1]));
 for(const x of D.flohmarkt)add(x.en,...x.a.map(a=>a[1]));
 for(const x of D.tenses)add(...x.slice(2));
 add(...Object.values(D.mehr));
 for(const d of D.dusie)add(d[2],d[5]);
 for(const c of Object.values(D.signs).flat())add(...c.slice(1));
 for(const r of Object.values(D.read).flat()){add(r.en);for(const q of r.q)add(q[1])}
 for(const l of [D.chat,D.reply].flatMap(o=>Object.values(o).flat())){add(l.en);for(const a of l.a)add(a[1])}
 for(const s of Object.values(D.song)){add(s.en);for(const l of s.lines)add(l[1])}
 for(const s of Object.values(D.cook)){add(s.en);for(const l of s.steps)add(l[1])}
 for(const n of Object.values(D.note))add(n.en,n.text);
 for(const g of D.guide){add(g.en);for(const l of g.lines)for(const c of l.split(' | '))if(/[a-z]{2}/i.test(c.replace(/_[^_]+_/g,'')))add(c)}
 for(const m of js.matchAll(/\bt\((['"])((?:\\.|(?!\1).)*)\1/g))add(m[2].replace(/\\'/g,"'"));
 /* games: the code of 08h and 08i, German with its English beside it: W('…'),'…' */
 for(const m of games.matchAll(/\bW\('[^']*'\),'((?:\\.|[^'\\])*)'/g))add(m[1].replace(/\\'/g,"'"));
 for(const m of games.matchAll(/\['([^']+)',W\(|\['[^'\w]+','[^']+','([^']+)'\]/g))add(m[1]||m[2]);
 return S}
