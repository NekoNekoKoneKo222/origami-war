const path=require('path');const {BattleSimulation,CpuController,CHARACTERS,FIXED_DT}=require(path.resolve(process.argv[2]||'server/engine.cjs'));
const all=Object.keys(CHARACTERS), seeds=[7,19,31,47];const duration=Number(process.env.PV_BENCH_SECONDS||35), num=Number(process.env.PV_BENCH_OPPONENTS||4);
const baseRandom=Math.random;
function randomSeed(n){let x=n|0;return ()=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296}}
const stats=Object.fromEntries(all.map(c=>[c,{wins:0,losses:0,draws:0,dmg:0,taken:0,kos:0,deaths:0,matches:0}]));
let invalid=0, maxEntities=0;const start=performance.now();for(let a=0;a<all.length;a++)for(let n=0;n<num;n++){let b=(a+1+n*7)%all.length;if(b===a)continue;Math.random=randomSeed(seeds[n%4]+a*101);const s=new BattleSimulation();s.soulCustomizeEnabled=true;s.playerSoulSelection=[0,2];s.reset('duel',all[a],'training_grid');const f=s.getPlayer(), old=s.fighters[1],e=s.createFighter(old.id,CHARACTERS[all[b]].name,all[b],false,5,0,1,'mobile_attack');s.fighters[1]=e;f.isPlayer=false;Object.assign(f,{x:-5,z:0,facingX:1,facingZ:0,invulnTimer:0});const cpu=new CpuController();cpu.difficulty='normal';for(let k=0;k<duration*60;k++){s.step(FIXED_DT,new Map(s.fighters.map(f=>[f.id,cpu.computeInput(s,f,FIXED_DT)])));if(k%60===0)maxEntities=Math.max(maxEntities,s.projectiles.length+s.zones.length+s.summons.length+s.walls.length);if(s.fighters.some(t=>!Number.isFinite(t.hp)||!Number.isFinite(t.x)||!Number.isFinite(t.z))){invalid++;break;}}
 const score=(t)=>Math.max(0,t.kos-t.escapePenalties);const diff=score(f)-score(e)||f.damageDealt-e.damageDealt;
 for(const [x,y,d] of [[f,e,diff],[e,f,-diff]]){let a=stats[x.characterId];a.matches++;a.wins+=+(d>0);a.losses+=+(d<0);a.draws+=+(d===0);a.dmg+=x.damageDealt;a.taken+=y.damageDealt;a.kos+=x.kos;a.deaths+=x.deaths;}
}
Math.random=baseRandom;console.log(JSON.stringify({duration,num,invalid,maxEntities,ms:Math.round(performance.now()-start),stats},null,2));
