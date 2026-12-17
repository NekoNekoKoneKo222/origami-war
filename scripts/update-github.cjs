'use strict';
// A normal, non-force update of the exact confirmed GitHub repository.
// Back up its current main before pushing the new project.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),cp=require('node:child_process');
const REPO='https://github.com/NekoNekoKoneKo222/origami-war.git',BRANCH='main';
const VERSION='1.0.0';
const DIRECTORIES=['assets','dist','pillowfort','scripts','server','src','tests'];
const FILES=['LICENSES.txt','README.md','README_DEPLOY_JP.md','CHARACTER_PACK_GUIDE.md','GITHUB_UPDATE_JP.txt','index.html','styles.css','package.json','package-lock.json','tsconfig.json','render.yaml','START_HOST.bat','UPDATE_GITHUB.bat','UPDATE_GITHUB.ps1'];
function run(cmd,args,cwd){const r=cp.spawnSync(cmd,args,{cwd,stdio:'inherit',shell:false});if(r.error||r.status!==0)throw Error(cmd+' '+args.join(' ')+' failed ('+(r.status??r.error?.message)+')');}
function git(cwd,...args){run('git',args,cwd);}
function ignored(name){return ['.git','node_modules','.env','.DS_Store'].includes(name)||name.startsWith('.env.')||name.endsWith('.log');}
function strictCopy(from,to){
 if(fs.existsSync(to)&&fs.lstatSync(to).isSymbolicLink())throw Error('Refusing target symlink: '+to);
 const stat=fs.lstatSync(from);
 if(stat.isSymbolicLink())throw Error('Unexpected symlink: '+from);
 if(stat.isDirectory()){
  fs.mkdirSync(to,{recursive:true});
  for(const name of fs.readdirSync(from)){if(!ignored(name))strictCopy(path.join(from,name),path.join(to,name));}
 }else if(stat.isFile()){
  fs.mkdirSync(path.dirname(to),{recursive:true});fs.copyFileSync(from,to);
 }
}
function overlay(src,target){
 for(const dir of DIRECTORIES)strictCopy(path.join(src,dir),path.join(target,dir));
 for(const file of FILES)strictCopy(path.join(src,file),path.join(target,file));
 const old=path.join(target,'.gitignore'),fresh=fs.readFileSync(path.join(src,'.gitignore'),'utf8').split(/\r?\n/).filter(Boolean);
 // Keep ignore rules from unrelated projects in the existing repository.
 if(fs.existsSync(old)&&fs.lstatSync(old).isSymbolicLink())throw Error('Refusing .gitignore symlink');
 const existing=fs.existsSync(old)?fs.readFileSync(old,'utf8').split(/\r?\n/):[];
 const add=fresh.filter(x=>!existing.includes(x));
 if(add.length)fs.writeFileSync(old,existing.join('\n').replace(/\n+$/,'')+(existing.length?'\n':'')+'\n# Soulverse Battle\n'+add.join('\n')+'\n');
}
function updateRepository({src,repo=REPO,branch=BRANCH,verify=true}){
 if(verify){
  if(Number(process.versions.node.split('.')[0])<22)throw Error('Node.js 22 or newer required.');
  run(process.execPath,['scripts/prepare-host.cjs'],src);
  for(const test of ['check-soulverse.cjs','check-soulverse-online.cjs','check-star-dreamer-online.cjs','check-online-mastery-finish.cjs','check-touch-zoom.cjs','check-low-latency.cjs'])run(process.execPath,['tests/'+test],src);
 }
 const target=fs.mkdtempSync(path.join(os.tmpdir(),'soulverse-update-'));
 console.log('Working clone:',target);
 git(src,'clone','--branch',branch,'--single-branch',repo,target);
 overlay(src,target);
 // Explicit paths only: unrelated root directories and files remain untouched.
 git(target,'add','-A','--','.gitignore',...DIRECTORIES,...FILES);
 // Confirm required deploy files are staged/tracked even when old ignores exist.
 git(target,'add','-f','--','dist/bundle.js','server/engine.cjs','server/online.cjs','package.json','render.yaml','assets/vendor/three');
 const diff=cp.spawnSync('git',['diff','--cached','--quiet'],{cwd:target});
 if(diff.status===0){console.log('Already up to date.');return {target,backup:null,changed:false};}
 if(diff.status!==1)throw Error('Unable to inspect staged update.');
 const backup='backup/sv-before-v'+VERSION+'-'+new Date().toISOString().replace(/[-:.TZ]/g,'').slice(0,14)+'-'+crypto.randomBytes(3).toString('hex');
 git(target,'push','origin','HEAD:refs/heads/'+backup);
 git(target,'commit','-m','Soulverse Battle v'+VERSION+' HOMAGE ONLINE');
 git(target,'push','origin','HEAD:refs/heads/'+branch);
 console.log('Update complete. Previous main is saved at:',backup);
 return {target,backup,changed:true};
}
if(require.main===module){
 try{
  console.log('Target: '+REPO+' / '+BRANCH);
  console.log('The existing main will be updated. A backup branch is created before push.');
  updateRepository({src:path.resolve(__dirname,'..')});
 }catch(err){console.error('Update stopped:',err.message);process.exitCode=1;}
}
module.exports={updateRepository,REPO,BRANCH};
