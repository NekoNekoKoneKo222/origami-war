"use strict";
const assert=require("node:assert/strict"),A=require("./account");
(async()=>{assert.equal(A.username("AbC_123"),"abc_123");assert.throws(()=>A.username("a"));assert.throws(()=>A.password("short"));assert.throws(()=>A.displayName(""));let p="Test-password-1234",h=await A.encode(p),h2=await A.encode(p);assert.notEqual(h,h2);assert(await A.verify(p,h));assert(!(await A.verify("incorrect-password",h)));console.log("Account validation and password hashing tests passed.")})().catch(e=>{console.error(e);process.exitCode=1});
