// Clip a screen-space direction ray to the HUD-safe rectangle.
// NDC input uses y-up; return screen pixels and clockwise arrow orientation.
export function enemyDirectionMarker(px:number, py:number, behind:boolean, width:number, height:number, playerX=0, playerY=0) {
  if (![px,py,width,height,playerX,playerY].every(Number.isFinite)||width<=0||height<=0) return null;
  if (!behind && Math.abs(px)<=.96 && Math.abs(py)<=.96) return null;
  let dx=(px-playerX)*width/2, dy=-(py-playerY)*height/2;
  if(behind){dx=-px*width/2;dy=py*height/2;}
  if(Math.hypot(dx,dy)<.001)dy=1;
  const xPad=Math.min(74,width*.18), yTop=Math.min(115,height*.23), yBottom=Math.min(135,height*.25);
  // Project from camera-centered ray origin; marker stays inside safe bounds.
  const cx=width/2,cy=(height+yTop-yBottom)/2;
  const tx=dx>0?(width-xPad-cx)/dx:dx<0?(xPad-cx)/dx:Infinity;
  const ty=dy>0?(height-yBottom-cy)/dy:dy<0?(yTop-cy)/dy:Infinity;
  const t=Math.min(tx,ty);
  return {x:cx+dx*t,y:cy+dy*t,angle:Math.atan2(dy,dx)*180/Math.PI};
}
