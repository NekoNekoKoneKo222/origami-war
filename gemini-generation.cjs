'use strict';
const R=require('./rules.cjs');
const S={type:'STRING'}, N={type:'NUMBER'};
const en=values=>({type:'STRING',enum:values});
const obj=properties=>({type:'OBJECT',properties,required:Object.keys(properties)});
const arr=(items,min,max=min)=>({type:'ARRAY',items,minItems:min,maxItems:max});
const pose=obj({angle:N,scaleX:N,scaleY:N,offsetX:N,offsetY:N});
const move=obj({name:S,description:S,abilityType:en(R.types),damage:N,knockback:N,knockbackAngle:N,range:N,startupFrames:N,activeFrames:N,recoveryFrames:N,cooldownSec:N,invincibilityFrames:N,condition:obj({type:en(R.conditions),threshold:N}),effectColor:S,projectileSpeed:N,multiHit:N,selfDamage:N,motion:arr(pose,3)});
const artSchema=obj({palette:arr(S,2,15),rows:arr(S,24)});
const fighterSchema=obj({name:S,jpTitle:S,description:S,spriteKey:en(R.sprites),accentColor:S,spriteScale:N,tintColor:N,passiveJp:S,weaknessJp:S,stats:obj({moveSpeed:N,weight:N,jumpForce:N,attackRange:N,knockbackPower:N}),moveset:obj(Object.fromEntries(R.slots.map(s=>[s,move])))});
const skillInstructions='Choose abilityType automatically using the allowed enum. Use Japanese names and descriptions. damage 1-30, knockback 80-560, angle -180..180, range 50-520, startup 5-30 frames, active 3-20, recovery 10-42, cooldown 0-12 sec, invincibility 0-12 frames, projectileSpeed 100-900, multiHit 1-4, selfDamage 0-30. Colors #RRGGBB. Each motion must contain 3 different poses (windup, impact, recovery); angle -45..45, scaleX and scaleY .7..1.35, offsetX and offsetY -15..15. Match the actual ability and slot. All fields required. Never return code.';
function err(message,status=502,retry=false){return Object.assign(new Error(message),{status,retry});}
function normalizeArt(a){
 if(!a||!Array.isArray(a.palette)||!Array.isArray(a.rows))return;
 const palette=a.palette.map(c=>typeof c==='string'?'#'+c.trim().replace(/^#/,'').toUpperCase():c);
 const rows=a.rows.map(r=>typeof r==='string'?r.trim().replace(/\s/g,'').toUpperCase().replace(/0/g,'.'):r);
 // Accept small width deviations by padding transparent pixels or removing transparent edge pixels only.
 for(let i=0;i<rows.length;i++){if(typeof rows[i]!=='string')return;let r=rows[i];while(r.length>24&&(r.startsWith('.')||r.endsWith('.')))r=r.endsWith('.')?r.slice(0,-1):r.slice(1);if(r.length<24)r=r.padEnd(24,'.');rows[i]=r;}
 return R.art({palette,rows});
}
function validateMove(s,slot){if(!s||!Array.isArray(s.motion)||s.motion.length!==3||s.motion.some(p=>!p||['angle','scaleX','scaleY','offsetX','offsetY'].some(k=>typeof p[k]!=='number'||!Number.isFinite(p[k]))))throw err('攻撃モーションの形式が不正です ('+slot+')',502,true);try{return R.skill(s,slot);}catch{throw err('技の能力タイプが不正です ('+slot+')',502,true);}}
async function generate(b,{key,model,fetcher=fetch}){
 model=model.replace(/^models\//,'');
 const user=JSON.stringify({prompt:b.prompt,conditionText:String(b.conditionText||'').slice(0,300)});
 async function call(stage,instruction,schema,tokens,validate){
  for(let attempt=0;attempt<2;attempt++){
   try{
    const generationConfig={responseMimeType:'application/json',responseSchema:schema,temperature:attempt?0.3:0.65,maxOutputTokens:tokens};
    if(/^gemini-2\.5-flash(?:-lite)?(?:$|-)/.test(model))generationConfig.thinkingConfig={thinkingBudget:0};
    const res=await fetcher('https://generativelanguage.googleapis.com/v1beta/models/'+encodeURIComponent(model)+':generateContent',{method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify({systemInstruction:{parts:[{text:instruction+(attempt?' Check every required field and array length carefully.':'')}]},contents:[{parts:[{text:user}]}],generationConfig}),signal:AbortSignal.timeout(75000)});
    if(!res.ok){
      const status=res.status;
      const msg=status===429?'Gemini APIの利用上限に達しました。時間をおいて再試行してください。':status===401||status===403?'Gemini APIキーまたは利用権限を確認してください。':status===404?'GEMINI_MODELが利用できません。モデル名を確認してください。':status===400?'Gemini APIがリクエストを拒否しました。モデル設定を確認してください。':'Gemini APIの一時的な障害です。';
      throw err(msg+' (HTTP '+status+')',status===429?429:502,status>=500);
    }
    const data=await res.json(), candidate=data.candidates?.[0];
    const finish=candidate?.finishReason;
    if(finish&&finish!=='STOP')throw err('Gemini生成停止: '+finish,502,finish==='MAX_TOKENS');
    const raw=candidate?.content?.parts?.filter(p=>!p.thought).map(p=>p.text||'').join('')||'';
    let parsed;try{parsed=JSON.parse(raw.trim().replace(/^```(?:json)?\s*/i,'').replace(/\s*```$/,''));}catch{throw err('GeminiのJSON出力が不完全です',502,true);}
    return validate(parsed);
   }catch(e){
    const failure=e.status?e:err(e.name==='TimeoutError'||e.name==='AbortError'?'Gemini応答タイムアウト':'Geminiへの通信に失敗しました',502,true);
    if(!failure.retry||attempt===1)throw err(stage+': '+failure.message,failure.status);
   }
  }
 }
 if(b.kind==='skill'){
  const slot=R.slots.includes(b.slot)?b.slot:'neutralSpecial';
  const skill=await call('技・モーション生成',skillInstructions+' Slot: '+slot,obj({skill:move}),4096,v=>validateMove(v.skill,slot));
  return {skill,source:'gemini'};
 }
 // Independent stages prevent a malformed illustration from wasting eight completed moves.
 const results=await Promise.allSettled([
  call('イラスト生成','Draw a full-body original 24x24 pixel-art fighter facing right, feet near the bottom, based on the user appearance. Palette 2-15 #RRGGBB colors. Exactly 24 rows, exactly 24 characters in each. . transparent, 1-9 and A-F index palette entries starting at 1. Use only indices present in palette, minimum 30 colored pixels. No extra labels.',obj({art:artSchema}),4096,v=>{const a=normalizeArt(v.art);if(!a)throw err('24×24ドット絵の形式が不正です',502,true);return a;}),
  call('ファイター・攻撃モーション生成',skillInstructions+' Generate all eight moves, each with its own motion. Stats moveSpeed 180-440, weight .55-1.45, jumpForce 440-660, attackRange .7-1.32, knockbackPower .65-1.28. spriteScale .15-.6, tintColor 16777215. No illustration in this response.',obj({fighter:fighterSchema}),12288,v=>{if(!v.fighter?.moveset)throw err('ファイターデータ不足',502,true);for(const slot of R.slots)validateMove(v.fighter.moveset[slot],slot);return v.fighter;})
 ]);
 const failure=results.find(x=>x.status==='rejected');if(failure)throw failure.reason;
 return {fighter:R.fighter({...results[1].value,art:results[0].value}),source:'gemini'};
}
module.exports={generate,normalizeArt,validateMove};
