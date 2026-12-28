/* German word forms: from the dictionary form of a noun, verb or adjective to everything it can turn into in a text. */
const SEPARABLE_SEIN=new Set(['reisen','wandern','laufen','klettern','passieren','verreisen']);

/* infinitive  er-form  simple past  participle. * = past with sein. du: only when it does not follow from the er-form. */
const STRONG=`
backen backt backte gebacken|beginnen beginnt begann begonnen|behalten behält behielt behalten|beißen beißt biss gebissen|bekommen bekommt bekam bekommen|biegen biegt bog *gebogen|bieten bietet bot geboten
bitten bittet bat gebeten|bleiben bleibt blieb *geblieben|brechen bricht brach gebrochen|brennen brennt brannte gebrannt|bringen bringt brachte gebracht|denken denkt dachte gedacht|empfehlen empfiehlt empfahl empfohlen
essen isst aß gegessen|fahren fährt fuhr *gefahren|fallen fällt fiel *gefallen|fangen fängt fing gefangen|finden findet fand gefunden|fliegen fliegt flog *geflogen|fressen frisst fraß gefressen|geben gibt gab gegeben
gefallen gefällt gefiel gefallen|gehen geht ging *gegangen|genießen genießt genoss genossen|gewinnen gewinnt gewann gewonnen|gießen gießt goss gegossen|halten hält hielt gehalten|hängen hängt hing gehangen|heben hebt hob gehoben
heißen heißt hieß geheißen|helfen hilft half geholfen|kennen kennt kannte gekannt|kommen kommt kam *gekommen|laden lädt lud geladen|lassen lässt ließ gelassen|laufen läuft lief *gelaufen|lesen liest las gelesen|liegen liegt lag gelegen
nehmen nimmt nahm genommen|übernehmen übernimmt übernahm übernommen|nennen nennt nannte genannt|raten rät riet geraten|braten brät briet gebraten|reiten reitet ritt *geritten|rufen ruft rief gerufen|scheinen scheint schien geschienen|schießen schießt schoss geschossen
schlafen schläft schlief geschlafen|schlagen schlägt schlug geschlagen|schließen schließt schloss geschlossen|schneiden schneidet schnitt geschnitten|schreiben schreibt schrieb geschrieben|schwimmen schwimmt schwamm *geschwommen
sehen sieht sah gesehen|singen singt sang gesungen|sitzen sitzt saß gesessen|sprechen spricht sprach gesprochen|springen springt sprang *gesprungen|stehen steht stand gestanden|stehlen stiehlt stahl gestohlen|steigen steigt stieg *gestiegen
sterben stirbt starb *gestorben|graben gräbt grub gegraben|bewerben bewirbt bewarb beworben|stinken stinkt stank gestunken|stoßen stößt stieß gestoßen|streiten streitet stritt gestritten|tragen trägt trug getragen|treffen trifft traf getroffen|trinken trinkt trank getrunken|tun tut tat getan
unterschreiben unterschreibt unterschrieb unterschrieben|verbinden verbindet verband verbunden|vergessen vergisst vergaß vergessen|verlieren verliert verlor verloren|versprechen verspricht versprach versprochen|verstehen versteht verstand verstanden
bestehen besteht bestand bestanden|stechen sticht stach gestochen|betreten betritt betrat betreten|treten tritt trat *getreten|umarmen umarmt umarmte umarmt|krankschreiben krankschreibt krankschrieb krankgeschrieben
wachsen wächst wuchs *gewachsen|waschen wäscht wusch gewaschen|weisen weist wies gewiesen|überweisen überweist überwies überwiesen|werfen wirft warf geworfen|ziehen zieht zog gezogen|umsteigen steigt stieg *gestiegen|erfinden erfindet erfand erfunden
erkennen erkennt erkannte erkannt|fließen fließt floss *geflossen|reißen reißt riss gerissen|rennen rennt rannte *gerannt|riechen riecht roch gerochen|schreien schreit schrie geschrien
klingen klingt klang geklungen|scheiden scheidet schied geschieden|leihen leiht lieh geliehen|streichen streicht strich gestrichen|lügen lügt log gelogen|betrügen betrügt betrog betrogen|frieren friert fror gefroren|kriechen kriecht kroch *gekrochen|schieben schiebt schob geschoben
verschwinden verschwindet verschwand *verschwunden|gelten gilt galt gegolten|greifen greift griff gegriffen|leiden leidet litt gelitten|vermeiden vermeidet vermied vermieden|geschehen geschieht geschah *geschehen|messen misst maß gemessen|schweigen schweigt schwieg geschwiegen
treiben treibt trieb getrieben|gleichen gleicht glich geglichen|schmelzen schmilzt schmolz *geschmolzen|sinken sinkt sank *gesunken|zwingen zwingt zwang gezwungen|binden bindet band gebunden|blasen bläst blies geblasen|wiegen wiegt wog gewogen|verderben verdirbt verdarb verdorben
gelingen gelingt gelang *gelungen|misslingen misslingt misslang *misslungen|pfeifen pfeift pfiff gepfiffen|schwören schwört schwor geschworen|zeihen zeiht zieh geziehen|gebären gebärt gebar geboren|erschrecken erschrickt erschrak *erschrocken|genesen genest genas *genesen|saufen säuft soff gesoffen|schleichen schleicht schlich *geschlichen|entscheiden entscheidet entschied entschieden|unterhalten unterhält unterhielt unterhalten`;
/* A verb like vergleichen follows gleichen: the same vowels, no ge-. */
const WEAK_BY_CHANCE=new Set(['bereiten','umarmen']),SEIN_TOO=new Set(['entstehen','erscheinen','vergehen','entkommen','ertrinken','verlaufen','zerbrechen']);
function strong(b){if(S[b])return S[b];const m=/^(be|ge|er|ver|zer|ent|emp|miss|über|unter|wider|hinter)(.{4,})$/.exec(b),s=m&&!WEAK_BY_CHANCE.has(b)&&S[m[2]];return s&&{er:m[1]+s.er,past:m[1]+s.past,pp:m[1]+s.pp.replace(/^ge/,''),sein:SEIN_TOO.has(b)}}
const S=Object.fromEntries(STRONG.trim().split(/[|\n]/).map(l=>{const [i,er,past,pp]=l.trim().split(' ');return [i,{er,past,pp:pp.replace('*',''),sein:pp[0]=='*'}]}));

/* ich, du, er, wir, ihr, sie + past ich + participle */
const FULL={
 sein:['bin','bist','ist','sind','seid','sind','war','gewesen',1],haben:['habe','hast','hat','haben','habt','haben','hatte','gehabt'],werden:['werde','wirst','wird','werden','werdet','werden','wurde','geworden',1],
 können:['kann','kannst','kann','können','könnt','können','konnte','gekonnt'],müssen:['muss','musst','muss','müssen','müsst','müssen','musste','gemusst'],dürfen:['darf','darfst','darf','dürfen','dürft','dürfen','durfte','gedurft'],
 sollen:['soll','sollst','soll','sollen','sollt','sollen','sollte','gesollt'],wollen:['will','willst','will','wollen','wollt','wollen','wollte','gewollt'],mögen:['mag','magst','mag','mögen','mögt','mögen','mochte','gemocht'],
 möchten:['möchte','möchtest','möchte','möchten','möchtet','möchten','wollte','gewollt'],wissen:['weiß','weißt','weiß','wissen','wisst','wissen','wusste','gewusst'],tun:['tue','tust','tut','tun','tut','tun','tat','getan']};
const INSEP=/^(be|ge|er|ver|zer|ent|emp|miss|über|unter|wieder|wider|hinter)(?=.{4})/;
const NOT_INSEP=new Set(['beten','bellen','gehen','geben','gelten','erben','ernten','unterhalten','gießen','bessern']);

/* {pre, inf, pres: six forms, past: ich-form, pp, sein} for an infinitive; pre is a separable prefix. */
export function conjugate(base,pre=''){
 const f=FULL[base];let r;
 if(f)r={pres:f.slice(0,6),past:f[6],pp:f[7],sein:!!f[8]};
 else{const stem=base.replace(/(?<=[^e])n$|en$/,m=>m=='n'?'':''),s=strong(base),hard=/[td]$|(ch|[^lrhmnaeiouäöü])[mn]$/.test(stem),e=hard?'e':'',hiss=/[sßzx]$/.test(stem),el=/[^i]eln$/.test(base);
  let du=stem+(hiss?'t':e+'st'),er=stem+e+'t';
  if(s){er=s.er;if(er!=stem+e+'t'){const b=hard?er.replace(/(?<=[^t]|d)t$/,''):er.replace(/t$/,'');du=/[sßz]$/.test(b)?er:(hard&&/[^d]t$/.test(er)?er:b)+'st'}}
  const past=s?s.past:stem+e+'te',insep=INSEP.test(base)&&!NOT_INSEP.has(base)||/ieren$/.test(base)&&base.length>6;
  r={pres:[(el?stem.slice(0,-2)+'l':stem)+'e',du,er,base,stem+e+'t',base],past,pp:s?s.pp:(insep?'':'ge')+stem+e+'t',sein:s?s.sein:SEPARABLE_SEIN.has(base)}}
 return {pre,base,inf:pre+base,...r,pp:pre+r.pp}}
/* Every finite form of the part without prefix. */
export function finite(v){const {pres,past}=v,weak=/te$/.test(past),hiss=/[sßz]$/.test(past),hard=/[td]$/.test(past),out=new Set([...pres,past]);
 if(weak)for(const x of ['st','n','t'])out.add(past+x);else{out.add(past+(hiss||hard?'est':'st'));out.add(past+'en');out.add(past+(hard?'et':'t'))}
 const du=pres[1];out.add(/[sßz]t$/.test(du)&&/[sßzx]$/.test(v.base.replace(/en$/,''))?du.slice(0,-1):du.replace(/e?st$/,''));out.add(v.base.replace(/e?n$/,''));out.add(pres[0]);if(v.base=='sein')for(const x of ['sei','seien'])out.add(x);out.delete('');return [...out]}
export function verbForms(v){const out=new Set([v.inf,v.pp]);for(const f of finite(v))out.add(v.pre+f);if(v.pre)out.add(v.pre+'zu'+v.base);return [...out]}
/* The sein group of prefix verbs differs from the plain verb now and then. */
export const usesSein=(v)=>v.pre=='ein'&&v.base=='schlafen'?true:/^(auf|aus)$/.test(v.pre)&&v.base=='stehen'?v.pre=='auf':v.pre&&v.base=='ziehen'?v.pre=='um'||v.pre=='zusammen'||v.pre=='aus'||v.pre=='ein':v.sein;

/* These weak nouns add an -s in the genitive: des Namens. */
const NS=/(name|gedanke|glaube|buchstabe|wille|friede)$/i;
/* A noun: singular, plural and the endings of the cases. weak: -n or -en in every case but the nominative. */
export function nounForms(sg,pl,g,weak){const out=new Set([sg]);
 if(pl){out.add(pl);if(!/[ns]$/.test(pl))out.add(pl+'n')}
 if(weak){out.add(sg+weak.slice(1));if(NS.test(sg))out.add(sg+'ns')}
 else if(g!='die'){if(/(nis|bus|kürbis)$/i.test(sg))out.add(sg+'ses');else if(/herz$/i.test(sg)){out.add(sg+'ens');out.add(sg+'en')}else{if(!/[sßxz]$/.test(sg))out.add(sg+'s');if(!/(e|en|er|el|chen)$/.test(sg)||/(tier|spiel|meer|ziel|heer|bier)$/i.test(sg))out.add(sg+'es')}}
 return [...out]}
export function adjForms(a){const s=/el$/.test(a)?a.replace(/el$/,'l'):/[eu]er$/.test(a)&&a!='schwer'?a.replace(/er$/,'r'):a.replace(/e$/,''),out=new Set([a]);
 for(const e of ['e','en','er','es','em'])out.add(s+e);const st=/[tdsßz]$/.test(a)?a+'est':a+'st';for(const c of [s+'er',st])for(const e of ['','e','en','er','es','em'])out.add(c+e);return [...out]}
export const PREFIXES='ab an auf aus bei ein fest fern fort her hin los mit nach statt teil vor weg weiter zu zurück zusammen um vorbei kennen weh herunter herein rein raus rum wieder hoch heraus stecken'.split(' ');
