// Lista los textos ingleses que se graban: node herramientas/textos.js us|gb
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../js/contenido.js'),'utf8');
console.log(JSON.stringify(new Function(src+';return a=>allTexts(a).map(t=>[audioId(t),t])')()(process.argv[2]||'us'),null,0));
