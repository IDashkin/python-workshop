import {env} from 'cloudflare:workers';
import {handleLevelsApi} from '../../../lib/levels-api.mjs';
export const dynamic='force-dynamic';
export function GET(request:Request){return handleLevelsApi(request,env.DB);}
export function POST(request:Request){return handleLevelsApi(request,env.DB);}
