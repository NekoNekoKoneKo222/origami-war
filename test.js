"use strict";
const assert=require("node:assert/strict"), E=require("./engine");
let rng=()=>.99, g=E.newGame(E.catalog[0],E.catalog[8],["A","SECRET"],0,rng);
assert.equal(g.phase,"prep");assert.equal(g.p[0].hand.length,3);assert.equal(g.p[1].deck.length,7);assert.equal(E.battleCards.length,20);assert.equal(E.researchCards.length,10);
let p=g.p[0],q=g.p[1];let priv=JSON.stringify(E.view(g,0));assert(!priv.includes("SECRET"));assert(!priv.includes(q.a.name));assert.equal(E.view(g,0).enemy,null);
q.hand=[{...E.card("秘密研究","research",25,1),category:"research"}];E.act(g,1,{kind:"play",index:0},1,rng);assert.equal(JSON.stringify(E.view(g,0)),priv);
p.hand=[{...E.card("研究","research",25,1),category:"research"},{...E.card("研究","research",25,1),category:"research"}];let prev=p.fail;E.act(g,0,{kind:"play",index:0},2,rng);assert(p.fail>prev&&p.peak>=25);E.act(g,0,{kind:"play",index:0},3,rng);assert.equal(p.passives.length,1);p.energy=4;E.act(g,0,{kind:"make",index:0},4,rng);assert.equal(p.made,1);assert.throws(()=>E.act(g,0,{kind:"make",index:0},5,rng));E.act(g,0,{kind:"end"},6,rng);assert.throws(()=>E.act(g,0,{kind:"make",index:0},7,rng));assert.equal(g.phase,"prep");E.act(g,1,{kind:"end"},8,rng);assert.equal(g.p[0].prepTurn,2);
for(let k=2;k<=10;k++){E.act(g,0,{kind:"end"},k*10,rng);E.act(g,1,{kind:"end"},k*10+1,rng)}
assert.equal(g.phase,"battle");for(const p of g.p){assert.equal(p.hand.length,3);assert.equal(p.deck.length,37);let all=[...p.hand,...p.deck];for(const [c,n] of Object.entries(E.rules.deckCounts))assert.equal(all.filter(x=>x.category===c).length,n)}
assert.equal(g.p[0].passives.length,1);assert.throws(()=>E.act(g,g.active,{kind:"make",index:0},110,rng));assert(!("hand" in E.view(g,0).enemy));
let high=E.newGame(E.catalog[8],E.catalog[9],["A","B"],0,()=>0);assert(high.p.every(p=>p.hp<100));for(let k=1;k<=10;k++)E.tick(high,k*12000,rng);assert.equal(high.phase,"battle");
for(let n=0;n<200;n++){let s=E.newGame(E.catalog[n%E.catalog.length],E.catalog[(n+5)%E.catalog.length],["A","B"],0);for(let k=1;k<300&&s.phase==="prep";k++){E.cpu(s,k*10,Math.random,0);if(s.phase==="prep")E.cpu(s,k*10,Math.random,1)}assert.equal(s.phase,"battle");assert(s.p.every(p=>p.made<=10&&p.hand.length+p.deck.length===40));for(let k=1;k<350&&s.winner===null;k++)E.cpu(s,3000+k*5);assert(s.winner!==null);assert(s.p.every(p=>p.hp>=0&&p.hp<=100&&p.fail<=95));}
console.log("Private preparation, 40-card decks, phase transitions and 200 simulated matches passed.");
