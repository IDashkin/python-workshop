'use strict';
const Battle=(()=>{
 const studio=document.querySelector('.studio');
 const parts={toolbox:document.querySelector('.toolbox'),workspace:document.querySelector('.workspace'),stage:document.querySelector('.stage-panel'),console:document.querySelector('.console-panel'),results:document.querySelector('.result-column')};
 const page=document.createElement('section');page.id='battlePage';page.hidden=true;
 const taskOptions=[['b026',false],['b027',true]].map(([label,advanced])=>
  `<optgroup label="${esc(tr(label))}">${BATTLE_TASKS.filter(task=>Boolean(task.advanced)===advanced).map(task=>
   `<option value="${task.id}">${task.emoji} ${esc(task.name)}</option>`).join('')}</optgroup>`).join('');
 page.innerHTML=`
 <div class="battle-heading"><div><div class="eyebrow"><span class="live-dot"></span> ${tr("m405")}</div><h1>${tr("m406")}<span>⚔</span></h1><p>${tr("m407")}</p></div><button class="battle-rules" id="battleRules">${tr("m408")} <span>?</span></button></div>
 <div class="battle-setup panel"><div class="battle-select"><label for="battleTask">${tr("m409")}</label><select id="battleTask">${taskOptions}<option value="custom" id="battleCustomOption" hidden disabled></option></select><button type="button" id="battlePickCustom" class="battle-pick-custom" aria-haspopup="dialog">${tr("b001")}</button></div><div class="battle-select"><label for="battleDifficulty">${tr("m410")}</label><select id="battleDifficulty">${Object.entries(BATTLE_LEVELS).map(([id,l])=>`<option value="${id}" ${id==='normal'?'selected':''}>${l.name}</option>`).join('')}</select></div><div class="battle-record"><span>${tr("m411")}</span><b id="battleRecord">${tr("m412")}</b></div><button class="battle-start" id="battleStart">${tr("m394")}</button></div>
 <div class="battle-task-card"><div class="battle-task-emoji" id="battleTaskEmoji">⚡</div><div><div class="battle-task-topic" id="battleTopic"></div><h2 id="battleTaskTitle"></h2><p id="battleTaskDescription"></p></div><span class="same-task">${tr("m413")}</span></div>
 <section id="battleCustomGoals" class="custom-goals panel" hidden></section>
 <div class="battle-racebar"><div class="race-status"><i id="raceDot"></i><span id="battleStatus" role="status">${tr("m392")}</span></div><div class="race-timer"><span>${tr("m414")}</span><b id="battleClock" role="timer" aria-live="off">00:00.0</b></div><button id="battleCancel" class="battle-cancel" disabled>${tr("m415")}</button></div>
 <div class="battle-paused" id="battlePaused" hidden>${tr("m416")}</div>
 <div id="battleOutcome" class="battle-outcome" hidden role="status"></div>
 <div class="battle-arenas">
  <section class="battle-player arena-column" aria-label="${esc(tr("m403"))}"><div class="arena-header"><span class="contestant-avatar player-avatar">${tr("m417")}</span><div><h2>${tr("m418")}</h2><span>${tr("m419")}</span></div><span class="contestant-badge">${tr("m420")}</span></div><div id="playerSceneMount"></div><div class="arena-progress"><span id="playerBattleStatus">${tr("m387")}</span><b id="playerProgressText">0 / 4</b><div><i id="playerProgressBar"></i></div></div><div id="playerToolboxMount"></div><div class="battle-editor-holder"><div id="playerWorkspaceMount"></div><div class="battle-editor-lock" id="battleEditorLock"><span>🧩</span><b>${tr("m382")}</b><p>${tr("m383")}</p></div></div><div id="playerConsoleMount"></div></section>
  <section class="battle-ai arena-column" aria-label="${esc(tr("m404"))}"><div class="arena-header"><span class="contestant-avatar ai-avatar">◈</span><div><h2>${tr("m421")} <span class="ai-label">${tr("m422")}</span></h2><span id="aiDifficultyLabel">${tr("m423")}</span></div><span class="contestant-badge ai-contestant">${tr("m424")}</span></div><section class="ai-stage panel"><div class="panel-title"><h2>${tr("m425")}</h2><span class="ai-state" id="aiStageState">${tr("m426")}</span></div><div class="scene ai-scene" id="aiScene"><div class="scene-top"><span>${tr("m427")}</span><span class="coordinates" id="aiCoordinates"></span></div><div class="planet planet-one"></div><div class="planet planet-two"></div><div class="scene-grid" id="aiSceneGrid"></div><div class="robot-wrap" id="aiRobot"><div class="robot-shadow"></div><div class="robot-antenna"></div><div class="robot-body"><div class="robot-face"><i></i><i></i></div><div class="robot-chest"></div></div><div class="robot-feet"><i></i><i></i></div><div class="speech" id="aiSpeech" hidden></div></div><div class="scene-bottom"><span class="robot-name"><i></i> ${tr("m428")}</span><span id="aiStarCounter"></span></div></div><div class="ai-phase" id="aiPhase"><span class="orbit-symbol">◈</span><div><b id="aiPhaseTitle">${tr("m385")}</b><span id="aiPhaseDetail">${tr("m384")}</span></div><span class="thinking-dots" id="thinkingDots" hidden><i></i><i></i><i></i></span></div></section><div class="arena-progress ai-progress"><span id="aiProgressLabel">${tr("m386")}</span><b id="aiProgressText">0 / 4</b><div><i id="aiProgressBar"></i></div></div>
  <section class="ai-workspace panel"><div class="ai-code-heading"><h3>${tr("m429")}</h3><span id="aiBlockCount">${tr("m389")}</span></div><div class="ai-build-area" id="aiBuildArea"><div class="ai-empty"><span>◈</span><b>${tr("m390")}</b><p>${tr("m391")}</p></div></div><div class="ai-code-footer"><button id="aiShowCode" disabled>${tr("m431")}</button></div></section>
  <section class="ai-console panel"><div class="ai-code-heading"><h3>${tr("m432")}</h3><span>${tr("m433")}</span></div><div id="aiLog" role="log" aria-live="polite"><p class="muted">${tr("m388")}</p></div></section></section>
 </div><div class="battle-footnote"><span>${tr("m434")}</span><button id="battleHistoryBtn">${tr("m435")}</button></div>`;
 studio.before(page);
 let task=createBattleTask('sprint'),level='normal',phase='idle',round=0,epoch=0,pausedAt=null,pausedTotal=0,interval=null,aiScene=null,aiPlan=[],shownIds=new Set(),winner=null,playerTime=null,aiTime=null,savedLesson=null;
 let selectedCustom=null;
 let roundXP=0;
 const stats={wins:0,losses:0,history:[],bestByTask:{},customWon:false,expertWon:false};
 function trackBattleWin(taskId,levelId,custom){
  if(levelId==='hard')stats.expertWon=true;
  if(custom){stats.customWon=true;return 0;}
  if(!BATTLE_TASKS.some(task=>task.id===taskId)||!Object.hasOwn(BATTLE_LEVELS,levelId))return 0;
  const previous=BATTLE_LEVELS[stats.bestByTask[taskId]]?.xp??0;
  const earned=BATTLE_LEVELS[levelId].xp-previous;
  if(earned>0)stats.bestByTask[taskId]=levelId;
  return Math.max(0,earned);
 }
 try{
  const saved=JSON.parse(localStorage.getItem('pyblock-battle-v1')||'{}');
  if(Number.isInteger(saved.wins)&&saved.wins>=0&&Number.isInteger(saved.losses)&&saved.losses>=0&&Array.isArray(saved.history)){
   stats.wins=saved.wins;stats.losses=saved.losses;stats.history=saved.history.slice(0,10);
   stats.customWon=saved.customWon===true;stats.expertWon=saved.expertWon===true;
   for(const task of BATTLE_TASKS)trackBattleWin(task.id,saved.bestByTask?.[task.id],false);
   for(const result of stats.history){
    if(!result?.won)continue;
    const levelId=result.levelId||Object.keys(BATTLE_LEVELS).find(id=>I18n.matches(result.level,{easy:'m311',normal:'m309',hard:'m307'}[id]));
    trackBattleWin(result.taskId,levelId,result.custom===true);
   }
  }
 }catch{}
 function profileStats(){
  return {wins:stats.wins,losses:stats.losses,customWon:stats.customWon,expertWon:stats.expertWon,bestByTask:{...stats.bestByTask}};
 }
 function elapsed(){return Math.max(0,(pausedAt??performance.now())-epoch-pausedTotal);}
 function clock(ms){const t=Math.floor(ms/100);return `${String(Math.floor(t/600)).padStart(2,'0')}:${String(Math.floor(t/10)%60).padStart(2,'0')}.${t%10}`;}
 function active(g=round){return battleMode&&g===round&&phase==='active';}
 function plural(n,forms){return I18n.plural(n,forms);}
 function recordText(){return `${stats.wins} ${plural(stats.wins,[tr("m399"),tr("m398"),tr("m397")])} · ${stats.losses} ${plural(stats.losses,[tr("m402"),tr("m401"),tr("m400")])}`;}
 function updateRecord(){$('battleRecord').textContent=recordText();}
 function phaseAI(title,detail,thinking=false){$('aiPhaseTitle').textContent=title;$('aiPhaseDetail').textContent=detail;$('aiStageState').textContent=title;$('thinkingDots').hidden=!thinking;}
 function aiLog(text){const box=$('aiLog');box.querySelector('.muted')?.remove();const line=document.createElement('div');line.className='ai-log-line';const stamp=document.createElement('span');stamp.textContent=clock(phase==='active'?elapsed():aiTime??0);const msg=document.createElement('span');msg.textContent=text;line.append(stamp,msg);box.append(line);while(box.childElementCount>100)box.firstElementChild.remove();box.scrollTop=box.scrollHeight;}
 function controls(){
  const locked=phase==='active'||phase==='countdown';I18n.setBusy(locked||running);
  $('battleTask').disabled=locked;$('battlePickCustom').disabled=locked;$('battleDifficulty').disabled=locked;$('battleCancel').disabled=!locked;
  $('battleStart').disabled=locked;$('battleStart').textContent=phase==='finished'?tr("m396"):phase==='countdown'?tr("m395"):tr("m394");
  $('battleEditorLock').hidden=phase==='active'||phase==='finished';
  parts.toolbox.inert=phase!=='active';parts.workspace.inert=phase==='idle'||phase==='countdown';document.querySelectorAll('#program input,#program select').forEach(el=>el.disabled=phase!=='active'||running);
  $('runBtn').disabled=phase!=='active'||running;$('speed').disabled=true;
  $('aiShowCode').disabled=phase!=='finished'||!aiPlan.length;
  $('raceDot').classList.toggle('racing',phase==='active');
 }
 function updatePlayer(){if(!battleMode||!sceneState)return;const n=sceneState.collected,total=task.stars.length;$('playerProgressText').textContent=`${n} / ${total}`;$('playerProgressBar').style.width=(total?n/total*100:0)+'%';}
 function paintAI(){if(!aiScene)return;paintScene(aiScene,{scene:'aiScene',robot:'aiRobot',coordinates:'aiCoordinates',grid:'aiSceneGrid',counter:'aiStarCounter'});$('aiProgressText').textContent=`${aiScene.collected} / ${task.stars.length}`;$('aiProgressBar').style.width=(task.stars.length?aiScene.collected/task.stars.length*100:0)+'%';}
 function initialScene(){return makeScene(task.start,task.stars);}
 function renderTask(){
  category=task.category||'motion';
  renderCategories();
  page.classList.toggle('battle-console-task',task.stars.length===0);
  const goals=$('battleCustomGoals');
  goals.hidden=!task.customLevel;
  goals.innerHTML=task.customLevel?Custom.goalHTML(task.customLevel):'';
  $('battleTaskEmoji').textContent=task.emoji;$('battleTopic').textContent=task.topic.toUpperCase();$('battleTaskTitle').textContent=task.name;$('battleTaskDescription').textContent=task.desc;
  $('aiDifficultyLabel').textContent=BATTLE_LEVELS[level].name+tr("m393");
 }
 function resetArena(status=tr("m392")){
  if(running)stop();
  program=[];history=[];renderProgram();resetScene();clearOutput();
  aiScene=initialScene();paintAI();aiPlan=[];shownIds.clear();
  $('aiBuildArea').innerHTML=`<div class="ai-empty"><span>◈</span><b>${tr("m390")}</b><p>${tr("m391")}</p></div>`;
  $('aiBlockCount').textContent=tr("m389");$('aiLog').innerHTML=`<p class="muted">${tr("m388")}</p>`;
  $('battleOutcome').hidden=true;$('battlePaused').hidden=true;$('battleClock').textContent='00:00.0';
  $('playerBattleStatus').textContent=tr("m387");$('aiProgressLabel').textContent=tr("m386");
  phaseAI(tr("m385"),tr("m384"));
  const lock=$('battleEditorLock');lock.innerHTML=`<span>🧩</span><b>${tr("m382")}</b><p>${tr("m383")}</p>`;
  winner=null;playerTime=null;aiTime=null;roundXP=0;$('battleStatus').textContent=status;controls();
 }
 function enter(){
  if(customMode)Custom.leave();
  if(battleMode)return;
  if(running)stop();save();
  savedLesson={current,sandbox,program:structuredClone(program),history:[...history]};
  battleMode=true;document.body.classList.add('battle-mode');page.hidden=false;
  $('playerSceneMount').append(parts.stage);$('playerToolboxMount').append(parts.toolbox);$('playerWorkspaceMount').append(parts.workspace);$('playerConsoleMount').append(parts.console);
  $('learnNav').classList.remove('active');$('sandboxNav').classList.remove('active');$('battleNav').classList.add('active');
  $('hintBox').hidden=true;switchTab(false);phase='idle';renderTask();resetArena();updateRecord();
  requestAnimationFrame(()=>{renderScene();paintAI();});
 }
 function cancel(){
  round++;clearInterval(interval);interval=null;phase='idle';pausedAt=null;pausedTotal=0;
  if(running)stop();
 }
 function leave(){
  cancel();save();battleMode=false;parts.toolbox.inert=false;parts.workspace.inert=false;
  studio.prepend(parts.workspace);studio.prepend(parts.toolbox);parts.results.append(parts.stage,parts.console);
  document.body.classList.remove('battle-mode');page.hidden=true;$('battleNav').classList.remove('active');$('speed').disabled=false;setRunning(false);
  if(savedLesson){current=savedLesson.current;sandbox=savedLesson.sandbox;program=savedLesson.program;history=savedLesson.history;}
  $('learnNav').classList.toggle('active',!sandbox);$('sandboxNav').classList.toggle('active',sandbox);
  renderMission();renderProgram();resetScene();clearOutput();save();
 }
 async function wait(ms,g=round){
  const deadline=elapsed()+ms;
  while(g===round&&battleMode&&(phase==='active'||phase==='countdown')){
   if(pausedAt===null&&elapsed()>=deadline)return;
   await new Promise(resolve=>setTimeout(resolve,35));
  }
 }
 function checkRound(g){return g===round&&battleMode&&(phase==='active'||phase==='countdown');}
 async function start(){
  if(phase==='active'||phase==='countdown')return;
  cancel();
  if(!task.customLevel)task=createBattleTask($('battleTask').value,Math.floor(Math.random()*4));
  level=$('battleDifficulty').value;
  renderTask();resetArena();phase='countdown';epoch=performance.now();pausedTotal=0;pausedAt=document.hidden?performance.now():null;
  const g=round;controls();
  interval=setInterval(()=>{
   if(!checkRound(g))return;
   if(phase==='active')$('battleClock').textContent=clock(elapsed());
  },100);
  for(let n=3;n>0;n--){
   if(!checkRound(g))return;
   $('battleStatus').textContent=tr("m381")+n;
   $('battleEditorLock').innerHTML=`<span class="countdown-number">${n}</span><b>${tr("m379")}</b><p>${tr("m380")}</p>`;
   phaseAI(tr("m378")+n,tr("m377"));
   await wait(1000,g);
  }
  if(!checkRound(g))return;
  phase='active';epoch=performance.now();pausedTotal=0;pausedAt=document.hidden?performance.now():null;
  $('battleStatus').textContent=tr("m376");$('playerBattleStatus').textContent=tr("m375");controls();
  if(task.customLevel)void recordCustomStart(task.id,Custom.makeToken(),g);
  aiLog(tr("m374")+task.name);void runAI(g);
 }
 function visiblePlan(list){return list.filter(b=>shownIds.has(b.id)).map(b=>({...b,children:visiblePlan(b.children),otherwise:visiblePlan(b.otherwise)}));}
 function buildHTML(list){return list.map(b=>{
  const color=CATS.find(c=>c.id===DEFS[b.type].cat).color;
  const summary=python([{...b,children:[],otherwise:[]}]).split('\n')[0];
  return `<div class="ai-readonly-block" data-ai-block="${b.id}" style="--ai-block:${color}"><div><span>⠿</span><code>${esc(summary)}</code></div>${DEFS[b.type].container?`<section>${buildHTML(b.children)}${b.type==='ifelse'?'<small>else:</small>'+buildHTML(b.otherwise):''}</section>`:''}</div>`;
 }).join('');}
 function flatten(list){return list.flatMap(b=>[b,...flatten(b.children),...flatten(b.otherwise)]);}
 async function recordCustomStart(id, token, generation){
  try{await Custom.recordPlay(id,token);}
  catch{
   try{await Custom.recordPlay(id,token);}
   catch{if(battleMode&&generation===round)toast(tr('b008'));}
  }
 }
 async function runAI(g){
  const difficulty=level;
  try{
   phaseAI(tr('m371'),tr('b005'),true);
   $('aiProgressLabel').textContent=tr('m371');
   await wait(orbitPause(difficulty,'opening'),g);
   if(!active(g))return;
   aiPlan=planBattleTask(task);
   const blocks=flatten(aiPlan);
   aiLog(tr('b009'));
   for(let i=0;i<blocks.length;i++){
    if(i>0){
     phaseAI(tr('b003'),tr('b006'),true);
     await wait(orbitPause(difficulty,'between',Math.random,task.advanced),g);
     if(!active(g))return;
    }
    phaseAI(tr('m370'),tr('m369'));
    shownIds.add(blocks[i].id);
    const area=$('aiBuildArea');
    area.innerHTML=`<div class="ai-start-block">${tr('m367')}</div>`+buildHTML(visiblePlan(aiPlan));
    const latest=area.querySelector(`[data-ai-block="${blocks[i].id}"]`);
    if(latest)area.scrollTop=Math.max(0,latest.offsetTop+latest.offsetHeight-area.clientHeight+18);
    $('aiBlockCount').textContent=tr('m366',[i+1,blocks.length]);
    $('aiProgressLabel').textContent=tr('m365',[i+1,blocks.length]);
    await wait(220,g);
    if(!active(g))return;
   }
   phaseAI(tr('b004'),tr('b007'),true);
   $('aiProgressLabel').textContent=tr('b004');
   await wait(orbitPause(difficulty,'review'),g);
   if(!active(g))return;
   phaseAI(tr("m364"),tr("m363"));$('aiProgressLabel').textContent=tr("m362");aiLog(tr("m361"));
   const result=await executeBlocks(aiPlan,{
    scene:aiScene,isCancelled:()=>!active(g),wait:ms=>wait(ms,g),stepDelay:120,moveDelay:220,
    onBlock:b=>{document.querySelectorAll('[data-ai-block].ai-executing').forEach(el=>el.classList.remove('ai-executing'));document.querySelector(`[data-ai-block="${b.id}"]`)?.classList.add('ai-executing');},
    onScene:()=>{paintAI();aiLog(tr("m360", [aiScene.x, aiScene.y, aiScene.collected, task.stars.length]));},
    onPrint:text=>aiLog(tr("m359")+text),onSay:text=>aiLog(tr("m358")+text)
   });
   if(!active(g))return;
   const verdict=checkBattleTask(task,result,aiScene);
   if(!verdict.ok)throw Error(verdict.message);
   aiTime=elapsed();aiLog(tr("m357"));finish('ai',g);
  }catch(err){
   if(err.stopped||!active(g))return;
   // An execution failure never awards the simulator a win.
   phaseAI(tr("m356"),tr("m355"));aiLog(tr("m354")+(err.message||tr("m353")));$('aiProgressLabel').textContent=tr("m352");
  }
 }
 function checkPlayer(result){
  if(!active())return false;
  const verdict=checkBattleTask(task,result,sceneState);
  if(!verdict.ok){log(tr("m351")+verdict.message+tr("m350"),'system');$('playerBattleStatus').textContent=tr("m349");return false;}
  playerTime=elapsed();finish('player',round);return true;
 }
 function playerError(){if(active())$('playerBattleStatus').textContent=tr("m348");}
 function finish(who,g){
  if(!active(g)||winner)return;
  winner=who;const duration=elapsed();phase='finished';if(!aiPlan.length)aiPlan=planBattleTask(task);clearInterval(interval);interval=null;
  if(running&&who!=='player')stop();
  if(cancelInput&&who!=='player'){cancelInput();cancelInput=null;}
  const won=who==='player';
  if(won){
   stats.wins++;
   roundXP=trackBattleWin(task.id,level,Boolean(task.customLevel));
  }else stats.losses++;
  stats.history.unshift({taskId:task.id,levelId:level,name:task.name,custom:Boolean(task.customLevel),level:BATTLE_LEVELS[level].name,won,time:Math.round(duration),date:new Date().toISOString()});stats.history=stats.history.slice(0,10);
  try{localStorage.setItem('pyblock-battle-v1',JSON.stringify(stats));}catch{toast(tr("m347"));}
  updateProgress();displayOutcome(won,duration);if(won)confetti();
 }
 function displayOutcome(won,duration){
  updateRecord();$('battleClock').textContent=clock(duration);$('battleStatus').textContent=won?tr("m346"):tr("m345");
  $('playerBattleStatus').textContent=won?tr("m342")+clock(playerTime):tr("m344");
  $('aiProgressLabel').textContent=won?tr("m343"):tr("m342")+clock(aiTime);
  phaseAI(won?tr("m341"):tr("m340"),won?tr("m339"):tr("m338"));
  document.querySelectorAll('.ai-executing').forEach(el=>el.classList.remove('ai-executing'));$('thinkingDots').hidden=true;
  controls();$('battleEditorLock').innerHTML=`<span>${won?'🏆':'✧'}</span><b>${won?tr("m336"):tr("m335")}</b><p>${tr("m337")}</p>`;
  $('battleOutcome').className='battle-outcome '+(won?'won':'lost');$('battleOutcome').hidden=false;
  const reward=won&&roundXP?`<span class="battle-xp-reward">+${roundXP} XP</span>`:'';
  $('battleOutcome').innerHTML=`<span>${won?'🏆':'◈'}</span><div><h2>${won?tr("m331"):tr("m330")}</h2><p>${won?tr("m333"):tr("m332")} ${esc(BATTLE_LEVELS[level].name)} · ${clock(duration)}${reward}</p></div><button id="battleRematch">${tr("m334")}</button>`;
  $('battleRematch').onclick=start;
 }
 function languageState(){
  return {taskId:task.id,customLevel:task.customLevel,variant:task.variant,level,phase,winner,playerTime,aiTime,roundXP,duration:Math.max(playerTime||0,aiTime||0),
   program:structuredClone(program),playerScene:structuredClone(sceneState),aiScene:structuredClone(aiScene),aiPlan:structuredClone(aiPlan),shownIds:[...shownIds]};
 }
 function restoreLanguageState(state){
  if(!state||!Object.hasOwn(BATTLE_LEVELS,state.level))return;
  const custom=state.customLevel;
  if(!custom&&!BATTLE_TASKS.some(t=>t.id===state.taskId))return;
  cancel();
  level=state.level;
  if(custom)setCustomTask(custom);
  else task=createBattleTask(state.taskId,Number(state.variant)||0);
  $('battleTask').value=custom?'custom':task.id;
  $('battleDifficulty').value=level;renderTask();resetArena();
  if(state.phase!=='finished'||!['player','ai'].includes(state.winner)||!validProgram(state.program)||!validProgram(state.aiPlan))return;
  program=state.program;history=[];renderProgram();
  if(state.playerScene?.stars&&state.aiScene?.stars){sceneState=state.playerScene;aiScene=state.aiScene;renderScene();paintAI();}
  aiPlan=state.aiPlan;shownIds=new Set(Array.isArray(state.shownIds)?state.shownIds:[]);
  if(shownIds.size){$('aiBuildArea').innerHTML='<div class="ai-start-block">'+tr('m367')+'</div>'+buildHTML(visiblePlan(aiPlan));$('aiBlockCount').textContent=I18n.blockCount(shownIds.size);}
  phase='finished';winner=state.winner;playerTime=state.playerTime;aiTime=state.aiTime;
  roundXP=Number.isInteger(state.roundXP)&&state.roundXP>0&&state.roundXP<=BATTLE_LEVELS[level].xp?state.roundXP:0;
  displayOutcome(winner==='player',Number(state.duration)||0);setRunning(false);save();
 }
 function setCustomTask(customLevel){
  selectedCustom=customLevel;
  task=createCustomBattleTask(customLevel);
  const option=$('battleCustomOption');
  option.hidden=false;
  option.disabled=false;
  option.textContent='✧ '+customLevel.name;
  $('battleTask').value='custom';
 }
 function chooseCustomTask(){
  if(!battleMode||phase==='active'||phase==='countdown')return;
  showModal(`<h2>${tr('b001')}</h2>
   <label class="battle-picker-label" for="battleLevelSearch">${tr('b002')}</label>
   <input id="battleLevelSearch" class="battle-picker-search" type="search" maxlength="80">
   <div id="battleLevelList" class="battle-picker-list" aria-live="polite"></div>
   <div id="battleLevelPages" class="custom-pagination" hidden>
    <button id="battleLevelPrev" type="button">${tr('c025')}</button>
    <span id="battleLevelPage"></span>
    <button id="battleLevelNext" type="button">${tr('c024')}</button>
   </div>`);
  const search=$('battleLevelSearch'),list=$('battleLevelList'),pages=$('battleLevelPages');
  const previous=$('battleLevelPrev'),next=$('battleLevelNext');
  let page=1,request=0,searchTimer,selecting=false;
  const isOpen=()=>battleMode&&list.isConnected&&$('modal').open;
  function status(text,retry=false){
   list.innerHTML=`<p class="battle-picker-status">${esc(text)}</p>`+
    (retry?`<button class="outline-btn" id="battleLevelRetry" type="button">${tr('c019')}</button>`:'');
   if(retry)$('battleLevelRetry').onclick=loadLevels;
  }
  async function loadLevels(){
   if(!isOpen()||selecting)return;
   const sequence=++request;
   pages.hidden=true;
   status(tr('c015'));
   try{
    const data=await Custom.listLevels({q:search.value,match:'name',sort:'newest',page:String(page)});
    if(!isOpen()||sequence!==request)return;
    if(!data.items.length){status(tr('c017'));return;}
    list.innerHTML=data.items.map(level=>`
     <button type="button" class="battle-picker-level" data-battle-level="${esc(level.id)}">
      <span class="battle-picker-icon" aria-hidden="true">✧</span>
      <span><strong>${esc(level.name)}</strong><small>${esc(tr('c021',[level.nickname]))}</small></span>
      <span class="battle-picker-plays">${tr('c022',[level.plays])}</span>
     </button>`).join('');
    const pageCount=Math.ceil(data.total/data.limit);
    pages.hidden=pageCount<=1;
    previous.disabled=page<=1;
    next.disabled=page>=pageCount;
    $('battleLevelPage').textContent=tr('c027',[page,pageCount]);
   }catch(error){
    if(isOpen()&&sequence===request)status(error.message,true);
   }
  }
  search.addEventListener('input',()=>{
   clearTimeout(searchTimer);request++;page=1;pages.hidden=true;status(tr('c015'));
   searchTimer=setTimeout(loadLevels,200);
  });
  previous.onclick=()=>{page--;void loadLevels();};
  next.onclick=()=>{page++;void loadLevels();};
  list.onclick=async event=>{
   const button=event.target.closest('[data-battle-level]');
   if(!button||selecting)return;
   selecting=true;search.disabled=true;pages.hidden=true;status(tr('c082'));
   try{
    const {level:customLevel}=await Custom.readLevel(button.dataset.battleLevel);
    if(!isOpen())return;
    phase='idle';setCustomTask(customLevel);
    renderTask();resetArena();closeModal();
   }catch(error){
    if(isOpen()){selecting=false;search.disabled=false;status(error.message,true);}
   }
  };
  search.focus();
  void loadLevels();
 }
 $('battleNav').onclick=enter;
 $('battleStart').onclick=start;
 $('battleCancel').onclick=()=>{cancel();resetArena(tr("m329"));};
 $('battleTask').onchange=()=>{
  if(phase==='active'||phase==='countdown')return;
  phase='idle';
  const choice=$('battleTask').value;
  task=choice==='custom'&&selectedCustom?createCustomBattleTask(selectedCustom):createBattleTask(choice);
  renderTask();resetArena();
 };
 $('battlePickCustom').onclick=chooseCustomTask;
 $('battleDifficulty').onchange=()=>{if(phase==='active'||phase==='countdown')return;level=$('battleDifficulty').value;phase='idle';renderTask();resetArena();};
 $('battleRules').onclick=()=>showModal(`<h2>${tr("m320")}</h2><p class="subtitle">${tr("m321")}</p><div class="help-steps"><div class="help-step"><span>⚔</span><div><b>${tr("m322")}</b><p>${tr("m323")}</p></div></div><div class="help-step"><span>🧩</span><div><b>${tr("m324")}</b><p>${tr("m325")}</p></div></div><div class="help-step"><span>◈</span><div><b>${tr("m326")}</b><p>${tr("m327")}</p></div></div></div><p class="info-note">${tr("m328")}</p>`);
 $('aiShowCode').onclick=()=>{if(phase!=='finished'||!aiPlan.length)return;showModal(`<h2>${tr("m317")}</h2><p class="subtitle">${tr("m318", [esc(task.name)])}</p><pre class="battle-solution">${esc(python(aiPlan))}</pre><p class="info-note">${tr("m319")}</p>`);};
 $('battleHistoryBtn').onclick=()=>showModal(`<h2>${tr("m315")}</h2><p class="subtitle">${tr("m316", [recordText()])}</p><div class="battle-history">${stats.history.length?stats.history.map(h=>`<div><span>${h.won?'🏆':'◈'}</span><section><b>${esc(BATTLE_TASKS.find(t=>t.id===h.taskId)?.name||(h.custom?h.name:I18n.stored(h.name)))}</b><small>${esc(BATTLE_LEVELS[h.levelId]?.name||I18n.stored(h.level))} · ${esc(clock(Number(h.time)||0))}</small></section><strong class="${h.won?'history-win':''}">${h.won?tr("m314"):tr("m313")}</strong></div>`).join(''):`<p class="muted">${tr("m312")}</p>`}</div>`);
 document.addEventListener('visibilitychange',()=>{
  if(!battleMode||!['active','countdown'].includes(phase))return;
  if(document.hidden&&pausedAt===null)pausedAt=performance.now();
  else if(!document.hidden&&pausedAt!==null){pausedTotal+=performance.now()-pausedAt;pausedAt=null;}
  $('battlePaused').hidden=pausedAt===null;
 });
 window.addEventListener('resize',()=>{if(battleMode)paintAI();});
 // The learning navigation uses the existing mode switch, which restores lesson drafts.
 $('learnNav').onclick=()=>{if(customMode||battleMode||sandbox)setMode(false);else course();};
 $('sandboxNav').onclick=()=>{if(customMode||battleMode||!sandbox)setMode(true);else templates();};
 return {enter,leave,profileStats,languageState,restoreLanguageState,initialScene,updatePlayer,isRacing:()=>phase==='active'||phase==='countdown',canRun:()=>active(),generation:()=>round,isActive:active,wait,checkPlayer,playerError};
})();
