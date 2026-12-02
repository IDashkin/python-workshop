const {spawnSync}=require('node:child_process');
for(const lang of ['ru','en','kk'])for(const file of ['runtime.test.cjs','battle.test.cjs']){
 console.log(`\n[${lang}] ${file}`);
 const result=spawnSync(process.execPath,['tests/'+file],{stdio:'inherit',env:{...process.env,PYBLOCK_TEST_LANGUAGE:lang}});
 if(result.status!==0)process.exit(result.status||1);
}
for(const file of ['tests/i18n.test.cjs','tests/custom-levels.test.mjs']){const result=spawnSync(process.execPath,[file],{stdio:'inherit'});if(result.status!==0)process.exit(result.status||1);}
