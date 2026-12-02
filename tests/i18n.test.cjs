const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const catalogs=Object.fromEntries(['ru','en','kk'].map(lang=>[lang,JSON.parse(fs.readFileSync(`web/locales/${lang}.json`,'utf8'))]));
for(const [lang,catalog]of Object.entries(catalogs)){
 assert.deepEqual(Object.keys(catalog).sort(),Object.keys(catalogs.ru).sort(),lang+' catalogue coverage');
 for(const [key,value]of Object.entries(catalog)){
  assert.ok(value.trim(),lang+'/'+key+' is not empty');
  assert.deepEqual([...value.matchAll(/\{\d+\}/g)].map(x=>x[0]).sort(),[...catalogs.ru[key].matchAll(/\{\d+\}/g)].map(x=>x[0]).sort(),lang+'/'+key+' placeholders');
  if(lang==='en')assert.ok(!/[А-Яа-яЁё]/u.test(value),'untranslated Russian in '+lang+'/'+key);
 }
}
const appFiles=['app.js','core.js','battle-engine.js','battle.js','profile.js','i18n-ui.js','custom.js','core.js','level-tools.js'];
for(const file of appFiles){
 const source=fs.readFileSync('web/'+file,'utf8');
 if(file!=='i18n-ui.js')assert.ok(!/[А-Яа-яЁё]/u.test(source),'unextracted text in '+file);
 for(const match of source.matchAll(/tr\(['"]([bcmp]\d+)['"]/g))assert.ok(catalogs.ru[match[1]],file+' references missing '+match[1]);
}
assert.ok(!/[А-Яа-яЁё]/u.test(fs.readFileSync('web/style.css','utf8')),'CSS drop hints use locale data');
const norm=s=>s.replace(/\s+/g,' ').trim();
const sourceMessages=new Set(Object.values(catalogs.ru).map(norm));
for(const match of fs.readFileSync('web/index.html','utf8').matchAll(/(?:>([^<>]+)<)|(?:(?:aria-label|title|alt|content)="([^"]*)")/g)){
 const value=match[1]||match[2];if(/[А-Яа-яЁё]/u.test(value))assert.ok(sourceMessages.has(norm(value)),'static HTML has an unregistered message: '+value);
}
class Element{
 constructor(){this.value='3';this.style={};this.dataset={};this.children=[];this.clientWidth=340;this.clientHeight=245;this.classList={add(){},remove(){},toggle(){}};}
 addEventListener(){}setAttribute(){}querySelectorAll(){return [];}querySelector(){return null;}append(){}showModal(){}close(){}
}
const exported=[];
for(const lang of ['ru','en','kk']){
 const elements=new Map();const get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);};
 const context={console,structuredClone,URL,Blob,localStorage:{getItem:key=>key==='pyblock-language'?lang:null,setItem(){}},document:{documentElement:new Element(),getElementById:get,querySelector:()=>new Element(),querySelectorAll:()=>[],addEventListener(){}},window:{addEventListener(){}},setTimeout:()=>0,clearTimeout(){}};
 vm.createContext(context);
 const src=['locales.js','i18n.js','core.js','app.js'].map(f=>fs.readFileSync('web/'+f,'utf8')).join('\n');
 vm.runInContext(src+`\nthis.api={I18n,tr,B,blockHTML,MISSIONS,checkSample(input){return MISSIONS[0].check({said:[input]})},sampleExport(){let result;download=(name,code)=>result={name,code};program=[B('say'),B('input'),B('print',{expr:'"<>&"'}),B('wait')];exportPython();return result},authored(){const b=B('say',{text:'My text / Менің мәтінім / Мой текст <>&'});return {value:b.values.text,html:blockHTML(b)};}};`,context);
 const {I18n,tr,B}=context.api;
 assert.equal(I18n.language,lang);
 assert.equal(context.api.MISSIONS.length,20);
 assert.equal(get('courseCount').textContent,'0 / 20');
 assert.equal(get('missionCount').textContent,20);
 assert.equal(B('say').values.text,catalogs[lang].m243,'localized block default');
 for(const other of ['ru','en','kk'])assert.equal(context.api.checkSample(catalogs[other].m243),true,'saved '+other+' solution accepted in '+lang);
 assert.equal(context.api.checkSample('Wrong greeting'),false);
 assert.equal(I18n.stored(catalogs.ru.m305),catalogs[lang].m305,'legacy Russian history label');
 assert.equal(I18n.stored(catalogs.kk.m307),catalogs[lang].m307,'history label from another locale');
 assert.equal(I18n.blockCount(21),lang==='ru'?'21 блок':lang==='en'?'21 blocks':'21 блок','locale plural');
 assert.equal(I18n.blockCount(1),lang==='en'?'1 block':'1 блок');
 assert.ok(tr('m288',[2,6]).includes('2')&&tr('m288',[2,6]).includes('6'));
 I18n.setBusy(true);assert.equal(get('languageSelect').disabled,true);assert.equal(get('languageSelect').title,catalogs[lang].m493);
 I18n.setBusy(false);assert.equal(get('languageSelect').disabled,false);
 const authored=context.api.authored();assert.equal(authored.value,'My text / Менің мәтінім / Мой текст <>&');assert.ok(authored.html.includes('&lt;&gt;&amp;'),'user text is escaped, not translated');
 for(const type of ['move','repeat','ifelse','input','while','list','append','define','call','return','class','new','attribute']){const html=context.api.blockHTML(B(type));assert.ok(!html.includes('{0}'),'no raw placeholder in blocks');if(lang==='en')assert.ok(!/[А-Яа-яЁё]/u.test(html),'English block labels and ARIA are translated');}
 const out=context.api.sampleExport();assert.equal(out.name,'main.py');assert.ok(!out.code.includes('\\n'),'export contains real line breaks');
 fs.writeFileSync('/tmp/pyblock-i18n-'+lang+'.py',out.code);exported.push(out.code);
}
console.log(`PASS: ${Object.keys(catalogs.ru).length} messages × 3 languages, complete source/static text coverage, placeholders, plural forms, saved-solution compatibility, history migration, language locks, authored text preservation and localized Python exports.`);
