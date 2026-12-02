import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {DatabaseSync} from 'node:sqlite';
import {createLearningCore} from '../shared/learning-core.mjs';
import {createLevelTools} from '../shared/level-tools.mjs';
import {handleLevelsApi} from '../lib/levels-api.mjs';
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'pyblock-sqlite-')),file=path.join(dir,'levels.sqlite');
let sql=new DatabaseSync(file);sql.exec('PRAGMA foreign_keys=ON');
for(const migration of JSON.parse(fs.readFileSync('drizzle/meta/_journal.json','utf8')).entries)sql.exec(fs.readFileSync('drizzle/'+migration.tag+'.sql','utf8'));
function adapter(){return {prepare(query){let values=[];return {bind(...v){values=v;return this;},_exec(){const statement=sql.prepare(query);if(statement.columns().length)return {results:statement.all(...values),success:true,meta:{changes:0}};const meta=statement.run(...values);return {results:[],success:true,meta:{changes:Number(meta.changes)}};},async all(){return this._exec();},async first(){return this._exec().results[0]||null;},async run(){return this._exec();}};},async batch(statements){sql.exec('BEGIN');try{const result=statements.map(s=>s._exec());sql.exec('COMMIT');return result;}catch(e){sql.exec('ROLLBACK');throw e;}}};}
const db=adapter();
const tr=(key,args=[])=>key+' '+args.join(' '),core=createLearningCore(tr),tools=createLevelTools(core,tr);
const token=()=>crypto.randomUUID();
const sample=overrides=>({name:'Star delivery',description:'Collect four stars and finish at the last one.',nickname:'Maker',language:'en',start:{x:0,y:2},stars:[[1,2],[2,2],[3,2],[4,2]],solution:'robot.move("right", 4)',rules:{},createKey:token(),...overrides});
async function request(url,method='GET',body,headers={}){const response=await handleLevelsApi(new Request('https://pyton.test'+url,{method,headers:{'Content-Type':'application/json',...headers},...(body===undefined?{}:{body:typeof body==='string'?body:JSON.stringify(body)})}),db);return {status:response.status,...await response.json()};}
try{
 for(const lang of ['ru','en','kk']){
  const catalog=JSON.parse(fs.readFileSync(`web/locales/${lang}.json`,'utf8'));
  const localTr=(k,args=[])=>{assert.ok(catalog[k],k+' translation');return catalog[k].replace(/\{(\d+)\}/g,(_,i)=>String(args[i]??''));};
  const c=createLearningCore(localTr),t=createLevelTools(c,localTr);
  const level=await t.validate(sample({solution:'score = 0\nfor _ in range(4):\n    robot.move("right", 1)\n    score += 1\nif score == 4:\n    print(score)',rules:{loop:true,condition:true,variables:true}}));
  assert.equal(level.expected.variables.score,4);assert.deepEqual(level.expected.printed,['4']);
  const scene=c.makeScene(level.start,level.stars),result=await c.executeBlocks(level.blocks,{scene});assert.equal(t.check(level,result,scene).ok,true);
  result.vars.score=3;assert.equal(t.check(level,result,scene).ok,false);result.vars.score=4;scene.x=0;assert.equal(t.check(level,result,scene).ok,false);
  for(const source of ['import os\nos.system("bad")','name = input("Name?")','print("missing quote)','for _ in range(2):\n robot.move("right", 1)','robot.move("right", 9)','for _ in range(100):\n    for i in range(100):\n        print(i)'])await assert.rejects(()=>t.validate(sample({solution:source})));
  await assert.rejects(()=>t.validate(sample({rules:{loop:true}})));
  await assert.rejects(()=>t.validate(sample({solution:'robot.move("right", 3)'})));
  assert.deepEqual((await t.validate(sample({stars:[],solution:'print("# a comment inside a string") # outside comment'}))).expected.printed,['# a comment inside a string']);
 }
 assert.equal((await request('/api/health')).ok,true);
 assert.equal((await request('/api/levels')).total,0);
 const input=sample({expected:{x:7,y:4}}),created=await request('/api/levels','POST',input);
 assert.equal(created.status,201);assert.equal(created.level.expected.x,4,'server computes goal, ignores supplied expected values');assert.equal(created.level.plays,0);
 const id=created.level.id;
 const repeated=await request('/api/levels','POST',input);assert.equal(repeated.status,200);assert.equal(repeated.level.id,id);assert.equal((await request('/api/levels')).total,1,'retry does not duplicate a level');
 await request('/api/levels/'+id);await request('/api/levels/'+id);assert.equal((await request('/api/levels/'+id)).level.plays,0,'detail views do not count as plays');
 const sessionToken=token();assert.equal((await request('/api/levels/'+id+'/plays','POST',{sessionToken})).level.plays,1);
 await Promise.all(Array.from({length:12},()=>request('/api/levels/'+id+'/plays','POST',{sessionToken})));
 assert.equal((await request('/api/levels/'+id)).level.plays,1,'repeated start token counted once');
 await Promise.all(Array.from({length:9},()=>request('/api/levels/'+id+'/plays','POST',{sessionToken:token()})));
 assert.equal((await request('/api/levels/'+id)).level.plays,10,'new sessions atomically increment');
 const names=['Zulu','beta','Alpha','ӘЛЕМ','100%_literal',...Array.from({length:10},(_,i)=>'Extra '+i)];
 const originalNow=Date.now;let now=originalNow();Date.now=()=>++now;
 for(const name of names)assert.equal((await request('/api/levels','POST',sample({name,nickname:name==='ӘЛЕМ'?'Қазақ авторы':'Maker'}))).status,201);
 Date.now=originalNow;
 const all=await request('/api/levels?sort=name');assert.equal(all.items[0].name,'100%_literal');assert.equal(all.items[1].name,'Alpha');assert.equal(all.limit,12);assert.equal((await request('/api/levels?page=2')).items.length,4,'pagination is bounded');
 assert.equal((await request('/api/levels?sort=popular')).items[0].id,id);
 assert.equal((await request('/api/levels?sort=newest')).items[0].name,'Extra 9');
 assert.equal((await request('/api/levels?q='+encodeURIComponent('әлем'))).items[0].name,'ӘЛЕМ','Unicode case-insensitive search');
 assert.equal((await request('/api/levels?q='+encodeURIComponent('ҚАЗАҚ АВТОРЫ'))).total,1,'search includes creator');
 assert.equal((await request('/api/levels?match=name&q='+encodeURIComponent('ҚАЗАҚ АВТОРЫ'))).total,0,'battle search ignores creator names');
 assert.equal((await request('/api/levels?match=name&q='+encodeURIComponent('әлем'))).items[0].name,'ӘЛЕМ','battle search matches names regardless of case');
 assert.equal((await request('/api/levels?match=name&page=2')).items.length,4,'battle picker can reach every level');
 assert.equal((await request('/api/levels?q='+encodeURIComponent('%_'))).total,1,'LIKE wildcard characters are literal');
 assert.equal((await request('/api/levels?q='+encodeURIComponent("' OR 1=1 --"))).total,0,'query values are bound');
 assert.equal((await request('/api/levels?sort='+encodeURIComponent('name; DROP TABLE custom_levels'))).status,200,'sort is whitelisted');
 assert.equal((await request('/api/levels','POST',sample({name:''}))).status,400);
 assert.equal((await request('/api/levels','POST',sample({solution:'robot.move("right", 2)'}))).status,400);
 assert.equal((await request('/api/levels','POST','{broken')).error.key,'c062');
 assert.equal((await request('/api/levels','POST',sample(),{Origin:'https://other.test'})).status,403);
 assert.equal((await request('/api/levels/'+token())).status,404);
 assert.equal((await request('/api/levels/'+id+'/plays','POST',{sessionToken:'x'})).status,400);
 const count=(await request('/api/levels')).total;sql.close();sql=new DatabaseSync(file);assert.equal((await request('/api/levels')).total,count,'database survives connection restart');assert.equal((await request('/api/levels/'+id)).level.plays,10,'play counts persist in SQLite');
 console.log('PASS: reference parser and validation in 3 languages, real SQLite migrations/trigger/persistence, anonymous publishing, duplicate creation/play retries, parallel play starts, search, Unicode, literal wildcards, all sorts, pagination and invalid requests.');
}finally{sql.close();fs.rmSync(dir,{recursive:true,force:true});}
