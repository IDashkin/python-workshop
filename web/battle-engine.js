'use strict';
const BATTLE_LEVELS = {
 easy: { name: tr('m311'), opening: [950, 2000], between: [2400, 4700], review: [8000, 12500] },
 normal: { name: tr('m309'), opening: [650, 1350], between: [1300, 2600], review: [3500, 6200] },
 hard: { name: tr('m307'), opening: [320, 700], between: [530, 1150], review: [1500, 2900] }
};

function orbitPause(difficulty, stage, random = Math.random) {
 const [min, max] = BATTLE_LEVELS[difficulty][stage];
 return min + Math.round(random() * (max - min));
}

function createCustomBattleTask(customLevel) {
 return {
  id: customLevel.id,
  name: customLevel.name,
  topic: tr('c001'),
  emoji: '✧',
  desc: customLevel.description,
  start: customLevel.start,
  stars: customLevel.stars,
  customLevel
 };
}

const BATTLE_TASKS=[
 {id:'sprint',name:tr("m305"),topic:tr("m304"),emoji:'⚡',desc:tr("m303"),start:{x:0,y:2},stars:[[1,2],[2,2],[3,2],[4,2]]},
 {id:'turn',name:tr("m302"),topic:tr("m301"),emoji:'🪐',desc:tr("m300"),start:{x:1,y:3},stars:[[2,3],[3,3],[4,3],[4,2],[4,1]]},
 {id:'loop',name:tr("m299"),topic:tr("m269"),emoji:'🔁',desc:tr("m298"),start:{x:1,y:2},stars:[[2,2],[3,2],[4,2],[5,2],[6,2]],loop:true},
 {id:'stairs',name:tr("m297"),topic:tr("m296"),emoji:'🪜',desc:tr("m295"),start:{x:1,y:4},stars:[[2,4],[2,3],[3,3],[3,2],[4,2],[4,1]],loop:true},
 {id:'counter',name:tr("m294"),topic:tr("m293"),emoji:'💎',desc:tr("m292"),start:{x:0,y:3},stars:[[1,3],[2,3],[3,3],[3,2],[3,1],[4,1]],counter:true},
 {id:'decision',name:tr("m291"),topic:tr("m290"),emoji:'🏆',desc:tr("m289"),start:{x:0,y:3},stars:[[1,3],[2,3],[3,3],[3,2],[3,1],[4,1]],loop:true,counter:true,condition:true}
];
function createBattleTask(id,variant=0){
 const source=BATTLE_TASKS.find(t=>t.id===id)||BATTLE_TASKS[0];
 const transform=(x,y)=>[variant&1?7-x:x,variant&2?4-y:y];
 const [x,y]=transform(source.start.x,source.start.y);
 return {...source,start:{x,y},stars:source.stars.map(([a,b])=>transform(a,b)),variant};
}
function checkBattleTask(task,result,scene){
 if(task.customLevel)return LevelTools.check(task.customLevel,result,scene);
 if(result.collected!==task.stars.length)return {ok:false,message:tr("m288", [result.collected, task.stars.length])};
 if(task.loop&&!result.used.has('repeat')&&!result.used.has('for')&&!result.used.has('while'))return {ok:false,message:tr("m287")};
 if(task.counter&&(result.vars.score!==task.stars.length||!result.printed.includes(String(task.stars.length))))return {ok:false,message:tr("m286")};
 if(task.condition&&!result.conditionPrinted?.includes(String(task.stars.length)))return {ok:false,message:tr("m285")};
 return {ok:true};
}
function planBattleTask(task){
 if(task.customLevel)return LevelTools.parse(task.customLevel.solution);
 // Greedy Manhattan routing on an open grid, followed by repeated-pattern compression.
 let x=task.start.x,y=task.start.y;
 const remaining=task.stars.map(p=>[...p]),visited=new Set();
 const steps=[];
 while(remaining.some(([a,b])=>!visited.has(`${a},${b}`))){
  const target=remaining.filter(([a,b])=>!visited.has(`${a},${b}`)).sort((a,b)=>(Math.abs(a[0]-x)+Math.abs(a[1]-y))-(Math.abs(b[0]-x)+Math.abs(b[1]-y)))[0];
  while(x!==target[0]||y!==target[1]){
   const direction=x!==target[0]?(x<target[0]?'right':'left'):(y<target[1]?'down':'up');
   if(direction==='right')x++;else if(direction==='left')x--;else if(direction==='down')y++;else y--;
   steps.push(B('move',{direction,steps:'1'}));
   const key=`${x},${y}`;
   if(remaining.some(([a,b])=>a===x&&b===y)&&!visited.has(key)){
    visited.add(key);if(task.counter)steps.push(B('change',{name:'score',expr:'1'}));
   }
  }
 }
 const signature=b=>JSON.stringify([b.type,b.values]);
 const output=[];
 for(let i=0;i<steps.length;){
  let best=null;
  for(let length=1;length<=Math.min(6,(steps.length-i)/2);length++){
   let count=1;
   while(i+(count+1)*length<=steps.length&&steps.slice(i,i+length).every((b,j)=>signature(b)===signature(steps[i+count*length+j])))count++;
   const saving=(count-1)*length-1;
   if(count>=2&&(!best||saving>best.saving))best={length,count,saving};
  }
  if(best&&(task.loop||task.counter)){
   output.push(B('repeat',{count:String(best.count)},steps.slice(i,i+best.length)));i+=best.length*best.count;
  }else if(!task.loop&&!task.counter){
   const direction=steps[i].values.direction;let count=1;
   while(i+count<steps.length&&steps[i+count].values.direction===direction)count++;
   output.push(B('move',{direction,steps:String(count)}));i+=count;
  }else output.push(steps[i++]);
 }
 if(task.loop&&!output.some(b=>b.type==='repeat'))throw Error(tr("m284"));
 const plan=task.counter?[B('set',{name:'score',expr:'0'}),...output]:output;
 if(task.counter){const print=B('print',{expr:'score'});plan.push(task.condition?B('if',{condition:`score == ${task.stars.length}`},[print]):print);}
 return plan;
}
