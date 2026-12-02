const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
class Element{
 constructor(){this.value='3';this.clientWidth=340;this.clientHeight=272;this.style={};this.dataset={};this.classList={add(){},remove(){},toggle(){}};this.children=[];this._html='';}
 set innerHTML(v){this._html=v;this.children=[]}get innerHTML(){return this._html}
 get childElementCount(){return this.children.length}get firstElementChild(){return this.children[0]}
 addEventListener(){}removeEventListener(){}setAttribute(){}querySelector(){return null}querySelectorAll(){return []}append(e){this.children.push(e)}remove(){}click(){}focus(){}showModal(){this.open=true}close(){this.open=false}
}
const elements=new Map();const get=id=>{if(!elements.has(id))elements.set(id,new Element());return elements.get(id)};
const context={console,structuredClone,setTimeout:()=>0,clearTimeout(){},document:{getElementById:get,querySelector:()=>new Element(),querySelectorAll:()=>[],addEventListener(){},createElement:()=>new Element()},localStorage:{getItem:k=>k==='pyblock-language'?(process.env.PYBLOCK_TEST_LANGUAGE||'ru'):null,setItem(){}},window:{addEventListener(){}},URL,Blob};
vm.createContext(context);
const src=['locales.js','i18n.js','core.js','app.js'].map(p=>fs.readFileSync('web/'+p,'utf8')).join('\n');
vm.runInContext(src+`\nthis.testApi={expression,validProgram,validName,B,python,MISSIONS,
 async execute(blocks,options={}){return executeBlocks(blocks,{scene:makeScene({x:0,y:2},[]),...options});},
 async verify(){
 pause=async()=>{};showModal=()=>{};confetti=()=>{};askInput=async()=> 'Алия';
 let won=[];success=()=>won.push(current);
 const solutions=[
 [B('say')],
 [B('move',{steps:'3'})],
 [B('move',{steps:'3'}),B('move',{direction:'up',steps:'2'})],
 [B('set',{name:'score',expr:'10'}),B('print',{expr:'score'})],
 [B('print',{expr:'7 * 6'})],
 [B('repeat',{count:'4'},[B('move')])],
 [B('set'),B('repeat',{count:'5'},[B('change',{expr:'2'})]),B('print',{expr:'score'})],
 [B('for',{},[B('print',{expr:'i'})])],
 [B('set',{name:'energy',expr:'8'}),B('if',{condition:'energy > 5'},[B('say',{text:tr('m210')})])],
 [B('set',{name:'energy',expr:'2'}),B('ifelse',{condition:'energy > 5'},[B('say',{text:'Летим!'})],[B('say',{text:tr('m206')})])],
 [B('input'),B('print',{expr:JSON.stringify(tr('m201'))+' + name'})],
 [B('set'),B('repeat',{count:'3'},[B('move'),B('change')]),B('move',{direction:'up',steps:'2'}),B('change'),B('repeat',{count:'2'},[B('move'),B('change')]),B('if',{condition:'score == 6'},[B('print',{expr:'score'})])],
 [B('set',{name:'count',expr:'3'}),B('while',{},[B('print',{expr:'count'}),B('change',{name:'count',expr:'-1'})])],
 [B('set',{name:'steps'}),B('while',{condition:'steps < 4'},[B('move'),B('change',{name:'steps'})])],
 [B('list',{name:'cargo'}),B('print',{expr:'cargo[0]'}),B('print',{expr:'cargo[-1]'})],
 [B('list',{name:'readings',items:'6'}),B('append',{name:'readings',expr:'12'}),B('append',{name:'readings',expr:'18'}),B('print',{expr:'len(readings)'}),B('print',{expr:'readings[-1]'})],
 [B('define',{},[B('print',{expr:'"OK"'})]),B('call'),B('call')],
 [B('define',{name:'double',params:'n'},[B('return')]),B('call',{name:'double',args:'4',target:'first'}),B('call',{name:'double',args:'7',target:'second'}),B('print',{expr:'first'}),B('print',{expr:'second'})],
 [B('class',{},[B('define',{name:'__init__',params:'self, energy'},[B('attribute')])]),B('new',{args:'6'}),B('print',{expr:'probe.energy'})],
 [B('class',{name:'Counter'},[
   B('define',{name:'__init__',params:'self, value'},[B('attribute',{name:'value',expr:'value'})]),
   B('define',{name:'add',params:'self, amount'},[B('attribute',{name:'value',expr:'self.value + amount'})])
  ]),
  B('new',{className:'Counter',name:'a',args:'2'}),B('new',{className:'Counter',name:'b',args:'10'}),
  B('call',{name:'a.add',args:'3'}),B('call',{name:'b.add',args:'2'}),B('print',{expr:'a.value'}),B('print',{expr:'b.value'})]
 ];
 if(solutions.length!==MISSIONS.length)throw Error('Missing a mission solution');
 for(let i=0;i<solutions.length;i++){current=i;sandbox=false;program=solutions[i];if(!validProgram(program))throw Error('Mission '+(i+1)+' cannot be saved');await run();if(!won.includes(i))throw Error('Mission '+(i+1)+' failed: '+$('consoleOutput').children.map(x=>x.textContent).join(' | '));}
 current=0;program=[B('say',{text:'Неверный ответ'})];won=[];await run();if(won.length)throw Error('Incorrect solution passed');
 current=12;program=[B('set',{name:'count'}),B('print',{expr:'3'}),B('print',{expr:'2'}),B('print',{expr:'1'})];await run();
 if(won.length)throw Error('Printing the answers without while passed');
 current=17;program=[B('print',{expr:'8'}),B('print',{expr:'14'})];await run();
 if(won.length)throw Error('Printing the answers without a function passed');
 current=3;program=[B('print',{expr:'missing'})];await run();if(!$('consoleOutput').children.some(x=>x.className.includes('error')))throw Error('Missing variable did not report an error');
 return solutions.map(p=>python(p));
 }};`,context);
const {expression:e,validProgram,validName}=context.testApi;
const cases=[['2 + 3 * 4',14],['-2 ** 2',-4],['2 ** -2',.25],['2 ** 3 ** 2',512],['7 // 2',3],['-7 // 2',-4],['-7 % 3',2],['7 % -3',-2],['1 < 2 < 3',true],['3 > 2 > 4',false],['not 1 == 2',true],['True and 3',3],['0 or 7',7],['False and missing',false],['True or missing',true],['"a" * 3','aaa'],['3 * "a"','aaa'],['"Привет, " + name','Привет, Алия'],['int("42") + 1',43],['str(True)','True'],['float("2.5")',2.5],['bool("")',false],['True == 1',true],['"1" == 1',false]];
for(const [s,want]of cases)assert.deepEqual(e(s,{name:'Алия'}),want,s);
for(const s of ['1 / 0','"a" + 1','int("1.2")','window.location','alert(1)','"unclosed','missing','2(3)','"a" * 999999'])assert.throws(()=>e(s,{}),undefined,s);
for(const n of ['print','1score','__proto__','for','constructor'])assert.throws(()=>validName(n));
assert.equal(validProgram([{id:'x" onmouseover="',type:'say',values:{text:'x'},children:[],otherwise:[]}]),false);
assert.equal(validProgram([{id:'b1',type:'constructor',values:{},children:[],otherwise:[]}]),false);
const {B,execute}=context.testApi;
async function verifyAdvancedRuntime(){
 assert.equal(e('len([1, 2, 3])',{}),3);
 assert.equal(e('["alpha", "beta"][-1]',{}),'beta');
 assert.equal(e('[] or 7',{}),7);
 assert.equal(e('[True, None] == [1, None]',{}),true);
 for(const invalid of ['[1][1]','[1][0.5]','[[1]]','items.constructor','items.__proto__','len(3)','[1, 2'])assert.throws(()=>e(invalid,{items:[]}),undefined,invalid);
 await assert.rejects(()=>execute([B('while',{condition:'True'})]),/100/);
 await assert.rejects(()=>execute([B('return')]));
 await assert.rejects(()=>execute([B('call')]));
 await assert.rejects(()=>execute([B('define',{},[]),B('call',{args:'1'})]));
 await assert.rejects(()=>execute([B('define',{},[B('call')]),B('call')]));
 await assert.rejects(()=>execute([B('class',{},[B('print')])]));
 await assert.rejects(()=>execute([B('class',{},[B('define',{name:'__init__'},[])]),B('new')]));
 await assert.rejects(()=>execute([B('list'),B('append',{expr:'items'})]));
 let waits=0;
 await assert.rejects(()=>execute([B('while',{condition:'True'},[B('wait')])],{wait:()=>{waits++;},isCancelled:()=>waits>=4}),{stopped:true});
 const scope=await execute([
  B('set',{name:'n',expr:'9'}),
  B('define',{name:'double',params:'n'},[B('if',{condition:'n > 0'},[B('return')]),B('return',{expr:'0'})]),
  B('call',{name:'double',args:'4',target:'first'}),B('call',{name:'double',args:'-1',target:'second'})
 ]);
 assert.equal(scope.vars.n,9);
 assert.equal(scope.vars.first,8);
 assert.equal(scope.vars.second,0);
}
(async()=>{
 const programs=await context.testApi.verify();
 await verifyAdvancedRuntime();
 fs.writeFileSync('/tmp/pyblock-generated.json',JSON.stringify(programs));
 console.log('PASS: all 20 missions, incorrect answers, expression parsing, list bounds, function scope and returns, class instances, loop safeguards and cancellation.');
})().catch(error=>{console.error(error);process.exitCode=1;});
