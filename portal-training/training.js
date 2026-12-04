import { officeNetwork as office } from '../office-network.js';

const scenarios = ['normal', 'ethernet', 'internet', 'courses', 'programs', 'missing', 'interrupted'];
const scenarioKey = 'hyper-inside-training:portal:scenario';
export const scenario = (() => {
  try {
    const saved = sessionStorage.getItem(scenarioKey);
    return scenarios.includes(saved) ? saved : 'normal';
  } catch { return 'normal'; }
})();
export const scenarioOptions = scenarios;
export function changeScenario(value) {
  if (!scenarios.includes(value)) return;
  sessionStorage.setItem(scenarioKey, value);
  location.reload();
}

const catalog = [
  ['courses','Python Basics/01 - مقدمة Python/Variables and loops.txt', 'Python متغيرات حلقات برمجة'],
  ['courses','Python Basics/01 - مقدمة Python/Practice worksheet.txt', 'Python تمارين برمجة'],
  ['courses','Python Basics/02 - تطبيقات Python/Project checklist.txt', 'Python مشروع برمجة'],
  ['courses','Computer Networks/مختبر Ethernet/Network lab notes.txt', 'Ethernet networking شبكات كابل'],
  ['courses','أساسيات قواعد البيانات/SQL Foundations/SQL exercises.txt', 'SQL قواعد بيانات تمارين'],
  ['programs','VS Code/Windows/VS Code installation notes.txt', 'Visual Studio Code VS Code محرر'],
  ['programs','7-Zip/Windows/7-Zip quick start.txt', '7-Zip ضغط'],
  ['programs','LibreOffice/Windows/LibreOffice setup guide.txt', 'LibreOffice أوفيس جداول'],
  ['programs','VLC/Windows/VLC setup guide.txt', 'VLC فيديو وسائط'],
].map(([archive,path,keywords], index) => ({
  archive, path, keywords, id:index+1, name:path.split('/').at(-1), kind:'file', size:0.004
}));
const folders = new Map();
for (const item of catalog) {
  const segments = item.path.split('/');
  for (let depth=1;depth<segments.length;depth++) {
    const path = segments.slice(0,depth).join('/');
    folders.set(item.archive+'|'+path, {archive:item.archive,path,name:segments[depth-1],kind:'folder'});
  }
}
const entries = [...folders.values(), ...catalog];
const fold = value => String(value ?? '').normalize('NFKC').trim().toLowerCase();
const target = (archive,path) => './?'+new URLSearchParams({view:'file',archive,path});
const archiveOffline = archive => archive===scenario && ['courses','programs'].includes(archive);
function availability(item) {
  if (archiveOffline(item.archive)) return 'offline';
  if (item.id===1 && scenario==='missing') return 'missing';
  return 'available';
}
function describe(item) {
  const status=availability(item);
  return {...item,title:item.name,category:item.path.split('/')[0],direct:true,availability:status,
    extension:item.kind==='file'?'TXT':'', download:item.kind==='file'&&status==='available'?target(item.archive,item.path):null};
}
function scoped(archive,folder) {
  return entries.filter(item=>(!archive||item.archive===archive)&&(!folder||item.path.startsWith(folder+'/')));
}
function matches(item,q) {
  const words=fold(q).split(/\s+/u).filter(Boolean);
  return words.every(word=>fold(item.path+' '+(item.keywords??'')).includes(word));
}
function error(code) { return Object.assign(new Error(code),{code}); }

// The production UI calls this in-memory adapter. The browser never opens an API or NAS URL.
export async function trainingApi(request, {signal}={}) {
  signal?.throwIfAborted();
  const {pathname,searchParams:p}=new URL(request,'https://portal-training.invalid');
  const archive=p.get('archive')??p.get('scope');
  const path=p.get('path')??'';
  const page=Math.max(1,Number(p.get('page'))||1);
  const pageSize=20;
  const paginate=(key,rows)=>({[key]:rows.slice((page-1)*pageSize,page*pageSize),page,pageSize,total:rows.length});
  if (scenario==='ethernet') throw error('network_error');
  if (pathname==='/api/status') return {demo:true};
  if (pathname==='/api/search/suggestions') {
    return {suggestions:[...new Set(scoped(archive,p.get('folder')).filter(item=>matches(item,p.get('q'))).map(item=>item.name))].slice(0,6)};
  }
  if (pathname==='/api/search') {
    return paginate('results',scoped(archive,p.get('folder')).filter(item=>matches(item,p.get('q'))).map(describe));
  }
  if (pathname==='/api/browse') {
    const inFolder=scoped(archive,path).filter(item=>item.path.split('/').slice(0,-1).join('/')===path);
    return {...paginate('entries',inFolder.filter(item=>item.kind==='folder'||availability(item)==='available').map(describe)),nasOffline:archiveOffline(archive)};
  }
  if (pathname==='/api/file') {
    const item=catalog.find(candidate=>candidate.archive===archive&&candidate.path===path);
    if (!item) throw error('path_unavailable');
    return describe(item);
  }
  throw error('path_unavailable');
}

export function downloadSample(file) {
  if (scenario==='interrupted') return false;
  const server=file.archive==='courses'?office.courses:office.programs;
  const blob=new Blob([`HyperTeam • SIMULATION ONLY\n${file.path}\nSimulated direct HTTP download from ${server}.\n`],{type:'text/plain;charset=utf-8'});
  const objectUrl=URL.createObjectURL(blob);
  const link=document.createElement('a');
  link.href=objectUrl;
  link.download='training - '+file.name;
  link.click();
  setTimeout(()=>URL.revokeObjectURL(objectUrl),1000);
  return true;
}
