"use strict";
const assert=require("node:assert/strict"),E=require("./engine");
const rng=()=>.99;
const custom={...E.aiNormalize({name:"猫の雷",type:"attack",tier:2,anomaly:"素材"},{power:999,cost:1,flavor:"試験"}),id:"test-ai"};
assert.equal(custom.power,21);
const ids=E.defaultDesigns.map(c=>c.id);ids[0]=custom.id;
let load=E.validateDeck({anomaly:ids},[custom]);
assert.equal(load.designs.length,10);assert.equal(load.battle.length,20);assert.equal(load.research.length,10);
assert.throws(()=>E.validateDeck({anomaly:ids}));assert.throws(()=>E.validateDeck({anomaly:Array(10).fill(ids[0])},[custom]));assert.throws(()=>E.validateDeck({battle:Array(20).fill(0)}));
let g=E.newGame(E.catalog[0],E.catalog[8],["A","SECRET"],0,rng,[load,E.validateDeck()]);let p=g.p[0],q=g.p[1];
assert.equal(g.phase,"prep");assert.equal(p.hand.length,3);assert.equal(p.slots.length,10);assert.equal(p.slots[0].name,"猫の雷");
let priv=JSON.stringify(E.view(g,0));assert(!priv.includes("SECRET"));assert(!priv.includes(q.a.name));assert.equal(E.view(g,0).enemy,null);
q.hand=[{...E.card("秘密研究","research",25,1),category:"research"}];E.act(g,1,{kind:"play",index:0},1,rng);assert.equal(JSON.stringify(E.view(g,0)),priv);
p.hand=[{...E.card("研究","research",25,1),category:"research"},{...E.card("研究","research",25,1),category:"research"}];let prev=p.fail;E.act(g,0,{kind:"play",index:0},2,rng);assert(p.fail>prev&&p.peak>=25);E.act(g,0,{kind:"play",index:0},3,rng);assert.equal(p.passives.length,1);
p.energy=4;E.act(g,0,{kind:"make",index:0},4,rng);assert.equal(p.made,1);assert.equal(p.inventory.length,1);assert.equal(p.slots.length,10);assert.equal(p.inventory[0].name,"猫の雷");assert.throws(()=>E.act(g,0,{kind:"make",index:0},5,rng));
E.act(g,0,{kind:"end"},6,rng);E.act(g,1,{kind:"end"},7,rng);
for(let k=2;k<=10;k++){E.act(g,0,{kind:"make",index:0},k*10,rng);E.act(g,0,{kind:"end"},k*10+1,rng);E.act(g,1,{kind:"end"},k*10+2,rng)}
assert.equal(g.phase,"setup");assert.equal(g.deadline,5102);assert.equal(E.view(g,0).enemy,null);assert.equal(E.view(g,0).yourTurn,false);assert.equal(p.bonus.length,10);assert.equal(q.bonus.length,10);assert(q.bonus.every(c=>c.fallback&&c.power===3));assert.throws(()=>E.act(g,0,{kind:"end"},103,rng));E.tick(g,5101,rng);assert.equal(g.phase,"setup");E.tick(g,5102,rng);assert.equal(g.phase,"battle");assert(g.p.every(p=>p.anomalies.length===5));assert.equal(p.made,10);for(const x of g.p){let all=[...x.hand,...x.deck];assert.equal(all.length,50);assert.equal(all.filter(c=>c.category==="anomaly").length,20);assert.equal(all.filter(c=>c.category==="battle").length,20);assert.equal(all.filter(c=>c.category==="research").length,10)}
assert.equal(p.passives.length,1);assert(!("hand" in E.view(g,0).enemy));assert.throws(()=>E.act(g,g.active,{kind:"make",index:0},5103,rng));
let high=E.newGame(E.catalog[8],E.catalog[9],["A","B"],0,()=>0);assert(high.p.every(p=>p.hp<100));for(let k=1;k<=10;k++)E.tick(high,k*12000,rng);assert.equal(high.phase,"setup");E.tick(high,125000,rng);assert.equal(high.phase,"battle");
for(let n=0;n<200;n++){let s=E.newGame(E.catalog[n%E.catalog.length],E.catalog[(n+5)%E.catalog.length],["A","B"],0);for(let k=1;k<300&&s.phase==="prep";k++){E.cpu(s,k*10,Math.random,0);if(s.phase==="prep")E.cpu(s,k*10,Math.random,1)}assert.equal(s.phase,"setup");let t=s.deadline;E.tick(s,t);assert.equal(s.phase,"battle");assert(s.p.every(p=>p.made<=10&&p.hand.length+p.deck.length===50));for(let k=1;k<350&&s.winner===null;k++)E.cpu(s,t+k*5);assert(s.winner!==null);assert(s.p.every(p=>p.hp>=0&&p.hp<=100&&p.fail<=95))}
console.log("Pre-match deck validation, private research, five-second automatic setup, 50-card decks and 200 simulated matches passed.");
