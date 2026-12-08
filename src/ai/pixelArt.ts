import type { FighterDef } from '../types';
export function drawFighterArt(f:FighterDef):HTMLCanvasElement|null {
  const a=f.art;if(!a||!Array.isArray(a.rows)||a.rows.length!==24||!Array.isArray(a.palette)||a.palette.length>15||!a.palette.every(c=>/^#[0-9a-f]{6}$/i.test(c)))return null;
  if(!a.rows.every(r=>typeof r==='string'&&/^[.1-9A-F]{24}$/.test(r)&&[...r].every(c=>c==='.'||parseInt(c,16)<=a.palette.length)))return null;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=240;const ctx=canvas.getContext('2d');if(!ctx)return null;
  a.rows.forEach((row,y)=>[...row].forEach((v,x)=>{if(v!=='.'){ctx.fillStyle=a.palette[parseInt(v,16)-1];ctx.fillRect(x*10,y*10,10,10);}}));return canvas;
}
export function fighterPortrait(f:FighterDef):string {return drawFighterArt(f)?.toDataURL('image/png')||`assets/sprites/${/^fighter_(blade|volt|gravity|paper|traffic|glitch|toy|water)$/.test(f.spriteKey)?f.spriteKey:'fighter_blade'}.png`;}
