const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
let time=1,timerId=0;
const timers=new Map(),elements=new Map(),listeners=new Map(),storage=new Map();
storage.set('pyblock-language',process.env.PYBLOCK_TEST_LANGUAGE||'ru');
function schedule(fn,ms,repeat=0){const id=++timerId;timers.set(id,{fn,at:time+Math.max(1,ms),repeat});return id;}
class Element{
 constructor(){this.value='3';this.clientWidth=550;this.clientHeight=245;this.style={};this.dataset={};this.children=[];this._html='';this.classList={add(){},remove(){},toggle(){}};}
 set innerHTML(v){this._html=v;this.children=[];}get innerHTML(){return this._html;}
 get childElementCount(){return this.children.length;}get firstElementChild(){return this.children[0];}
 addEventListener(){}removeEventListener(){}setAttribute(){}querySelector(){return null;}querySelectorAll(){return [];}append(...e){this.children.push(...e);}prepend(...e){this.children.unshift(...e);}before(){}remove(){}click(){}focus(){}showModal(){this.open=true;}close(){this.open=false;}
}
const get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id);};
get('battleTask').value='sprint';get('battleDifficulty').value='normal';
const context={console,crypto,structuredClone,URL,Blob,performance:{now:()=>time},requestAnimationFrame:fn=>fn(),
 setTimeout:(fn,ms)=>schedule(fn,ms),clearTimeout:id=>timers.delete(id),setInterval:(fn,ms)=>schedule(fn,ms,ms),clearInterval:id=>timers.delete(id),
 document:{hidden:false,body:new Element(),getElementById:get,querySelector:s=>get(s),querySelectorAll:()=>[],createElement:()=>new Element(),addEventListener:(name,fn)=>{if(!listeners.has(name))listeners.set(name,[]);listeners.get(name).push(fn);}},
 localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},window:{addEventListener(){}}};
vm.createContext(context);
const source=['locales.js','i18n.js','core.js','level-tools.js','app.js','battle-engine.js','battle.js','profile.js'].map(p=>fs.readFileSync('web/'+p,'utf8')).join('\n');
vm.runInContext(source+`\nconst Custom={
 goalHTML:()=>'<span>Shared level goal</span>',
 makeToken:()=>crypto.randomUUID(),
 async recordPlay(id,token){this.starts.push({id,token});},
 starts:[]
};
this.api={B,Battle,BATTLE_TASKS,BATTLE_LEVELS,getProfile,LevelTools,Custom,orbitPause,createCustomBattleTask,createBattleTask,planBattleTask,checkBattleTask,executeBlocks,makeScene,validProgram,python,run,setPlayer(p){program=p;renderProgram()},getProgram:()=>structuredClone(program),getScene:()=>structuredClone(sceneState)};`,context);
const api=context.api;
async function flush(){for(let i=0;i<20;i++)await Promise.resolve();}
async function advance(ms){const end=time+ms;let count=0;while(true){await flush();let next=null;for(const [id,t]of timers)if(t.at<=end&&(!next||t.at<next.t.at))next={id,t};if(!next)break;if(++count>25000)throw Error('Timer loop exceeded');time=next.t.at;timers.delete(next.id);if(next.t.repeat)timers.set(next.id,{...next.t,at:time+next.t.repeat});next.t.fn();}time=end;await flush();}
function stats(){return JSON.parse(storage.get('pyblock-battle-v1')||'{"wins":0,"losses":0}');}
async function start(level='hard'){get('battleDifficulty').value=level;const p=get('battleStart').onclick();await advance(3200);await p;assert.equal(api.Battle.canRun(),true);assert.equal(get('languageSelect').disabled,true,'language change is locked during race');}
async function main(){
 const programs=[];
 assert.equal(api.getProfile().index,0);
 assert.equal(api.getProfile().lessons.length+api.getProfile().battles.length,15);
 assert.equal(api.BATTLE_TASKS.filter(task=>task.advanced).length,4);
 for(const spec of api.BATTLE_TASKS)for(let variant=0;variant<4;variant++){
  const task=api.createBattleTask(spec.id,variant),plan=api.planBattleTask(task),scene=api.makeScene(task.start,task.stars);
  assert.equal(api.validProgram(plan),true,`${spec.id}/${variant} valid AST`);
  const trace=[];const result=await api.executeBlocks(plan,{scene,onScene:()=>trace.push([scene.x,scene.y])});
  assert.equal(api.checkBattleTask(task,result,scene).ok,true,`${spec.id}/${variant} satisfies the shared checker`);
  if(task.advanced){
   const blank={...result,whileIterations:0,whileMoves:0,appends:[],calls:[],created:[]};
   assert.equal(api.checkBattleTask(task,blank,scene).ok,false,`${spec.id}/${variant} rejects an answer without using its required structure`);
  }
  assert.ok(trace.every(([x,y])=>x>=0&&x<8&&y>=0&&y<5));programs.push(api.python(plan));
 }
 const finalTask=api.createBattleTask('decision');
 assert.equal(api.checkBattleTask(finalTask,{collected:6,used:new Set(['repeat','if']),vars:{score:6},printed:['6'],conditionPrinted:['0']}).ok,false,'unrelated conditional output must not pass');
 const saved=[api.B('say',{text:'Keep my lesson draft'})];api.setPlayer(saved);
 api.Battle.enter();assert.equal(get('runBtn').disabled,true,'cannot execute before countdown');
 await start();api.setPlayer([api.B('say',{text:'Incorrect solution'})]);const wrong=api.run();await advance(500);await wrong;
 assert.equal(api.Battle.canRun(),true,'incorrect solution does not end race');assert.equal(stats().wins,0);
 await advance(10000);assert.equal(stats().losses,1,'AI must execute and pass before winning');assert.equal(api.Battle.canRun(),false);
 const good={collected:4,vars:{},used:new Set(),printed:[]};api.Battle.checkPlayer(good);assert.equal(stats().losses,1,'finished round cannot award twice');
 await start('easy');assert.equal(api.getProgram().length,0,'rematch starts with empty player program');
 api.setPlayer([api.B('move',{direction:api.getScene().x===0?'right':'left',steps:'4'})]);const winning=api.run();await advance(1700);await winning;
 assert.equal(stats().wins,1,'correct player run wins');assert.equal(get('aiShowCode').disabled,false,'reference solution is available even when AI is still thinking');
 await advance(70000);assert.equal(stats().losses,1,'old AI run cannot finish after a player victory');
 const snapshot=api.Battle.languageState();api.Battle.leave();api.Battle.enter();api.Battle.restoreLanguageState(snapshot);assert.equal(stats().wins,1,'locale restoration cannot award a second victory');assert.equal(api.getProgram().length,1,'finished program survives locale restoration');assert.equal(api.Battle.canRun(),false);assert.equal(get('languageSelect').disabled,false,'language unlocks after finish');
 api.Battle.leave();assert.equal(api.getProgram()[0].values.text,'Keep my lesson draft','lesson draft restored');assert.equal(get('runBtn').disabled,false,'lesson execution is re-enabled');
 api.Battle.enter();const countdown=get('battleStart').onclick();get('battleCancel').onclick();await advance(10000);await countdown;assert.equal(api.Battle.canRun(),false,'cancel countdown');
 await start('easy');get('battleCancel').onclick();await advance(70000);assert.equal(stats().losses,1,'cancel live race does not award a loss');
 await start('hard');await advance(500);context.document.hidden=true;for(const fn of listeners.get('visibilitychange'))fn();await advance(200);const clock=get('battleClock').textContent;
 await advance(60000);assert.equal(get('battleClock').textContent,clock,'hidden tab pauses race clock');assert.equal(stats().losses,1,'hidden tab pauses AI');
 context.document.hidden=false;for(const fn of listeners.get('visibilitychange'))fn();await advance(11000);assert.equal(stats().losses,2,'AI resumes after visibility returns');
 api.Battle.leave();

 // Custom battles use the real creator-code parser and the same rule checker as solo levels.
 const custom=await api.LevelTools.validate({
  name:'Custom race',description:'Collect the stars and print the score.',nickname:'Maker',
  start:{x:1,y:4},stars:[[1,3],[1,2]],rules:{loop:true,condition:true,variables:true},
  solution:'score = 0\nfor _ in range(2):\n    robot.move("up", 1)\n    score += 1\nif score == 2:\n    print(score)'
 });
 custom.id=crypto.randomUUID();
 const customTask=api.createCustomBattleTask(custom);
 const customScene=api.makeScene(custom.start,custom.stars);
 const botPlan=api.planBattleTask(customTask);
 const customResult=await api.executeBlocks(botPlan,{scene:customScene});
 assert.equal(api.checkBattleTask(customTask,customResult,customScene).ok,true);
 assert.equal(api.checkBattleTask(customTask,customResult,{x:0,y:2}).ok,false,'custom checker enforces the finish cell');
 assert.equal(api.checkBattleTask(customTask,{...customResult,printed:['3']},customScene).ok,false,'custom checker enforces the output');
 for(const stage of ['opening','between','review']){
  assert.ok(api.orbitPause('easy',stage,()=>0)<api.orbitPause('easy',stage,()=>1),'each pause varies');
  assert.ok(api.orbitPause('hard',stage,()=>0)<api.orbitPause('normal',stage,()=>0));
  assert.ok(api.orbitPause('normal',stage,()=>0)<api.orbitPause('easy',stage,()=>0));
  const advanced=api.orbitPause('easy',stage,()=>1,true),regular=api.orbitPause('easy',stage,()=>1);
  if(stage==='between')assert.ok(advanced>regular);
  else assert.equal(advanced,regular);
 }
 api.Battle.enter();
 api.Battle.restoreLanguageState({taskId:custom.id,customLevel:custom,level:'easy',phase:'idle'});
 assert.equal(api.Custom.starts.length,0,'selecting a level does not count as starting it');
 const beforeStart=get('battleStart').onclick();get('battleCancel').onclick();await advance(4000);await beforeStart;
 assert.equal(api.Custom.starts.length,0,'cancelling the countdown does not count');
 await start('easy');
 assert.equal(api.Custom.starts.length,1);
 assert.equal(api.Custom.starts[0].id,custom.id);
 assert.equal(api.getScene().x,1);assert.equal(api.getScene().y,4,'custom maps are not mirrored');
 await advance(2100);
 assert.match(get('aiBuildArea').innerHTML,/score = 0/,'beginner places the first block within two seconds');
 assert.doesNotMatch(get('aiBuildArea').innerHTML,/range\(2\)/,'the second block is preceded by a thinking pause');
 api.setPlayer(botPlan);const customWin=api.run();await advance(5500);await customWin;
 assert.equal(stats().wins,2,'valid custom program can win');
 assert.equal(stats().history[0].taskId,custom.id);
 const finishedCustom=api.Battle.languageState();
 api.Battle.leave();api.Battle.enter();api.Battle.restoreLanguageState(finishedCustom);
 assert.equal(get('battleTask').value,'custom');
 assert.equal(get('battleTaskTitle').textContent,custom.name);
 assert.equal(stats().wins,2,'restoring a completed custom round does not record another win');
 assert.equal(api.Custom.starts.length,1,'restoring a completed custom round does not record another play');
 await start('hard');await advance(20000);
 assert.equal(stats().losses,3,'the bot runs the custom reference and can win');
 assert.equal(api.Custom.starts.length,2);
 assert.notEqual(api.Custom.starts[0].token,api.Custom.starts[1].token,'rematches use a new play token');
 api.Battle.leave();

 assert.equal(api.getProfile().battleXP,30,'custom win and losses earn no profile XP');
 assert.equal(api.getProfile().battles.find(card=>card[1]==='p053')[3],true,'custom win unlocks its badge');
 assert.equal(api.Battle.profileStats().bestByTask.sprint,'easy');
 api.Battle.enter();
 const selectTask=id=>{get('battleTask').value=id;get('battleTask').onchange();};
 async function winTask(id,difficulty){
  selectTask(id);
  await start(difficulty);
  const {variant}=api.Battle.languageState();
  api.setPlayer(api.planBattleTask(api.createBattleTask(id,variant)));
  const playing=api.run();await advance(5500);await playing;
  assert.equal(api.Battle.languageState().winner,'player',id+' can be won by the player');
 }
 await winTask('sprint','hard');
 assert.equal(api.getProfile().battleXP,80,'only the difference is credited for a harder win');
 assert.equal(api.getProfile().index,1,'new title unlocked at 75 XP');
 assert.match(get('battleOutcome').innerHTML,/\+50 XP/);
 await winTask('sprint','easy');
 assert.equal(api.getProfile().battleXP,80,'winning a rematch on lower difficulty earns zero');
 await winTask('flight-log','easy');
 assert.equal(api.getProfile().battleXP,110);
 assert.equal(api.Battle.profileStats().expertWon,true);
 get('profileBtn').onclick();
 assert.match(get('modalContent').innerHTML, /<progress /);
 assert.match(get('modalContent').innerHTML, /110 XP/);
 get('modal').close();
 selectTask('cargo-crew');
 await start('hard');await advance(40000);
 assert.equal(api.Battle.languageState().winner,'ai','ORBIT can build a class and win a console-only round');
 assert.equal(stats().history[0].taskId,'cargo-crew');
 api.Battle.leave();

 const legacyStorage=new Map([
  ['pyblock-language',storage.get('pyblock-language')],
  ['pyblock-v1',JSON.stringify({completed:[...Array.from({length:12},(_,i)=>i),0,25]})],
  ['pyblock-battle-v1',JSON.stringify({wins:14,losses:4,history:[
   {won:true,level:'Skilled',taskId:'sprint'},
   {won:true,levelId:'easy',taskId:'sprint'},
   {won:true,levelId:'hard',taskId:'legacy-custom',custom:true}
  ]})]
 ]);
 const legacyContext={...context,localStorage:{getItem:key=>legacyStorage.get(key)||null,setItem:(key,value)=>legacyStorage.set(key,value)}};
 vm.createContext(legacyContext);
 vm.runInContext(source+'\nthis.profile=getProfile();',legacyContext);
 assert.equal(legacyContext.profile.lessonXP,1200,'existing missions keep all their XP without counting duplicate IDs');
 assert.equal(legacyContext.profile.battleXP,50,'legacy label is recognized in every language');
 assert.equal(legacyContext.profile.lessons.find(card=>card[1]==='m083')[3],true,'original explorer achievement remains earned');
 assert.equal(legacyContext.profile.records.wins,14);
 assert.equal(legacyContext.profile.records.losses,4);
 assert.equal(legacyContext.profile.records.customWon,true);
 assert.equal(legacyContext.profile.records.expertWon,true);
 assert.equal(legacyContext.profile.battles.find(card=>card[1]==='p047')[3],true,'legacy win total unlocks the 10-win badge');
 fs.writeFileSync('/tmp/pyblock-battle-generated.json',JSON.stringify(programs));
 console.log('PASS: all 40 task variants, advanced battle validation, legacy profile migration, titles and earned XP, shared validation, conditional output, player and AI wins, incorrect answers, rematches, stale-run cancellation, countdown/live cancellation, hidden-tab pause, and lesson restoration, custom race validation and counts, and difficulty-based pauses.');
}
main().catch(err=>{console.error(err);process.exitCode=1;});
