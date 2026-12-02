'use strict';
(()=>{
 const container=document.createElement('div');container.className='language-switch';
 container.innerHTML=`<label for="languageSelect" class="sr-only">${tr('m492')}</label><span aria-hidden="true">◎</span><select id="languageSelect" aria-label="${tr('m492')}"><option value="ru" lang="ru">Русский</option><option value="en" lang="en">English</option><option value="kk" lang="kk">Қазақша</option></select>`;
 document.querySelector('.top-right').prepend(container);
 const select=$('languageSelect');select.value=I18n.language;select.title=tr('m492');
 select.addEventListener('change',()=>I18n.change(select.value));
 I18n.bind(()=>{
  save();
  return {mode:customMode?'custom':battleMode?'battle':sandbox?'sandbox':'learn',battle:battleMode?Battle.languageState():null,custom:customMode?Custom.languageState():null};
 });
 try{
  const stored=localStorage.getItem('pyblock-language-view');localStorage.removeItem('pyblock-language-view');
  if(stored){const view=JSON.parse(stored);if(view.mode==='sandbox')setMode(true);else if(view.mode==='battle'){Battle.enter();Battle.restoreLanguageState(view.battle);}else if(view.mode==='custom'){Custom.enter();void Custom.restoreLanguageState(view.custom);}}
 }catch{ /* Invalid view preferences do not affect saved lesson data. */ }
})();
