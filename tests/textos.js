// lista los textos en español que pide t() o marca _() y no tienen traducción
const fs=require('fs'),src=['src/datos.js','src/ui.js','src/motor.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
const set=new Set();for(const m of src.matchAll(/(?<![\w$.])(?:_|t)\('((?:[^'\\]|\\.)*)'/g))set.add(m[1].replace(/\\'/g,"'"));
for(const m of src.matchAll(/t\([^()']*\? '([^']+)' : '([^']+)'\)/g)){set.add(m[1]);set.add(m[2])}
for(const m of src.matchAll(/t\(A\.on \? '(\w+)' : '(\w+)'\)/g)){set.add(m[1]);set.add(m[2])}
['sí','no','title','hero.eyebrow','hero.h1','hero.lede','idea','s.empezar','s.ejemplo','f.pie'].forEach(x=>set.add(x));
for(const f of fs.readdirSync('py').filter(x=>x.endsWith('.py')))for(const l of fs.readFileSync('py/'+f,'utf8').split('\n')){const m=l.match(/^(.*?)#\s(.+)$/);if(m&&!/['"]/.test(m[1].slice(-1))&&f!='exportar.py')set.add(m[2])}
let I18N={};try{I18N=eval(fs.readFileSync('src/i18n.js','utf8')+';I18N')}catch(e){}
const base=eval(fs.readFileSync('forja/js/65-i18n.js','utf8').replace(/^const I18N_BASE/m,'var I18N_BASE').split('const _dict')[0]+';I18N_BASE');
const f=[...set].filter(k=>!['en','pt'].every(l=>(I18N[l]||{})[k]!==undefined||base[l][k]!==undefined));
console.log(process.argv[2]=='n'?f.length:f.join('\n'));
