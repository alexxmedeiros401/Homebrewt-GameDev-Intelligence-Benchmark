'use strict';
module.exports = function step(s,key) {
  const r = {...s};
  if (s.x===4) return r;
  if (key==='left' && s.x>0) r.x--;
  if (key==='right' && (s.x!==2 || s.gate)) r.x++;
  if (key==='take' && s.x===1 && !s.gate) r.cell=true;
  if (key==='use' && s.x===2 && s.cell) {
    r.cell=false; r.gate=true; r.points+=25;
  }
  if (key==='fall') r.x=0;
  return r;
};
