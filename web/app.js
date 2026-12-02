'use strict';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const CATS=[{id:'motion',name:tr("m272"),color:'#749bdf'},{id:'looks',name:tr("m271"),color:'#a080dc'},{id:'variables',name:tr("m270"),color:'#e4a45d'},{id:'loops',name:tr("m269"),color:'#6abda4'},{id:'logic',name:tr("m268"),color:'#d484a9'},
 {id:'lists',name:tr('m501'),color:'#68aaa9'},{id:'functions',name:tr('m502'),color:'#a284ba'},
 {id:'classes',name:tr('m503'),color:'#c19470'}];
const DEFS={
 move:{cat:'motion',label:tr("m267"),tail:tr("m266"),defaults:{direction:'right',steps:'1'},preview:`${tr("m267")} <span class="palette-value">${tr("m183")}</span> ${tr("m258")} <span class="palette-value">1</span>`},
 home:{cat:'motion',label:tr("m179"),defaults:{},preview:tr("m179")},
 say:{cat:'looks',label:tr("m265"),defaults:{text:tr("m243")},preview:`${tr("m265")} <span class="palette-value">${tr("m243")}</span>`},
 print:{cat:'looks',label:tr("m264"),defaults:{expr:tr("m263")},preview:`${tr("m264")} <span class="palette-value">${tr("m263")}</span>`},
 wait:{cat:'looks',label:tr("m262"),defaults:{seconds:'1'},preview:`${tr("m262")} <span class="palette-value">1</span> ${tr("m261")}`},
 set:{cat:'variables',label:tr("m260"),defaults:{name:'score',expr:'0'},preview:`${tr("m260")} <span class="palette-value">score</span> = <span class="palette-value">0</span>`},
 change:{cat:'variables',label:tr("m259"),defaults:{name:'score',expr:'1'},preview:`${tr("m259")} <span class="palette-value">score</span> ${tr("m258")} <span class="palette-value">1</span>`},
 input:{cat:'variables',label:tr("m257"),defaults:{name:'name',prompt:tr("m256")},preview:`${tr("m257")} <span class="palette-value">${tr("m256")}</span>`},
 repeat:{cat:'loops',label:tr("m255"),defaults:{count:'3'},container:true,preview:`${tr("m255")} <span class="palette-value">3</span> ${tr("m254")}`},
 for:{cat:'loops',label:tr("m253"),defaults:{name:'i',from:'1',to:'6'},container:true,preview:`${tr("m253")} <span class="palette-value">i</span> ${tr("m251")} <span class="palette-value">1</span> ${tr("m252")} <span class="palette-value">6</span>`},
 if:{cat:'logic',label:tr("m250"),defaults:{condition:'score > 2'},container:true,preview:`${tr("m250")} <span class="palette-value">score &gt; 2</span>`},
 ifelse:{cat:'logic',label:tr("m249"),defaults:{condition:'score > 2'},container:true,preview:`${tr("m250")} <span class="palette-value">score &gt; 2</span> ${tr("m248")}`},
 while:{cat:'loops',label:tr('m504'),defaults:{condition:'count > 0'},container:true,preview:`${tr('m504')} <span class="palette-value">count &gt; 0</span>`},
 list:{cat:'lists',label:tr('m505'),defaults:{name:'items',items:'4, 7, 9'},preview:`${tr('m505')} <span class="palette-value">[4, 7, 9]</span>`},
 append:{cat:'lists',label:tr('m506'),defaults:{name:'items',expr:'0'},preview:`${tr('m506')} <span class="palette-value">0</span>`},
 define:{cat:'functions',label:tr('m507'),defaults:{name:'signal',params:''},container:true,preview:`${tr('m507')} <span class="palette-value">signal()</span>`},
 call:{cat:'functions',label:tr('m508'),defaults:{name:'signal',args:'',target:''},preview:`${tr('m508')} <span class="palette-value">signal()</span>`},
 return:{cat:'functions',label:tr('m509'),defaults:{expr:'n * 2'},preview:`${tr('m509')} <span class="palette-value">n * 2</span>`},
 class:{cat:'classes',label:tr('m510'),defaults:{name:'Probe'},container:true,preview:`${tr('m510')} <span class="palette-value">Probe</span>`},
 new:{cat:'classes',label:tr('m511'),defaults:{name:'probe',className:'Probe',args:''},preview:`${tr('m511')} <span class="palette-value">probe = Probe()</span>`},
 attribute:{cat:'classes',label:tr('m512'),defaults:{object:'self',name:'energy',expr:'energy'},preview:`${tr('m512')} <span class="palette-value">self.energy</span>`}

};
const B=(type,values={},children=[],otherwise=[])=>({id:uid(),type,values:{...DEFS[type].defaults,...values},children,otherwise});
function uid(){return 'b'+Math.random().toString(36).slice(2,10)}
const MISSIONS=[
 {title:tr("m247"),topic:tr("m246"),emoji:'✋',xp:50,desc:tr("m245"),hint:tr("m244"),stars:[],start:{x:3,y:2},check:r=>r.said.some(x=>I18n.matches(x.trim(),'m243'))},
 {title:tr("m242"),topic:tr("m241"),emoji:'⭐',xp:60,desc:tr("m240"),hint:tr("m239"),stars:[[5,2]],start:{x:2,y:2},check:r=>r.collected===1},
 {title:tr("m238"),topic:tr("m237"),emoji:'🪐',xp:70,desc:tr("m236"),hint:tr("m235"),stars:[[4,3],[4,1]],start:{x:1,y:3},check:r=>r.collected===2},
 {title:tr("m234"),topic:tr("m233"),emoji:'📦',xp:80,desc:tr("m232"),hint:tr("m231"),stars:[],start:{x:3,y:2},check:r=>r.vars.score===10&&r.printed.some(x=>x==='10')},
 {title:tr("m230"),topic:tr("m229"),emoji:'🧮',xp:80,desc:tr("m228"),hint:tr("m227"),stars:[],start:{x:3,y:2},check:r=>r.printed.includes('42')&&r.usedArithmetic},
 {title:tr("m226"),topic:tr("m225"),emoji:'🔁',xp:100,desc:tr("m224"),hint:tr("m223"),stars:[[2,2],[3,2],[4,2],[5,2]],start:{x:1,y:2},check:r=>r.collected===4&&r.used.has('repeat')},
 {title:tr("m222"),topic:tr("m221"),emoji:'✨',xp:100,desc:tr("m220"),hint:tr("m219"),stars:[],start:{x:3,y:2},check:r=>r.vars.score===10&&r.printed.includes('10')&&r.used.has('repeat')&&r.used.has('change')},
 {title:tr("m218"),topic:tr("m217"),emoji:'🚀',xp:110,desc:tr("m216"),hint:tr("m215"),stars:[],start:{x:3,y:2},check:r=>r.used.has('for')&&r.printed.join(',')==='1,2,3,4,5'},
 {title:tr("m214"),topic:tr("m213"),emoji:'🔀',xp:110,desc:tr("m212"),hint:tr("m211"),stars:[],start:{x:3,y:2},check:r=>r.vars.energy===8&&r.used.has('if')&&r.said.some(value=>I18n.matches(value,'m210'))},
 {title:tr("m209"),topic:'IF / ELSE',emoji:'🛸',xp:120,desc:tr("m208"),hint:tr("m207"),stars:[],start:{x:3,y:2},check:r=>r.vars.energy===2&&r.used.has('ifelse')&&r.said.some(value=>I18n.matches(value,'m206'))&&r.elseTaken},
 {title:tr("m205"),topic:tr("m204"),emoji:'💬',xp:120,desc:tr("m203"),hint:tr("m202"),stars:[],start:{x:3,y:2},check:r=>r.used.has('input')&&typeof r.vars.name==='string'&&I18n.variants('m201').some(prefix=>r.printed.includes(prefix+r.vars.name))},
 {title:tr("m200"),topic:tr("m199"),emoji:'🏆',xp:200,desc:tr("m198"),hint:tr("m197"),stars:[[1,3],[2,3],[3,3],[3,1],[4,1],[5,1]],start:{x:0,y:3},check:r=>r.collected===6&&r.vars.score===6&&r.printed.includes('6')&&(r.used.has('repeat')||r.used.has('for'))&&(r.used.has('if')||r.used.has('ifelse'))},
 {title:tr('m550'),topic:'while',category:'loops',emoji:'⏳',xp:130,desc:tr('m551'),hint:tr('m552'),stars:[],start:{x:3,y:2},
  check:r=>r.whileIterations===3&&r.vars.count===0&&r.printed.join(',')==='3,2,1'},
 {title:tr('m553'),topic:'while',category:'loops',emoji:'🌠',xp:140,desc:tr('m554'),hint:tr('m555'),stars:[[2,2],[3,2],[4,2],[5,2]],start:{x:1,y:2},
  check:r=>r.whileIterations===4&&r.collected===4&&r.vars.steps===4},
 {title:tr('m556'),topic:tr('m501'),category:'lists',emoji:'📋',xp:140,desc:tr('m557'),hint:tr('m558'),stars:[],start:{x:3,y:2},
  check:r=>r.used.has('list')&&Core.sameValue(r.vars.cargo,[4,7,9])&&r.printed.join(',')==='4,9'},
 {title:tr('m559'),topic:tr('m501'),category:'lists',emoji:'📊',xp:150,desc:tr('m560'),hint:tr('m561'),stars:[],start:{x:3,y:2},
  check:r=>r.used.has('list')&&r.used.has('append')&&Core.sameValue(r.vars.readings,[6,12,18])&&r.printed.join(',')==='3,18'},
 {title:tr('m562'),topic:tr('m502'),category:'functions',emoji:'📡',xp:150,desc:tr('m563'),hint:tr('m564'),stars:[],start:{x:3,y:2},
  check:r=>r.calls.filter(c=>c.name==='signal'&&!c.object).length===2&&r.printed.join(',')==='OK,OK'},
 {title:tr('m565'),topic:tr('m502'),category:'functions',emoji:'⚙️',xp:160,desc:tr('m566'),hint:tr('m567'),stars:[],start:{x:3,y:2},
  check:r=>{
   const calls=r.calls.filter(c=>c.name==='double'&&!c.object);
   return calls.length===2&&calls.every((call,index)=>call.returned&&Core.sameValue(call.args,[[4],[7]][index])&&call.value===[8,14][index])&&r.printed.join(',')==='8,14';
  }},
 {title:tr('m568'),topic:tr('m503'),category:'classes',emoji:'🤖',xp:175,desc:tr('m569'),hint:tr('m570'),stars:[],start:{x:3,y:2},
  check:r=>r.created.some(c=>c.name==='Probe'&&c.object===r.vars.probe)&&r.calls.some(c=>c.name==='__init__'&&c.object===r.vars.probe&&Core.sameValue(c.args,[6]))&&Core.attributeValue(r.vars.probe,'energy')===6&&r.printed.join(',')==='6'},
 {title:tr('m571'),topic:tr('m503'),category:'classes',emoji:'🏁',xp:200,desc:tr('m572'),hint:tr('m573'),stars:[],start:{x:3,y:2},
  check:r=>{
   const counters=[[r.vars.a,2,3,5],[r.vars.b,10,2,12]];
   return r.vars.a!==r.vars.b&&r.printed.join(',')==='5,12'&&counters.every(([object,initial,increment,total])=>
    r.created.some(c=>c.name==='Counter'&&c.object===object)&&Core.attributeValue(object,'value')===total&&
    r.calls.some(c=>c.name==='__init__'&&c.object===object&&Core.sameValue(c.args,[initial]))&&
    r.calls.some(c=>c.name==='add'&&c.object===object&&Core.sameValue(c.args,[increment])));
  }}

];
let persisted={};try{persisted=JSON.parse(localStorage.getItem('pyblock-v1')||'{}')}catch{}
let progress=Array.isArray(persisted.completed)?persisted.completed.filter(n=>Number.isInteger(n)&&n>=0&&n<MISSIONS.length):[];
let current=Number.isInteger(persisted.current)&&persisted.current>=0&&persisted.current<MISSIONS.length?persisted.current:0;
let battleMode=false,customMode=false;
function getLessonIndex(){return current;}
function restoreLessonIndex(index){current=index;}
let sandbox=false, category='looks',program=[],history=[],runToken=0,running=false,drag=null,sceneState=null,latestVars={},saveTimer,toastTimer;
let drafts=persisted.drafts&&typeof persisted.drafts==='object'?persisted.drafts:{};
function draftKey(){if(customMode)return 'custom:'+Custom.levelId();return battleMode?'battle':sandbox?'sandbox':String(current)}
function save(){drafts[draftKey()]=structuredClone(program);try{localStorage.setItem('pyblock-v1',JSON.stringify({completed:progress,current,drafts}));$('saveStatus').textContent=tr("m196")}catch{$('saveStatus').textContent=tr("m195")}}
function scheduleSave(){clearTimeout(saveTimer);saveTimer=setTimeout(save,250)}
function remember(){history.push(JSON.stringify(program));if(history.length>40)history.shift()}
function mutate(fn){if(battleMode&&!Battle.canRun()){toast(tr("m194"));return}if(running){toast(tr("m067"));return}remember();fn();renderProgram();save()}
function totalBlocks(list=program){return list.reduce((n,b)=>n+1+totalBlocks(b.children)+totalBlocks(b.otherwise),0)}
function locate(id,list=program){for(let i=0;i<list.length;i++){const b=list[i];if(b.id===id)return {list,index:i,block:b};const n=locate(id,b.children)||locate(id,b.otherwise);if(n)return n}return null}
function getList(key){if(key==='root')return program;let [id,branch]=key.split(':');return locate(id)?.block[branch]}
function setMode(isSandbox,index=current){if(customMode)Custom.leave();if(battleMode)Battle.leave();if(running)stop();save();sandbox=isSandbox;current=index;history=[];const d=drafts[draftKey()];program=validProgram(d)?structuredClone(d):[];category=initialCategory();$('learnNav').classList.toggle('active',!sandbox);$('sandboxNav').classList.toggle('active',sandbox);$('hintBox').hidden=true;renderMission();renderCategories();renderProgram();resetScene();clearOutput();save()}
function initialCategory(){return sandbox?'motion':MISSIONS[current].category||(current===0?'looks':'motion');}
function renderMission(){if(customMode&&Custom.isPlaying()){Custom.renderMission();return;}document.querySelector('.mission-reward').hidden=false;const m=MISSIONS[current];$('missionTitle').textContent=sandbox?tr("m193"):m.title;$('missionKicker').textContent=sandbox?tr("m192"):tr("m191", [String(current+1).padStart(2,'0'), m.topic]);$('missionDescription').textContent=sandbox?tr("m190"):m.desc;$('missionEmoji').textContent=sandbox?'🧪':m.emoji;$('reward').textContent=sandbox?'∞':m.xp;$('hintBtn').innerHTML=sandbox?`▦ <span>${tr("m189")}</span>`:`☼ <span>${tr("m188")}</span>`;updateProgress()}
function updateProgress(){$('xp').textContent=progress.reduce((s,i)=>s+MISSIONS[i].xp,0);$('missionCount').textContent=MISSIONS.length;$('courseCount').textContent=progress.length+' / '+MISSIONS.length}
function renderCategories(){$('categories').innerHTML=CATS.map(c=>`<button class="category ${c.id===category?'active':''}" style="--cat:${c.color}" data-category="${c.id}" aria-pressed="${c.id===category}"><i></i>${c.name}</button>`).join('');renderPalette()}
function renderPalette(){$('palette').innerHTML=Object.entries(DEFS).filter(([,v])=>v.cat===category).map(([k,v])=>`<button class="palette-item" style="background:${CATS.find(c=>c.id===v.cat).color}" draggable="true" data-type="${k}" title="${esc(tr("m187", [v.label]))}">${v.preview}</button>`).join('')}
function field(b,key,cls='',label='',placeholder=''){return `<input class="${cls}" data-id="${b.id}" data-field="${key}" aria-label="${esc(label||key)}" placeholder="${esc(placeholder)}" value="${esc(b.values[key])}" spellcheck="false" maxlength="500">`}
function blockHTML(b){const d=DEFS[b.type],v=b.values;let inner='';switch(b.type){case'move':inner=`${tr("m267")} <select data-id="${b.id}" data-field="direction" aria-label="${esc(tr("m185"))}">${[['right',tr("m183")],['left',tr("m182")],['up',tr("m181")],['down',tr("m180")]].map(([k,n])=>`<option value="${k}" ${v.direction===k?'selected':''}>${n}</option>`).join('')}</select> ${tr("m186", [field(b,'steps','',tr("m184"))])}`;break;case'home':inner=tr("m179");break;case'say':inner=tr("m178", [field(b,'text','wide',tr("m177"))]);break;case'print':inner=tr("m176", [field(b,'expr','wide',tr("m175"))]);break;case'wait':inner=tr("m174", [field(b,'seconds','',tr("m173"))]);break;case'set':inner=tr("m172", [field(b,'name','',tr("m168")), field(b,'expr','expression',tr("m171"))]);break;case'change':inner=tr("m170", [field(b,'name','',tr("m168")), field(b,'expr','',tr("m169"))]);break;case'input':inner=tr("m167", [field(b,'prompt','wide',tr("m165")), field(b,'name','',tr("m166"))]);break;case'repeat':inner=tr("m164", [field(b,'count','',tr("m163"))]);break;case'for':inner=tr("m162", [field(b,'name','',tr("m159")), field(b,'from','',tr("m160")), field(b,'to','',tr("m161"))]);break;case'if':case'ifelse':inner=tr("m158", [field(b,'condition','wide',tr("m157"))]);break
case'while':inner=tr('m513',[field(b,'condition','wide',tr('m157'))]);break;
case'list':inner=tr('m514',[field(b,'name','',tr('m168')),field(b,'items','wide',tr('m543'))]);break;
case'append':inner=tr('m515',[field(b,'expr','expression',tr('m175')),field(b,'name','',tr('m168'))]);break;
case'define':inner=tr('m516',[field(b,'name','',tr('m544')),field(b,'params','wide',tr('m545'),tr('m545'))]);break;
case'call':inner=tr('m517',[field(b,'name','wide',tr('m544')),field(b,'args','expression',tr('m546'),tr('m546')),field(b,'target','wide',tr('m547'),tr('m548'))]);break;
case'return':inner=tr('m518',[field(b,'expr','wide',tr('m175'))]);break;
case'class':inner=tr('m519',[field(b,'name','wide',tr('m549'))]);break;
case'new':inner=tr('m520',[field(b,'name','',tr('m168')),field(b,'className','',tr('m549')),field(b,'args','expression',tr('m546'),tr('m546'))]);break;
case'attribute':inner=tr('m521',[field(b,'object','',tr('m574')),field(b,'name','',tr('m575')),field(b,'expr','expression',tr('m175'))]);break;
}
return `<div class="program-block" data-block="${b.id}" style="--block:${CATS.find(c=>c.id===d.cat).color}"><div class="block-core"><span class="grip" draggable="true" data-drag-id="${b.id}" aria-label="${esc(tr("m148"))}">⠿</span>${inner}<div class="block-actions"><button data-action="up" data-id="${b.id}" aria-label="${esc(tr("m149"))}" title="${esc(tr("m150"))}">↑</button><button data-action="down" data-id="${b.id}" aria-label="${esc(tr("m151"))}" title="${esc(tr("m152"))}">↓</button><button data-action="duplicate" data-id="${b.id}" aria-label="${esc(tr("m153"))}" title="${esc(tr("m154"))}">⧉</button><button data-action="delete" data-id="${b.id}" aria-label="${esc(tr("m155"))}" title="${esc(tr("m156"))}">×</button></div></div>${d.container?`<div class="nested-area"><div class="program-list" data-parent="${b.id}:children" aria-label="${esc(tr("m147", [d.label]))}">${b.children.map(blockHTML).join('')}</div>${insideButton(b,'children')}</div>${b.type==='ifelse'?`<div class="else-label">${tr("m146")}</div><div class="nested-area"><div class="program-list" data-parent="${b.id}:otherwise" aria-label="${esc(tr("m145"))}">${b.otherwise.map(blockHTML).join('')}</div>${insideButton(b,'otherwise')}</div>`:''}<div class="block-bottom"></div>`:''}</div>`}
function insideButton(block,branch){
 return `<button type="button" class="inside-button" data-inside="${block.id}:${branch}">+ ${tr(block.type==='class'?'m576':'m577')}</button>`;
}
function addInside(key){
 if(running||battleMode&&!Battle.canRun())return;
 if(totalBlocks()>=100){toast(tr('m139'));return;}
 const parent=locate(key.split(':')[0])?.block;
 if(!parent)return;
 const append=(type,values)=>mutate(()=>getList(key).push(B(type,values)));
 if(parent.type==='class'){
  const hasConstructor=parent.children.some(b=>b.type==='define'&&b.values.name==='__init__');
  append('define',{name:hasConstructor?'method':'__init__',params:'self'});
  return;
 }
 const groups=CATS.map(cat=>{
  const types=Object.entries(DEFS).filter(([type,def])=>def.cat===cat.id&&type!=='class'&&type!=='define');
  return types.length?`<section class="inside-group"><h3>${cat.name}</h3><div>${types.map(([type,def])=>`<button type="button" data-insert-type="${type}">${def.label}</button>`).join('')}</div></section>`:'';
 }).join('');
 showModal(`<h2>${tr('m577')}</h2><div class="inside-picker">${groups}</div>`);
 $('modalContent').querySelectorAll('[data-insert-type]').forEach(button=>button.onclick=()=>{
  append(button.dataset.insertType);
  closeModal();
 });
}
function renderProgram(){$('program').innerHTML=program.map(blockHTML).join('');$('canvasNote').hidden=program.length>0;const n=totalBlocks();$('blockCount').textContent=`${I18n.blockCount(n)}`;$('undoBtn').disabled=!history.length;I18n.dropHints();renderCode()}
function python(list=program,depth=0){const pad='    '.repeat(depth);let out=[];for(const b of list){const v=b.values;let line;switch(b.type){case'move':line=`robot.move(${JSON.stringify(v.direction)}, ${v.steps})`;break;case'home':line='robot.home()';break;case'say':line=`robot.say(${JSON.stringify(v.text)})`;break;case'print':line=`print(${v.expr})`;break;case'wait':line=`time.sleep(${v.seconds})`;break;case'set':line=`${v.name} = ${v.expr}`;break;case'change':line=`${v.name} += ${v.expr}`;break;case'input':line=`${v.name} = input(${JSON.stringify(v.prompt)})`;break;case'repeat':line=`for _ in range(${v.count}):`;break;case'for':line=`for ${v.name} in range(${v.from}, ${v.to}):`;break;
case'while':line=`while ${v.condition}:`;break;
case'list':line=`${v.name} = [${v.items}]`;break;
case'append':line=`${v.name}.append(${v.expr})`;break;
case'define':line=`def ${v.name}(${v.params}):`;break;
case'call':line=`${v.target?v.target+' = ':''}${v.name}(${v.args})`;break;
case'return':line=v.expr?`return ${v.expr}`:'return';break;
case'class':line=`class ${v.name}:`;break;
case'new':line=`${v.name} = ${v.className}(${v.args})`;break;
case'attribute':line=`${v.object}.${v.name} = ${v.expr}`;break;case'if':case'ifelse':line=`if ${v.condition}:`;break}out.push(pad+line);if(DEFS[b.type].container){out.push(b.children.length?python(b.children,depth+1):pad+'    pass');if(b.type==='ifelse'){out.push(pad+'else:');out.push(b.otherwise.length?python(b.otherwise,depth+1):pad+'    pass')}}}return out.join('\n')}
function renderCode(){$('pythonCode').textContent=(hasType(program,'wait')?'import time\n\n':'')+(hasRobot(program)?tr("m141"):'')+(python()||tr("m140"));}
function hasType(list,type){return list.some(b=>b.type===type||hasType(b.children,type)||hasType(b.otherwise,type))}
function hasRobot(list){return ['move','home','say'].some(t=>hasType(list,t))}
function newIds(b){b.id=uid();b.children.forEach(newIds);b.otherwise.forEach(newIds);return b}
function addBlock(type){if(running){toast(tr("m067"));return}if(totalBlocks()>=100){toast(tr("m139"));return}mutate(()=>program.push(B(type)));toast(tr("m138"));}
$('categories').addEventListener('click',e=>{const el=e.target.closest('[data-category]');if(el){category=el.dataset.category;renderCategories()}});
$('palette').addEventListener('click',e=>{const el=e.target.closest('[data-type]');if(el)addBlock(el.dataset.type)});
$('program').addEventListener('focusin',e=>{if(e.target.matches('input,select'))e.target.dataset.previous=JSON.stringify(program)});
$('program').addEventListener('input',e=>{const el=e.target;if(!el.dataset.field)return;if(running){toast(tr("m137"));renderProgram();return}const b=locate(el.dataset.id)?.block;if(b){b.values[el.dataset.field]=el.value;renderCode();scheduleSave()}});
$('program').addEventListener('change',e=>{const el=e.target;if(el.dataset.previous&&el.dataset.previous!==JSON.stringify(program)){history.push(el.dataset.previous);$('undoBtn').disabled=false;el.dataset.previous=JSON.stringify(program)}save()});
$('program').addEventListener('click',e=>{const inside=e.target.closest('[data-inside]');if(inside){addInside(inside.dataset.inside);return;}const a=e.target.closest('[data-action]');if(!a)return;mutate(()=>{const f=locate(a.dataset.id);if(!f)return;const {list,index,block}=f;switch(a.dataset.action){case'delete':list.splice(index,1);break;case'duplicate':if(totalBlocks()+totalBlocks([block])>100){toast(tr("m136"));break}list.splice(index+1,0,newIds(structuredClone(block)));break;case'up':if(index>0)[list[index-1],list[index]]=[list[index],list[index-1]];break;case'down':if(index<list.length-1)[list[index+1],list[index]]=[list[index],list[index+1]];break}})});
document.addEventListener('dragstart',e=>{if(running||(battleMode&&!Battle.canRun())){e.preventDefault();return}const p=e.target.closest('[data-type]'),g=e.target.closest('[data-drag-id]');if(p)drag={type:p.dataset.type};else if(g){drag={id:g.dataset.dragId};g.closest('.program-block').classList.add('dragging')}else return;e.dataTransfer.effectAllowed='copyMove';e.dataTransfer.setData('text/plain',JSON.stringify(drag))});
document.addEventListener('dragend',()=>{drag=null;document.querySelectorAll('.drag-over,.dragging').forEach(e=>e.classList.remove('drag-over','dragging'))});
$('blocksPane').addEventListener('dragover',e=>{if(!drag)return;e.preventDefault();document.querySelectorAll('.drag-over').forEach(e=>e.classList.remove('drag-over'));const list=e.target.closest('.program-list')||$('program');list.classList.add('drag-over')});
$('blocksPane').addEventListener('drop',e=>{e.preventDefault();document.querySelectorAll('.drag-over').forEach(el=>el.classList.remove('drag-over'));if(!drag)return;const listEl=e.target.closest('.program-list')||$('program');const targetBlock=e.target.closest('.program-block');const key=listEl.dataset.parent;const d={...drag};drag=null;if(d.id&&listEl.closest(`[data-block="${d.id}"]`)){toast(tr("m135"));return}if(d.type&&totalBlocks()>=100){toast(tr("m134"));return}mutate(()=>{let block=d.type?B(d.type):locate(d.id)?.block;if(!block)return;const target=getList(key);if(!target)return;let beforeId=targetBlock&&targetBlock.parentElement===listEl?targetBlock.dataset.block:null;if(beforeId===d.id)return;if(d.id){const old=locate(d.id);old.list.splice(old.index,1)}let idx=beforeId?target.findIndex(b=>b.id===beforeId):-1;if(idx<0)idx=target.length;target.splice(idx,0,block)})});
function switchTab(code){$('blocksPane').hidden=code;$('codePane').hidden=!code;$('blocksTab').classList.toggle('active',!code);$('codeTab').classList.toggle('active',code);$('blocksTab').setAttribute('aria-selected',!code);$('codeTab').setAttribute('aria-selected',code)}
$('blocksTab').onclick=()=>switchTab(false);$('codeTab').onclick=()=>switchTab(true);
$('undoBtn').onclick=()=>{if(running||!history.length||(battleMode&&!Battle.canRun()))return;program=JSON.parse(history.pop());renderProgram();save()};
$('clearBtn').onclick=()=>{if(!program.length)return;showModal(`<h2>${tr("m131")}</h2><p class="subtitle">${tr("m132")}</p><button class="modal-primary" id="confirmClear">${tr("m133")}</button>`);$('confirmClear').onclick=()=>{mutate(()=>program=[]);closeModal()}};
function toast(s){clearTimeout(toastTimer);$('toast').textContent=s;$('toast').hidden=false;toastTimer=setTimeout(()=>$('toast').hidden=true,2800)}
function showModal(html){$('modalContent').innerHTML=html;if(!$('modal').open)$('modal').showModal()}
function closeModal(){$('modal').close()}
$('closeModal').onclick=closeModal;$('modal').addEventListener('click',e=>{if(e.target===$('modal')){const r=$('modal').getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModal()}});
function course(){if(customMode)setMode(false);if(battleMode)setMode(false);showModal(`<div class="eyebrow">${tr("m128")}</div><h2 style="margin-top:12px">${tr("m129")}</h2><p class="subtitle">${tr("m130")}</p><div class="progress-track"><div style="width:${progress.length/MISSIONS.length*100}%"></div></div><div class="course-grid">${MISSIONS.map((m,i)=>`<button class="lesson-card ${current===i&&!sandbox?'current':''}" data-lesson="${i}"><span class="lesson-emoji">${m.emoji}</span><span><strong>${i+1}. ${m.title}</strong><small>${m.topic} · ${m.xp} XP</small></span>${progress.includes(i)?'<span class="lesson-check">✓</span>':''}</button>`).join('')}</div>`);$('modalContent').querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>{setMode(false,+b.dataset.lesson);closeModal()})}
$('courseBtn').onclick=course;$('learnNav').onclick=()=>{if(sandbox)setMode(false);else course()};$('sandboxNav').onclick=()=>{if(!sandbox)setMode(true);else templates()};
$('hintBtn').onclick=()=>{if(customMode){Custom.showReference();return;}if(sandbox){templates();return}$('hintBox').hidden=!$('hintBox').hidden;$('hintBox').textContent='☼ '+MISSIONS[current].hint};
$('helpBtn').onclick=()=>{showModal(`<div class="eyebrow">${tr("m117")}</div><h2 style="margin-top:12px">${tr("m118")}</h2><p class="subtitle">${tr("m119")}</p><div class="help-steps"><div class="help-step"><span>🧩</span><div><b>${tr("m120")}</b><p>${tr("m121")}</p></div></div><div class="help-step"><span>▶️</span><div><b>${tr("m122")}</b><p>${tr("m123")}</p></div></div><div class="help-step"><span>🐍</span><div><b>${tr("m124")}</b><p>${tr("m125")}</p></div></div></div><p class="info-note">${tr("m126")}</p><button class="modal-primary" id="startLearning">${tr("m127")}</button>`);$('startLearning').onclick=closeModal};
function reference(){showModal(`<h2>${tr("m114")}</h2><p class="subtitle">${tr("m115")}</p><table class="reference-table"><tbody>${[[tr("m113"),tr("m112")],[tr("m111"),'score = 10'],[tr("m110"),'score += 2'],[tr("m109"),'a + b · a * b · a / b'],[tr("m108"),'a // b · a % b'],[tr("m107"),'2 ** 3'],[tr("m106"),'== · != · > · < · >= · <='],[tr("m105"),'and · or · not'],[tr("m104"),'for _ in range(3):'],[tr("m103"),'for i in range(1, 6):'],[tr("m102"),'if score > 5:'],[tr("m101"),'else:'],
 [tr('m504'),'while count > 0:'],[tr('m505'),'cargo = [4, 7, 9]'],[tr('m506'),'cargo.append(12)'],
 [tr('m578'),'len(cargo) · cargo[0] · cargo[-1]'],[tr('m507'),'def double(n):'],[tr('m509'),'return n * 2'],
 [tr('m510'),'class Probe:'],[tr('m579'),'def __init__(self, energy):'],[tr('m512'),'self.energy = energy'],[tr("m100"),tr("m099")],[tr("m098"),tr("m050")]].map(([a,b])=>`<tr><td>${a}</td><td><code>${esc(b)}</code></td></tr>`).join('')}</tbody></table><p class="info-note">${tr("m116")}</p>`)}
$('referenceBtn').onclick=reference;$('keyboardBtn').onclick=()=>showModal(`<h2>${tr("m089")}</h2><p class="subtitle">${tr("m090")}</p><div class="help-steps"><div class="help-step"><div><b><span class="key">Ctrl</span> + <span class="key">Enter</span> ${tr("m091")}</b><p>${tr("m092")}</p></div></div><div class="help-step"><div><b><span class="key">Tab</span> ${tr("m093")} <span class="key">Enter</span> ${tr("m094")}</b><p>${tr("m095")}</p></div></div><div class="help-step"><div><b>${tr("m096")}</b><p>${tr("m097")}</p></div></div></div>`);
$('profileBtn').onclick=()=>showModal(`<h2>${tr("m086")}</h2><p class="subtitle">${tr("m087")}</p><div class="success-stats"><div><b>${progress.length}/${MISSIONS.length}</b><span>${tr("m010")}</span></div><div><b>${progress.reduce((s,i)=>s+MISSIONS[i].xp,0)}</b><span>${tr("m006")}</span></div></div><div class="badge-list">${[['🌱',tr("m085"),progress.length>=1],['🧩',tr("m084"),progress.length>=6],['🏆',tr("m083"),progress.length===MISSIONS.length]].map(([a,b,c])=>`<div class="badge ${c?'':'locked'}"><span>${a}</span>${b}</div>`).join('')}</div><p class="info-note">${tr("m088")}</p>`);
$('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText($('pythonCode').textContent);toast(tr("m082"))}catch{toast(tr("m081"))}};
function download(name,text,mime){const u=URL.createObjectURL(new Blob([text],{type:mime}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)}
function fileMenu(){showModal(`<h2>${tr("m069")}</h2><p class="subtitle">${tr("m070")}</p><div class="file-actions"><button id="exportJson">${tr("m071")}<small>${tr("m072")}</small></button><button id="importJson">${tr("m073")}<small>${tr("m074")}</small></button><button id="exportPy">${tr("m075")}<small>${tr("m076")}</small></button><button id="nestMenu">${tr("m077")}<small>${tr("m078")}</small></button><button id="openReference">${tr("m079")}<small>${tr("m080")}</small></button></div>`);$('exportJson').onclick=()=>{download('pyblock-project.json',JSON.stringify({app:'pyblock',version:1,mission:current,sandbox,program},null,2),'application/json');toast(tr("m068"))};$('importJson').onclick=()=>{if(running){toast(tr("m067"));return}$('importFile').click()};$('exportPy').onclick=exportPython;$('nestMenu').onclick=nestMenu;$('openReference').onclick=reference}
$('moreBtn').onclick=fileMenu;
function exportPython(){let prefix=tr("m066");if(hasType(program,'wait'))prefix+='import time\n';if(hasRobot(program))prefix+=tr("m065");
download('main.py',prefix+'\n'+python()+'\n','text/x-python');toast(tr("m064"))}
$('importFile').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>300000)throw Error(tr("m063"));let obj;try{obj=JSON.parse(await f.text())}catch{throw Error(tr('m494'))}if(obj.app!=='pyblock'||obj.version!==1||!validProgram(obj.program)||totalBlocks(obj.program)>100)throw Error(tr("m062"));mutate(()=>program=obj.program);closeModal();toast(tr("m061"))}catch(err){toast(tr("m060")+err.message)}e.target.value=''};
function flattened(list=program,depth=0){return list.flatMap(b=>[{b,depth},...flattened(b.children,depth+1),...flattened(b.otherwise,depth+1)])}
function nestMenu(){const flat=flattened();if(!flat.length){toast(tr("m059"));return}showModal(`<h2>${tr("m056")}</h2><p class="subtitle">${tr("m057")}</p><label>${tr("m058")}<select id="nestSource" style="display:block;width:100%;padding:12px;margin:10px 0 20px">${flat.map(({b,depth})=>`<option value="${b.id}">${'　'.repeat(depth)}${esc(DEFS[b.type].label+' '+Object.values(b.values).join(' '))}</option>`).join('')}</select></label><label>${tr("m485")}<select id="nestTarget" style="display:block;width:100%;padding:12px;margin:10px 0"><option value="root">${tr("m486")}</option>${flat.filter(({b})=>DEFS[b.type].container).map(({b,depth})=>`<option value="${b.id}:children">${'　'.repeat(depth)}${tr('m487',[esc(DEFS[b.type].label+' '+Object.values(b.values).join(' '))])}</option>${b.type==='ifelse'?`<option value="${b.id}:otherwise">${tr('m488',[esc(b.values.condition)])}</option>`:''}`).join('')}</select></label><button class="modal-primary" id="nestApply">${tr("m489")}</button>`);$('nestApply').onclick=()=>{const id=$('nestSource').value,key=$('nestTarget').value;const from=locate(id);const targetId=key.split(':')[0];if(key!=='root'&&(id===targetId||locate(targetId,[from.block]))){toast(tr('m490'));return}mutate(()=>{const target=getList(key);from.list.splice(from.index,1);target.push(from.block)});closeModal()}}
function templates(){showModal(`<h2>${tr("m051")}</h2><p class="subtitle">${tr("m052")}</p><div class="template-grid"><button data-template="greeting"><span>👋</span>${tr("m053")}</button><button data-template="walk"><span>🪐</span>${tr("m054")}</button><button data-template="math"><span>🧮</span>${tr("m055")}</button></div>`);$('modalContent').querySelectorAll('[data-template]').forEach(e=>e.onclick=()=>{if(!sandbox)setMode(true);mutate(()=>{switch(e.dataset.template){case'greeting':program=[B('input'),B('print',{expr:tr("m050")}),B('say',{text:tr("m049")})];break;case'walk':program=[B('say',{text:tr("m048")}),B('repeat',{count:'3'},[B('move',{steps:'1'})]),B('move',{direction:'up',steps:'2'}),B('say',{text:tr("m047")})];break;case'math':program=[B('for',{name:'i',from:'1',to:'6'},[B('set',{name:'square',expr:'i ** 2'}),B('print',{expr:'square'})])];break}});closeModal()})}
function clearOutput(){$('consoleOutput').innerHTML=`<div class="console-welcome"><span>›_</span><p>${tr("m029")}</p></div>`;latestVars={};renderVars()}
function log(message,kind=''){const output=$('consoleOutput');output.querySelector('.console-welcome')?.remove();const el=document.createElement('div');el.className='log-line '+kind;el.textContent=message;output.append(el);while(output.childElementCount>300)output.firstElementChild.remove();output.scrollTop=output.scrollHeight}
function renderVars(){$('varsOutput').innerHTML=Object.keys(latestVars).length?Object.entries(latestVars).map(([k,v])=>`<div class="vars-row"><span>${esc(k)}</span><span>${esc(typeof v==='string'?JSON.stringify(v):pyString(v))}</span></div>`).join(''):`<p class="muted">${tr("m028")}</p>`}
$('outputTab').onclick=()=>{$('consoleOutput').hidden=false;$('varsOutput').hidden=true;$('outputTab').classList.add('active');$('varsTab').classList.remove('active')};$('varsTab').onclick=()=>{$('consoleOutput').hidden=true;$('varsOutput').hidden=false;$('outputTab').classList.remove('active');$('varsTab').classList.add('active')};$('clearConsole').onclick=()=>{$('consoleOutput').innerHTML=''};
function initialScene(){if(customMode&&Custom.isPlaying())return Custom.initialScene();if(battleMode)return Battle.initialScene();const m=MISSIONS[current];return {x:sandbox?3:m.start.x,y:sandbox?2:m.start.y,start:sandbox?{x:3,y:2}:{...m.start},stars:sandbox?[]:m.stars.map(([x,y])=>({x,y,taken:false})),collected:0}}
function resetScene(){if(running)stop();sceneState=initialScene();$('speech').hidden=true;renderScene();$('stageState').textContent=tr("m027");$('stageState').classList.remove('running')}
function paintScene(state,ids){
 const get=k=>$(ids[k]);
 get('coordinates').textContent=`x: ${state.x}   y: ${state.y}`;
 get('counter').textContent=`✦ ${state.collected} / ${state.stars.length}`;
 const w=get('scene').clientWidth,h=get('scene').clientHeight;
 get('robot').style.left=(16+(state.x+.5)*(w-32)/8)+'px';
 get('robot').style.bottom=(h-(70+(state.y+.5)*(h-105)/5)-18)+'px';
 get('grid').innerHTML=state.stars.map(s=>`<span class="grid-star ${s.taken?'collected':''}" style="grid-column:${s.x+1};grid-row:${s.y+1}">✦</span>`).join('');
}
function renderScene(){paintScene(sceneState,{coordinates:'coordinates',counter:'starCounter',scene:'scene',robot:'robot',grid:'sceneGrid'});if(battleMode)Battle.updatePlayer();}
window.addEventListener('resize',()=>{if(sceneState)renderScene()});
let cancelInput=null;
function stop(){runToken++;if(cancelInput){cancelInput();cancelInput=null}running=false;setRunning(false);log(tr("m026"),'system');$('stageState').textContent=tr("m020");document.querySelectorAll('.executing').forEach(el=>el.classList.remove('executing'))}
function setRunning(value){I18n.setBusy(value||(battleMode&&Battle.isRacing()));$('runBtn').disabled=value;$('stopBtn').disabled=!value;$('stageState').classList.toggle('running',value);$('stageState').textContent=value?tr("m025"):tr("m024");document.querySelectorAll('#program input,#program select').forEach(el=>el.disabled=value);if(value)$('undoBtn').disabled=true;else $('undoBtn').disabled=!history.length;if(battleMode&&!Battle.canRun()){$('runBtn').disabled=true;$('undoBtn').disabled=true;document.querySelectorAll('#program input,#program select').forEach(el=>el.disabled=true);}}
function pause(ms,token){return new Promise(resolve=>{let end=Date.now()+ms;function tick(){if(token!==runToken||Date.now()>=end)resolve();else setTimeout(tick,Math.min(50,end-Date.now()))}tick()})}
function askInput(promptText,token){return new Promise(resolve=>{showModal(`<h2>${tr("m021")}</h2><label for="answerInput" class="subtitle">${esc(promptText)}</label><form id="inputForm"><input id="answerInput" maxlength="300" style="width:100%;border:1px solid #d9cfee;border-radius:8px;padding:13px;margin-top:16px" autocomplete="off"><button class="modal-primary" type="submit">${tr("m022")}</button></form><p class="info-note">${tr("m023")}</p>`);$('answerInput').focus();let answered=false;const onClose=()=>{if(!answered){runToken++;running=false;setRunning(false);$('stageState').textContent=tr("m020");document.querySelectorAll('.executing').forEach(el=>el.classList.remove('executing'));log(tr("m019"),'system');resolve(null)}$('modal').removeEventListener('close',onClose);cancelInput=null};$('modal').addEventListener('close',onClose);cancelInput=()=>closeModal();$('inputForm').onsubmit=e=>{e.preventDefault();answered=true;const value=$('answerInput').value;closeModal();resolve(token===runToken?value:null)}})}
async function run(){
 if(running)return;
 if(customMode&&!Custom.isPlaying())return;
 if(battleMode&&!Battle.canRun()){toast(tr("m018"));return;}
 if(!program.length){toast(tr("m017"));return;}
 save();resetScene();clearOutput();running=true;
 const token=++runToken;setRunning(true);let failed=false;
 const battleGeneration=battleMode?Battle.generation():null;
 const inBattle=battleMode;const inCustom=customMode,customId=inCustom?Custom.levelId():null;
 const active=()=>token===runToken&&(!inBattle||(battleMode&&Battle.isActive(battleGeneration)))&&(!inCustom||(customMode&&Custom.levelId()===customId));
 try{
  const result=await executeBlocks(structuredClone(program),{
   scene:sceneState,isCancelled:()=>!active(),
   wait:ms=>inBattle?Battle.wait(ms,battleGeneration):pause(ms,token),
   stepDelay:inBattle?120:480-+$('speed').value*80,
   moveDelay:inBattle?220:520-+$('speed').value*85,
   onBlock:b=>{document.querySelectorAll('.executing').forEach(el=>el.classList.remove('executing'));document.querySelector(`[data-block="${b.id}"]`)?.classList.add('executing');},
   onScene:renderScene,
   onSay:text=>{$('speech').textContent=text;$('speech').hidden=false;log(tr("m016")+text);},
   onPrint:text=>log(text),
   onVariables:vars=>{latestVars={...vars};renderVars();},
   input:async text=>{const answer=await askInput(text,token);if(answer!==null)log(text+' '+answer,'system');return answer;}
  });
  if(!active())return;
  log(tr("m015"),'system');
  if(inCustom)Custom.checkResult(result);
  else if(inBattle)Battle.checkPlayer(result);
  else if(!sandbox){
   if(MISSIONS[current].check(result)){const first=!progress.includes(current);if(first)progress.push(current);save();updateProgress();success(first);}
   else log(tr("m014"),'system');
  }
 }catch(err){
  if(!err.stopped&&active()){failed=true;log(err.message||tr("m013"),'error');if(inBattle)Battle.playerError();}
 }finally{
  if(token===runToken){running=false;setRunning(false);if(failed)$('stageState').textContent=tr("m012");document.querySelectorAll('.executing').forEach(el=>el.classList.remove('executing'));}
 }
}
function success(first){const m=MISSIONS[current],last=current===MISSIONS.length-1;showModal(`<div class="success-head"><div class="success-symbol">${m.emoji}</div><div class="eyebrow" style="justify-content:center">${tr("m009")}</div><h2 style="margin-top:12px">${last?tr("m002"):tr("m001")}</h2><p class="subtitle">${last?tr("m004"):tr("m003", [m.title])}</p><div class="success-stats"><div><b>+${first?m.xp:0}</b><span>${first?tr("m006"):tr("m005")}</span></div><div><b>${progress.length}/${MISSIONS.length}</b><span>${tr("m010")}</span></div></div><button class="modal-primary" id="nextMission">${!last?tr("m008"):tr("m007")}</button><button class="modal-secondary" id="stayMission">${tr("m011")}</button></div>`);$('nextMission').onclick=()=>{setMode(last,!last?current+1:current);closeModal()};$('stayMission').onclick=closeModal;confetti()}
function confetti(){$('confetti').innerHTML=Array.from({length:30},(_,i)=>`<i style="left:${Math.random()*100}%;background:${['#a28bdf','#8ac8af','#edc36c','#d892b9'][i%4]};animation-delay:${Math.random()*.6}s;transform:rotate(${Math.random()*180}deg)"></i>`).join('');setTimeout(()=>$('confetti').innerHTML='',3200)}
$('runBtn').onclick=run;$('stopBtn').onclick=stop;$('resetScene').onclick=resetScene;
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key==='Enter'&&!$('modal').open){e.preventDefault();run()}});
document.querySelector('.brand').onclick=e=>{e.preventDefault();course()};
const initialDraft=drafts[String(current)];
program=validProgram(initialDraft)?structuredClone(initialDraft):[];
category=initialCategory();renderMission();renderCategories();renderProgram();resetScene();
window.addEventListener('beforeunload',save);

