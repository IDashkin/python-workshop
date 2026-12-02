// The reference solution is parsed into the same bounded blocks as player programs.
export function createLevelTools(core,tr){
 const defaults={move:{direction:'right',steps:'1'},home:{},say:{text:''},print:{expr:''},wait:{seconds:'1'},set:{name:'score',expr:'0'},change:{name:'score',expr:'1'},input:{name:'name',prompt:''},repeat:{count:'3'},for:{name:'i',from:'0',to:'1'},if:{condition:'True'},ifelse:{condition:'True'},while:{condition:'True'},append:{name:'items',expr:'0'}};
 let sequence=0;
 const node=(type,values={},children=[],otherwise=[])=>({id:'bl'+(++sequence).toString(36),type,values:{...defaults[type],...values},children,otherwise});
 function fail(key,args=[]){throw Error(tr(key,args));}
 function noComment(line){let quote=null,escaped=false;for(let i=0;i<line.length;i++){const c=line[i];if(escaped){escaped=false;continue;}if(c==='\\'&&quote){escaped=true;continue;}if(quote){if(c===quote)quote=null;}else if(c==='"'||c==="'")quote=c;else if(c==='#')return line.slice(0,i);}return line;}
 function argsOf(value){let quote=null,escaped=false,depth=0,start=0,out=[];for(let i=0;i<value.length;i++){const c=value[i];if(escaped){escaped=false;continue;}if(c==='\\'&&quote){escaped=true;continue;}if(quote){if(c===quote)quote=null;}else if(c==='"'||c==="'")quote=c;else if(c==='('||c==='[')depth++;else if(c===')'||c===']')depth--;else if(c===','&&depth===0){out.push(value.slice(start,i).trim());start=i+1;}}if(quote||depth!==0)fail('c041');out.push(value.slice(start).trim());return out;}
 function literal(source){if(!/^(?:"|'|\s)/.test(source)||!['"',"'"].includes(source.trim()[0]))fail('c042');const value=core.expression(source,Object.create(null));if(typeof value!=='string')fail('c042');return value;}
 function parse(source){
  if(typeof source!=='string'||!source.trim())fail('c006');if(source.length>8000)fail('c007',[8000]);
  const lines=source.replace(/\r\n?/g,'\n').split('\n').map((raw,i)=>{if(raw.includes('\t'))fail('c040',[i+1]);const text=noComment(raw).trimEnd();return {line:i+1,indent:(text.match(/^ */)||[''])[0].length,text:text.trim()};}).filter(l=>l.text&&l.text!=='import time');
  let at=0;
  function section(indent,depth=0){
   if(depth>8)fail('m282');const out=[];
   while(at<lines.length){
    const l=lines[at];if(l.indent<indent)break;if(l.indent>indent)fail('c040',[l.line]);if(l.text==='else:')break;
    at++;let b,m;
    try{
     if((m=l.text.match(/^for\s+([A-Za-z_]\w*)\s+in\s+range\((.*)\):$/))){core.validName(m[1]);const args=argsOf(m[2]);if(args.length<1||args.length>2)fail('c043');const children=section(indent+4,depth+1);if(!children.length)fail('c044');b=m[1]==='_'&&args.length===1?node('repeat',{count:args[0]},children):node('for',{name:m[1],from:args.length===1?'0':args[0],to:args.at(-1)},children);}
     else if((m=l.text.match(/^while\s+(.+):$/))){const children=section(indent+4,depth+1);if(!children.length)fail('c044');b=node('while',{condition:m[1]},children);}
     else if((m=l.text.match(/^if\s+(.+):$/))){const children=section(indent+4,depth+1);if(!children.length)fail('c044');b=node('if',{condition:m[1]},children);if(lines[at]?.indent===indent&&lines[at].text==='else:'){at++;b.type='ifelse';b.otherwise=section(indent+4,depth+1);if(!b.otherwise.length)fail('c044');}}
     else if((m=l.text.match(/^robot\.move\((.*)\)$/))){const args=argsOf(m[1]);if(args.length!==2)fail('c045');const direction=literal(args[0]);if(!['right','left','up','down'].includes(direction))fail('m280');b=node('move',{direction,steps:args[1]});}
     else if(/^robot\.home\(\s*\)$/.test(l.text))b=node('home');
     else if((m=l.text.match(/^robot\.say\((.*)\)$/)))b=node('say',{text:literal(m[1])});
     else if((m=l.text.match(/^print\((.*)\)$/))){if(argsOf(m[1]).length!==1)fail('c046');b=node('print',{expr:m[1]});}
     else if((m=l.text.match(/^time\.sleep\((.*)\)$/)))b=node('wait',{seconds:m[1]});
     else if((m=l.text.match(/^([A-Za-z_]\w*)\.append\((.*)\)$/))){core.validName(m[1]);if(argsOf(m[2]).length!==1)fail('c046');b=node('append',{name:m[1],expr:m[2]});}
     else if((m=l.text.match(/^([A-Za-z_]\w*)\s*\+=\s*(.+)$/))){core.validName(m[1]);b=node('change',{name:m[1],expr:m[2]});}
     else if((m=l.text.match(/^([A-Za-z_]\w*)\s*=\s*(?!=)(.+)$/))){core.validName(m[1]);b=node('set',{name:m[1],expr:m[2]});}
     else fail('c047');
    }catch(error){fail('c048',[l.line,error.message]);}
    out.push(b);
   }
   return out;
  }
  const blocks=section(0);if(at!==lines.length)fail('c040',[lines[at].line]);if(!blocks.length)fail('c006');if(!core.validProgram(blocks)||count(blocks)>100)fail('c049');return blocks;
 }
 function count(blocks){return blocks.reduce((n,b)=>n+1+count(b.children)+count(b.otherwise),0);}
 function plain(value,min,max,key){if(typeof value!=='string'||value.trim().length<min||value.trim().length>max)fail(key,[max]);return value.trim();}
 function definition(raw){
  if(!raw||typeof raw!=='object')fail('c050');
  const name=plain(raw.name,1,80,'c003'),description=plain(raw.description,1,2000,'c004'),nickname=plain(raw.nickname,1,40,'c005');
  const language=['ru','en','kk'].includes(raw.language)?raw.language:'en';
  const start=raw.start,stars=raw.stars;
  const cell=p=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<8&&p.y>=0&&p.y<5;
  if(!cell(start)||!Array.isArray(stars)||stars.length>39)fail('c051');
  const unique=new Set();const cleanStars=stars.map(pair=>{if(!Array.isArray(pair)||!cell({x:pair[0],y:pair[1]})||pair[0]===start.x&&pair[1]===start.y)fail('c051');const key=pair.join(',');if(unique.has(key))fail('c051');unique.add(key);return [pair[0],pair[1]];});
  const solution=plain(raw.solution,1,8000,'c007');const rules={loop:raw.rules?.loop===true,condition:raw.rules?.condition===true,variables:raw.rules?.variables===true};
  return {name,description,nickname,language,start:{x:start.x,y:start.y},stars:cleanStars,solution,rules};
 }
 function loopNames(blocks,names=new Set(['_'])){for(const b of blocks){if(b.type==='for')names.add(b.values.name);loopNames(b.children,names);loopNames(b.otherwise,names);}return names;}
 async function validate(raw){
  const level=definition(raw),blocks=parse(level.solution),scene=core.makeScene(level.start,level.stars);let chars=0,lines=0;
  const budget=text=>{chars+=text.length;if(++lines>100||chars>12000)fail('c052');};
  const result=await core.executeBlocks(blocks,{scene,onPrint:budget,onSay:budget});
  if(Object.values(result.vars).some(v=>typeof v==='number'&&!Number.isFinite(v)))fail('m035');
  if(result.collected!==level.stars.length)fail('c053');
  if(level.rules.loop&&!result.used.has('repeat')&&!result.used.has('for')&&!result.used.has('while'))fail('c054');
  if(level.rules.condition&&!result.used.has('if')&&!result.used.has('ifelse'))fail('c055');
  const excluded=loopNames(blocks);const variables=level.rules.variables?Object.fromEntries(Object.entries(result.vars).filter(([name])=>!excluded.has(name))):{};
  if(scene.x===level.start.x&&scene.y===level.start.y&&!level.stars.length&&!result.printed.length&&!result.said.length&&!Object.keys(variables).length)fail('c056');
  const expected={x:scene.x,y:scene.y,collected:result.collected,printed:result.printed,said:result.said,variables};
  return {...level,expected,blocks};
 }
 function check(level,result,scene){
  if(result.collected!==level.stars.length)return {ok:false,message:tr('c057',[result.collected,level.stars.length])};
  if(scene.x!==level.expected.x||scene.y!==level.expected.y)return {ok:false,message:tr('c058',[level.expected.x,level.expected.y])};
  if(JSON.stringify(result.printed)!==JSON.stringify(level.expected.printed)||JSON.stringify(result.said)!==JSON.stringify(level.expected.said))return {ok:false,message:tr('c059')};
  if(Object.entries(level.expected.variables).some(([k,v])=>!Object.hasOwn(result.vars,k)||typeof result.vars[k]!==typeof v||!core.sameValue(result.vars[k],v)))return {ok:false,message:tr('c060')};
  if(level.rules.loop&&!result.used.has('repeat')&&!result.used.has('for')&&!result.used.has('while'))return {ok:false,message:tr('m287')};
  if(level.rules.condition&&!result.used.has('if')&&!result.used.has('ifelse'))return {ok:false,message:tr('c061')};
  return {ok:true};
 }
 return {parse,validate,definition,check};
}
