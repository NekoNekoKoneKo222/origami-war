"use strict";
const assert=require("node:assert/strict"), E=require("./engine");
const rng=()=>.99, a=E.catalog[0], b=E.catalog[4];
let g=E.newGame(a,b,["A","B"],0,rng);
assert.equal(g.p[0].hand.length,3);assert.equal(g.p[1].deck.length,7);
let i=g.active,p=g.p[i];p.hand=[E.card("R","research",25,1),E.card("R","research",25,1)];let prev=p.fail;E.act(g,i,{kind:"play",index:0},1,rng);assert(p.fail>prev);assert(p.peak>=25);E.act(g,i,{kind:"play",index:0},2,rng);assert.equal(p.passives.length,1);p.energy=6;E.act(g,i,{kind:"make",index:0,direct:true},3,rng);assert.equal(p.hand.length,1);assert.throws(()=>E.act(g,i,{kind:"make",index:0,direct:true},4,rng));assert.throws(()=>E.act(g,1-i,{kind:"end"},4,rng));assert(!("hand" in E.view(g,i).enemy));
let high=E.newGame(E.catalog[8],E.catalog[9],["A","B"],0,()=>0);assert(high.p.every(p=>p.hp<100));
let x=E.normalizeAI({name:"実験体",rank:0,description:"観測対象",favorite:"observe",failure:"damage",art:"clock",cards:[{name:"一",type:"attack"},{name:"二",type:"heal"},{name:"三",type:"shield"}],passives:["regen","focus"]},"AI-TEST");assert.equal(x.cards[0].power,7);assert.throws(()=>E.normalizeAI({...x,cards:[{name:"危険",type:"unknown"}]},"AI-BAD"));
for(let n=0;n<200;n++){let s=E.newGame(E.catalog[n%E.catalog.length],E.catalog[(n+5)%E.catalog.length],["A","B"],0);for(let k=1;k<350&&s.winner===null;k++)E.cpu(s,k*5);assert(s.winner!==null);assert(s.p.every(p=>p.hp>=0&&p.hp<=100&&p.fail<=95));}
console.log("All engine tests passed; 200 simulated matches completed.");
