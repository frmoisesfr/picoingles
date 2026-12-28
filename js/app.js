{
// ---------- Estado, guardado solo en este dispositivo ----------
// log guarda cada palabra practicada: b = cuánto se sabe (0 a 3), t = día de la última vez
const KEY='pico-ingles-2',OLD='ingles-pictos-1',TODAY=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5);
const base=()=>({words:6,opts:'auto',lvl:2,sup:'tap',text:true,voice:true,rate:.8,acc:'en-US',motion:true,prizes:true,fav:[0,1,2,3,4,5],log:{},done:{}});
let S={kid:0,us:1,kids:KIDS.map(base)};
try{const o=JSON.parse(localStorage.getItem(KEY)),v=!o&&JSON.parse(localStorage.getItem(OLD));
 // us: los perfiles guardados antes de que el americano fuera el acento inicial pasan a él una sola vez
 if(o)S={kid:o.kid,us:1,kids:KIDS.map((_,i)=>({...base(),...o.kids[i],...(o.us?{}:{acc:'en-US'})}))};
 else if(v)S={kid:v.kid,us:1,kids:KIDS.map((_,i)=>{const k={...base(),...v.kids[i],motion:true,acc:'en-US'},log={};if(k.opts===3)k.opts='auto';
  for(const w in k.log)log[w.replace('animales:',w.endsWith(':fish')?'agua:':'tierra:')]={b:k.log[w]?1:0,t:0};return{...k,log}})}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},K=()=>S.kids[S.kid];
let V={view:'home'},wipe=false,hint=false;
const app=document.getElementById('app'),svg=c=>`<img src="${window.PIC?.[c]||`pictos/${c}.webp`}" alt="" draggable="false">`;

// ---------- Contenido ----------
// Una lección es un tema sin grupos o un grupo, que hereda la frase de su tema
const lessons=u=>u.groups?u.groups.map(g=>({...u,...g,id:u.id,key:u.id+'-'+g.id})):[{...u,key:u.id}];
const ALL=UNITS.flatMap(lessons),FAV=UNITS.find(u=>u.id==='favoritos');
const topic=()=>UNITS.find(u=>u.id===V.unit),unit=()=>V.review?REVIEW:lessons(topic())[V.g||0];
const words=u=>u.id==='favoritos'?K().fav.map(i=>u.words[i]):u.words.slice(0,K().words);
const items=u=>words(u).map(w=>({w,l:u})),logKey=x=>x.l.id+':'+brit(x.w[1]); // clave fija: el progreso no depende del acento

// ---------- Premios ----------
const EVERY=12,stars=l=>[0,1,2].filter(s=>K().done[l.key]?.[s]).length,total=()=>ALL.reduce((n,l)=>n+stars(l),0),feathers=()=>Math.min(6,Math.floor(total()/EVERY));

// ---------- Repaso: vuelven antes las palabras que más cuestan ----------
const WAIT=[0,1,3,7],REVIEW={id:'repaso',key:'repaso',es:'Repaso'};
const seen=()=>ALL.flatMap(items).filter((x,i,a)=>K().log[logKey(x)]&&a.findIndex(y=>y.w[1]===x.w[1]||y.w[0]===x.w[0])===i);
function review(){const g=x=>K().log[logKey(x)],due=x=>TODAY-g(x).t>=WAIT[g(x).b]?0:1;
 return seen().sort((a,b)=>due(a)-due(b)||g(a).b-g(b).b||g(a).t-g(b).t).slice(0,6)}

// ---------- Voz ----------
// El inglés son grabaciones (carpeta audio/); el español, la voz del dispositivo
const synth=window.speechSynthesis,player=new Audio(),clips=new Map(),CLIPS=new Set([...allTexts('us'),...allTexts('gb')].map(audioId)),RATE={.6:.82,.8:1,1:1.15};
let turn=0,unlocked=false;
const folder=()=>K().acc==='en-US'?'us':'gb',EN=t=>folder()==='gb'?brit(t):t;
function clip(text){const id=audioId(text),k=folder()+'/'+id;if(!CLIPS.has(id))return null;
 if(window.AUDIO)return AUDIO[k]?Promise.resolve('data:audio/mpeg;base64,'+AUDIO[k]):null;
 if(!clips.has(k))clips.set(k,fetch(`audio/${k}.mp3`).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b)).catch(()=>{clips.delete(k);return`audio/${k}.mp3`}));
 return clips.get(k)}
function pick(lang){const v=synth?synth.getVoices():[],n=x=>x.lang.replace('_','-').toLowerCase(),l=lang.toLowerCase();
 return v.find(x=>n(x)===l)||v.find(x=>n(x).startsWith(l.slice(0,2)))}
const speak=(t,l)=>new Promise(ok=>{if(!synth)return ok();const u=new SpeechSynthesisUtterance(t),lang=l==='es'?'es-ES':K().acc,v=pick(lang);u.lang=lang;if(v)u.voice=v;u.rate=l==='es'?.95:K().rate;u.onend=u.onerror=ok;synth.speak(u)});
const play=async(t,me)=>{const src=await clip(t);if(!src)return false;if(me!==turn)return true;
 player.src=src;player.playbackRate=player.defaultPlaybackRate=RATE[K().rate]||1;player.preservesPitch=true;
 return new Promise(ok=>{player.onended=()=>ok(true);player.onerror=()=>ok(false);player.play().catch(e=>ok(e.name==='AbortError'))})};
const talking=v=>document.body.classList.toggle('talking',v);
function hush(){turn++;talking(false);player.pause();synth?.cancel()}
async function say(...parts){hush();if(!K().voice)return;const me=turn;talking(true);
 for(const [t,l] of parts){if(me!==turn)return;const x=l==='es'?t:EN(t);if(l==='es'||!await play(x,me))await speak(x,l);if(me===turn)await new Promise(r=>setTimeout(r,180))}
 if(me===turn)talking(false)}
// Los móviles solo dejan sonar tras un toque: el primero desbloquea el reproductor
addEventListener('click',()=>{if(unlocked)return;unlocked=true;player.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';player.play().catch(()=>{});synth?.getVoices()},true);
const both=(en,es)=>K().sup==='always'?[[en,'en'],[es,'es']]:[[en,'en']];

// ---------- Piezas ----------
const COLORS=['#8b6fd6','#3fa7e0','#54b56a','#ffd34d','#ff9f43','#ff7fb0'];
// Pico, la mascota: gana plumas de colores y mueve el pico cuando habla
const pico=(n=0,fresh)=>`<svg class="pico" viewBox="40 0 440 480" aria-hidden="true">${COLORS.slice(0,n).map((c,i)=>`<g transform="rotate(${-62+i*21} 216 240)"><path class="${fresh&&i===n-1?'fresh':''}" d="M216 130C186 92 190 40 216 8c26 32 30 84 0 122z" fill="${c}"/></g>`).join('')}<path d="M170 128C150 96 152 66 172 44c10 24 22 38 40 50 0-28 12-50 36-64 2 30 12 52 30 72z" fill="#ff7a59"/><path d="M334 168c70 0 124 34 134 96H318z" fill="#ffd34d"/><path class="beak" d="M318 286h112c-12 46-52 70-112 66z" fill="#f2a922"/><path d="M216 92c-88 0-154 64-154 150 0 46 18 84 48 111l-22 93c-3 12 9 21 20 15l99-68c3 0 6 0 9 0 88 0 150-65 150-151S304 92 216 92z" fill="#fff"/><circle cx="262" cy="204" r="34" fill="#14212e"/><circle cx="274" cy="192" r="11" fill="#fff"/></svg>`;
const star=(on,cls='')=>`<svg class="star ${on?'y':''} ${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2l3 6.3 6.9.9-5 4.8 1.2 6.9L12 17.8l-6.1 3.3 1.2-6.9-5-4.8 6.9-.9z"/></svg>`;
const strip3='<svg class="tira" viewBox="0 0 60 60" aria-hidden="true"><rect x="2" y="18" width="24" height="24" rx="6" fill="#3fa7e0"/><rect x="34" y="18" width="24" height="24" rx="6" fill="#ff7a59"/><path d="M26 30h8M30 26v8" stroke="#14212e" stroke-width="3" stroke-linecap="round"/></svg>';
const row=(l,fresh)=>K().prizes?`<span class="stars" role="img" aria-label="${stars(l)} de 3 estrellas">${[0,1,2].map(s=>star(K().done[l.key]?.[s],fresh===s?'fresh':'')).join('')}</span>`:'';
const card=(i,p,en,es,act,cls='',own=true)=>`<div class="card ${cls}"><button data-a="${act}" data-i="${i}" aria-label="${EN(en)}"><span class="pic">${svg(p)}</span>${K().text?`<span class="en" lang="en">${EN(en)}</span>`:''}${K().sup==='always'?`<span class="es">${es}</span>`:''}</button>${own&&K().sup==='tap'?`<button class="esb" data-a="es" data-t="${es}" aria-label="Oír en español">ES</button>`:''}</div>`;
const TABS=()=>[['inicio','aprender','Aprender'],['frases','','Frases'],...(K().prizes?[['album','','Álbum']]:[]),['hablar','hablar','Hablar']];
const nav=on=>`<nav><div style="--n:${TABS().length}">${TABS().map(([h,p,t])=>`<button data-a="go" data-h="${h}" ${on===h?'aria-current="page"':''}>${p?svg(UI[p]):`<span class="ic">${h==='frases'?strip3:star(1)}</span>`}<span>${t}</span></button>`).join('')}</div></nav>`;
const back=`<button class="round" data-a="go" data-h="inicio" aria-label="Volver al inicio">${svg(UI.casa)}</button>`;
const esBtn=t=>K().sup==='tap'?`<button class="round" data-a="es" data-t="${t}" aria-label="Oír en español"><b>ES</b></button>`:'';
const again=()=>`<button class="round speaker" data-a="again" aria-label="Escuchar otra vez">${pico(K().prizes?feathers():0)}<span class="badge">${svg(UI.altavoz)}</span></button>`;
const dots=(n,of,t)=>`<div class="dots" role="img" aria-label="${n} de ${of} ${t}">${Array.from({length:of},(_,i)=>`<i class="${i<n?'y':''}"></i>`).join('')}</div>`;
const foot=(left,label,act,ready,attr='')=>`<div class="foot"><div>${left}<button class="big ${ready?'ready':''}" data-a="${act}" ${attr} ${ready?'':'disabled'}>${label}</button></div></div>`;

// ---------- Pantallas ----------
function home(){const n=seen().length;return `<header><img class="logo" src="${window.LOGO||'iconos/logo.svg'}" alt=""><h1>Pico Inglés<small>¿Qué aprendemos hoy?</small></h1><span class="round" role="img" aria-label="Perfil ${KIDS[S.kid][1]}">${svg(KIDS[S.kid][0])}</span><button class="round" id="gear" aria-label="Ajustes del docente: mantén pulsado">${svg(UI.ajustes)}</button></header>
<main>${hint?'<p class="note" role="status">Docente: mantén pulsada la rueda dos segundos para abrir los ajustes.</p>':''}
<button class="again ${n<4?'dim':''}" data-a="go" data-h="repaso" ${n<4?'disabled':''}>${svg('37163')}<span><b>Repaso</b><small>${n<4?'Se abre al encontrar 4 palabras':'Juega con palabras que ya conoces'}</small></span></button>
<div class="grid home">${UNITS.map(u=>{const ls=lessons(u),p=ls.reduce((a,l)=>a+stars(l),0)/ls.length/3;return `<div class="card ${u===FAV?'wide':''}"><button data-a="go" data-h="${u.id}">${u===FAV?`<span class="pics">${words(u).slice(0,3).map(w=>`<span class="pic">${svg(w[0])}</span>`).join('')}</span>`:`<span class="pic">${svg(u.pic)}</span>`}<span class="en">${u.es}</span>${K().prizes?`<span class="meter" role="img" aria-label="${Math.round(p*100)} % completado"><i style="transform:scaleX(${p})"></i></span>`:''}</button></div>`}).join('')}</div></main>${nav('inicio')}`}

function groups(){const u=topic(),ls=lessons(u);return `<header>${back}<h1>${u.es}</h1></header><main><div class="grid rows" style="--c:${ls.length===4?2:3}">${ls.map(l=>`<div class="card"><button data-a="go" data-h="${l.key}"><span class="pic">${svg(l.pic)}</span><span class="name"><span class="en">${l.es}</span>${row(l)}</span></button></div>`).join('')}</div></main>${nav('inicio')}`}

function album(){const n=total(),f=feathers(),left=EVERY-n%EVERY;return `<header>${back}<h1>Mi álbum</h1></header><main>
<section class="hero">${pico(f)}<div><p class="q">${n} ${n===1?'estrella':'estrellas'}</p><span class="meter"><i style="transform:scaleX(${f>5?1:n%EVERY/EVERY})"></i></span><p>${f>5?'¡Pico tiene todas sus plumas!':`${left===1?'Falta 1 estrella':`Faltan ${left} estrellas`} para la próxima pluma de Pico.`}</p></div></section>
<div class="album">${ALL.map(l=>`<button class="stick ${stars(l)===3?'got':''}" data-a="go" data-h="${l.key}" aria-label="${l.es}, ${stars(l)} de 3 estrellas">${svg(l.pic)}${row(l)}</button>`).join('')}</div></main>${nav('album')}`}

function talk(){const p=PHRASES[V.on];return `<header>${back}<h1>Lo digo en inglés</h1></header><main><div class="bar">${p?again():`<span class="round speaker">${pico(K().prizes?feathers():0)}</span>`}<div class="q">${p?`<span lang="en">${EN(p[1])}</span>${K().sup==='always'?`<small>${p[2]}</small>`:''}`:'Toca lo que quieres decir'}</div>${p?esBtn(p[2]):''}</div>
<div class="grid mini" style="--c:4">${PHRASES.map((p,i)=>card(i,p[0],p[1],p[2],'phrase',V.on===i?'on':'',false)).join('')}</div></main>${nav('hablar')}`}

// Construir frases: comienzo, grupo y palabra. Es para comunicarse, así que no da estrellas ni corrige
const sentence=()=>V.b.say(V.ws[V.on],V.k);
const picks=()=>V.b?V.b.from.map(k=>({k,...LESSON(k)})):[];
function build(){const b=V.b,w=V.ws?.[V.on],p=w&&sentence(),one=b?.from.length===1,h=b&&'frases-'+b.id;
 const slot=(on,pic,go_,label,now)=>`<button class="slot ${on?'':'empty'} ${now?'now':''}" ${go_?`data-a="go" data-h="${go_}"`:'disabled'} aria-label="${label}">${on?svg(pic):''}</button>`;
 const strip=`<div class="bar strip say">${slot(b,b?.pic,b&&'frases',b?'Cambiar el comienzo: '+b.es:'Comienzo de la frase',!b)}${slot(w,w?.[0],w&&(one?'frases':h),w?'Cambiar la palabra: '+w[2]:'Palabra',b&&!w)}${b?.please?`<div class="slot ${w?'':'wait'}">${svg(UI.porfavor)}</div>`:''}<div class="q">${b?`<span lang="en">${p?EN(p[0]):b.en+' …'}</span>${K().sup==='always'||!p?`<small>${p?p[1]:b.es}</small>`:''}`:'Elige cómo empieza la frase'}</div>${b?again():`<span class="round speaker">${pico(K().prizes?feathers():0)}</span>`}${b?esBtn(p?p[1]:b.es):''}</div>`;
 const grid=!b?`<div class="grid mini" style="--c:4">${BUILD.map(x=>`<div class="card"><button data-a="begin" data-h="${x.id}" aria-label="${x.en}"><span class="pic">${svg(x.pic)}</span>${K().text?`<span class="en" lang="en">${x.en}</span>`:''}${K().sup==='always'||!K().text?`<span class="es">${x.es}</span>`:''}</button></div>`).join('')}</div>`
 :!V.ws?`<div class="grid mini" style="--c:${picks().length>8?5:picks().length===4||picks().length>6?4:3}">${picks().map(g=>`<div class="card"><button data-a="go" data-h="${h}-${g.k}"><span class="pic">${svg(g.pic)}</span><span class="en">${g.es}</span></button></div>`).join('')}</div>`
 :`<div class="grid mini" style="--c:3">${V.ws.map((x,i)=>card(i,x[0],x[1],x[2],'put',V.on===i?'on':'',false)).join('')}</div>`;
 return `<header>${back}${b?`<button class="round" data-a="go" data-h="${V.ws&&!one?h:'frases'}" aria-label="Volver">${V.ws&&!one?svg(LESSON(V.k).pic):strip3}</button>`:''}<h1>${V.ws&&!one?LESSON(V.k).es:'Mis frases'}</h1></header><main>${strip}${grid}</main>${b?foot('<span></span>','Otra frase','otra',!!w):nav('frases')}`}

const NEED=()=>Math.min(3,V.items.length);
function lesson(){const u=unit(),X=V.items,st=V.step;let b,f='';
 if(V.end)b=ending(u);
 else if(st===0){const all=V.seen.size===X.length;
  b=`<div class="grid" style="--c:${X.length===4?2:3}">${X.map(({w},i)=>card(i,w[0],w[1],w[2],'word',V.on===i?'on':V.seen.has(i)?'heard':'')).join('')}</div>`;f=foot(dots(V.seen.size,X.length,'palabras escuchadas'),'Seguir','fin',all)}
 else if(st===1){const t=V.order[V.n],{w,l}=X[t],es=`Busca: ${w[2]}`,n=V.n+(V.ok?1:0);
  b=`<div class="bar">${again()}<div class="q">${K().text||!K().voice?`<span lang="en">${EN(l.find(w))}</span>`:'Escucha y toca'}${K().sup==='always'?`<small>${es}</small>`:''}</div>${esBtn(es)}</div>
  <div class="grid pickone" style="--c:${V.opts.length===4?2:V.opts.length}">${V.opts.map(i=>`<div class="card ${V.ok?(i===t?'on yes':'off'):V.bad.includes(i)?'off':V.bad.length&&i===t?'on':''}"><button data-a="try" data-i="${i}" aria-label="${EN(X[i].w[1])}"><span class="pic">${svg(X[i].w[0])}</span>${V.ok&&i===t&&K().text?`<span class="en" lang="en">${EN(w[1])}</span>`:''}</button></div>`).join('')}</div>`;f=foot(dots(n,V.order.length,'palabras encontradas'),'Siguiente','next',V.ok)}
 else{const x=X[V.on],p=x&&u.say(x.w);
  b=`<div class="bar strip"><div class="slot">${svg(u.fp)}</div>${x?`<div class="slot">${svg(x.w[0])}</div>`:'<div class="slot empty"></div>'}<div class="q"><span lang="en">${p?EN(p[0]):u.en}</span>${K().sup==='always'||!p?`<small>${p?p[1]:u.fes}</small>`:''}</div>${p?again()+esBtn(p[1]):''}</div>
  <div class="grid mini" style="--c:3">${X.map(({w},i)=>card(i,w[0],w[1],w[2],'fill',V.on===i?'on':V.seen.has(i)?'heard':'',false)).join('')}</div>`;f=foot(dots(Math.min(V.seen.size,NEED()),NEED(),'frases'),'Listo','fin',V.seen.size>=NEED())}
 const up=!V.review&&topic().groups;
 return `<header>${back}${up?`<button class="round" data-a="go" data-h="${u.id}" aria-label="Volver a ${topic().es}">${svg(topic().pic)}</button>`:''}<h1>${u.es}</h1></header><main>${V.review?'':`<div class="steps">${STEPS.map(([p,t],i)=>`<button data-a="step" data-s="${i}" ${i===st?'aria-current="step"':''}>${svg(p)}<span>${t}${K().done[u.key]?.[i]?' ✓':''}</span></button>`).join('')}</div>`}${b}</main>${f}`}

function ending(u){const last=V.review||V.step===2,p=K().prizes;
 return `<div class="done">${pico(p?feathers():0,V.end.feather)}${V.review?'':row(u,V.end.star?V.step:-1)}<h2 lang="en">Well done!</h2><p>${V.end.feather?'¡Pico tiene una pluma nueva!':V.review?'Repaso terminado.':V.end.star&&p?(stars(u)===3?'¡Tienes las tres estrellas!':'¡Has ganado una estrella!'):'¡Muy bien!'}</p><button class="big ready" data-a="${last?'finish':'step'}" data-s="${V.step+1}">${last?'Terminar':'Seguir: '+STEPS[V.step+1][1]}</button></div>`}

const opt=(t,k,list)=>`<fieldset><legend>${t}</legend><div class="opts">${list.map(([v,l])=>`<button data-a="set" data-k="${k}" data-j='${JSON.stringify(v)}' aria-pressed="${K()[k]===v}">${l}</button>`).join('')}</div></fieldset>`;
const YN=[[true,'Sí'],[false,'No']];
function teacher(){const k=K(),hard=seen().filter(x=>k.log[logKey(x)].b===0);return `<header>${back}<h1>Ajustes del docente</h1></header><main><div class="panels">
<section class="panel"><h2>Alumno</h2><fieldset><legend>Perfil activo</legend><div class="opts">${KIDS.map(([p,n],i)=>`<button class="p" data-a="kid" data-i="${i}" aria-pressed="${S.kid===i}" aria-label="${n}">${svg(p)}</button>`).join('')}</div></fieldset>
<p class="sm">Cada animal es un alumno, sin nombres ni datos personales. Los ajustes y el progreso son distintos para cada uno y se guardan solo en este dispositivo.</p></section>
<section class="panel"><h2>Progreso</h2><p class="sm">Palabras encontradas sin ayuda la última vez.</p><div class="prog">${UNITS.map(u=>{const w=lessons(u).flatMap(items),n=w.filter(x=>k.log[logKey(x)]?.b>0).length;return `<div><span>${u.es}</span><b><i style="width:${n/w.length*100}%"></i></b><span>${n} de ${w.length}</span></div>`}).join('')}</div>
<h3>Para reforzar</h3><p>${hard.length?hard.slice(0,12).map(x=>`<span lang="en">${EN(x.w[1])}</span> (${x.w[2]})`).join(', ')+'.':'Ninguna palabra pendiente.'}</p><button class="del" data-a="wipe">${wipe?'Pulsa otra vez para borrar':'Borrar el progreso de este perfil'}</button></section>
<section class="panel"><h2>Dificultad y apoyo</h2>${opt('Palabras por grupo','words',[[3,'3'],[4,'4'],[6,'6']])}${opt('Opciones en Encuentra','opts',[['auto','Automática'],[2,'2'],[3,'3'],[4,'4']])}${k.opts==='auto'?`<p class="sm" style="margin:-10px 0 18px">Empieza con 2 y sube o baja según los aciertos. Ahora: ${k.lvl}.</p>`:''}${opt('Apoyo en español','sup',[['always','Siempre'],['tap','Al tocar ES'],['never','Nunca']])}${opt('Mostrar la palabra escrita','text',YN)}</section>
<section class="panel"><h2>Sonido, movimiento y premios</h2>${opt('Voz','voice',YN)}${opt('Velocidad de la voz en inglés','rate',[[.6,'Lenta'],[.8,'Pausada'],[1,'Normal']])}${opt('Acento','acc',[['en-US','Americano'],['en-GB','Británico']])}${opt('Animaciones suaves','motion',YN)}${opt('Estrellas, álbum y plumas','prizes',YN)}</section>
<section class="panel"><h2>Mis favoritos</h2><p class="sm" style="margin-bottom:10px">Elige entre 3 y 6 intereses del alumno.</p><div class="opts">${FAV.words.map((w,i)=>`<button class="p" data-a="fav" data-i="${i}" aria-pressed="${k.fav.includes(i)}" aria-label="${w[2]}">${svg(w[0])}</button>`).join('')}</div>
<p class="sm" style="margin-top:16px">Pictogramas: autor Sergio Palao, procedencia <a href="https://arasaac.org">ARASAAC</a>, licencia <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es">CC BY-NC-SA</a>, propiedad del Gobierno de Aragón. Uso no comercial. Letra Andika, de SIL. Voz inglesa creada con Kokoro.</p></section></div></main>`}

// ---------- Pintar ----------
// Dentro de una pantalla solo se cambia lo que ha cambiado, para que nada parpadee
function morph(a,b){if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b);return}
 if(a.nodeType===3){if(a.data!==b.data)a.data=b.data;return}
 for(const {name} of[...a.attributes])if(!b.hasAttribute(name))a.removeAttribute(name);
 for(const {name,value} of b.attributes)if(a.getAttribute(name)!==value)a.setAttribute(name,value);
 const x=[...a.childNodes],y=[...b.childNodes];y.forEach((n,i)=>x[i]?morph(x[i],n):a.append(n));x.slice(y.length).forEach(n=>n.remove())}
let shown='';
function draw(){const t=document.createElement('div'),screen=[V.view,V.unit,V.g,V.step,!!V.end,V.b?.id,V.k].join();
 t.innerHTML=({home,groups,album,talk,lesson,teacher,build})[V.view]();document.body.classList.toggle('motion',K().motion);
 if(screen!==shown){app.replaceChildren(...t.childNodes);app.classList.remove('enter');void app.offsetWidth;app.classList.add('enter');scrollTo(0,0);shown=screen}
 else{const n=document.createElement('div');n.append(...t.childNodes);const x=[...app.childNodes],y=[...n.childNodes];y.forEach((c,i)=>x[i]?morph(x[i],c):app.append(c));x.slice(y.length).forEach(c=>c.remove())}
}

// ---------- Rutas: el botón Atrás del móvil vuelve a la pantalla anterior ----------
let starting;
function route(){hush();hint=wipe=false;const [u,g]=location.hash.slice(1).split('-'),t=UNITS.find(x=>x.id===u),view={hablar:'talk',docente:'teacher',album:K().prizes&&'album'}[u];
 if(u==='frases'){const [,b,...k]=location.hash.slice(1).split('-'),x=BUILD.find(x=>x.id===b);V={view:'build',b:x};
  if(x){const key=x.from.length===1?x.from[0]:k.join('-');if(x.from.includes(key)){V.k=key;V.ws=buildWords(x,key)}}}
 else if(view)V={view};
 else if(u==='repaso'&&seen().length>3){V={review:true};step(1)}
 else if(!t)V={view:'home'};
 else{const i=t.groups?t.groups.findIndex(x=>x.id===g):0;V={unit:u,g:i,view:'groups'};if(i>=0)step(0)}
 draw();if(starting){say(...both(starting.en,starting.es));starting=0}}
const go=h=>{if(location.hash==='#'+h)route();else location.hash=h;return true};
addEventListener('hashchange',route);

// ---------- Acciones ----------
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const choices=()=>K().opts==='auto'?K().lvl:K().opts;
function round(){const t=V.order[V.n],rest=mix(V.items.keys()).filter(i=>i!==t).slice(0,choices()-1);
 V.opts=[t,...rest].sort((a,b)=>a-b);V.bad=[];V.ok=false;ask()}
const ask=()=>{const {w,l}=V.items[V.order[V.n]];say(...both(l.find(w),w[2]))};
const phrase=()=>{const p=unit().say(V.items[V.on].w);say(...both(p[0],p[1]))},tell=()=>{const p=PHRASES[V.on];say(...both(p[1],p[2]))};
function step(s){V={view:'lesson',unit:V.unit,g:V.g,review:V.review,step:s,seen:new Set,helped:0};V.items=V.review?review():items(unit());
 if(s===1){V.order=mix(V.items.keys());V.n=0;round()}}
function finish(){const f=feathers(),u=unit(),isNew=!V.review&&!K().done[u.key]?.[V.step];
 if(!V.review)(K().done[u.key]??=[])[V.step]=1;
 // La dificultad cambia solo entre partidas, nunca a mitad
 if(V.step===1){const k=K(),n=V.order.length;if(V.helped<=n/6)k.lvl=Math.min(4,k.lvl+1);else if(V.helped>=n/2)k.lvl=Math.max(2,k.lvl-1)}
 save();V.end={star:isNew,feather:K().prizes&&feathers()>f};say([BRAVO,'en'])}
const A={
 go(d){return go(d.h)},
 finish(){return go(V.review?'inicio':topic().groups?V.unit:'inicio')},
 step(d){hush();step(+d.s)},
 es(d){say([d.t,'es']);return true},
 word(d){V.on=+d.i;V.seen.add(V.on);const {w}=V.items[V.on];say(...both(w[1],w[2]))},
 phrase(d){V.on=+d.i;tell()},
 fill(d){V.on=+d.i;V.seen.add(V.on);phrase()},
 begin(d){const b=BUILD.find(x=>x.id===d.h);location.hash='frases-'+b.id;starting=b;return true},
 put(d){V.on=+d.i;const p=sentence();say(...both(p[0],p[1]))},
 otra(){return go('frases')},
 again(){if(V.view==='build'){const p=V.ws?.[V.on]?sentence():[V.b.en,V.b.es];say(...both(p[0],p[1]))}else if(V.view==='talk')tell();else if(V.step===1)ask();else phrase();return true},
 try(d){const i=+d.i,X=V.items,t=V.order[V.n],x=X[t];if(V.ok){say([X[i].w[1],'en']);return true}
  if(i===t){V.ok=true;const k=logKey(x),b=K().log[k]?.b||0;K().log[k]={b:V.bad.length?0:Math.min(3,b+1),t:TODAY};if(V.bad.length)V.helped++;save();say(['Yes.','en'],[x.w[1],'en'])}
  else{if(!V.bad.includes(i))V.bad.push(i);say([X[i].w[1],'en'],[x.l.find(x.w),'en'])}},
 next(){if(V.n+1<V.order.length){V.n++;round()}else finish()},
 fin(){finish()},
 kid(d){S.kid=+d.i;wipe=false;save()},
 set(d){K()[d.k]=JSON.parse(d.j);save();if(['rate','acc','voice'].includes(d.k)){say([SAMPLE,'en']);if(d.k==='acc')keep()}},
 fav(d){const f=K().fav,i=+d.i;if(f.includes(i)){if(f.length>3)K().fav=f.filter(x=>x!==i)}else if(f.length<6)K().fav=[...f,i].sort((a,b)=>a-b);save()},
 wipe(){if(wipe){Object.assign(K(),{log:{},done:{},lvl:2});save()}wipe=!wipe}};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled&&!A[b.dataset.a](b.dataset))draw()});
// La rueda se abre manteniéndola pulsada, para que el niño no entre sin querer
let hold;const start=e=>{if(!e.target.closest('#gear')||hold||(e.key&&e.key!=='Enter'&&e.key!==' '))return;hold=setTimeout(()=>{hold=0;go('docente')},1500)};
const stop=()=>{if(hold){clearTimeout(hold);hold=0;hint=true;draw()}};
app.addEventListener('pointerdown',start);app.addEventListener('keydown',start);
for(const x of['pointerup','pointercancel','keyup'])addEventListener(x,stop);
app.addEventListener('contextmenu',e=>{if(e.target.closest('button'))e.preventDefault()});
// Uso sin conexión e instalación en la pantalla de inicio
const sw='serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&!window.PIC,keep=()=>{if(sw)navigator.serviceWorker.ready.then(r=>r.active.postMessage({audio:folder()}))};
if(sw){navigator.serviceWorker.register('sw.js').catch(()=>{});keep()}
route();
}
