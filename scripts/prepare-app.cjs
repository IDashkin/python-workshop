const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
function browserModule(source,name,setup){
 const file=path.join(root,'shared',source);
 if(!fs.existsSync(file))return;
 const code=fs.readFileSync(file,'utf8').replace('export function '+name,'function '+name);
 fs.writeFileSync(path.join(root,'web',setup.file),"'use strict';\n"+code+'\n'+setup.init+'\n');
}
browserModule('learning-core.mjs','createLearningCore',{file:'core.js',init:'const Core=createLearningCore(tr); const {expression,validName,number,pyString,validProgram,makeScene,executeBlocks}=Core;'});
browserModule('level-tools.mjs','createLevelTools',{file:'level-tools.js',init:'const LevelTools=createLevelTools(Core,tr);'});
fs.mkdirSync(path.join(root,'public'),{recursive:true});
for(const name of fs.readdirSync(path.join(root,'web'))){if(name==='index.html')continue;fs.cpSync(path.join(root,'web',name),path.join(root,'public',name),{recursive:true});}
const html=fs.readFileSync(path.join(root,'web/index.html'),'utf8');
fs.writeFileSync(path.join(root,'lib/index-html.ts'),'// Generated from web/index.html.\nexport default '+JSON.stringify(html)+';\n');
