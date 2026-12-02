import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
const root=process.cwd(),built=path.join(root,'dist/server/wrangler.json');
if(!fs.existsSync(built)){console.error('Run npm run build before npm run db:local.');process.exit(1);}
const config=JSON.parse(fs.readFileSync(built,'utf8'));
const database=config.d1_databases?.find(d=>d.binding==='DB');
if(!database){console.error('The built configuration does not declare DB.');process.exit(1);}
const directory=path.join(root,'.sites-runtime');fs.mkdirSync(directory,{recursive:true});
const localConfig=path.join(directory,'local-migrations.json');
fs.writeFileSync(localConfig,JSON.stringify({name:config.name,compatibility_date:config.compatibility_date,d1_databases:[{...database,migrations_dir:path.join(root,'drizzle')}]},null,2));
const position=process.argv.indexOf('--persist-to'),state=position>=0?path.resolve(process.argv[position+1]):path.join(root,'.wrangler/state');
const result=spawnSync(process.execPath,['--import',path.join(root,'scripts/sites-env.mjs'),path.join(root,'node_modules/wrangler/bin/wrangler.js'),'d1','migrations','apply','DB','--local','--config',localConfig,'--persist-to',state],{stdio:'inherit',env:process.env});
process.exit(result.status||0);
