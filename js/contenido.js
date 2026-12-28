// CONTENIDO DE PICO INGLÉS
// Cada palabra: [número de pictograma ARASAAC, inglés, español, inglés dentro de la frase (opcional), frase entera en español (opcional)]
// Cada tema puede tener una lista de palabras o varios grupos cortos de 6.
// Después de añadir palabras, ejecuta: python3 herramientas/pictos.py

// El contenido está en inglés americano. Con el acento británico, estas palabras cambian al mostrarlas y al decirlas
const BRIT={eraser:'rubber',cookie:'biscuit',cookies:'biscuits',yogurt:'yoghurt',ladybug:'ladybird',ladybugs:'ladybirds',cafeteria:'dining room',bathroom:'toilet',Bathroom:'Toilet',sick:'ill','teddy bear':'teddy'};
const brit=t=>t.replace(new RegExp(`\\b(${Object.keys(BRIT).join('|')})\\b`,'g'),w=>BRIT[w]);

const F={ // Frases modelo: lo que se pide en Encuentra y lo que se dice en Dilo
 pedir:{fp:'28431',find:w=>`Find the ${w[1]}`,en:'Can I have … please?',fes:'¿Me das … por favor?',say:w=>[`Can I have the ${w[1]}, please?`,`¿Me das ${w[2]}, por favor?`]},
 donde:{fp:'7764',find:w=>`Find the ${w[1]}`,en:'Where is …?',fes:'¿Dónde está …?',say:w=>[`Where is the ${w[1]}?`,`¿Dónde está ${w[2]}?`]},
 quiero:{fp:'5441',find:w=>`Find the ${w[1]}`,en:'I want … please',fes:'Quiero … por favor',say:w=>[`I want ${w[3]||w[1]}, please.`,`Quiero ${w[2]}, por favor.`]},
 veo:{fp:'6564',find:w=>`Find the ${w[1]}`,en:'I can see …',fes:'Veo …',say:w=>[`I can see ${w[3]||'a '+w[1]}.`,`Veo ${w[2]}.`]},
 toco:{fp:'34098',find:w=>`Touch the ${w[1]}`,en:'I touch my …',fes:'Me toco …',say:w=>[`I touch my ${w[1]}.`,`Me toco ${w[2]}.`]}
};

const UNITS=[
{id:'cuerpo',es:'Cuerpo humano',pic:'2728',...F.toco,groups:[
 {id:'cara',es:'La cara',pic:'31915',words:[
  ['6573','eye','el ojo'],['2887','nose','la nariz'],['2663','mouth','la boca'],['2871','ear','la oreja'],['2737','teeth','los dientes'],['2851','hair','el pelo']]},
 {id:'grandes',es:'El cuerpo',pic:'29145',words:[
  ['2673','head','la cabeza'],['2669','arm','el brazo'],['2928','hand','la mano'],['8666','leg','la pierna'],['25327','foot','el pie'],['2786','tummy','la barriga']]},
 {id:'mas',es:'Más partes',pic:'2810',words:[
  ['3298','finger','el dedo'],['2810','knee','la rodilla'],['2707','elbow','el codo'],['2977','shoulder','el hombro'],['25040','neck','el cuello'],['2748','back','la espalda']]}]},
{id:'clase',es:'Colegio y clase',pic:'32446',...F.pedir,groups:[
 {id:'mochila',es:'Mi mochila',pic:'2475',words:[
  ['2440','pencil','el lápiz'],['25191','book','el libro'],['2359','notebook','el cuaderno'],['8575','pencil case','el estuche'],['2409','eraser','la goma'],['2475','backpack','la mochila']]},
 {id:'material',es:'Material',pic:'34153',words:[
  ['2591','scissors','las tijeras'],['4951','crayons','las pinturas'],['2510','glue','el pegamento'],['2815','ruler','la regla'],['8349','paper','el papel'],['2523','paintbrush','el pincel']]},
 {id:'aula',es:'La clase',pic:'9815',...F.donde,words:[
  ['3155','chair','la silla'],['3129','table','la mesa'],['2526','board','la pizarra'],['3244','door','la puerta'],['2611','window','la ventana'],['7190','computer','el ordenador']]},
 {id:'colegio',es:'El colegio',pic:'3082',...F.donde,words:[
  ['2456','teacher','la maestra'],['33064','playground','el patio'],['6063','library','la biblioteca'],['33076','gym','el gimnasio'],['9824','cafeteria','el comedor'],['2430','bathroom','el baño']]}]},
{id:'comida',es:'Comida',pic:'4610',...F.quiero,groups:[
 {id:'basicos',es:'Cada día',pic:'2445',words:[
  ['2248','water','agua'],['2445','milk','leche'],['2494','bread','pan'],['2541','cheese','queso'],['2427','egg','un huevo','an egg'],['39387','rice','arroz']]},
 {id:'fruta',es:'Fruta',pic:'28339',words:[
  ['2462','apple','una manzana','an apple'],['2530','banana','un plátano','a banana'],['2483','orange','una naranja','an orange'],['2400','strawberry','una fresa','a strawberry'],['2561','pear','una pera','a pear'],['2557','watermelon','sandía']]},
 {id:'verdura',es:'Verdura',pic:'29131',words:[
  ['2619','carrot','una zanahoria','a carrot'],['2594','tomato','un tomate','a tomato'],['2503','potato','una patata','a potato'],['2323','onion','una cebolla','an onion'],['2446','lettuce','lechuga'],['7150','corn','maíz']]},
 {id:'platos',es:'Platos',pic:'2532',words:[
  ['4952','chicken','pollo'],['25670','fish','pescado'],['2383','spaghetti','espaguetis'],['2573','soup','sopa'],['2527','pizza','pizza'],['2377','salad','ensalada']]},
 {id:'postres',es:'Postres',pic:'7216',words:[
  ['11382','ice cream','helado'],['2579','cake','tarta'],['8312','cookie','una galleta','a cookie'],['25940','chocolate','chocolate'],['2618','yogurt','un yogur','a yogurt'],['11461','juice','zumo']]}]},
{id:'tierra',es:'Animales terrestres',pic:'35857',...F.veo,groups:[
 {id:'casa',es:'En casa',pic:'25654',words:[
  ['7202','dog','un perro'],['7114','cat','un gato'],['2351','rabbit','un conejo'],['2490','bird','un pájaro'],['2546','mouse','un ratón'],['26503','tortoise','una tortuga']]},
 {id:'granja',es:'La granja',pic:'3337',words:[
  ['2609','cow','una vaca'],['2294','horse','un caballo'],['2489','sheep','una oveja'],['24972','pig','un cerdo'],['2403','hen','una gallina'],['25887','goat','una cabra']]},
 {id:'selva',es:'Salvajes',pic:'3385',words:[
  ['25187','lion','un león'],['2372','elephant','un elefante','an elephant'],['2477','monkey','un mono'],['2437','giraffe','una jirafa'],['2590','tiger','un tigre'],['2324','zebra','una cebra']]},
 {id:'bosque',es:'El bosque',pic:'2666',words:[
  ['2488','bear','un oso'],['2623','fox','un zorro'],['5892','wolf','un lobo'],['25815','squirrel','una ardilla'],['3263','deer','un ciervo'],['26829','hedgehog','un erizo']]},
 {id:'bichos',es:'Bichos',pic:'7134',words:[
  ['2239','bee','una abeja'],['2425','ant','una hormiga','an ant'],['38275','spider','una araña'],['8061','snail','un caracol'],['2924','ladybug','una mariquita'],['26200','butterfly','una mariposa']]}]},
{id:'agua',es:'Animales acuáticos',pic:'35853',...F.veo,groups:[
 {id:'mar',es:'El mar',pic:'2925',words:[
  ['2520','fish','un pez'],['2268','whale','una ballena'],['2732','dolphin','un delfín'],['2589','shark','un tiburón'],['3379','octopus','un pulpo','an octopus'],['2920','jellyfish','una medusa']]},
 {id:'costa',es:'La playa',pic:'2826',words:[
  ['2312','crab','un cangrejo'],['3310','starfish','una estrella de mar'],['2672','seahorse','un caballito de mar'],['10241','turtle','una tortuga marina'],['2397','seal','una foca'],['3243','penguin','un pingüino']]},
 {id:'rio',es:'El río',pic:'2811',words:[
  ['28473','frog','una rana'],['28479','duck','un pato'],['2337','swan','un cisne'],['2343','crocodile','un cocodrilo'],['2424','hippo','un hipopótamo'],['6158','otter','una nutria','an otter']]}]},
{id:'colores',es:'Colores',pic:'5968',fp:'37826',find:w=>`Find ${w[1]}`,en:'I like …',fes:'Me gusta …',
 say:w=>[`I like ${w[1]}.`,`Me gusta el ${w[2]}.`],words:[
 ['2808','red','rojo'],['4869','blue','azul'],['4887','green','verde'],['2648','yellow','amarillo'],['2888','orange','naranja'],['2907','purple','morado']]},
{id:'emociones',es:'Cómo estoy',pic:'37998',fp:'6632',find:w=>`Who is ${w[1]}?`,en:'I am …',fes:'Yo estoy…',
 say:w=>[`I am ${w[1]}.`,w[4]],words:[
 ['35547','happy','alegre','','Estoy alegre.'],['35545','sad','triste','','Estoy triste.'],['35539','angry','enfado','','Siento enfado.'],['7257','sleepy','sueño','','Tengo sueño.'],['35535','scared','miedo','','Tengo miedo.'],['7040','sick','me encuentro mal','','Me encuentro mal.']]},
{id:'jugar',es:'Jugar',pic:'23392',fp:'6537',find:w=>`Find the ${w[1]}`,en:'I want to play with …',fes:'Quiero jugar con …',
 say:w=>[`I want to play with the ${w[1]}.`,`Quiero jugar con ${w[2]}.`],words:[
 ['3241','ball','la pelota'],['2540','puzzle','el puzle'],['4945','teddy bear','el osito'],['2339','car','el coche'],['2603','train','el tren'],['2350','kite','la cometa']]},
{id:'favoritos',es:'Mis favoritos',pic:'37826',fp:'37826',find:w=>`Find the ${w[1]}`,en:'I like …',fes:'Me gusta …',
 say:w=>[`I like the ${w[1]}.`,`Me gusta ${w[2]}.`],words:[
 ['2738','dinosaur','el dinosaurio'],['2344','rocket','el cohete'],['2264','plane','el avión'],['25187','lion','el león'],['2372','elephant','el elefante'],['6208','robot','el robot'],
 ['4644','star','la estrella'],['2933','moon','la luna'],['2417','guitar','la guitarra'],['5950','castle','el castillo'],['5572','dragon','el dragón'],['26200','butterfly','la mariposa']]}];

const PHRASES=[['6522','Hello!','¡Hola!'],['12252','Help, please.','Ayuda, por favor.'],['34713','My turn, please.','Me toca, por favor.'],['2430','Bathroom, please.','Al baño, por favor.'],
['5584','Yes.','Sí.'],['5526','No, thank you.','No, gracias.'],['7180',"I don't understand.",'No lo entiendo.'],['37163','Again, please.','Otra vez, por favor.'],
['7157',"It's too loud.",'Hay mucho ruido.'],['16643','I need a break.','Necesito un descanso.'],['37185','Stop, please.','Para, por favor.'],['28429',"I'm finished.",'He terminado.']];
const KIDS=[['2623','Zorro'],['2671','Búho'],['26503','Tortuga'],['2268','Ballena']];
const STEPS=[['6572','Escucha'],['27391','Encuentra'],['32101','Dilo']];
const UI={casa:'2317',altavoz:'26628',ajustes:'9172',bien:'11599',aprender:'37810',hablar:'6517',porfavor:'8195'};

// ---------- Construir frases ----------
// Plural inglés y español con artículo, para "me gusta": solo hace falta en lo que se cuenta
const MANY={egg:['eggs','los huevos'],apple:['apples','las manzanas'],banana:['bananas','los plátanos'],orange:['oranges','las naranjas'],strawberry:['strawberries','las fresas'],pear:['pears','las peras'],
carrot:['carrots','las zanahorias'],tomato:['tomatoes','los tomates'],potato:['potatoes','las patatas'],onion:['onions','las cebollas'],cookie:['cookies','las galletas'],
water:['','el agua'],milk:['','la leche'],bread:['','el pan'],cheese:['','el queso'],rice:['','el arroz'],watermelon:['','la sandía'],lettuce:['','la lechuga'],corn:['','el maíz'],chicken:['','el pollo'],spaghetti:['','los espaguetis'],soup:['','la sopa'],pizza:['','la pizza'],salad:['','la ensalada'],'ice cream':['','el helado'],cake:['','la tarta'],chocolate:['','el chocolate'],yogurt:['','el yogur'],juice:['','el zumo'],
dog:['dogs','los perros'],cat:['cats','los gatos'],rabbit:['rabbits','los conejos'],bird:['birds','los pájaros'],mouse:['mice','los ratones'],tortoise:['tortoises','las tortugas'],
cow:['cows','las vacas'],horse:['horses','los caballos'],sheep:['sheep','las ovejas'],pig:['pigs','los cerdos'],hen:['hens','las gallinas'],goat:['goats','las cabras'],
lion:['lions','los leones'],elephant:['elephants','los elefantes'],monkey:['monkeys','los monos'],giraffe:['giraffes','las jirafas'],tiger:['tigers','los tigres'],zebra:['zebras','las cebras'],
bear:['bears','los osos'],fox:['foxes','los zorros'],wolf:['wolves','los lobos'],squirrel:['squirrels','las ardillas'],deer:['deer','los ciervos'],hedgehog:['hedgehogs','los erizos'],
bee:['bees','las abejas'],ant:['ants','las hormigas'],spider:['spiders','las arañas'],snail:['snails','los caracoles'],ladybug:['ladybugs','las mariquitas'],butterfly:['butterflies','las mariposas'],
fish:['fish','los peces'],whale:['whales','las ballenas'],dolphin:['dolphins','los delfines'],shark:['sharks','los tiburones'],octopus:['octopuses','los pulpos'],jellyfish:['jellyfish','las medusas'],
crab:['crabs','los cangrejos'],starfish:['starfish','las estrellas de mar'],seahorse:['seahorses','los caballitos de mar'],turtle:['turtles','las tortugas marinas'],seal:['seals','las focas'],penguin:['penguins','los pingüinos'],
frog:['frogs','las ranas'],duck:['ducks','los patos'],swan:['swans','los cisnes'],crocodile:['crocodiles','los cocodrilos'],hippo:['hippos','los hipopótamos'],otter:['otters','las nutrias']};
const likes=(w,k,no)=>{const m=MANY[w[1]],en=k==='colores'?w[1]:m[0]||w[1],es=k==='colores'?'el '+w[2]:k==='comida-platos'&&w[1]==='fish'?'el pescado':m[1];
 return [`I ${no?"don't ":''}like ${en}.`,`${no?'No me':'Me'} gusta${/^l[oa]s /.test(es)?'n':''} ${es}.`]};
const COMIDA=['comida-basicos','comida-fruta','comida-verdura','comida-platos','comida-postres'],
 ANIMALES=['tierra-casa','tierra-granja','tierra-selva','tierra-bosque','tierra-bichos','agua-mar','agua-costa','agua-rio'],COSAS=['clase-mochila','clase-material'];
const plural=w=>/^l[oa]s /.test(w[2]);
// Comienzos de frase: con qué grupos se combinan y cómo queda la frase [inglés, español]
const BUILD=[
 {id:'quiero',pic:'5441',en:'I want',es:'Quiero',please:1,from:[...COMIDA,'jugar'],say:(w,k)=>k==='jugar'?[`I want the ${w[1]}, please.`,`Quiero ${w[2]}, por favor.`]:F.quiero.say(w)},
 {id:'puedo',pic:'28431',en:'Can I have',es:'¿Me das…?',please:1,from:[...COSAS,...COMIDA],say:(w,k)=>k.startsWith('clase')?F.pedir.say(w):[`Can I have ${w[3]||w[1]}, please?`,`¿Me das ${w[2]}, por favor?`]},
 {id:'gusta',pic:'37826',en:'I like',es:'Me gusta',from:[...COMIDA,...ANIMALES,'colores'],say:(w,k)=>likes(w,k)},
 {id:'nogusta',pic:'37825',en:"I don't like",es:'No me gusta',from:[...COMIDA,...ANIMALES,'colores'],say:(w,k)=>likes(w,k,1)},
 {id:'veo',pic:'6564',en:'I can see',es:'Veo',from:ANIMALES,say:w=>F.veo.say(w)},
 {id:'donde',pic:'7764',en:'Where is',es:'¿Dónde está?',from:['clase-colegio','clase-aula',...COSAS,'jugar'],say:w=>plural(w)?[`Where are the ${w[1]}?`,`¿Dónde están ${w[2]}?`]:F.donde.say(w)},
 {id:'estoy',pic:'6632',en:'I am',es:'Yo estoy',from:['emociones'],say:w=>[`I am ${w[1]}.`,w[4]]},
 {id:'duele',pic:'30620',en:'It hurts',es:'Me duele',from:['cuerpo-cara','cuerpo-grandes','cuerpo-mas'],skip:['hair'],say:w=>[`My ${w[1]} ${plural(w)?'hurt':'hurts'}.`,`Me duele${plural(w)?'n':''} ${w[2]}.`]}];
const LESSON=k=>{const [u,g]=k.split('-'),t=UNITS.find(x=>x.id===u);return g?t.groups.find(x=>x.id===g):t};
const buildWords=(b,k)=>LESSON(k).words.filter(w=>!b.skip?.includes(w[1]));
const buildTexts=()=>BUILD.flatMap(b=>[b.en,...b.from.flatMap(k=>buildWords(b,k).map(w=>b.say(w,k)[0]))]);

// Todos los pictogramas que usa la app (para guardarlos y usarlos sin conexión)
const allPics=()=>[...new Set([...UNITS.flatMap(u=>[u.pic,u.fp,...(u.groups||[u]).flatMap(g=>[g.pic,g.fp,...g.words.map(w=>w[0])])]),...PHRASES.map(p=>p[0]),...KIDS.map(k=>k[0]),...STEPS.map(s=>s[0]),...BUILD.map(b=>b.pic),...Object.values(UI)].filter(Boolean))];

// Todo lo que la app dice en inglés con un acento ('us' o 'gb'), para grabarlo con herramientas/voces.py
const SAMPLE='Hello! Can I have the book, please?',BRAVO='Well done!';
const allTexts=a=>[...new Set([SAMPLE,BRAVO,...PHRASES.map(p=>p[1]),...buildTexts(),...UNITS.flatMap(u=>(u.groups||[u]).flatMap(g=>{const l={...u,...g};return l.words.flatMap(w=>[w[1],l.find(w),l.say(w)[0]])}))].map(t=>a==='gb'?brit(t):t))];
const audioId=t=>t.toLowerCase().replace(/'/g,'').replace(/[^a-z]+/g,'-').replace(/^-|-$/g,'');
