// One bounded interpreter for the browser and server-side level validation.
export function createLearningCore(tr){
const DEFS={move:{defaults:{direction:'right',steps:'1'}},home:{defaults:{}},say:{defaults:{text:''}},print:{defaults:{expr:''}},wait:{defaults:{seconds:'1'}},set:{defaults:{name:'score',expr:'0'}},change:{defaults:{name:'score',expr:'1'}},input:{defaults:{name:'name',prompt:''}},repeat:{defaults:{count:'3'},container:true},for:{defaults:{name:'i',from:'1',to:'6'},container:true},if:{defaults:{condition:'True'},container:true},ifelse:{defaults:{condition:'True'},container:true}};
// A bounded expression parser. No eval, Function, or access to browser globals.
const RESERVED=new Set(['True','False','and','or','not','for','if','else','in','range','print','input','time','robot','class','def','return','while','import','pass','None','break','continue','lambda','is','as','with','try','except','from','global','del','yield','raise','assert','async','await','nonlocal','finally','elif','int','str','float','bool','__proto__','constructor','prototype']);
function validName(n){if(!/^[A-Za-z_][A-Za-z_0-9]*$/.test(n)||RESERVED.has(n))throw Error(tr("m046"));}
function tokenize(s){const result=[];let i=0;while(i<s.length){if(/\s/.test(s[i])){i++;continue}let rest=s.slice(i),m;if((m=rest.match(/^(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/))){result.push({t:'num',v:Number(m[0])});i+=m[0].length;continue}if(s[i]==='"'||s[i]==="'"){const q=s[i++];let str='',closed=false;while(i<s.length){let c=s[i++];if(c===q){closed=true;break}if(c==='\\'){if(i>=s.length)break;let d=s[i++];str+=({n:'\n',t:'\t',r:'\r','\\':'\\','"':'"',"'":"'"}[d]??d)}else str+=c}if(!closed)throw Error(tr("m045"));result.push({t:'str',v:str});continue}if((m=rest.match(/^[A-Za-z_][A-Za-z_0-9]*/))){result.push({t:'name',v:m[0]});i+=m[0].length;continue}if((m=rest.match(/^(\*\*|\/\/|==|!=|<=|>=|[+\-*/%<>()])/))){result.push({t:'op',v:m[0]});i+=m[0].length;continue}throw Error(tr("m044")+s[i])}return result}
function expression(source,vars){if(!source.trim())throw Error(tr("m043"));const ts=tokenize(source);let p=0;const peek=v=>ts[p]?.v===v;const take=v=>{if(peek(v)){p++;return true}return false};const truth=x=>!!x;
function primary(){const t=ts[p++];if(!t)throw Error(tr("m042"));if(t.t==='num'||t.t==='str')return ()=>t.v;if(t.v==='('){const node=or();if(!take(')'))throw Error(tr("m041"));return node}if(t.t==='name'){if(t.v==='True')return()=>true;if(t.v==='False')return()=>false;if(['int','str','float','bool'].includes(t.v)&&take('(')){const arg=or();if(!take(')'))throw Error(tr("m040"));return()=>{const x=arg();if(t.v==='str')return pyString(x);if(t.v==='bool')return truth(x);const n=typeof x==='string'&&x.trim()===''?NaN:Number(x);if(!Number.isFinite(n)||t.v==='int'&&typeof x==='string'&&!/^[+-]?\d+$/.test(x.trim()))throw Error(tr("m039"));return t.v==='int'?Math.trunc(n):n}}return()=>{if(!Object.hasOwn(vars,t.v))throw Error(tr("m038", [t.v]));return vars[t.v]}}throw Error(tr("m037")+t.v)}
function power(){let a=primary();if(take('**')){const b=unary(),prev=a;a=()=>operate('**',prev(),b())}return a}
function unary(){if(take('+')){const a=unary();return()=>number(a())}if(take('-')){const a=unary();return()=>-number(a())}return power()}
function bin(next,ops){let a=next();while(ops.includes(ts[p]?.v)){let op=ts[p++].v,b=next(),prev=a;a=()=>operate(op,prev(),b())}return a}
function mul(){return bin(unary,['*','/','//','%'])}function add(){return bin(mul,['+','-'])}
function compare(){const nodes=[add()],ops=[];while(['==','!=','<','>','<=','>='].includes(ts[p]?.v)){ops.push(ts[p++].v);nodes.push(add())}return()=>{let prev=nodes[0]();for(let i=0;i<ops.length;i++){const next=nodes[i+1]();if(!operate(ops[i],prev,next))return false;prev=next}return ops.length?true:prev}}
function not(){if(take('not')){const a=not();return()=>!truth(a())}return compare()}
function and(){let a=not();while(take('and')){const b=not(),prev=a;a=()=>{const v=prev();return truth(v)?b():v}}return a}
function or(){let a=and();while(take('or')){const b=and(),prev=a;a=()=>{const v=prev();return truth(v)?v:b()}}return a}
const result=or();if(p!==ts.length)throw Error(tr("m036"));const out=result();if(typeof out==='number'&&!Number.isFinite(out))throw Error(tr("m035"));if(typeof out==='string'&&out.length>5000)throw Error(tr("m034"));return out}
function number(v){if(typeof v!=='number'&&typeof v!=='boolean')throw Error(tr("m033"));return Number(v)}
function pyString(v){return v===true?'True':v===false?'False':String(v)}
function operate(op,a,b){if(op==='=='||op==='!='){let eq=typeof a===typeof b?a===b:(typeof a==='number'||typeof a==='boolean')&&(typeof b==='number'||typeof b==='boolean')&&Number(a)===Number(b);return op==='=='?eq:!eq}if(['<','>','<=','>='].includes(op)){if(!(typeof a==='string'&&typeof b==='string')){a=number(a);b=number(b)}return op==='<'?a<b:op==='>'?a>b:op==='<='?a<=b:a>=b}if(op==='+'&&typeof a==='string'&&typeof b==='string')return a+b;if(op==='*'&&(typeof a==='string'||typeof b==='string')){const s=typeof a==='string'?a:b,n=number(typeof a==='string'?b:a);if(!Number.isInteger(n))throw Error(tr("m032"));if(s.length*Math.max(0,n)>5000)throw Error(tr("m031"));return s.repeat(Math.max(0,n))}a=number(a);b=number(b);if(['/','//','%'].includes(op)&&b===0)throw Error(tr("m030"));switch(op){case'+':return a+b;case'-':return a-b;case'*':return a*b;case'/':return a/b;case'//':return Math.floor(a/b);case'%':return a-Math.floor(a/b)*b;case'**':return a**b}}
function validProgram(p,depth=0,ids=new Set()){if(!Array.isArray(p)||p.length>100||depth>8)return false;return p.every(b=>{if(!b||!Object.hasOwn(DEFS,b.type)||typeof b.id!=='string'||!/^b[a-z0-9]{1,30}$/.test(b.id)||ids.has(b.id)||!b.values||typeof b.values!=='object')return false;ids.add(b.id);if(!Array.isArray(b.children)||!Array.isArray(b.otherwise)||(!DEFS[b.type].container&&b.children.length)||(b.type!=='ifelse'&&b.otherwise.length))return false;return Object.keys(DEFS[b.type].defaults).every(k=>typeof b.values[k]==='string'&&b.values[k].length<=500)&&validProgram(b.children||[],depth+1,ids)&&validProgram(b.otherwise||[],depth+1,ids)})}

// Shared bounded executor: lessons, player and opponent run the same block semantics.
function makeScene(start, stars) {
  return {x:start.x,y:start.y,start:{...start},stars:stars.map(([x,y])=>({x,y,taken:false})),collected:0};
}
async function executeBlocks(blocks, options) {
  const {scene,isCancelled=()=>false,wait=async()=>{},onBlock=()=>{},onScene=()=>{},onSay=()=>{},onPrint=()=>{},onVariables=()=>{},input=async()=>'',stepDelay=120,moveDelay=220}=options;
  const result={vars:Object.create(null),said:[],printed:[],used:new Set(),collected:0,usedArithmetic:false,elseTaken:false,conditionPrinted:[]};
  let operations=0;
  function ensureActive(){if(isCancelled())throw {stopped:true};}
  async function delay(ms){ensureActive();await wait(ms);ensureActive();}
  function val(s){if(/[+*/%]|\s-\s/.test(s))result.usedArithmetic=true;return expression(s,result.vars);}
  function integer(s,min,max,label){const n=number(val(s));if(!Number.isInteger(n)||n<min||n>max)throw Error(tr("m283", [label, min, max]));return n;}
  async function execute(list,depth=0,inCondition=false){
    if(depth>8)throw Error(tr("m282"));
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
              for(const s of scene.stars)if(!s.taken&&s.x===nx&&s.y===ny){s.taken=true;scene.collected++;}
              onScene(scene);await delay(moveDelay);
            }break;
          }
          case 'home':scene.x=scene.start.x;scene.y=scene.start.y;onScene(scene);break;
          case 'say':result.said.push(v.text);onSay(v.text);break;
          case 'print':{const s=pyString(val(v.expr));result.printed.push(s);if(inCondition)result.conditionPrinted.push(s);onPrint(s);break;}
          case 'wait':{const n=number(val(v.seconds));if(n<0||n>10)throw Error(tr("m278"));await delay(n*1000);break;}
          case 'set':validName(v.name);result.vars[v.name]=val(v.expr);break;
          case 'change':validName(v.name);if(!Object.hasOwn(result.vars,v.name))throw Error(tr("m277", [v.name]));result.vars[v.name]=operate('+',result.vars[v.name],val(v.expr));break;
          case 'input':{validName(v.name);const answer=await input(v.prompt);ensureActive();if(answer===null)throw {stopped:true};result.vars[v.name]=answer;break;}
          case 'repeat':{const n=integer(v.count,0,100,tr("m276"));for(let i=0;i<n;i++){result.vars._=i;await execute(b.children,depth+1,inCondition);}break;}
          case 'for':{
            validName(v.name);const from=integer(v.from,-1000,1000,tr("m275")),to=integer(v.to,-1000,1000,tr("m274"));
            if(to-from>100)throw Error(tr("m273"));
            for(let i=from;i<to;i++){result.vars[v.name]=i;await execute(b.children,depth+1,inCondition);}break;
          }
          case 'if':if(val(v.condition))await execute(b.children,depth+1,true);break;
          case 'ifelse':if(val(v.condition))await execute(b.children,depth+1,true);else{result.elseTaken=true;await execute(b.otherwise,depth+1,true);}break;
        }
      }catch(err){if(!err.stopped)err.blockId=b.id;throw err;}
      onVariables(result.vars);
    }
  }
  await execute(blocks);ensureActive();result.collected=scene.collected;return result;
}

return {expression,validName,number,pyString,validProgram,makeScene,executeBlocks};
}
