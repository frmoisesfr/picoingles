{
// ---------- Estado, guardado solo en este dispositivo ----------
const KEY='ingles-pictos-1',base=()=>({words:6,opts:3,sup:'tap',text:true,voice:true,rate:.8,acc:'en-GB',motion:false,fav:[0,1,2,3,4,5],log:{},done:{}});
let S={kid:0,kids:KIDS.map(base)};
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)S={kid:o.kid,kids:KIDS.map((_,i)=>({...base(),...o.kids[i]}))}}catch{}
// Progreso de la primera versión, cuando todos los animales eran un solo tema
for(const k of S.kids)for(const w in k.log)if(w.startsWith('animales:')){k.log[w.replace('animales',w.endsWith(':fish')?'agua':'tierra')]=k.log[w];delete k.log[w]}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},K=()=>S.kids[S.kid];
let V={view:'home'},wipe=false,hint=false;
const app=document.getElementById('app'),svg=c=>`<img src="${window.PIC?.[c]||`pictos/${c}.webp`}" alt="" draggable="false">`;
const topic=()=>UNITS.find(u=>u.id===V.unit);
// Una lección es un tema sin grupos o un grupo, que hereda la frase de su tema
const lessons=u=>u.groups?u.groups.map(g=>({...u,...g,id:u.id,key:u.id+'-'+g.id})):[{...u,key:u.id}];
const unit=()=>lessons(topic())[V.g||0];
const words=u=>u.id==='favoritos'?K().fav.map(i=>u.words[i]):u.words.slice(0,K().words);

// ---------- Voz ----------
// El inglés son grabaciones (carpeta audio/); el español, la voz del dispositivo
const synth=window.speechSynthesis,player=new Audio(),clips=new Map(),CLIPS=new Set(allTexts().map(audioId)),RATE={.6:.82,.8:1,1:1.15};
let turn=0,unlocked=false;
const folder=()=>K().acc==='en-US'?'us':'gb';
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
function hush(){turn++;player.pause();synth?.cancel()}
async function say(...parts){hush();if(!K().voice)return;const me=turn;
 for(const [t,l] of parts){if(me!==turn)return;if(l==='es'||!await play(t,me))await speak(t,l);if(me===turn)await new Promise(r=>setTimeout(r,180))}}
// Los móviles solo dejan sonar tras un toque: el primero desbloquea el reproductor
addEventListener('click',()=>{if(unlocked)return;unlocked=true;player.src='data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQIAAAAAAA==';player.play().catch(()=>{});synth?.getVoices()},true);
const both=(en,es)=>K().sup==='always'?[[en,'en'],[es,'es']]:[[en,'en']];

// ---------- Piezas ----------
const card=(i,p,en,es,act,cls='')=>`<div class="card ${cls}"><button data-a="${act}" data-i="${i}" aria-label="${en}"><span class="pic">${svg(p)}</span>${K().text?`<span class="en" lang="en">${en}</span>`:''}${K().sup==='always'?`<span class="es">${es}</span>`:''}</button>${K().sup==='tap'?`<button class="esb" data-a="es" data-t="${es}" aria-label="Oír en español">ES</button>`:''}</div>`;
const nav=()=>`<nav><div>${[['home','37810','Aprender'],['talk','6517','Hablar']].map(([v,p,t])=>`<button data-a="go" data-v="${v}" ${(V.view==='talk')===(v==='talk')?'aria-current="page"':''}>${svg(p)}${t}</button>`).join('')}</div></nav>`;
const back=`<button class="round" data-a="go" data-v="home" aria-label="Volver al inicio">${svg('2317')}</button>`;
const esBtn=t=>K().sup==='tap'?`<button class="round" data-a="es" data-t="${t}" aria-label="Oír en español"><b>ES</b></button>`:'';
const again=`<button class="round" data-a="again" aria-label="Escuchar otra vez">${svg('26628')}</button>`;

function home(){return `<header><img class="logo" src="${window.LOGO||'iconos/logo.svg'}" alt=""><h1>Pico Inglés<small>¿Qué aprendemos hoy?</small></h1><span class="round" role="img" aria-label="Perfil ${KIDS[S.kid][1]}">${svg(KIDS[S.kid][0])}</span><button class="round" id="gear" aria-label="Ajustes del docente: mantén pulsado">${svg('9172')}</button></header>
<main>${hint?'<p class="note" role="status">Docente: mantén pulsada la rueda dos segundos para abrir los ajustes.</p>':''}
<div class="grid home">${UNITS.map(u=>`<div class="card ${u.id==='favoritos'?'wide':''}"><button data-a="unit" data-u="${u.id}">${u.id==='favoritos'?`<span class="pics">${words(u).slice(0,3).map(w=>`<span class="pic">${svg(w[0])}</span>`).join('')}</span>`:`<span class="pic">${svg(u.pic)}</span>`}<span class="en">${u.es}</span></button></div>`).join('')}</div></main>${nav()}`}

function groups(){const u=topic(),ls=lessons(u);return `<header>${back}<h1>${u.es}</h1></header><main><div class="grid" style="--c:${ls.length===4?2:3}">${ls.map((l,i)=>`<div class="card"><button data-a="group" data-g="${u.groups[i].id}"><span class="pic">${svg(l.pic)}</span><span class="en">${l.es}${[0,1,2].every(s=>K().done[l.key]?.[s])?' ✓':''}</span></button></div>`).join('')}</div></main>${nav()}`}

function talk(){return `<header><h1>Lo digo en inglés</h1></header><main><div class="grid" style="--c:4">${PHRASES.map((p,i)=>card(i,p[0],p[1],p[2],'phrase',V.on===i?'on':'')).join('')}</div></main>${nav()}`}

function lesson(){const u=unit(),ws=words(u),st=V.step,d=K().done[u.key]||[];let b;
 if(st===0)b=`<div class="grid" style="--c:${ws.length===4?2:3}">${ws.map((w,i)=>card(i,w[0],w[1],w[2],'word',V.on===i?'on':'')).join('')}</div>`;
 else if(V.end)b=`<div class="done">${svg('11599')}<h1 style="flex:none" lang="en">Well done!</h1><p>¡Muy bien!</p><button class="big" data-a="${st===1?'step':'finish'}" data-s="2">${st===1?'Seguir: Dilo':'Terminar'}</button></div>`;
 else if(st===1){const w=ws[V.order[V.n]],es=`Busca: ${w[2]}`;
  b=`<div class="bar">${again}<div class="q">${K().text||!K().voice?`<span lang="en">${u.find(w)}</span>`:'Escucha y toca'}${K().sup==='always'?`<small>${es}</small>`:''}</div>${esBtn(es)}<button class="big" data-a="next" ${V.ok?'':'disabled'}>Siguiente</button></div>
  <div class="grid ${V.opts.length===3?'tri':''}" style="--c:${V.opts.length===4?2:V.opts.length}">${V.opts.map(i=>`<div class="card ${V.ok?(i===V.order[V.n]?'on':'off'):V.bad.includes(i)?'off':V.bad.length&&i===V.order[V.n]?'on':''}"><button data-a="try" data-i="${i}" aria-label="${ws[i][1]}"><span class="pic">${svg(ws[i][0])}</span>${V.ok&&i===V.order[V.n]&&K().text?`<span class="en" lang="en">${ws[i][1]}</span>`:''}</button></div>`).join('')}</div>
  <div class="dots" role="img" aria-label="${V.n+(V.ok?1:0)} de ${V.order.length}">${V.order.map((_,i)=>`<i class="${i<V.n+(V.ok?1:0)?'y':''}"></i>`).join('')}</div>`}
 else{const w=ws[V.on],p=w&&u.say(w);
  b=`<div class="bar strip"><div class="slot">${svg(u.fp)}</div>${w?`<div class="slot">${svg(w[0])}</div>`:'<div class="slot empty"></div>'}<div class="q"><span lang="en">${p?p[0]:u.en}</span>${K().sup==='always'||!p?`<small>${p?p[1]:u.fes}</small>`:''}</div>${p?again+esBtn(p[1])+'<button class="big" data-a="fin">Listo</button>':''}</div>
  <div class="grid" style="--c:${ws.length===4?4:3}">${ws.map((x,i)=>card(i,x[0],x[1],x[2],'fill',V.on===i?'on':'')).join('')}</div>`}
 return `<header>${back}${topic().groups?`<button class="round" data-a="unit" data-u="${u.id}" aria-label="Volver a ${topic().es}">${svg(topic().pic)}</button>`:''}<h1>${u.es}</h1></header><main><div class="steps">${STEPS.map(([p,t],i)=>`<button data-a="step" data-s="${i}" ${i===st?'aria-current="step"':''}>${svg(p)}<span>${t}${d[i]?' ✓':''}</span></button>`).join('')}</div>${b}</main>`}

const opt=(t,k,list)=>`<fieldset><legend>${t}</legend><div class="opts">${list.map(([v,l])=>`<button data-a="set" data-k="${k}" data-j='${JSON.stringify(v)}' aria-pressed="${K()[k]===v}">${l}</button>`).join('')}</div></fieldset>`;
const YN=[[true,'Sí'],[false,'No']];
function teacher(){const k=K();return `<header>${back}<h1>Ajustes del docente</h1></header><main><div class="panels">
<section class="panel"><h2>Alumno</h2><fieldset><legend>Perfil activo</legend><div class="opts">${KIDS.map(([p,n],i)=>`<button class="p" data-a="kid" data-i="${i}" aria-pressed="${S.kid===i}" aria-label="${n}">${svg(p)}</button>`).join('')}</div></fieldset>
<p class="sm">Cada animal es un alumno, sin nombres ni datos personales. Los ajustes y el progreso son distintos para cada uno y se guardan solo en este dispositivo.</p>
<h2 style="margin-top:20px">Palabras encontradas sin ayuda</h2><div class="prog">${UNITS.map(u=>{const w=lessons(u).flatMap(words),n=w.filter(x=>k.log[u.id+':'+x[1]]===1).length;return `<div><span>${u.es}</span><b><i style="width:${n/w.length*100}%"></i></b><span>${n} de ${w.length}</span></div>`}).join('')}</div>
<p class="sm">Cuenta el último intento de cada palabra.</p><button class="del" data-a="wipe">${wipe?'Pulsa otra vez para borrar':'Borrar el progreso de este perfil'}</button></section>
<section class="panel"><h2>Dificultad y apoyo</h2>${opt('Palabras por grupo','words',[[3,'3'],[4,'4'],[6,'6']])}${opt('Opciones en Encuentra','opts',[[2,'2'],[3,'3'],[4,'4']])}${opt('Apoyo en español','sup',[['always','Siempre'],['tap','Al tocar ES'],['never','Nunca']])}${opt('Mostrar la palabra escrita','text',YN)}</section>
<section class="panel"><h2>Sonido y movimiento</h2>${opt('Voz','voice',YN)}${opt('Velocidad de la voz en inglés','rate',[[.6,'Lenta'],[.8,'Pausada'],[1,'Normal']])}${opt('Acento','acc',[['en-GB','Británico'],['en-US','Americano']])}${opt('Animaciones','motion',YN)}</section>
<section class="panel"><h2>Mis favoritos</h2><p class="sm" style="margin-bottom:10px">Elige entre 3 y 6 intereses del alumno.</p><div class="opts">${UNITS.find(u=>u.id==='favoritos').words.map((w,i)=>`<button class="p" data-a="fav" data-i="${i}" aria-pressed="${k.fav.includes(i)}" aria-label="${w[2]}">${svg(w[0])}</button>`).join('')}</div>
<p class="sm" style="margin-top:16px">Pictogramas: autor Sergio Palao, procedencia <a href="https://arasaac.org">ARASAAC</a>, licencia <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/deed.es">CC BY-NC-SA</a>, propiedad del Gobierno de Aragón. Uso no comercial. Letra Andika, de SIL. Voz inglesa creada con Kokoro.</p></section></div></main>`}

function draw(){app.className=K().motion?'motion':'';const y=scrollY;app.innerHTML=({home,groups,talk,lesson,teacher})[V.view]();scrollTo(0,y)}

// ---------- Rutas: el botón Atrás del móvil vuelve a la pantalla anterior ----------
function route(){hush();hint=wipe=false;const [u,g]=location.hash.slice(1).split('-'),t=UNITS.find(x=>x.id===u);
 if(u==='hablar'||u==='docente')V={view:u==='hablar'?'talk':'teacher'};
 else if(!t)V={view:'home'};
 else{const i=t.groups?t.groups.findIndex(x=>x.id===g):0;V={unit:u,g:i,view:'groups'};if(i>=0)step(0)}
 draw();scrollTo(0,0)}
const open_=h=>{if(location.hash==='#'+h)route();else location.hash=h;return true};
addEventListener('hashchange',route);

// ---------- Acciones ----------
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function round(){const n=words(unit()).length,t=V.order[V.n],rest=mix([...Array(n).keys()].filter(i=>i!==t)).slice(0,K().opts-1);
 V.opts=[t,...rest].sort((a,b)=>a-b);V.bad=[];V.ok=false;ask()}
const ask=()=>{const u=unit(),w=words(u)[V.order[V.n]];say(...both(u.find(w),w[2]))};
function step(s){V={view:'lesson',unit:V.unit,g:V.g,step:s};if(s===1){V.order=mix(words(unit()).keys());V.n=0;round()}}
function done(s){const d=K().done;(d[unit().key]??=[])[s]=1;save()}
const A={
 go(d){return open_({home:'inicio',talk:'hablar'}[d.v])},
 unit(d){return open_(d.u)},
 group(d){return open_(V.unit+'-'+d.g)},
 finish(){return open_(V.unit)},
 step(d){hush();step(+d.s)},
 es(d){say([d.t,'es']);return true},
 word(d){V.on=+d.i;const w=words(unit())[V.on];(V.seen??=new Set).add(V.on);say(...both(w[1],w[2]));if(V.seen.size===words(unit()).length)done(0)},
 phrase(d){V.on=+d.i;const p=PHRASES[V.on];say(...both(p[1],p[2]))},
 fill(d){V.on=+d.i;const p=unit().say(words(unit())[V.on]);say(...both(p[0],p[1]))},
 again(){if(V.step===1)ask();else{const p=unit().say(words(unit())[V.on]);say(...both(p[0],p[1]))}return true},
 try(d){const i=+d.i,u=unit(),ws=words(u),t=V.order[V.n];if(V.ok){say([ws[i][1],'en']);return true}
  if(i===t){V.ok=true;K().log[u.id+':'+ws[t][1]]=V.bad.length?0:1;save();say(['Yes.','en'],[ws[t][1],'en'])}
  else{if(!V.bad.includes(i))V.bad.push(i);say([ws[i][1],'en'],[u.find(ws[t]),'en'])}},
 next(){if(V.n+1<V.order.length){V.n++;round()}else{V.end=true;done(1);say([BRAVO,'en'])}},
 fin(){V.end=true;done(2);say([BRAVO,'en'])},
 kid(d){S.kid=+d.i;wipe=false;save()},
 set(d){K()[d.k]=JSON.parse(d.j);save();if(['rate','acc','voice'].includes(d.k))say([SAMPLE,'en'])},
 fav(d){const f=K().fav,i=+d.i;if(f.includes(i)){if(f.length>3)K().fav=f.filter(x=>x!==i)}else if(f.length<6)K().fav=[...f,i].sort((a,b)=>a-b);save()},
 wipe(){if(wipe){K().log={};K().done={};save()}wipe=!wipe}};
app.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const sel=[...app.querySelectorAll('button')].indexOf(b),v=V.view,s=V.step;
 if(A[b.dataset.a](b.dataset))return;draw();if(V.view!==v||V.step!==s)scrollTo(0,0);else app.querySelectorAll('button')[sel]?.focus({preventScroll:true})});
// La rueda se abre manteniéndola pulsada, para que el niño no entre sin querer
let hold;const start=e=>{if(!e.target.closest('#gear')||hold||(e.key&&e.key!=='Enter'&&e.key!==' '))return;hold=setTimeout(()=>{hold=0;open_('docente')},1500)};
const stop=()=>{if(hold){clearTimeout(hold);hold=0;hint=true;draw()}};
app.addEventListener('pointerdown',start);app.addEventListener('keydown',start);
for(const x of['pointerup','pointercancel','keyup'])addEventListener(x,stop);
app.addEventListener('contextmenu',e=>{if(e.target.closest('button'))e.preventDefault()});
route();
// Uso sin conexión e instalación en la pantalla de inicio
if('serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&!window.PIC){navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.serviceWorker.ready.then(r=>r.active.postMessage({audio:folder()}))}
}
