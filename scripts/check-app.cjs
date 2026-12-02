const fs=require('node:fs');
const {spawnSync}=require('node:child_process');
const files=fs.readdirSync('web').filter(n=>n.endsWith('.js')).map(n=>'web/'+n).concat(['shared/learning-core.mjs','shared/level-tools.mjs','lib/levels-api.mjs','scripts/db-local.mjs']);
for(const file of files){const result=spawnSync(process.execPath,['--check',file],{stdio:'inherit'});if(result.status!==0)process.exit(result.status||1);}
console.log('PASS: JavaScript syntax for browser, shared interpreter, level parser, API and local migration helper.');
