// Lista los textos ingleses que se graban: node herramientas/textos.js
const fs=require('fs'),path=require('path');
const src=fs.readFileSync(path.join(__dirname,'../js/contenido.js'),'utf8');
console.log(JSON.stringify(new Function(src+';return allTexts().map(t=>[audioId(t),t])')(),null,0));
