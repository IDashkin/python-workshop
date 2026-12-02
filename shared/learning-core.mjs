// One bounded interpreter for the browser and server-side level validation.
export function createLearningCore(tr){
const DEFS={move:{defaults:{direction:'right',steps:'1'}},home:{defaults:{}},say:{defaults:{text:''}},print:{defaults:{expr:''}},wait:{defaults:{seconds:'1'}},set:{defaults:{name:'score',expr:'0'}},change:{defaults:{name:'score',expr:'1'}},input:{defaults:{name:'name',prompt:''}},repeat:{defaults:{count:'3'},container:true},for:{defaults:{name:'i',from:'1',to:'6'},container:true},if:{defaults:{condition:'True'},container:true},ifelse:{defaults:{condition:'True'},container:true},
  while:{defaults:{condition:'count > 0'},container:true},
  list:{defaults:{name:'items',items:''}},
  append:{defaults:{name:'items',expr:'0'}},
  define:{defaults:{name:'signal',params:''},container:true},
  call:{defaults:{name:'signal',args:'',target:''}},
  return:{defaults:{expr:''}},
  class:{defaults:{name:'Probe'},container:true},
  new:{defaults:{name:'probe',className:'Probe',args:''}},
  attribute:{defaults:{object:'self',name:'energy',expr:'energy'}}
};
// A bounded expression parser. No eval, Function, or access to browser globals.
const RESERVED=new Set(['True','False','and','or','not','for','if','else','in','range','print','input','time','robot','class','def','return','while','import','pass','None','break','continue','lambda','is','as','with','try','except','from','global','del','yield','raise','assert','async','await','nonlocal','finally','elif','int','str','float','bool','len','__proto__','constructor','prototype']);
function validName(n){if(!/^[A-Za-z_][A-Za-z_0-9]*$/.test(n)||RESERVED.has(n))throw Error(tr("m046"));}
function tokenize(s){const result=[];let i=0;while(i<s.length){if(/\s/.test(s[i])){i++;continue}let rest=s.slice(i),m;if((m=rest.match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/))){result.push({t:'num',v:Number(m[0])});i+=m[0].length;continue}if(s[i]==='"'||s[i]==="'"){const q=s[i++];let str='',closed=false;while(i<s.length){let c=s[i++];if(c===q){closed=true;break}if(c==='\\'){if(i>=s.length)break;let d=s[i++];str+=({n:'\n',t:'\t',r:'\r','\\':'\\','"':'"',"'":"'"}[d]??d)}else str+=c}if(!closed)throw Error(tr("m045"));result.push({t:'str',v:str});continue}if((m=rest.match(/^[A-Za-z_][A-Za-z_0-9]*/))){result.push({t:'name',v:m[0]});i+=m[0].length;continue}if((m=rest.match(/^(\*\*|\/\/|==|!=|<=|>=|[+\-*/%<>()\[\],.])/))){result.push({t:'op',v:m[0]});i+=m[0].length;continue}throw Error(tr("m044")+s[i])}return result}
const instances=new WeakMap();
function lookup(name,vars,globals){
  if(Object.hasOwn(vars,name))return vars[name];
  if(Object.hasOwn(globals,name))return globals[name];
  throw Error(tr('m038',[name]));
}
function memberName(name){
  validName(name);
  if(name.startsWith('__'))throw Error(tr('m046'));
}
function instance(value){
  const details=instances.get(value);
  if(!details)throw Error(tr('m523'));
  return details;
}
function attributeValue(object,name){return instances.get(object)?.fields[name];}
function scalar(value){
  if(value!==null&&!['number','string','boolean'].includes(typeof value))throw Error(tr('m527'));
  return value;
}
function truth(value){return Array.isArray(value)?value.length>0:!!value;}
function expression(source,vars,globals=vars){return parseValues(source,vars,globals,false);}
function parseValues(source,vars,globals,multiple){
  if(!source.trim()&&!multiple)throw Error(tr("m043"));
  const ts=tokenize(source);let p=0;
  const peek=v=>ts[p]?.t!=='str'&&ts[p]?.v===v;
  const take=v=>{if(peek(v)){p++;return true}return false;};
  function sequence(end){
    const nodes=[];
    while(p<ts.length&&(!end||!peek(end))){
      if(nodes.length>=100)throw Error(tr('m526'));
      nodes.push(or());
      if(!take(','))break;
    }
    return nodes;
  }
  function atom(){
    const t=ts[p++];
    if(!t)throw Error(tr("m042"));
    if(t.t==='num'||t.t==='str')return ()=>t.v;
    if(t.v==='('){const node=or();if(!take(')'))throw Error(tr("m041"));return node;}
    if(t.v==='['){
      const nodes=sequence(']');
      if(!take(']'))throw Error(tr('m528'));
      return ()=>nodes.map(node=>scalar(checked(node())));
    }
    if(t.t==='name'){
      if(t.v==='True')return()=>true;
      if(t.v==='False')return()=>false;
      if(t.v==='None')return()=>null;
      if(['int','str','float','bool','len'].includes(t.v)&&take('(')){
        const arg=or();
        if(!take(')'))throw Error(tr("m040"));
        return()=>convert(t.v,arg());
      }
      return()=>lookup(t.v,vars,globals);
    }
    throw Error(tr("m037")+t.v);
  }
  function primary(){
    let node=atom();
    while(peek('[')||peek('.')){
      const previous=node;
      if(take('[')){
        const index=or();
        if(!take(']'))throw Error(tr('m528'));
        node=()=>itemAt(previous(),index());
      }else{
        take('.');
        const field=ts[p++];
        if(field?.t!=='name')throw Error(tr('m529'));
        memberName(field.v);
        node=()=>{
          const {fields}=instance(previous());
          if(!Object.hasOwn(fields,field.v))throw Error(tr('m530',[field.v]));
          return fields[field.v];
        };
      }
    }
    return node;
  }
function power(){let a=primary();if(take('**')){const b=unary(),prev=a;a=()=>operate('**',prev(),b())}return a}
function unary(){if(take('+')){const a=unary();return()=>number(a())}if(take('-')){const a=unary();return()=>-number(a())}return power()}
function bin(next,ops){let a=next();while(ts[p]?.t==='op'&&ops.includes(ts[p].v)){let op=ts[p++].v,b=next(),prev=a;a=()=>operate(op,prev(),b())}return a}
function mul(){return bin(unary,['*','/','//','%'])}function add(){return bin(mul,['+','-'])}
function compare(){const nodes=[add()],ops=[];while(ts[p]?.t==='op'&&['==','!=','<','>','<=','>='].includes(ts[p].v)){ops.push(ts[p++].v);nodes.push(add())}return()=>{let prev=nodes[0]();for(let i=0;i<ops.length;i++){const next=nodes[i+1]();if(!operate(ops[i],prev,next))return false;prev=next}return ops.length?true:prev}}
function not(){if(take('not')){const a=not();return()=>!truth(a())}return compare()}
function and(){let a=not();while(take('and')){const b=not(),prev=a;a=()=>{const v=prev();return truth(v)?b():v}}return a}
function or(){let a=and();while(take('or')){const b=and(),prev=a;a=()=>{const v=prev();return truth(v)?v:b()}}return a}
  const nodes=multiple?sequence():[or()];
  if(p!==ts.length)throw Error(tr("m036"));
  const values=nodes.map(node=>checked(node()));
  return multiple?values:values[0];
}
function checked(value){
  if(typeof value==='number'&&!Number.isFinite(value))throw Error(tr("m035"));
  if(typeof value==='string'&&value.length>5000)throw Error(tr("m034"));
  return value;
}
function convert(kind,value){
  if(kind==='str')return pyString(value);
  if(kind==='bool')return truth(value);
  if(kind==='len'){
    if(Array.isArray(value))return value.length;
    if(typeof value==='string')return [...value].length;
    throw Error(tr('m531'));
  }
  const n=typeof value==='string'&&value.trim()!==''?Number(value):value;
  if(typeof n!=='boolean'&&!Number.isFinite(n)||kind==='int'&&typeof value==='string'&&!/^[+-]?\d+$/.test(value.trim()))throw Error(tr('m039'));
  return kind==='int'?Math.trunc(n):Number(n);
}
function itemAt(value,index){
  const items=typeof value==='string'?[...value]:value;
  if(!Array.isArray(items))throw Error(tr('m531'));
  if(typeof index==='boolean')index=Number(index);
  if(!Number.isInteger(index)||index>=items.length||index< -items.length)throw Error(tr('m532'));
  return items.at(index);
}
function number(v){if(typeof v!=='number'&&typeof v!=='boolean')throw Error(tr("m033"));return Number(v);}
function quoted(value){
  const escaped=JSON.stringify(value).slice(1,-1);
  if(value.includes("'")&&!value.includes('"'))return '"'+escaped+'"';
  return "'"+escaped.replace(/\\"/g,'"').replace(/'/g,"\\'")+"'";
}
function pyString(value){
  if(Array.isArray(value)){
    const items=value.map(item=>typeof item==='string'?quoted(item):pyString(item));
    const display=items.join(', ');
    return display.length<=5000?'['+display+']':'['+display.slice(0,4996)+'…]';
  }
  if(value===null)return 'None';
  if(instances.has(value))return '<'+instance(value).name+'>';
  return value===true?'True':value===false?'False':String(value);
}
function sameValue(a,b){
  if(Array.isArray(a)&&Array.isArray(b))return a.length===b.length&&a.every((value,i)=>sameValue(value,b[i]));
  if(typeof a===typeof b)return a===b;
  return ['number','boolean'].includes(typeof a)&&['number','boolean'].includes(typeof b)&&Number(a)===Number(b);
}
function operate(op,a,b){if(op==='=='||op==='!='){const eq=sameValue(a,b);return op==='=='?eq:!eq}if(['<','>','<=','>='].includes(op)){if(!(typeof a==='string'&&typeof b==='string')){a=number(a);b=number(b)}return op==='<'?a<b:op==='>'?a>b:op==='<='?a<=b:a>=b}if(op==='+'&&typeof a==='string'&&typeof b==='string')return a+b;if(op==='*'&&(typeof a==='string'||typeof b==='string')){const s=typeof a==='string'?a:b,n=number(typeof a==='string'?b:a);if(!Number.isInteger(n))throw Error(tr("m032"));if(s.length*Math.max(0,n)>5000)throw Error(tr("m031"));return s.repeat(Math.max(0,n))}a=number(a);b=number(b);if(['/','//','%'].includes(op)&&b===0)throw Error(tr("m030"));switch(op){case'+':return a+b;case'-':return a-b;case'*':return a*b;case'/':return a/b;case'//':return Math.floor(a/b);case'%':return a-Math.floor(a/b)*b;case'**':return a**b}}
function validProgram(p,depth=0,ids=new Set()){if(!Array.isArray(p)||p.length>100||depth>8)return false;return p.every(b=>{if(!b||!Object.hasOwn(DEFS,b.type)||typeof b.id!=='string'||!/^b[a-z0-9]{1,30}$/.test(b.id)||ids.has(b.id)||!b.values||typeof b.values!=='object')return false;ids.add(b.id);if(!Array.isArray(b.children)||!Array.isArray(b.otherwise)||(!DEFS[b.type].container&&b.children.length)||(b.type!=='ifelse'&&b.otherwise.length))return false;return Object.keys(DEFS[b.type].defaults).every(k=>typeof b.values[k]==='string'&&b.values[k].length<=500)&&validProgram(b.children||[],depth+1,ids)&&validProgram(b.otherwise||[],depth+1,ids)})}

// Shared bounded executor: lessons, player and opponent run the same block semantics.
function makeScene(start, stars) {
  return {x:start.x,y:start.y,start:{...start},stars:stars.map(([x,y])=>({x,y,taken:false})),collected:0};
}
async function executeBlocks(blocks, options) {
  const {scene,isCancelled=()=>false,wait=async()=>{},onBlock=()=>{},onScene=()=>{},onSay=()=>{},onPrint=()=>{},onVariables=()=>{},input=async()=>'',stepDelay=120,moveDelay=220}=options;
  const result={vars:Object.create(null),said:[],printed:[],used:new Set(),collected:0,usedArithmetic:false,elseTaken:false,conditionPrinted:[],whileIterations:0,whileMoves:0,appends:[],calls:[],created:[]};
  const functions=new Map(),classes=new Map(),globals=result.vars;
  let operations=0,whileDepth=0;
  function definition(block,method=false){
    const {name,params}=block.values;
    validName(name);
    if(method&&name!=='__init__')memberName(name);
    const names=params.trim()?params.split(',').map(part=>part.trim()):[];
    names.forEach(validName);
    if(new Set(names).size!==names.length||names.length>12||method&&names[0]!=='self')throw Error(tr('m533'));
    return {name,names,body:block.children};
  }
  function callable(name,scope){
    const [receiver,method,extra]=name.split('.');
    if(extra!==undefined)throw Error(tr('m529'));
    validName(receiver);
    if(method!==undefined){
      memberName(method);
      const object=lookup(receiver,scope,globals);
      return {fn:instance(object).methods.get(method),object};
    }
    return {fn:functions.get(receiver),object:null};
  }
  async function invoke(fn,args,depth,inCondition,object=null){
    if(args.length+(object?1:0)!==fn.names.length)throw Error(tr('m534',[fn.name,fn.names.length-(object?1:0)]));
    const scope=Object.create(null);
    fn.names.forEach((name,i)=>{scope[name]=object?(i===0?object:args[i-1]):args[i];});
    const starsBefore=scene.collected;
    const returned=await execute(fn.body,depth+1,inCondition,scope,true);
    const value=returned?.value??null;
    result.calls.push({name:fn.name,args,object,returned:!!returned,value,stars:scene.collected-starsBefore});
    return value;
  }
  function ensureActive(){if(isCancelled())throw {stopped:true};}
  async function delay(ms){ensureActive();await wait(ms);ensureActive();}
  async function execute(list,depth=0,inCondition=false,vars=globals,inFunction=false){
    if(depth>8)throw Error(tr("m282"));
    function val(s){
      if(/[+*/%]|\s-\s/.test(s))result.usedArithmetic=true;
      return expression(s,vars,globals);
    }
    function integer(s,min,max,label){
      const n=number(val(s));
      if(!Number.isInteger(n)||n<min||n>max)throw Error(tr("m283",[label,min,max]));
      return n;
    }
    const runBody=(body,conditional=inCondition)=>execute(body,depth+1,conditional,vars,inFunction);
    for(const b of list){
      ensureActive();
      if(++operations>1200)throw Error(tr("m281"));
      onBlock(b);await delay(stepDelay);result.used.add(b.type);
      const v=b.values;
      try{
        switch(b.type){
          case 'move':{
            const n=integer(v.steps,0,50,tr("m184"));
            const delta={right:[1,0],left:[-1,0],up:[0,-1],down:[0,1]}[v.direction];
            if(!Array.isArray(delta))throw Error(tr("m280"));
            for(let i=0;i<n;i++){
              ensureActive();
              const nx=scene.x+delta[0],ny=scene.y+delta[1];
              if(nx<0||nx>7||ny<0||ny>4)throw Error(tr("m279"));
              scene.x=nx;scene.y=ny;
              if(whileDepth)result.whileMoves++;
              for(const s of scene.stars)if(!s.taken&&s.x===nx&&s.y===ny){s.taken=true;scene.collected++;}
              onScene(scene);await delay(moveDelay);
            }break;
          }
          case 'home':scene.x=scene.start.x;scene.y=scene.start.y;onScene(scene);break;
          case 'say':result.said.push(v.text);onSay(v.text);break;
          case 'print':{const s=pyString(val(v.expr));result.printed.push(s);if(inCondition)result.conditionPrinted.push(s);onPrint(s);break;}
          case 'wait':{const n=number(val(v.seconds));if(n<0||n>10)throw Error(tr("m278"));await delay(n*1000);break;}
          case 'set':validName(v.name);vars[v.name]=val(v.expr);break;
          case 'change':validName(v.name);if(!Object.hasOwn(vars,v.name))throw Error(tr("m277", [v.name]));vars[v.name]=operate('+',vars[v.name],val(v.expr));break;
          case 'input':{validName(v.name);const answer=await input(v.prompt);ensureActive();if(answer===null)throw {stopped:true};vars[v.name]=answer;break;}
          case 'repeat':{
            const n=integer(v.count,0,100,tr("m276"));
            for(let i=0;i<n;i++){
              vars._=i;
              const returned=await runBody(b.children);
              if(returned)return returned;
            }
            break;
          }
          case 'for':{
            validName(v.name);const from=integer(v.from,-1000,1000,tr("m275")),to=integer(v.to,-1000,1000,tr("m274"));
            if(to-from>100)throw Error(tr("m273"));
            for(let i=from;i<to;i++){
              vars[v.name]=i;
              const returned=await runBody(b.children);
              if(returned)return returned;
            }
            break;
          }
          case 'while':{
            let iterations=0;
            while(truth(val(v.condition))){
              ensureActive();
              if(++iterations>100)throw Error(tr('m535'));
              result.whileIterations++;
              whileDepth++;
              try{
                const returned=await runBody(b.children);
                if(returned)return returned;
              }finally{whileDepth--;}
            }
            break;
          }
          case 'if':case 'ifelse':{
            const matches=truth(val(v.condition));
            if(!matches&&b.type==='if')break;
            if(!matches)result.elseTaken=true;
            const returned=await runBody(matches?b.children:b.otherwise,true);
            if(returned)return returned;
            break;
          }
          case 'list':
            validName(v.name);
            vars[v.name]=parseValues(v.items,vars,globals,true).map(scalar);
            break;
          case 'append':{
            validName(v.name);
            const items=lookup(v.name,vars,globals);
            if(!Array.isArray(items))throw Error(tr('m536'));
            if(items.length>=100)throw Error(tr('m526'));
            const item=scalar(val(v.expr));
            items.push(item);
            result.appends.push({items,item,stars:scene.collected});
            break;
          }
          case 'define':{
            if(depth!==0)throw Error(tr('m537'));
            const fn=definition(b);
            functions.set(fn.name,fn);
            break;
          }
          case 'call':{
            const {fn,object}=callable(v.name,vars);
            if(!fn)throw Error(tr('m538',[v.name]));
            if(v.target)validName(v.target);
            const value=await invoke(fn,parseValues(v.args,vars,globals,true),depth,inCondition,object);
            if(v.target)vars[v.target]=value;
            break;
          }
          case 'return':
            if(!inFunction)throw Error(tr('m539'));
            return {value:v.expr.trim()?val(v.expr):null};
          case 'class':{
            if(depth!==0)throw Error(tr('m537'));
            validName(v.name);
            const methods=new Map();
            for(const child of b.children){
              if(child.type!=='define')throw Error(tr('m540'));
              const fn=definition(child,true);
              methods.set(fn.name,fn);
            }
            classes.set(v.name,methods);
            break;
          }
          case 'new':{
            validName(v.name);validName(v.className);
            const methods=classes.get(v.className);
            if(!methods)throw Error(tr('m541',[v.className]));
            const args=parseValues(v.args,vars,globals,true);
            const object=Object.create(null);
            instances.set(object,{name:v.className,fields:Object.create(null),methods});
            const init=methods.get('__init__');
            if(init){
              const value=await invoke(init,args,depth,inCondition,object);
              if(value!==null)throw Error(tr('m542'));
            }else if(args.length)throw Error(tr('m534',[v.className,0]));
            vars[v.name]=object;
            result.created.push({name:v.className,object});
            break;
          }
          case 'attribute':{
            validName(v.object);memberName(v.name);
            const {fields}=instance(lookup(v.object,vars,globals));
            fields[v.name]=val(v.expr);
            break;
          }
        }
      }catch(err){if(!err.stopped&&!err.blockId)err.blockId=b.id;throw err;}
      onVariables(result.vars);
    }
  }
  await execute(blocks);ensureActive();result.collected=scene.collected;return result;
}

return {expression,validName,number,pyString,validProgram,makeScene,executeBlocks,sameValue,attributeValue};
}
