'use strict';
const Custom=(()=>{
 const page=document.createElement('section');page.id='customPage';page.hidden=true;
 page.innerHTML=`<div class="custom-heading"><div><div class="eyebrow"><span class="live-dot"></span>${tr('c104')}</div><h1>${tr('c008')}<span>✧</span></h1><p>${tr('c009')}</p></div><button id="addCustomLevel" class="custom-primary">＋ ${tr('c002')}</button></div><div class="custom-toolbar panel"><div class="custom-search"><span aria-hidden="true">⌕</span><label for="customSearch" class="sr-only">${tr('c010')}</label><input id="customSearch" type="search" maxlength="80" placeholder="${esc(tr('c010'))}"></div><div class="custom-sort"><label for="customSort">${tr('c011')}</label><select id="customSort"><option value="newest">${tr('c012')}</option><option value="popular">${tr('c013')}</option><option value="name">${tr('c014')}</option></select></div></div><div class="custom-list-meta"><span id="customTotal"></span><span>8 × 5 · Python</span></div><div id="customList" class="custom-grid" aria-live="polite"></div><div class="custom-pagination" id="customPagination" hidden><button id="customPrevious">${tr('c025')}</button><span id="customPageNumber"></span><button id="customNext">${tr('c024')}</button></div><p class="custom-footnote">${tr('c023')}</p>`;
 const studio=document.querySelector('.studio');studio.before(page);
 const playBar=document.createElement('div');playBar.id='customPlayBar';playBar.hidden=true;
 playBar.innerHTML=`<button id="backToCustom" class="outline-btn">‹ ${tr('c081')}</button><div><span id="customPlayAuthor"></span><b id="customPlayCount"></b></div><button id="restartCustom" class="outline-btn">↺ ${tr('c083')}</button>`;
 document.querySelector('.mission-banner').before(playBar);
 const goalBox=document.createElement('section');goalBox.id='customGoalBox';goalBox.className='custom-goals panel';goalBox.hidden=true;studio.before(goalBox);
 let current=null,savedLesson=null,pageNumber=1,total=0,listSequence=0,navigation=0,searchTimer=null,opening=false,formSequence=0;
 const makeToken=()=>globalThis.crypto?.randomUUID?.()||'req'+Date.now().toString(36)+Math.random().toString(36).slice(2)+Math.random().toString(36).slice(2);
 const formatDate=value=>new Intl.DateTimeFormat(I18n.language==='kk'?'kk-KZ':I18n.language==='ru'?'ru-RU':'en-GB',{dateStyle:'medium'}).format(new Date(value));
 function decodeMessage(value){try{return message(JSON.parse(value.slice(5)));}catch{return tr('c065');}}
 function message(error){
  if(error&&typeof error==='object'&&error.key){const args=(error.args||[]).map(a=>typeof a==='string'&&a.startsWith('i18n:')?decodeMessage(a):a);try{return tr(error.key,args);}catch{return tr('c065');}}
  return error?.message||tr('c066');
 }
 async function api(path,options={}){
  if(location.protocol==='file:')throw Error(tr('c067'));
  let response;try{response=await fetch('/api'+path,{...options,headers:{'Content-Type':'application/json',...options.headers}});}catch{throw Error(tr('c066'));}
  let data;try{data=await response.json();}catch{throw Error(tr('c065'));}
  if(!response.ok)throw Error(message(data.error||{key:'c065'}));return data;
 }
 function listLevels(params){return api('/levels?'+new URLSearchParams(params));}
 function readLevel(id){return api('/levels/'+id);}
 function recordPlay(id,sessionToken){
  return api('/levels/'+id+'/plays',{method:'POST',body:JSON.stringify({sessionToken}),keepalive:true});
 }
 function miniField(level){return `<div class="level-mini" aria-hidden="true">${Array.from({length:40},(_,i)=>{const x=i%8,y=Math.floor(i/8),robot=level.start.x===x&&level.start.y===y,star=level.stars.some(([a,b])=>a===x&&b===y);return `<i class="${robot?'mini-robot':star?'mini-star':''}">${robot?'◉':star?'✦':''}</i>`;}).join('')}</div>`;}
 function card(level){const language=I18n.languageName(level.language)||'Python';return `<article class="custom-card panel">${miniField(level)}<div class="custom-card-body"><div class="level-card-top"><span>${language}</span><span>${level.rules.loop?tr('m269'):level.rules.condition?tr('m268'):'Python'}</span></div><h2>${esc(level.name)}</h2><p>${esc(level.description)}</p><div class="level-author">${esc(tr('c021',[level.nickname]))}</div><div class="level-date">${esc(tr('c107',[formatDate(level.createdAt)]))}</div><div class="custom-card-bottom"><span>${tr('c022',[Number(level.plays)||0])}</span><button class="custom-play" data-play-level="${level.id}">▶ ${tr('c020')}</button></div></div></article>`;}
 function listStatus(title,detail='',retry=null){$('customList').innerHTML=`<div class="custom-empty"><span>✧</span><h2>${esc(title)}</h2>${detail?`<p>${esc(detail)}</p>`:''}${retry?`<button class="custom-primary" id="customRetry">${tr('c019')}</button>`:''}</div>`;if(retry)$('customRetry').onclick=retry;}
 async function loadList(){
  const seq=++listSequence;$('customPagination').hidden=true;listStatus(tr('c015'));
  try{const q=$('customSearch').value,sort=$('customSort').value;const data=await listLevels({q,sort,page:String(pageNumber)});
   if(seq!==listSequence||!customMode)return;total=data.total;$('customTotal').textContent=tr('c026',[total]);
   if(data.items.length)$('customList').innerHTML=data.items.map(card).join('');else listStatus(q?tr('c017'):tr('c016'),q?tr('c103'):tr('c018'));
   const pages=Math.max(1,Math.ceil(total/data.limit));$('customPagination').hidden=pages<=1;$('customPageNumber').textContent=tr('c027',[pageNumber,pages]);$('customPrevious').disabled=pageNumber<=1;$('customNext').disabled=pageNumber>=pages;
  }catch(error){if(seq===listSequence&&customMode)listStatus(message(error),'',loadList);}
 }
 function enter(){
  if(battleMode)Battle.leave();if(customMode){back();return;}
  if(running)stop();save();savedLesson={current:windowCurrent(),sandbox,program:structuredClone(program),history:[...history],category};
  customMode=true;current=null;program=[];history=[];document.body.classList.add('custom-mode');
  $('learnNav').classList.remove('active');$('sandboxNav').classList.remove('active');$('battleNav').classList.remove('active');$('customNav').classList.add('active');page.hidden=false;playBar.hidden=true;goalBox.hidden=true;renderProgram();void loadList();
 }
 // The lesson index is lexical in app.js; avoid shadowing it with the active custom level.
 function windowCurrent(){return getLessonIndex();}
 function leave(){
  navigation++;listSequence++;opening=false;clearTimeout(searchTimer);if(running)stop();save();customMode=false;current=null;
  document.body.classList.remove('custom-mode','custom-playing');page.hidden=true;playBar.hidden=true;goalBox.hidden=true;$('customNav').classList.remove('active');
  if(savedLesson){restoreLessonIndex(savedLesson.current);sandbox=savedLesson.sandbox;program=savedLesson.program;history=savedLesson.history;category=savedLesson.category;}
  $('learnNav').classList.toggle('active',!sandbox);$('sandboxNav').classList.toggle('active',sandbox);renderMission();renderCategories();renderProgram();resetScene();clearOutput();setRunning(false);save();
 }
 function back(){
  navigation++;if(running)stop();if(current)save();current=null;opening=false;program=[];history=[];
  document.body.classList.remove('custom-playing');page.hidden=false;playBar.hidden=true;goalBox.hidden=true;void loadList();
 }
 async function openLevel(id,{count=true,sessionToken=makeToken()}={}){
  if(opening)return;opening=true;const seq=++navigation;if(running)stop();if(current)save();current=null;page.hidden=false;playBar.hidden=true;goalBox.hidden=true;document.body.classList.remove('custom-playing');listStatus(tr('c082'));
  try{
   const data=await (count?recordPlay(id,sessionToken):readLevel(id));
   if(seq!==navigation||!customMode)return;current=data.level;page.hidden=true;playBar.hidden=false;goalBox.hidden=false;document.body.classList.add('custom-playing');
   const draft=drafts['custom:'+current.id];program=validProgram(draft)?structuredClone(draft):[];history=[];category='motion';renderCategories();renderProgram();renderMission();renderGoals();resetScene();clearOutput();setRunning(false);switchTab(false);save();
  }catch(error){if(seq===navigation&&customMode)listStatus(message(error),'',()=>openLevel(id,{count,sessionToken}));}
  finally{if(seq===navigation)opening=false;}
 }
 function renderMission(){if(!current)return;$('missionTitle').textContent=current.name;$('missionDescription').textContent=current.description;$('missionKicker').textContent=tr('c001').toUpperCase();$('missionEmoji').textContent='✧';$('reward').textContent='';document.querySelector('.mission-reward').hidden=true;$('hintBtn').innerHTML='⌘ <span>'+tr('c091')+'</span>';$('customPlayAuthor').textContent=tr('c021',[current.nickname]);$('customPlayCount').textContent=tr('c022',[current.plays]);}
 function goalHTML(level){const e=level.expected;return `<div class="goal-main"><b>${tr('c084')}</b><span>✦ ${tr('c085',[level.stars.length])}</span><span>◎ ${tr('c086',[e.x,e.y])}</span>${level.rules.loop?`<span>↻ ${tr('c073')}</span>`:''}${level.rules.condition?`<span>◇ ${tr('c074')}</span>`:''}</div><div class="goal-details">${e.printed.length?`<div><b>${tr('c087')}</b><pre>${esc(e.printed.join('\n'))}</pre></div>`:''}${e.said.length?`<div><b>${tr('c088')}</b><pre>${esc(e.said.join('\n'))}</pre></div>`:''}${Object.keys(e.variables).length?`<div><b>${tr('c089')}</b><pre>${esc(Object.entries(e.variables).map(([k,v])=>k+' = '+JSON.stringify(v)).join('\n'))}</pre></div>`:''}</div>`;}
 function renderGoals(){goalBox.innerHTML=goalHTML(current);}
 function showReference(){if(!current)return;showModal(`<h2>${tr('c092')}</h2><p class="subtitle">${esc(current.name)} · ${esc(current.nickname)}</p><pre class="battle-solution">${esc(current.solution)}</pre><p class="info-note">${tr('c102')}</p>`);}
 function checkResult(result){if(!current)return;const verdict=LevelTools.check(current,result,sceneState);if(!verdict.ok){log(verdict.message+' '+tr('c095'),'system');return false;}showModal(`<div class="success-head"><div class="success-symbol">✧</div><h2>${tr('c093')}</h2><p class="subtitle">${esc(current.name)}<br>${tr('c094')}</p><button class="modal-primary" id="customDone">${tr('c081')}</button><button class="modal-secondary" id="customReplay">${tr('c083')}</button></div>`);$('customDone').onclick=()=>{closeModal();back();};$('customReplay').onclick=()=>{const id=current.id;closeModal();void openLevel(id);};confetti();return true;}
 function defaultDraft(){let nickname='';try{nickname=localStorage.getItem('pyblock-creator-nickname')||'';const d=JSON.parse(localStorage.getItem('pyblock-custom-draft-v1')||'null');if(d&&typeof d==='object'&&Array.isArray(d.stars))return d;}catch{}return {name:'',description:'',nickname,language:I18n.language,solution:'robot.move("right", 4)',start:{x:0,y:2},stars:[[1,2],[2,2],[3,2],[4,2]],rules:{},createKey:makeToken()};}
 function createForm(){
  const formId=++formSequence;let draft=defaultDraft(),tool='star',publishing=false;
  if(!draft.createKey)draft.createKey=makeToken();
  showModal(`<form id="levelForm" novalidate><div class="eyebrow">${tr('c104')}</div><h2>${tr('c028')}</h2><p class="subtitle">${tr('c029')}</p><div class="level-form-grid"><div class="level-form-main"><label>${tr('c030')}<input id="levelName" maxlength="80" value="${esc(draft.name||'')}" required></label><label>${tr('c031')}<textarea id="levelDescription" rows="3" maxlength="2000" required>${esc(draft.description||'')}</textarea></label><div class="level-form-row"><label>${tr('c032')}<input id="levelNickname" maxlength="40" value="${esc(draft.nickname||'')}" required></label><label>${tr('c033')}<select id="levelLanguage">${I18n.supported.map(code=>`<option value="${code}">${I18n.languageName(code)}</option>`).join('')}</select></label></div><label>${tr('c034')}<textarea id="levelSolution" class="solution-editor" rows="8" maxlength="8000" spellcheck="false" required>${esc(draft.solution||'')}</textarea></label><p class="info-note">${tr('c035')}</p></div><div class="level-form-side"><h3>${tr('c036')}</h3><div class="board-tools">${[['robot','c037'],['star','c038'],['erase','c039']].map(([id,key])=>`<button type="button" data-board-tool="${id}" aria-pressed="${id===tool}">${id==='robot'?'◉':id==='star'?'✦':'⌫'} ${tr(key)}</button>`).join('')}</div><div class="level-board" id="levelBoard"></div><div class="board-caption"><span>x: 0–7 · y: 0–4</span><button id="clearLevelStars" type="button">${tr('c069')}</button></div><fieldset class="level-rules"><legend>${tr('c071')}</legend>${[['variables','c072'],['loop','c073'],['condition','c074']].map(([key,label])=>`<label><input type="checkbox" data-level-rule="${key}" ${draft.rules?.[key]?'checked':''}>${tr(label)}</label>`).join('')}</fieldset><p class="info-note">${tr('c108')}</p><button class="outline-btn" type="button" id="sampleLevel">${tr('c070')}</button></div></div><div id="levelFormError" class="level-form-error" role="alert" hidden></div><div id="levelPreview" class="level-preview" hidden></div><div class="level-form-actions"><span id="levelDraftStatus">${tr('c105')}</span><button id="validateLevel" type="button" class="outline-btn">${tr('c075')}</button><button id="publishLevel" type="submit" class="custom-primary">${tr('c076')}</button></div></form>`);
  $('modal').classList.add('level-creator-modal');$('levelLanguage').value=draft.language||I18n.language;
  function read(){return {...draft,name:$('levelName').value,description:$('levelDescription').value,nickname:$('levelNickname').value,language:$('levelLanguage').value,solution:$('levelSolution').value,rules:Object.fromEntries([...document.querySelectorAll('[data-level-rule]')].map(el=>[el.dataset.levelRule,el.checked]))};}
  function saveDraft(){if(publishing)return;draft=read();$('levelPreview').hidden=true;try{localStorage.setItem('pyblock-custom-draft-v1',JSON.stringify(draft));}catch{}}
  function board(){const start=draft.start||{x:0,y:2};$('levelBoard').innerHTML=Array.from({length:40},(_,i)=>{const x=i%8,y=Math.floor(i/8),robot=start.x===x&&start.y===y,star=draft.stars.some(([a,b])=>a===x&&b===y);return `<button type="button" data-cell="${i}" class="${robot?'board-robot':star?'board-star':''}" aria-label="${esc(tr('c098',[x,y,tr(robot?'c037':star?'c038':'c101')]))}">${robot?'◉':star?'✦':''}</button>`;}).join('');}
  function showError(error){$('levelFormError').textContent=message(error);$('levelFormError').hidden=false;}
  function busy(value){publishing=value;$('publishLevel').disabled=value;$('validateLevel').disabled=value;$('publishLevel').textContent=tr(value?'c077':'c076');document.querySelectorAll('#levelForm input,#levelForm textarea,#levelForm select,#levelBoard button,[data-board-tool]').forEach(el=>el.disabled=value);}
  $('levelForm').addEventListener('input',saveDraft);$('levelForm').addEventListener('change',saveDraft);
  document.querySelectorAll('[data-board-tool]').forEach(el=>el.onclick=()=>{tool=el.dataset.boardTool;document.querySelectorAll('[data-board-tool]').forEach(b=>b.setAttribute('aria-pressed',b===el));});
  $('levelBoard').onclick=e=>{const cell=e.target.closest('[data-cell]');if(!cell||publishing)return;const index=Number(cell.dataset.cell),x=index%8,y=Math.floor(index/8);if(tool==='robot'){draft.start={x,y};draft.stars=draft.stars.filter(([a,b])=>a!==x||b!==y);}else if(draft.start.x===x&&draft.start.y===y){toast(tr('c068'));return;}else{const found=draft.stars.findIndex(([a,b])=>a===x&&b===y);if(found>=0)draft.stars.splice(found,1);else if(tool==='star')draft.stars.push([x,y]);}board();saveDraft();};
  $('clearLevelStars').onclick=()=>{if(publishing)return;draft.stars=[];board();saveDraft();};
  $('sampleLevel').onclick=()=>{if(publishing)return;$('levelName').value=tr('c100');$('levelDescription').value=tr('c099');$('levelSolution').value='robot.move("right", 4)';draft.start={x:0,y:2};draft.stars=[[1,2],[2,2],[3,2],[4,2]];draft.rules={};document.querySelectorAll('[data-level-rule]').forEach(el=>el.checked=false);board();saveDraft();};
  $('validateLevel').onclick=async()=>{if(publishing)return;$('levelFormError').hidden=true;try{const level=await LevelTools.validate(read());$('levelPreview').innerHTML='<p>✓ '+tr('c078')+'</p>'+goalHTML(level);$('levelPreview').hidden=false;}catch(error){showError(error);}};
  $('levelForm').onsubmit=async e=>{e.preventDefault();if(publishing)return;const payload=read();$('levelFormError').hidden=true;busy(true);
   try{await LevelTools.validate(payload);const data=await api('/levels',{method:'POST',body:JSON.stringify(payload)});try{localStorage.removeItem('pyblock-custom-draft-v1');localStorage.setItem('pyblock-creator-nickname',payload.nickname);}catch{}if(formId!==formSequence)return;closeModal();toast(tr('c079'));if(customMode){$('customSearch').value='';$('customSort').value='newest';pageNumber=1;back();} }
   catch(error){if(formId===formSequence&&$('modal').open){busy(false);showError(error);}}
  };
  board();$('levelName').focus();
 }
 $('modal').addEventListener('close',()=>{$('modal').classList.remove('level-creator-modal');formSequence++;});
 $('customNav').onclick=enter;$('addCustomLevel').onclick=createForm;
 $('customSearch').addEventListener('input',()=>{clearTimeout(searchTimer);pageNumber=1;searchTimer=setTimeout(loadList,250);});$('customSort').onchange=()=>{pageNumber=1;void loadList();};
 $('customPrevious').onclick=()=>{if(pageNumber>1){pageNumber--;void loadList();}};$('customNext').onclick=()=>{pageNumber++;void loadList();};
 $('customList').onclick=e=>{const button=e.target.closest('[data-play-level]');if(button)void openLevel(button.dataset.playLevel);};
 $('backToCustom').onclick=back;$('restartCustom').onclick=()=>{if(current)void openLevel(current.id);};
 return {enter,leave,back,listLevels,readLevel,recordPlay,makeToken,goalHTML,isPlaying:()=>Boolean(current),levelId:()=>current?.id||'menu',initialScene:()=>makeScene(current.start,current.stars),renderMission,showReference,checkResult,
  languageState:()=>({id:current?.id||null,q:$('customSearch').value,sort:$('customSort').value,page:pageNumber}),
  restoreLanguageState:async state=>{if(!state)return;$('customSearch').value=state.q||'';$('customSort').value=['newest','popular','name'].includes(state.sort)?state.sort:'newest';pageNumber=Math.max(1,Number(state.page)||1);if(state.id)await openLevel(state.id,{count:false});else await loadList();}
 };
})();
