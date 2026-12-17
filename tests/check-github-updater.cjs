'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),os=require('node:os'),cp=require('node:child_process');
const {updateRepository,REPO,BRANCH}=require('../scripts/update-github.cjs');
assert.equal(REPO,'https://github.com/NekoNekoKoneKo222/origami-war.git');assert.equal(BRANCH,'main');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'sv-updater-test-')),seed=path.join(tmp,'seed'),bare=path.join(tmp,'remote.git');
process.env.GIT_AUTHOR_NAME=process.env.GIT_COMMITTER_NAME='Soulverse Test';
process.env.GIT_AUTHOR_EMAIL=process.env.GIT_COMMITTER_EMAIL='test@example.invalid';
const git=(cwd,...args)=>cp.execFileSync('git',args,{cwd,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim();
let clone;
try{
 fs.mkdirSync(seed);git(seed,'init','-b','main');fs.mkdirSync(path.join(seed,'shogi'));fs.writeFileSync(path.join(seed,'shogi','keep.txt'),'preserved');
 fs.writeFileSync(path.join(seed,'index.html'),'previous game');fs.writeFileSync(path.join(seed,'.gitignore'),'old-special-pattern\n');
 git(seed,'add','.');git(seed,'commit','-m','Previous version');const original=git(seed,'rev-parse','HEAD');
 git(tmp,'init','--bare',bare);git(seed,'remote','add','origin',bare);git(seed,'push','origin','HEAD:main');
 const result=updateRepository({src:path.resolve(__dirname,'..'),repo:bare,verify:false});clone=result.target;
 assert(result.changed);
 assert.equal(git(bare,'rev-parse','refs/heads/'+result.backup),original);
 assert.equal(git(bare,'show','main:shogi/keep.txt'),'preserved');
 assert.match(git(bare,'show','main:index.html'),/SOULVERSE BATTLE/);
 assert.match(git(bare,'show','main:.gitignore'),/old-special-pattern/);
 assert.equal(git(bare,'rev-parse','main~1'),original);
 assert.match(git(bare,'show','main:render.yaml'),/soulverse-battle/);
 assert.equal(git(bare,'cat-file','-t','main:assets/vendor/three/build/three.module.js'),'blob');
 console.log('PASS local Git update, backup points to old main, unrelated shogi directory preserved, local Three.js assets committed, normal non-force history');
}finally{if(clone)fs.rmSync(clone,{recursive:true,force:true});fs.rmSync(tmp,{recursive:true,force:true});}
