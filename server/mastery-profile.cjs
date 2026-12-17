'use strict';
const crypto=require('node:crypto');
const {sanitizeMasteryProfile}=require('./engine.cjs');
const configured=process.env.SV_MASTERY_SECRET;
const secret=typeof configured==='string'&&configured.length>=32?configured:crypto.randomBytes(32);
function signMasteryProfile(profile){
 const payload=Buffer.from(JSON.stringify(sanitizeMasteryProfile(profile))).toString('base64url');
 return payload+'.'+crypto.createHmac('sha256',secret).update("soulverse-v1:"+payload).digest('base64url');
}
function decodeMasteryToken(token){
 if(typeof token!=='string'||token.length>12000)return {};
 try{
  const parts=token.split('.');if(parts.length!==2)return {};
  const [data,sig]=parts;
  const got=Buffer.from(sig,'base64url'),expected=crypto.createHmac('sha256',secret).update("soulverse-v1:"+data).digest();
  if(got.length!==expected.length||!crypto.timingSafeEqual(got,expected))return {};
  return sanitizeMasteryProfile(JSON.parse(Buffer.from(data,'base64url').toString('utf8')));
 }catch{return {};}
}
module.exports={signMasteryProfile,decodeMasteryToken};
