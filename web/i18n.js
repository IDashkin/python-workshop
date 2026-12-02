'use strict';
const I18n=(()=>{
 const supported=['ru','en','kk'];
 let language='ru',busy=false,beforeChange=null;
 try{const saved=localStorage.getItem('pyblock-language');if(supported.includes(saved))language=saved;}catch{}
 const pattern=/\{(\d+)\}/g;
 function text(key,args=[],locale=language){
  const template=LOCALES[locale]?.[key];
  if(typeof template!=='string')throw Error('Missing translation: '+locale+'/'+key);
  return template.replace(pattern,(_,i)=>String(args[Number(i)]??''));
 }
 function variants(key){return [...new Set(supported.map(locale=>text(key,[],locale)))];}
 function matches(value,key){return variants(key).includes(value);}
 function stored(value){
  if(typeof value!=='string')return '';
  for(const locale of supported)for(const [key,source]of Object.entries(LOCALES[locale]))if(source===value)return text(key);
  return value;
 }
 function plural(n,forms){
  if(language==='ru')return forms[n%10===1&&n%100!==11?0:n%10>=2&&n%10<=4&&(n%100<12||n%100>14)?1:2];
  return forms[n===1?0:2];
 }
 function blockCount(n){return n+' '+plural(n,[text('m144'),text('m143'),text('m142')]);}
 function dropHints(root=document){root.querySelectorAll('.nested-area .program-list').forEach(el=>el.setAttribute('data-empty-label',text('m491')));}
 function translateStatic(){
  document.documentElement?.setAttribute('lang',language);
  if(typeof document.createTreeWalker!=='function')return;
  const lookup=new Map(Object.entries(LOCALES.ru).map(([key,value])=>[value.replace(/\s+/g,' ').trim(),key]));
  const translate=value=>{
   const normalized=value.replace(/\s+/g,' ').trim(),key=lookup.get(normalized);
   if(!key)return value;
   const lead=value.match(/^\s*/)[0],tail=value.match(/\s*$/)[0];return lead+text(key)+tail;
  };
  const walker=document.createTreeWalker(document.documentElement,NodeFilter.SHOW_TEXT);
  let node;while((node=walker.nextNode())){
   if(node.parentElement?.closest('script,style,pre,code,textarea'))continue;
   node.nodeValue=translate(node.nodeValue);
  }
  document.querySelectorAll('[aria-label],[title],[placeholder],[alt],meta[name="description"]').forEach(el=>{
   for(const name of ['aria-label','title','placeholder','alt','content'])if(el.hasAttribute(name))el.setAttribute(name,translate(el.getAttribute(name)));
  });
  document.title=text('m452');
 }
 function setBusy(value){
  busy=Boolean(value);const select=document.getElementById('languageSelect');
  if(select){select.disabled=busy;select.title=text(busy?'m493':'m492');}
 }
 function bind(callback){beforeChange=callback;}
 function change(next){
  if(busy||!supported.includes(next)||next===language)return;
  try{
   const view=beforeChange?.();
   if(view)localStorage.setItem('pyblock-language-view',JSON.stringify(view));
   localStorage.setItem('pyblock-language',next);
  }catch{ /* Browsers that deny storage still support this navigation through the URL. */ }
  const url=new URL(window.location.href);url.searchParams.set('lang',next);window.location.replace(url.href);
 }
 // URL choice also makes the language available when localStorage is disabled.
 try{const requested=new URL(window.location.href).searchParams.get('lang');if(supported.includes(requested)){language=requested;try{localStorage.setItem('pyblock-language',requested);}catch{}}}catch{}
 translateStatic();
 return {get language(){return language;},languageName:code=>({ru:'Русский',en:'English',kk:'Қазақша'}[code]),supported,text,variants,matches,stored,plural,blockCount,dropHints,setBusy,bind,change};
})();
function tr(key,args=[]){return I18n.text(key,args);}
