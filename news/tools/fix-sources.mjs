// Do the show's source links open? Repairs the ones that were cut short while copying.
// node fix-sources.mjs <episode.json> <watch folder> [--write]
// Asks each address once. If the site says "not found" and exactly one longer address in that day's captures starts the same way,
// that is the full one: it is put back (only with --write). Everything else is only listed. It never invents an address, and it
// always exits 0, so it can't hold up a show. "Blocked" (403) is not counted as broken: many news sites refuse robots.
import fs from 'fs';import path from 'path';import {execFile} from 'child_process';
let text=fs.readFileSync(process.argv[2],'utf8');const [,,file,watch,flag]=process.argv,ep=JSON.parse(text),day=ep.date,before=new Date(Date.parse(day+'T12:00:00Z')-864e5).toISOString().slice(0,10),UA='Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1';
const known=new Set();for(const lane of fs.readdirSync(watch,{withFileTypes:true})){if(!lane.isDirectory()||lane.name.startsWith('.'))continue;for(const f of fs.readdirSync(path.join(watch,lane.name)))if((f.startsWith(day)||f.startsWith(before))&&f.endsWith('.md'))for(const m of fs.readFileSync(path.join(watch,lane.name,f),'utf8').matchAll(/https?:\/\/[^\s)<>|\]"]+/g))known.add(m[0].replace(/[.,;:]+$/,''));}
const uses=new Map();for(const s of ep.segments||[])for(const x of s.sources||[])if(x&&x.url){if(!uses.has(x.url))uses.set(x.url,[]);uses.get(x.url).push([s,x]);}
// curl, not fetch: AP and Axios answer curl honestly and refuse node
const ask=u=>new Promise(f=>execFile('curl',['-sL','-m','15','-A',UA,'-r','0-2000','-o',process.platform==='win32'?'NUL':'/dev/null','-w','%{http_code}',u],{windowsHide:true},(e,o)=>f(+o||0)));
const list=[...uses.keys()],state={};let i=0;await Promise.all(Array.from({length:12},async()=>{while(i<list.length){const u=list[i++];state[u]=await ask(u);}}));
let fixed=0,left=0;const gone=c=>c===404||c===410,plain=u=>u.split('?')[0].replace(/\/$/,'');
for(const u of list){if(!gone(state[u]))continue;const full=[...new Set([...known].filter(k=>k.length>u.length&&k.startsWith(u)).map(plain))].filter(k=>k!==plain(u)),longest=full.filter(k=>!full.some(o=>o!==k&&o.startsWith(k))),where=uses.get(u).map(([s])=>s.id).join(', '),alone=uses.get(u).some(([s])=>s.sources.length===1);
 if(longest.length===1&&!gone(await ask(longest[0]))){fixed++;console.log(`${flag==='--write'?'fixed':'can fix'} [${where}] ${u}\n      -> ${longest[0]}`);text=text.split(JSON.stringify(u)).join(JSON.stringify(longest[0]));}
 else{left++;console.log(`NOT FOUND [${where}]${alone?' ONLY SOURCE OF THIS STORY':''} ${u}`);}}
console.log(`${day}: ${list.length} links, ${fixed} cut short${flag==='--write'?' and repaired':''}, ${left} not found with no full address in the captures, ${list.filter(u=>[401,403,429].includes(state[u])).length} sites that refuse robots`);
if(fixed&&flag==='--write'){JSON.parse(text);fs.writeFileSync(file,text);}
