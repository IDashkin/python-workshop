import {createLearningCore} from '../shared/learning-core.mjs';
import {createLevelTools} from '../shared/level-tools.mjs';
const coded=(key,args=[])=>'i18n:'+JSON.stringify({key,args});
const core=createLearningCore(coded),tools=createLevelTools(core,coded);
const sorts={popular:'play_count DESC, created_at DESC, id ASC',name:'name_key ASC, id ASC',newest:'created_at DESC, id DESC'};
const token=value=>typeof value==='string'&&/^[a-zA-Z0-9_-]{16,80}$/.test(value);
const normalize=value=>value.normalize('NFKC').toLowerCase();
function json(data,status=200){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
function failure(key,status=400,args=[]){return json({error:{key,args}},status);}
async function body(request){
 if(!request.headers.get('content-type')?.startsWith('application/json'))throw Error(coded('c062'));
 if(Number(request.headers.get('content-length')||0)>65536)throw Error(coded('c062'));
 const text=await request.text();if(text.length>32768)throw Error(coded('c062'));
 try{const data=JSON.parse(text);if(!data||typeof data!=='object'||Array.isArray(data))throw Error();return data;}catch{throw Error(coded('c062'));}
}
function detail(row){const definition=JSON.parse(row.definition_json);return {...definition,id:row.id,createdAt:row.created_at,plays:row.play_count};}
function card(row){const d=JSON.parse(row.definition_json);return {id:row.id,name:row.name,description:row.description,nickname:row.nickname,language:row.language,createdAt:row.created_at,plays:row.play_count,start:d.start,stars:d.stars,rules:d.rules};}
export async function handleLevelsApi(request,db){
 const url=new URL(request.url),path=url.pathname.replace(/\/$/,'');
 try{
  if(!db)return failure('c065',503);
  if(request.method!=='GET'&&request.method!=='HEAD'){
   const origin=request.headers.get('origin');if(origin&&origin!==url.origin)return failure('c062',403);
  }
  if(path==='/api/health'&&request.method==='GET'){
   await db.prepare('SELECT id FROM custom_levels LIMIT 1').all();return json({ok:true,database:'sqlite'});
  }
  if(path==='/api/levels'&&request.method==='GET'){
   const q=normalize((url.searchParams.get('q')||'').trim().slice(0,80));
   const sort=Object.hasOwn(sorts,url.searchParams.get('sort'))?url.searchParams.get('sort'):'newest';
   const page=Math.max(1,Math.min(100000,Number.parseInt(url.searchParams.get('page')||'1',10)||1));const limit=12;
   const searchColumn=url.searchParams.get('match')==='name'?'name_key':'search_text';
   const where=q?"WHERE "+searchColumn+" LIKE ? ESCAPE '\\'":'';
   const values=q?['%'+q.replace(/[\\%_]/g,'\\$&')+'%']:[];
   const results=await db.batch([
    db.prepare(`SELECT COUNT(*) AS total FROM custom_levels ${where}`).bind(...values),
    db.prepare(`SELECT * FROM custom_levels ${where} ORDER BY ${sorts[sort]} LIMIT ? OFFSET ?`).bind(...values,limit,(page-1)*limit)
   ]);
   return json({items:results[1].results.map(card),total:results[0].results[0].total,page,limit});
  }
  if(path==='/api/levels'&&request.method==='POST'){
   const raw=await body(request);if(!token(raw.createKey))return failure('c063');
   const level=await tools.validate(raw),now=Date.now(),id=crypto.randomUUID();
   const stored={...level};delete stored.blocks;
   const result=await db.prepare('INSERT INTO custom_levels (id,create_key,name,name_key,description,nickname,language,search_text,definition_json,created_at) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(create_key) DO NOTHING')
    .bind(id,raw.createKey,level.name,normalize(level.name),level.description,level.nickname,level.language,normalize([level.name,level.description,level.nickname].join('\n')),JSON.stringify(stored),now).run();
   const row=await db.prepare('SELECT * FROM custom_levels WHERE create_key = ?').bind(raw.createKey).first();
   return json({level:detail(row)},result.meta?.changes?201:200);
  }
  const match=path.match(/^\/api\/levels\/([a-f0-9-]{36})(\/plays)?$/);
  if(match){
   const id=match[1];const row=await db.prepare('SELECT * FROM custom_levels WHERE id = ?').bind(id).first();
   if(!row)return failure('c064',404);
   if(request.method==='GET'&&!match[2])return json({level:detail(row)});
   if(request.method==='POST'&&match[2]){
    const raw=await body(request);if(!token(raw.sessionToken))return failure('c063');
    const results=await db.batch([
     db.prepare('INSERT INTO level_plays (level_id,session_token,created_at) VALUES (?,?,?) ON CONFLICT(level_id,session_token) DO NOTHING').bind(id,raw.sessionToken,Date.now()),
     db.prepare('SELECT * FROM custom_levels WHERE id = ?').bind(id)
    ]);
    return json({level:detail(results[1].results[0])});
   }
   return failure('c062',405);
  }
  return failure('c064',404);
 }catch(error){
  if(typeof error.message==='string'&&error.message.startsWith('i18n:')){try{return json({error:JSON.parse(error.message.slice(5))},400);}catch{}}
  console.error('Custom levels API failed:',error?.message);return failure('c065',500);
 }
}
