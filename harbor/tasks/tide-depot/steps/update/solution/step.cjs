'use strict';
module.exports = function step(s,key) {
  const r={...s,high:s.high??false,anchor:s.anchor??0};
  if (s.x===4) return r;
  if (key==='left' && s.x>0) r.x--;
  if (key==='right' && (s.x!==2 || (s.gate && !r.high))) r.x++;
  if (key==='take' && s.x===1 && !s.gate) r.cell=true;
  if (key==='use' && s.x===2 && s.cell) {
    r.cell=false; r.gate=true; r.points+=25;
  }
  if (key==='save' && !(r.high && r.x===3)) r.anchor=r.x;
  if (key==='tide') r.high=!r.high;
  if (key==='fall') r.x=(r.anchor===3 && r.high)?2:r.anchor;
  return r;
};
