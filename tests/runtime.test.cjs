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
vm.runInContext(src+`\nthis.testApi={expression,validProgram,validName,B,python,MISSIONS,async verify(){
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
 [B('set'),B('repeat',{count:'3'},[B('move'),B('change')]),B('move',{direction:'up',steps:'2'}),B('change'),B('repeat',{count:'2'},[B('move'),B('change')]),B('if',{condition:'score == 6'},[B('print',{expr:'score'})])]
 ];
 for(let i=0;i<solutions.length;i++){current=i;sandbox=false;program=solutions[i];await run();if(!won.includes(i))throw Error('Mission '+(i+1)+' failed: '+$('consoleOutput').children.map(x=>x.textContent).join(' | '));}
 current=0;program=[B('say',{text:'Неверный ответ'})];won=[];await run();if(won.length)throw Error('Incorrect solution passed');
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
context.testApi.verify().then(programs=>{fs.writeFileSync('/tmp/pyblock-generated.json',JSON.stringify(programs));console.log('PASS: 24 expression cases, 9 invalid expressions, unsafe imports, all 12 missions, incorrect-answer rejection, runtime error reporting.');}).catch(e=>{console.error(e);process.exitCode=1});
