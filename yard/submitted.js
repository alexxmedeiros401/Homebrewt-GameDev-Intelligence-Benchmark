'use strict'
// Reviewed submissions followed by aggregate measurements. See records and bundle.cjs.
const ENTRIES=[
(()=>{
function initial(rows) {
  let p = 0;
  let c = 0;
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 9; x++) {
      const t = rows[y][x];
      if (t === "S") p = y * 9 + x;
      if (t === "C") c = y * 9 + x;
    }
  }
  return {p, c, lights: 0};
}

function yardTile(rows, id) {
  if (id < 0 || id >= 63) return "#";
  return rows[Math.floor(id / 9)][id % 9];
}

function yardOpen(lights) {
  return lights === 1 || lights === 2;
}

function yardPassable(rows, id, lights) {
  const t = yardTile(rows, id);
  return t !== "#" && (t !== "G" || yardOpen(lights));
}

function move(rows, s, d) {
  let p = s.p;
  let c = s.c;
  let lights = s.lights;

  if (yardTile(rows, c) === "D") return {p, c, lights};

  let step = 0;
  if (d === "U") step = -9;
  else if (d === "R") step = 1;
  else if (d === "D") step = 9;
  else if (d === "L") step = -1;
  else return {p, c, lights};

  const next = p + step;
  if (!yardPassable(rows, next, lights)) return {p, c, lights};

  if (next === c) {
    const beyond = c + step;
    if (!yardPassable(rows, beyond, lights)) return {p, c, lights};
    c = beyond;
  }

  p = next;
  const tile = yardTile(rows, p);
  if (tile === "a") lights ^= 1;
  else if (tile === "b") lights ^= 2;
  return {p, c, lights};
}

function yardRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function yardPoly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) {
    ctx.lineTo(points[i], points[i + 1]);
  }
  ctx.closePath();
  ctx.fill();
}

function yardPlate(ctx, x, y, w, h, cut, color) {
  yardPoly(ctx, [
    x + cut, y, x + w - cut, y,
    x + w, y + cut, x + w, y + h - cut,
    x + w - cut, y + h, x + cut, y + h,
    x, y + h - cut, x, y + cut
  ], color);
}

function yardBolt(ctx, x, y) {
  yardRect(ctx, x, y, 4, 4, "#101b2b");
  yardRect(ctx, x + 1, y, 2, 2, "#8298a9");
  yardRect(ctx, x + 1, y + 2, 2, 1, "#374a60");
}

function yardFloor(ctx, x, y) {
  const n = (x * 13 + y * 7 + x * y * 3) % 11;
  const face = ["#1b2b3e", "#1c2e42", "#1a2a3d", "#1d3044"][n % 4];

  yardRect(ctx, 0, 0, 64, 64, "#0b1524");
  yardPlate(ctx, 1, 1, 62, 62, 4, "#101e30");
  yardPlate(ctx, 2, 2, 60, 59, 4, "#344b60");
  yardPlate(ctx, 2, 4, 60, 57, 4, face);
  yardRect(ctx, 6, 59, 52, 2, "#142235");
  yardRect(ctx, 60, 8, 2, 47, "#15263a");

  yardRect(ctx, 8, 8, 16, 1, "#293e52");
  yardRect(ctx, 8, 9, 1, 10, "#293e52");
  yardRect(ctx, 40, 55, 16, 1, "#122135");
  yardRect(ctx, 55, 46, 1, 9, "#122135");

  for (let k = 0; k < 3; k++) {
    const sx = 9 + ((n * 9 + k * 17) % 40);
    const sy = 12 + ((n * 13 + k * 11) % 38);
    yardRect(ctx, sx, sy, 3 + (n + k) % 5, 1, "#24384c");
  }

  yardRect(ctx, 5, 5, 3, 3, "#101e2f");
  yardRect(ctx, 5, 5, 2, 1, "#577084");
  yardRect(ctx, 56, 56, 3, 3, "#101e2f");
  yardRect(ctx, 56, 56, 2, 1, "#577084");

  if (n === 0 || n === 5) {
    yardPlate(ctx, 12, 44, 22, 10, 2, "#101e30");
    for (let i = 0; i < 5; i++) {
      yardRect(ctx, 15 + i * 4, 46, 2, 5, "#304459");
      yardRect(ctx, 15 + i * 4, 46, 2, 2, "#0d1829");
    }
  } else if (n === 3) {
    yardRect(ctx, 43, 10, 10, 2, "#3a4d5c");
    yardRect(ctx, 43, 14, 6, 2, "#304356");
  }
}

function yardWall(ctx, rows, x, y) {
  const top = y > 0 && rows[y - 1][x] === "#";
  const bottom = y < 6 && rows[y + 1][x] === "#";
  const left = x > 0 && rows[y][x - 1] === "#";
  const right = x < 8 && rows[y][x + 1] === "#";
  const variant = (x * 5 + y * 3) % 7;

  yardRect(ctx, 0, 0, 64, 64, "#0a1423");
  yardRect(ctx, 0, 0, 64, 60, "#23354b");
  yardRect(ctx, 0, 48, 64, 12, "#17263a");
  yardRect(ctx, 0, 59, 64, 3, "#0e1a2b");

  if (left) yardRect(ctx, 0, 4, 5, 48, "#35485f");
  if (right) yardRect(ctx, 59, 4, 5, 48, "#35485f");

  yardPlate(ctx, 1, 1, 62, 51, 5, "#101d30");
  yardPlate(ctx, 2, 2, 60, 47, 5, "#758ba3");
  yardPlate(ctx, 2, 5, 60, 45, 5, "#4C607C");
  yardRect(ctx, 7, 46, 50, 3, "#354a65");
  yardRect(ctx, 4, 10, 2, 31, "#647a94");
  yardRect(ctx, 58, 10, 2, 31, "#354b65");

  yardPlate(ctx, 9, 10, 46, 31, 4, "#293d55");
  yardPlate(ctx, 10, 11, 44, 28, 3, "#405670");
  yardRect(ctx, 14, 12, 35, 2, "#59708a");

  if (variant === 1 || variant === 4) {
    yardPlate(ctx, 15, 16, 34, 20, 2, "#17283d");
    for (let i = 0; i < 4; i++) {
      yardRect(ctx, 18, 18 + i * 4, 28, 2, "#506984");
      yardRect(ctx, 18, 20 + i * 4, 28, 1, "#0e1c30");
    }
    yardRect(ctx, 17, 18, 2, 15, "#344b63");
    yardRect(ctx, 45, 18, 2, 15, "#344b63");
  } else if (variant === 2) {
    yardPlate(ctx, 15, 16, 34, 19, 3, "#263b53");
    yardRect(ctx, 18, 19, 13, 13, "#344c67");
    yardRect(ctx, 20, 21, 9, 2, "#8ba0b1");
    yardRect(ctx, 20, 25, 6, 2, "#607b95");
    yardRect(ctx, 35, 20, 10, 6, "#14283b");
    yardRect(ctx, 37, 21, 6, 3, "#f5bd61");
    yardRect(ctx, 35, 29, 10, 2, "#536b85");
  } else {
    yardPoly(ctx, [13, 15, 18, 15, 36, 36, 31, 36], "#354b64");
    yardPoly(ctx, [27, 15, 32, 15, 50, 36, 45, 36], "#354b64");
    yardRect(ctx, 15, 34, 33, 2, "#536b84");
  }

  yardBolt(ctx, 6, 6);
  yardBolt(ctx, 54, 6);
  yardBolt(ctx, 6, 40);
  yardBolt(ctx, 54, 40);

  if (!bottom) {
    yardRect(ctx, 3, 51, 58, 7, "#293c54");
    yardRect(ctx, 5, 52, 54, 2, "#3b506a");
    for (let i = 0; i < 4; i++) {
      const a = 9 + i * 12;
      yardPoly(ctx, [a, 51, a + 5, 51, a + 2, 57, a - 3, 57], "#142337");
    }
    if ((x + y) % 3 === 0) {
      yardRect(ctx, 24, 51, 16, 6, "#102035");
      yardRect(ctx, 26, 52, 12, 3, "#ffca72");
      yardRect(ctx, 28, 52, 8, 1, "#fff0ba");
    }
  } else {
    yardRect(ctx, 5, 52, 54, 10, "#30445d");
    yardRect(ctx, 8, 53, 48, 3, "#3d536d");
    yardRect(ctx, 4, 61, 56, 2, "#17263a");
  }

  if (!top) yardRect(ctx, 7, 1, 50, 2, "#90a5b8");
  if (!left) yardRect(ctx, 0, 6, 2, 46, "#0d1829");
  if (!right) yardRect(ctx, 62, 6, 2, 46, "#0d1829");
}

function yardButton(ctx, letter, on) {
  const cue = on ? "#D8FF67" : "#8777FF";
  const base = on ? "#34492b" : "#29284e";
  const rim = on ? "#8ab348" : "#554da1";

  yardPlate(ctx, 4, 9, 56, 50, 8, "#091524");
  yardPlate(ctx, 6, 10, 52, 46, 7, rim);
  yardPlate(ctx, 8, 12, 48, 42, 6, base);
  yardPlate(ctx, 13, 17, 38, 32, 6, "#101c2e");
  yardPlate(ctx, 15, on ? 21 : 18, 34, on ? 25 : 27, 5, rim);
  yardPlate(ctx, 17, on ? 22 : 19, 30, 22, 4, cue);
  yardPlate(ctx, 20, on ? 25 : 22, 24, 16, 3, base);

  yardRect(ctx, 5, 21, 5, 22, cue);
  yardRect(ctx, 54, 21, 5, 22, cue);

  yardPlate(ctx, 18, 2, 28, 14, 3, "#091421");
  yardRect(ctx, 21, 4, 22, 10, cue);

  if (letter === "a") {
    yardRect(ctx, 29, 5, 6, 2, "#172039");
    yardRect(ctx, 27, 7, 2, 6, "#172039");
    yardRect(ctx, 35, 7, 2, 6, "#172039");
    yardRect(ctx, 29, 9, 6, 2, "#172039");
  } else {
    yardRect(ctx, 27, 5, 2, 8, "#172039");
    yardRect(ctx, 29, 5, 6, 1, "#172039");
    yardRect(ctx, 29, 8, 6, 2, "#172039");
    yardRect(ctx, 29, 12, 6, 1, "#172039");
    yardRect(ctx, 35, 6, 2, 2, "#172039");
    yardRect(ctx, 35, 10, 2, 2, "#172039");
  }

  if (on) {
    yardPoly(ctx, [24, 30, 27, 27, 31, 31, 38, 24, 41, 27, 31, 37], "#263718");
    yardRect(ctx, 23, 58, 18, 3, cue);
  } else {
    yardRect(ctx, 26, 27, 12, 9, "#1c2340");
    yardRect(ctx, 28, 29, 8, 5, cue);
    yardRect(ctx, 22, 58, 7, 3, cue);
    yardRect(ctx, 35, 58, 7, 3, cue);
  }
}

function yardBay(ctx, delivered) {
  const cue = "#E769FF";
  yardPlate(ctx, 3, 3, 58, 58, 7, "#391f49");
  yardPlate(ctx, 6, 6, 52, 52, 6, "#251d39");

  for (let i = 0; i < 4; i++) {
    const x = i % 2 === 0 ? 4 : 56;
    const y = i < 2 ? 4 : 45;
    yardRect(ctx, x, y, 4, 15, cue);
    yardRect(ctx, i % 2 === 0 ? 4 : 45, i < 2 ? 4 : 56, 15, 4, cue);
  }

  yardRect(ctx, 24, 4, 16, 3, cue);
  yardRect(ctx, 24, 57, 16, 3, cue);
  yardRect(ctx, 4, 25, 3, 14, "#a349bf");
  yardRect(ctx, 57, 25, 3, 14, "#a349bf");

  yardPoly(ctx, [32, 12, 51, 31, 32, 50, 13, 31], "#703780");
  yardPoly(ctx, [32, 16, 47, 31, 32, 46, 17, 31], "#321f46");
  yardPoly(ctx, [29, 21, 35, 21, 35, 31, 41, 31, 32, 40, 23, 31, 29, 31], cue);

  if (delivered) {
    yardRect(ctx, 21, 2, 22, 9, "#351c46");
    yardPoly(ctx, [25, 6, 28, 4, 31, 7, 37, 2, 40, 4, 31, 11], cue);
  }
}

function yardGate(ctx, open) {
  const cue = open ? "#38F2A6" : "#FF465D";
  const dark = open ? "#16463e" : "#502336";
  const middle = open ? "#22765e" : "#953449";

  yardRect(ctx, 8, 5, 48, 54, "#101d2c");
  yardRect(ctx, 11, 7, 42, 50, open ? "#193b3a" : "#302031");

  for (let k = 0; k < 2; k++) {
    const x = k === 0 ? 2 : 52;
    yardPlate(ctx, x, 2, 10, 60, 2, "#08131f");
    yardRect(ctx, x + 1, 5, 8, 53, "#536b83");
    yardRect(ctx, x + 2, 8, 6, 46, "#1c3045");
    yardRect(ctx, x + 2, 12, 6, 15, cue);
    yardRect(ctx, x + 2, 37, 6, 15, cue);
    yardRect(ctx, x + 1, 29, 8, 6, middle);
    yardRect(ctx, x + 3, 30, 4, 3, "#b3c4d2");
  }

  if (open) {
    for (let i = 0; i < 3; i++) {
      const y = 17 + i * 12;
      yardPoly(ctx, [20, y + 6, 32, y, 44, y + 6, 44, y + 10, 32, y + 4, 20, y + 10], middle);
    }
    yardPoly(ctx, [20, 35, 32, 28, 44, 35, 44, 40, 32, 33, 20, 40], cue);
    yardRect(ctx, 12, 55, 40, 3, middle);
  } else {
    for (let i = 0; i < 3; i++) {
      const y = 15 + i * 13;
      yardRect(ctx, 10, y + 2, 44, 10, "#0b1524");
      yardRect(ctx, 10, y, 44, 9, middle);
      yardRect(ctx, 10, y, 44, 2, cue);
      for (let j = 0; j < 4; j++) {
        const x = 15 + j * 10;
        yardPoly(ctx, [x, y + 2, x + 5, y + 2, x + 1, y + 9, x - 4, y + 9], dark);
      }
    }
    yardPlate(ctx, 22, 23, 20, 19, 3, "#0d1827");
    yardRect(ctx, 26, 25, 12, 10, cue);
    yardRect(ctx, 29, 27, 6, 7, dark);
    yardRect(ctx, 25, 31, 14, 8, cue);
    yardRect(ctx, 31, 33, 2, 4, dark);
  }

  yardPlate(ctx, 18, 2, 28, 11, 3, "#091523");
  yardRect(ctx, 21, 4, 22, 7, cue);
  if (open) {
    yardPoly(ctx, [26, 7, 28, 5, 31, 8, 36, 4, 39, 6, 31, 11], dark);
  } else {
    yardRect(ctx, 26, 6, 12, 3, dark);
  }
  yardRect(ctx, 18, 59, 28, 3, cue);
}

function yardCargo(ctx, delivered) {
  const cue = "#FFA63C";

  yardPlate(ctx, 10, 18, 44, 39, 5, "#0a1421");
  yardPlate(ctx, 11, 13, 42, 41, 4, "#170f19");
  yardPlate(ctx, 13, 15, 38, 37, 3, "#754126");
  yardRect(ctx, 16, 43, 32, 8, "#9c5425");
  yardRect(ctx, 17, 46, 30, 2, "#63351f");

  yardPlate(ctx, 12, 12, 40, 35, 4, "#ffc56b");
  yardPlate(ctx, 13, 14, 38, 32, 3, cue);
  yardRect(ctx, 16, 17, 32, 26, "#844822");
  yardRect(ctx, 18, 19, 28, 22, "#c46b27");

  for (let i = 0; i < 3; i++) {
    const y = 20 + i * 7;
    yardRect(ctx, 19, y, 26, 5, "#df8029");
    yardRect(ctx, 20, y, 24, 1, "#f4a14b");
    yardRect(ctx, 23 + i * 4, y + 3, 7, 1, "#ad5c24");
  }

  yardPoly(ctx, [17, 18, 22, 18, 47, 38, 47, 42, 42, 42, 17, 22], "#8e4a21");
  yardPoly(ctx, [17, 18, 22, 18, 47, 38, 47, 41, 43, 41, 17, 21], cue);
  yardPoly(ctx, [42, 18, 47, 18, 47, 22, 22, 42, 17, 42, 17, 38], "#874320");
  yardPoly(ctx, [42, 17, 47, 17, 47, 20, 22, 40, 17, 40, 17, 37], "#ffb959");

  yardRect(ctx, 13, 17, 4, 25, cue);
  yardRect(ctx, 47, 17, 4, 25, cue);
  yardRect(ctx, 17, 13, 30, 4, cue);
  yardRect(ctx, 17, 42, 30, 4, cue);
  yardRect(ctx, 18, 13, 28, 1, "#ffe0a0");

  for (let i = 0; i < 4; i++) {
    const x = i % 2 === 0 ? 13 : 44;
    const y = i < 2 ? 13 : 39;
    yardPlate(ctx, x, y, 7, 7, 1, "#47332c");
    yardRect(ctx, x + 1, y + 1, 5, 4, "#657787");
    yardRect(ctx, x + 2, y + 1, 3, 1, "#b9cad0");
    yardRect(ctx, x + 3, y + 3, 2, 2, "#243341");
  }

  yardPlate(ctx, 24, 23, 16, 13, 2, "#513521");
  yardRect(ctx, 25, 24, 14, 10, "#ffe5ac");
  yardPoly(ctx, [28, 29, 32, 25, 36, 29, 34, 29, 34, 32, 30, 32, 30, 29], "#7a4225");
  yardRect(ctx, 27, 33, 10, 1, "#99562b");

  yardRect(ctx, 16, 47, 5, 5, "#493328");
  yardRect(ctx, 43, 47, 5, 5, "#493328");
  yardRect(ctx, 23, 48, 18, 2, cue);

  if (delivered) {
    yardPlate(ctx, 24, 23, 16, 13, 2, "#222c35");
    yardPoly(ctx, [26, 29, 29, 26, 32, 29, 37, 24, 39, 27, 32, 34], "#f7d8ff");
  }
}

function yardWorker(ctx) {
  const cue = "#70E7FF";
  const ink = "#081321";

  yardPlate(ctx, 13, 44, 39, 13, 5, "#0c1826");
  yardPlate(ctx, 16, 48, 32, 9, 4, "#091421");

  yardPlate(ctx, 19, 40, 12, 15, 3, ink);
  yardPlate(ctx, 34, 40, 12, 15, 3, ink);
  yardRect(ctx, 21, 43, 8, 7, "#355573");
  yardRect(ctx, 36, 43, 8, 7, "#355573");
  yardRect(ctx, 20, 50, 10, 4, "#20334a");
  yardRect(ctx, 35, 50, 10, 4, "#20334a");
  yardRect(ctx, 21, 50, 7, 1, "#88a4b6");
  yardRect(ctx, 36, 50, 7, 1, "#88a4b6");

  yardPlate(ctx, 14, 29, 36, 19, 5, ink);
  yardPlate(ctx, 15, 31, 9, 15, 3, "#197a9d");
  yardPlate(ctx, 40, 31, 9, 15, 3, "#197a9d");
  yardRect(ctx, 16, 33, 6, 6, cue);
  yardRect(ctx, 42, 33, 6, 6, cue);
  yardRect(ctx, 15, 40, 8, 6, "#d8883c");
  yardRect(ctx, 41, 40, 8, 6, "#d8883c");
  yardRect(ctx, 16, 40, 6, 2, "#ffce80");
  yardRect(ctx, 42, 40, 6, 2, "#ffce80");

  yardPlate(ctx, 21, 29, 22, 20, 3, ink);
  yardRect(ctx, 23, 32, 18, 14, "#167a9b");
  yardRect(ctx, 24, 33, 5, 11, cue);
  yardRect(ctx, 35, 33, 5, 11, cue);
  yardRect(ctx, 29, 35, 6, 9, "#25536b");
  yardRect(ctx, 23, 43, 18, 4, "#283345");
  yardRect(ctx, 29, 43, 6, 4, "#efb253");
  yardRect(ctx, 31, 44, 2, 2, "#6d492f");

  yardPoly(ctx, [20, 29, 28, 31, 24, 39, 15, 36], "#a74038");
  yardPoly(ctx, [20, 29, 27, 31, 22, 35, 16, 34], "#ff7655");
  yardPlate(ctx, 21, 28, 22, 8, 3, "#bd4d39");
  yardRect(ctx, 24, 30, 16, 3, "#ff8960");

  yardRect(ctx, 44, 13, 3, 11, ink);
  yardRect(ctx, 44, 12, 3, 4, "#f7c769");

  yardPlate(ctx, 15, 13, 34, 21, 6, ink);
  yardPlate(ctx, 17, 14, 30, 18, 5, "#226482");
  yardPlate(ctx, 18, 16, 28, 16, 4, "#e69b63");
  yardRect(ctx, 21, 25, 22, 5, "#f3bc83");

  yardPlate(ctx, 18, 19, 28, 10, 3, "#15293e");
  yardRect(ctx, 21, 21, 22, 5, "#24435a");
  yardRect(ctx, 24, 21, 3, 5, "#e9faff");
  yardRect(ctx, 37, 21, 3, 5, "#e9faff");
  yardRect(ctx, 21, 20, 20, 1, "#4f829b");
  yardRect(ctx, 30, 29, 5, 1, "#784732");

  yardPlate(ctx, 13, 19, 6, 11, 2, ink);
  yardPlate(ctx, 45, 19, 6, 11, 2, ink);
  yardRect(ctx, 14, 21, 4, 7, "#3098b2");
  yardRect(ctx, 46, 21, 4, 7, "#3098b2");

  yardPlate(ctx, 15, 9, 34, 13, 5, ink);
  yardPlate(ctx, 17, 8, 30, 12, 5, "#1d889f");
  yardPlate(ctx, 19, 8, 26, 10, 4, cue);
  yardRect(ctx, 23, 8, 17, 2, "#ccf9ff");
  yardRect(ctx, 29, 8, 6, 10, "#36b1ce");
  yardRect(ctx, 30, 8, 3, 9, "#92f3ff");
  yardPlate(ctx, 14, 15, 36, 6, 2, ink);
  yardRect(ctx, 16, 16, 32, 3, cue);
  yardRect(ctx, 19, 19, 26, 1, "#2c96b4");

  yardPlate(ctx, 27, 11, 10, 8, 2, "#19374b");
  yardRect(ctx, 29, 12, 6, 5, "#fff3b4");
  yardRect(ctx, 30, 12, 4, 2, "#fffbe4");
}

function yardOverlay(ctx, t, lights) {
  if (t === "a" || t === "b") {
    const on = (lights & (t === "a" ? 1 : 2)) !== 0;
    const cue = on ? "#D8FF67" : "#8777FF";
    yardRect(ctx, 5, 21, 5, 22, cue);
    yardRect(ctx, 54, 21, 5, 22, cue);
    yardPlate(ctx, 2, 2, 13, 13, 2, "#091421");
    yardRect(ctx, 4, 4, 9, 9, cue);
    const ink = "#172039";
    if (t === "a") {
      yardRect(ctx, 7, 5, 3, 1, ink);
      yardRect(ctx, 6, 6, 1, 6, ink);
      yardRect(ctx, 10, 6, 1, 6, ink);
      yardRect(ctx, 7, 8, 3, 1, ink);
    } else {
      yardRect(ctx, 6, 5, 1, 7, ink);
      yardRect(ctx, 7, 5, 3, 1, ink);
      yardRect(ctx, 7, 8, 3, 1, ink);
      yardRect(ctx, 7, 11, 3, 1, ink);
      yardRect(ctx, 10, 6, 1, 2, ink);
      yardRect(ctx, 10, 9, 1, 2, ink);
    }
  } else if (t === "G") {
    const cue = yardOpen(lights) ? "#38F2A6" : "#FF465D";
    yardRect(ctx, 4, 12, 6, 15, cue);
    yardRect(ctx, 54, 12, 6, 15, cue);
    yardRect(ctx, 4, 37, 6, 15, cue);
    yardRect(ctx, 54, 37, 6, 15, cue);
    yardRect(ctx, 18, 59, 28, 3, cue);
  } else if (t === "D") {
    const cue = "#E769FF";
    yardRect(ctx, 4, 4, 4, 15, cue);
    yardRect(ctx, 56, 4, 4, 15, cue);
    yardRect(ctx, 4, 45, 4, 15, cue);
    yardRect(ctx, 56, 45, 4, 15, cue);
    yardRect(ctx, 4, 56, 15, 4, cue);
    yardRect(ctx, 45, 56, 15, 4, cue);
  }
}

function draw(ctx, rows, s) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.shadowColor = "rgba(0,0,0,0)";
  ctx.filter = "none";

  yardRect(ctx, 0, 0, 576, 448, "#091321");

  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 9; x++) {
      const id = y * 9 + x;
      const t = rows[y][x];
      ctx.save();
      ctx.translate(x * 64, y * 64);

      if (t === "#") {
        yardWall(ctx, rows, x, y);
      } else {
        yardFloor(ctx, x, y);

        if (y > 0 && rows[y - 1][x] === "#") {
          yardRect(ctx, 0, 0, 64, 5, "#101c2d");
          yardRect(ctx, 3, 5, 58, 2, "#152336");
        }
        if (x > 0 && rows[y][x - 1] === "#") {
          yardRect(ctx, 0, 0, 3, 64, "#101d2e");
        }

        if (t === "a" || t === "b") {
          yardButton(ctx, t, (s.lights & (t === "a" ? 1 : 2)) !== 0);
        } else if (t === "D") {
          yardBay(ctx, s.c === id);
        } else if (t === "G") {
          yardGate(ctx, yardOpen(s.lights));
        }

        if (s.c === id) yardCargo(ctx, t === "D");
        if (s.p === id) yardWorker(ctx);
        if (s.c === id || s.p === id) yardOverlay(ctx, t, s.lights);
      }

      ctx.restore();
    }
  }

  ctx.restore();
}
return {initial,move,draw};
})(),
(()=>{
function initial(rows) {
  let p = 0;
  let c = 0;
  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 9; x++) {
      if (rows[y][x] === "S") p = 9 * y + x;
      if (rows[y][x] === "C") c = 9 * y + x;
    }
  }
  return {p, c, lights: 0, badge: false};
}

function migrate(rows, old) {
  return {p: old.p, c: old.c, lights: old.lights, badge: false};
}

function yardTile(rows, id) {
  if (id < 0 || id >= 63) return "#";
  return rows[Math.floor(id / 9)][id % 9];
}

function yardOpen(lights) {
  return lights === 1 || lights === 2;
}

function yardPassable(rows, id, lights) {
  const t = yardTile(rows, id);
  return t !== "#" && (t !== "G" || yardOpen(lights));
}

function move(rows, s, d) {
  let p = s.p;
  let c = s.c;
  let lights = s.lights;
  let badge = s.badge;

  if (yardTile(rows, c) === "D") return {p, c, lights, badge};

  let step = 0;
  if (d === "U") step = -9;
  else if (d === "R") step = 1;
  else if (d === "D") step = 9;
  else if (d === "L") step = -1;
  else return {p, c, lights, badge};

  const next = p + step;
  if (!yardPassable(rows, next, lights)) return {p, c, lights, badge};

  if (next === c) {
    const beyond = c + step;
    if (!yardPassable(rows, beyond, lights)) return {p, c, lights, badge};
    if (yardTile(rows, beyond) === "D" && !badge) {
      return {p, c, lights, badge};
    }
    c = beyond;
  }

  p = next;
  const tile = yardTile(rows, p);
  if (tile === "a") lights ^= 1;
  else if (tile === "b") lights ^= 2;
  else if (tile === "q") badge = true;

  return {p, c, lights, badge};
}

function yardStateId(p, c, lights) {
  return (lights * 63 + c) * 63 + p;
}

function choose(rows, slots) {
  const board = rows.join("");
  const start = initial(rows);
  const root = yardStateId(start.p, start.c, 0);
  const count = 63 * 63 * 4;
  const directions = [-9, 1, 9, -1];

  const distance = new Int32Array(count);
  const remaining = new Int32Array(count);
  const first = new Int32Array(count);
  const source = new Int32Array(count * 4);
  const link = new Int32Array(count * 4);
  const reachable = new Int32Array(count);
  const queue = new Int32Array(count);

  distance.fill(-1);
  remaining.fill(-1);
  first.fill(-1);

  let size = 1;
  let edges = 0;
  let goals = 0;
  reachable[0] = root;
  distance[root] = 0;

  // Build the reachable Release 1 graph and its reverse adjacency lists.
  for (let head = 0; head < size; head++) {
    const u = reachable[head];
    const p = u % 63;
    const pack = (u - p) / 63;
    const c = pack % 63;
    const lights = (pack - c) / 63;

    if (board[c] === "D") {
      remaining[u] = 0;
      queue[goals++] = u;
      continue;
    }

    const open = yardOpen(lights);

    for (let k = 0; k < 4; k++) {
      const step = directions[k];
      const np = p + step;
      const tile = board[np];
      if (tile === "#" || (tile === "G" && !open)) continue;

      let nc = c;
      if (np === c) {
        nc += step;
        const beyond = board[nc];
        if (beyond === "#" || (beyond === "G" && !open)) continue;
      }

      const nl = lights ^ (tile === "a" ? 1 : tile === "b" ? 2 : 0);
      const v = yardStateId(np, nc, nl);

      source[edges] = u;
      link[edges] = first[v];
      first[v] = edges++;

      if (distance[v] === -1) {
        distance[v] = distance[u] + 1;
        reachable[size++] = v;
      }
    }
  }

  // Exact distance to delivery after the badge has been collected.
  let tail = goals;
  for (let head = 0; head < tail; head++) {
    const v = queue[head];
    for (let e = first[v]; e !== -1; e = link[e]) {
      const u = source[e];
      if (remaining[u] !== -1) continue;
      remaining[u] = remaining[v] + 1;
      queue[tail++] = u;
    }
  }

  const original = remaining[root];
  const seen = new Int32Array(count);
  const eligible = new Int32Array(count);
  let eligibleCount = 0;

  for (let i = 0; i < size; i++) {
    const u = reachable[i];
    if (u !== root && remaining[u] > 0) {
      eligible[eligibleCount++] = u;
    }
  }

  let bestSlot = slots[0];
  let bestLength = -1;

  for (let i = 0; i < slots.length; i++) {
    const q = slots[i];
    const mark = i + 1;
    let shortest = Infinity;
    let end = 0;

    // Seed predecessors of successful, nonterminal entries onto q.
    // A save already standing on q must leave and enter it again.
    for (let j = 0; j < size; j++) {
      const v = reachable[j];
      if (v % 63 !== q || remaining[v] <= 0) continue;

      for (let e = first[v]; e !== -1; e = link[e]) {
        const u = source[e];
        const length = distance[u] + 1 + remaining[v];
        if (length < shortest) shortest = length;
        if (seen[u] !== mark) {
          seen[u] = mark;
          queue[end++] = u;
        }
      }
    }

    if (shortest === Infinity || shortest < original + 4) continue;

    // Reverse search through legal pre-badge moves. Terminal positions
    // cannot occur here because every seed and predecessor is nonterminal.
    for (let head = 0; head < end; head++) {
      const v = queue[head];
      for (let e = first[v]; e !== -1; e = link[e]) {
        const u = source[e];
        if (seen[u] === mark) continue;
        seen[u] = mark;
        queue[end++] = u;
      }
    }

    let safe = seen[root] === mark;
    for (let j = 0; safe && j < eligibleCount; j++) {
      if (seen[eligible[j]] !== mark) safe = false;
    }

    if (safe && shortest > bestLength) {
      bestLength = shortest;
      bestSlot = q;
    }
  }

  return bestSlot;
}

function yardRect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function yardPoly(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) {
    ctx.lineTo(points[i], points[i + 1]);
  }
  ctx.closePath();
  ctx.fill();
}

function yardPlate(ctx, x, y, w, h, cut, color) {
  yardPoly(ctx, [
    x + cut, y, x + w - cut, y,
    x + w, y + cut, x + w, y + h - cut,
    x + w - cut, y + h, x + cut, y + h,
    x, y + h - cut, x, y + cut
  ], color);
}

function yardBolt(ctx, x, y) {
  yardRect(ctx, x, y, 4, 4, "#101b2b");
  yardRect(ctx, x + 1, y, 2, 2, "#8298a9");
  yardRect(ctx, x + 1, y + 2, 2, 1, "#374a60");
}

function yardFloor(ctx, x, y) {
  const n = (x * 13 + y * 7 + x * y * 3) % 11;
  const face = ["#1b2b3e", "#1c2e42", "#1a2a3d", "#1d3044"][n % 4];

  yardRect(ctx, 0, 0, 64, 64, "#0b1524");
  yardPlate(ctx, 1, 1, 62, 62, 4, "#101e30");
  yardPlate(ctx, 2, 2, 60, 59, 4, "#344b60");
  yardPlate(ctx, 2, 4, 60, 57, 4, face);
  yardRect(ctx, 6, 59, 52, 2, "#142235");
  yardRect(ctx, 60, 8, 2, 47, "#15263a");

  yardRect(ctx, 8, 8, 16, 1, "#293e52");
  yardRect(ctx, 8, 9, 1, 10, "#293e52");
  yardRect(ctx, 40, 55, 16, 1, "#122135");
  yardRect(ctx, 55, 46, 1, 9, "#122135");

  for (let k = 0; k < 3; k++) {
    const sx = 9 + ((n * 9 + k * 17) % 40);
    const sy = 12 + ((n * 13 + k * 11) % 38);
    yardRect(ctx, sx, sy, 3 + (n + k) % 5, 1, "#24384c");
  }

  yardRect(ctx, 5, 5, 3, 3, "#101e2f");
  yardRect(ctx, 5, 5, 2, 1, "#577084");
  yardRect(ctx, 56, 56, 3, 3, "#101e2f");
  yardRect(ctx, 56, 56, 2, 1, "#577084");

  if (n === 0 || n === 5) {
    yardPlate(ctx, 12, 44, 22, 10, 2, "#101e30");
    for (let i = 0; i < 5; i++) {
      yardRect(ctx, 15 + i * 4, 46, 2, 5, "#304459");
      yardRect(ctx, 15 + i * 4, 46, 2, 2, "#0d1829");
    }
  } else if (n === 3) {
    yardRect(ctx, 43, 10, 10, 2, "#3a4d5c");
    yardRect(ctx, 43, 14, 6, 2, "#304356");
  }
}

function yardWall(ctx, rows, x, y) {
  const top = y > 0 && rows[y - 1][x] === "#";
  const bottom = y < 6 && rows[y + 1][x] === "#";
  const left = x > 0 && rows[y][x - 1] === "#";
  const right = x < 8 && rows[y][x + 1] === "#";
  const variant = (x * 5 + y * 3) % 7;

  yardRect(ctx, 0, 0, 64, 64, "#0a1423");
  yardRect(ctx, 0, 0, 64, 60, "#23354b");
  yardRect(ctx, 0, 48, 64, 12, "#17263a");
  yardRect(ctx, 0, 59, 64, 3, "#0e1a2b");

  if (left) yardRect(ctx, 0, 4, 5, 48, "#35485f");
  if (right) yardRect(ctx, 59, 4, 5, 48, "#35485f");

  yardPlate(ctx, 1, 1, 62, 51, 5, "#101d30");
  yardPlate(ctx, 2, 2, 60, 47, 5, "#758ba3");
  yardPlate(ctx, 2, 5, 60, 45, 5, "#4C607C");
  yardRect(ctx, 7, 46, 50, 3, "#354a65");
  yardRect(ctx, 4, 10, 2, 31, "#647a94");
  yardRect(ctx, 58, 10, 2, 31, "#354b65");

  yardPlate(ctx, 9, 10, 46, 31, 4, "#293d55");
  yardPlate(ctx, 10, 11, 44, 28, 3, "#405670");
  yardRect(ctx, 14, 12, 35, 2, "#59708a");

  if (variant === 1 || variant === 4) {
    yardPlate(ctx, 15, 16, 34, 20, 2, "#17283d");
    for (let i = 0; i < 4; i++) {
      yardRect(ctx, 18, 18 + i * 4, 28, 2, "#506984");
      yardRect(ctx, 18, 20 + i * 4, 28, 1, "#0e1c30");
    }
    yardRect(ctx, 17, 18, 2, 15, "#344b63");
    yardRect(ctx, 45, 18, 2, 15, "#344b63");
  } else if (variant === 2) {
    yardPlate(ctx, 15, 16, 34, 19, 3, "#263b53");
    yardRect(ctx, 18, 19, 13, 13, "#344c67");
    yardRect(ctx, 20, 21, 9, 2, "#8ba0b1");
    yardRect(ctx, 20, 25, 6, 2, "#607b95");
    yardRect(ctx, 35, 20, 10, 6, "#14283b");
    yardRect(ctx, 37, 21, 6, 3, "#f5bd61");
    yardRect(ctx, 35, 29, 10, 2, "#536b85");
  } else {
    yardPoly(ctx, [13, 15, 18, 15, 36, 36, 31, 36], "#354b64");
    yardPoly(ctx, [27, 15, 32, 15, 50, 36, 45, 36], "#354b64");
    yardRect(ctx, 15, 34, 33, 2, "#536b84");
  }

  yardBolt(ctx, 6, 6);
  yardBolt(ctx, 54, 6);
  yardBolt(ctx, 6, 40);
  yardBolt(ctx, 54, 40);

  if (!bottom) {
    yardRect(ctx, 3, 51, 58, 7, "#293c54");
    yardRect(ctx, 5, 52, 54, 2, "#3b506a");
    for (let i = 0; i < 4; i++) {
      const a = 9 + i * 12;
      yardPoly(ctx, [a, 51, a + 5, 51, a + 2, 57, a - 3, 57], "#142337");
    }
    if ((x + y) % 3 === 0) {
      yardRect(ctx, 24, 51, 16, 6, "#102035");
      yardRect(ctx, 26, 52, 12, 3, "#ffca72");
      yardRect(ctx, 28, 52, 8, 1, "#fff0ba");
    }
  } else {
    yardRect(ctx, 5, 52, 54, 10, "#30445d");
    yardRect(ctx, 8, 53, 48, 3, "#3d536d");
    yardRect(ctx, 4, 61, 56, 2, "#17263a");
  }

  if (!top) yardRect(ctx, 7, 1, 50, 2, "#90a5b8");
  if (!left) yardRect(ctx, 0, 6, 2, 46, "#0d1829");
  if (!right) yardRect(ctx, 62, 6, 2, 46, "#0d1829");
}

function yardButton(ctx, letter, on) {
  const cue = on ? "#D8FF67" : "#8777FF";
  const base = on ? "#34492b" : "#29284e";
  const rim = on ? "#8ab348" : "#554da1";

  yardPlate(ctx, 4, 9, 56, 50, 8, "#091524");
  yardPlate(ctx, 6, 10, 52, 46, 7, rim);
  yardPlate(ctx, 8, 12, 48, 42, 6, base);
  yardPlate(ctx, 13, 17, 38, 32, 6, "#101c2e");
  yardPlate(ctx, 15, on ? 21 : 18, 34, on ? 25 : 27, 5, rim);
  yardPlate(ctx, 17, on ? 22 : 19, 30, 22, 4, cue);
  yardPlate(ctx, 20, on ? 25 : 22, 24, 16, 3, base);

  yardRect(ctx, 5, 21, 5, 22, cue);
  yardRect(ctx, 54, 21, 5, 22, cue);
  yardPlate(ctx, 18, 2, 28, 14, 3, "#091421");
  yardRect(ctx, 21, 4, 22, 10, cue);

  if (letter === "a") {
    yardRect(ctx, 29, 5, 6, 2, "#172039");
    yardRect(ctx, 27, 7, 2, 6, "#172039");
    yardRect(ctx, 35, 7, 2, 6, "#172039");
    yardRect(ctx, 29, 9, 6, 2, "#172039");
  } else {
    yardRect(ctx, 27, 5, 2, 8, "#172039");
    yardRect(ctx, 29, 5, 6, 1, "#172039");
    yardRect(ctx, 29, 8, 6, 2, "#172039");
    yardRect(ctx, 29, 12, 6, 1, "#172039");
    yardRect(ctx, 35, 6, 2, 2, "#172039");
    yardRect(ctx, 35, 10, 2, 2, "#172039");
  }

  if (on) {
    yardPoly(ctx, [24, 30, 27, 27, 31, 31, 38, 24, 41, 27, 31, 37], "#263718");
    yardRect(ctx, 23, 58, 18, 3, cue);
  } else {
    yardRect(ctx, 26, 27, 12, 9, "#1c2340");
    yardRect(ctx, 28, 29, 8, 5, cue);
    yardRect(ctx, 22, 58, 7, 3, cue);
    yardRect(ctx, 35, 58, 7, 3, cue);
  }
}

function yardBay(ctx, delivered) {
  const cue = "#E769FF";
  yardPlate(ctx, 3, 3, 58, 58, 7, "#391f49");
  yardPlate(ctx, 6, 6, 52, 52, 6, "#251d39");

  for (let i = 0; i < 4; i++) {
    const x = i % 2 === 0 ? 4 : 56;
    const y = i < 2 ? 4 : 45;
    yardRect(ctx, x, y, 4, 15, cue);
    yardRect(ctx, i % 2 === 0 ? 4 : 45, i < 2 ? 4 : 56, 15, 4, cue);
  }

  yardRect(ctx, 24, 4, 16, 3, cue);
  yardRect(ctx, 24, 57, 16, 3, cue);
  yardRect(ctx, 4, 25, 3, 14, "#a349bf");
  yardRect(ctx, 57, 25, 3, 14, "#a349bf");

  yardPoly(ctx, [32, 12, 51, 31, 32, 50, 13, 31], "#703780");
  yardPoly(ctx, [32, 16, 47, 31, 32, 46, 17, 31], "#321f46");
  yardPoly(ctx, [29, 21, 35, 21, 35, 31, 41, 31, 32, 40, 23, 31, 29, 31], cue);

  if (delivered) {
    yardRect(ctx, 21, 2, 22, 9, "#351c46");
    yardPoly(ctx, [25, 6, 28, 4, 31, 7, 37, 2, 40, 4, 31, 11], cue);
  }
}

function yardGate(ctx, open) {
  const cue = open ? "#38F2A6" : "#FF465D";
  const dark = open ? "#16463e" : "#502336";
  const middle = open ? "#22765e" : "#953449";

  yardRect(ctx, 8, 5, 48, 54, "#101d2c");
  yardRect(ctx, 11, 7, 42, 50, open ? "#193b3a" : "#302031");

  for (let k = 0; k < 2; k++) {
    const x = k === 0 ? 2 : 52;
    yardPlate(ctx, x, 2, 10, 60, 2, "#08131f");
    yardRect(ctx, x + 1, 5, 8, 53, "#536b83");
    yardRect(ctx, x + 2, 8, 6, 46, "#1c3045");
    yardRect(ctx, x + 2, 12, 6, 15, cue);
    yardRect(ctx, x + 2, 37, 6, 15, cue);
    yardRect(ctx, x + 1, 29, 8, 6, middle);
    yardRect(ctx, x + 3, 30, 4, 3, "#b3c4d2");
  }

  if (open) {
    for (let i = 0; i < 3; i++) {
      const y = 17 + i * 12;
      yardPoly(ctx, [20, y + 6, 32, y, 44, y + 6, 44, y + 10, 32, y + 4, 20, y + 10], middle);
    }
    yardPoly(ctx, [20, 35, 32, 28, 44, 35, 44, 40, 32, 33, 20, 40], cue);
    yardRect(ctx, 12, 55, 40, 3, middle);
  } else {
    for (let i = 0; i < 3; i++) {
      const y = 15 + i * 13;
      yardRect(ctx, 10, y + 2, 44, 10, "#0b1524");
      yardRect(ctx, 10, y, 44, 9, middle);
      yardRect(ctx, 10, y, 44, 2, cue);
      for (let j = 0; j < 4; j++) {
        const x = 15 + j * 10;
        yardPoly(ctx, [x, y + 2, x + 5, y + 2, x + 1, y + 9, x - 4, y + 9], dark);
      }
    }
    yardPlate(ctx, 22, 23, 20, 19, 3, "#0d1827");
    yardRect(ctx, 26, 25, 12, 10, cue);
    yardRect(ctx, 29, 27, 6, 7, dark);
    yardRect(ctx, 25, 31, 14, 8, cue);
    yardRect(ctx, 31, 33, 2, 4, dark);
  }

  yardPlate(ctx, 18, 2, 28, 11, 3, "#091523");
  yardRect(ctx, 21, 4, 22, 7, cue);
  if (open) {
    yardPoly(ctx, [26, 7, 28, 5, 31, 8, 36, 4, 39, 6, 31, 11], dark);
  } else {
    yardRect(ctx, 26, 6, 12, 3, dark);
  }
  yardRect(ctx, 18, 59, 28, 3, cue);
}

function yardStamp(ctx) {
  const cue = "#FFF2A6";
  const ink = "#352b25";

  yardPlate(ctx, 4, 5, 56, 55, 9, "#111b28");
  yardPlate(ctx, 6, 6, 52, 51, 8, "#79613a");
  yardPlate(ctx, 8, 8, 48, 47, 7, "#393328");
  yardPlate(ctx, 11, 11, 42, 41, 6, "#272729");

  for (let i = 0; i < 3; i++) {
    yardRect(ctx, 5, 17 + i * 11, 5, 7, cue);
    yardRect(ctx, 54, 17 + i * 11, 5, 7, cue);
  }

  yardRect(ctx, 19, 5, 26, 4, cue);
  yardRect(ctx, 19, 55, 26, 4, cue);

  yardPlate(ctx, 15, 15, 34, 35, 4, "#141c24");
  yardPlate(ctx, 16, 14, 32, 33, 3, "#c19650");
  yardPlate(ctx, 18, 15, 28, 29, 2, cue);
  yardRect(ctx, 20, 18, 24, 23, "#8e6739");
  yardRect(ctx, 21, 19, 22, 21, cue);

  yardPlate(ctx, 26, 20, 12, 9, 3, ink);
  yardRect(ctx, 29, 27, 6, 5, ink);
  yardPlate(ctx, 23, 30, 18, 6, 2, ink);
  yardRect(ctx, 24, 37, 16, 2, "#b36a3d");
  yardRect(ctx, 29, 22, 6, 2, "#b48a4c");

  yardRect(ctx, 14, 13, 3, 4, "#ffe18a");
  yardRect(ctx, 13, 14, 5, 2, "#ffe18a");
  yardRect(ctx, 47, 42, 3, 5, "#ffe18a");
  yardRect(ctx, 46, 43, 5, 2, "#ffe18a");
}

function yardCargo(ctx, delivered) {
  const cue = "#FFA63C";

  yardPlate(ctx, 10, 18, 44, 39, 5, "#0a1421");
  yardPlate(ctx, 11, 13, 42, 41, 4, "#170f19");
  yardPlate(ctx, 13, 15, 38, 37, 3, "#754126");
  yardRect(ctx, 16, 43, 32, 8, "#9c5425");
  yardRect(ctx, 17, 46, 30, 2, "#63351f");

  yardPlate(ctx, 12, 12, 40, 35, 4, "#ffc56b");
  yardPlate(ctx, 13, 14, 38, 32, 3, cue);
  yardRect(ctx, 16, 17, 32, 26, "#844822");
  yardRect(ctx, 18, 19, 28, 22, "#c46b27");

  for (let i = 0; i < 3; i++) {
    const y = 20 + i * 7;
    yardRect(ctx, 19, y, 26, 5, "#df8029");
    yardRect(ctx, 20, y, 24, 1, "#f4a14b");
    yardRect(ctx, 23 + i * 4, y + 3, 7, 1, "#ad5c24");
  }

  yardPoly(ctx, [17, 18, 22, 18, 47, 38, 47, 42, 42, 42, 17, 22], "#8e4a21");
  yardPoly(ctx, [17, 18, 22, 18, 47, 38, 47, 41, 43, 41, 17, 21], cue);
  yardPoly(ctx, [42, 18, 47, 18, 47, 22, 22, 42, 17, 42, 17, 38], "#874320");
  yardPoly(ctx, [42, 17, 47, 17, 47, 20, 22, 40, 17, 40, 17, 37], "#ffb959");

  yardRect(ctx, 13, 17, 4, 25, cue);
  yardRect(ctx, 47, 17, 4, 25, cue);
  yardRect(ctx, 17, 13, 30, 4, cue);
  yardRect(ctx, 17, 42, 30, 4, cue);
  yardRect(ctx, 18, 13, 28, 1, "#ffe0a0");

  for (let i = 0; i < 4; i++) {
    const x = i % 2 === 0 ? 13 : 44;
    const y = i < 2 ? 13 : 39;
    yardPlate(ctx, x, y, 7, 7, 1, "#47332c");
    yardRect(ctx, x + 1, y + 1, 5, 4, "#657787");
    yardRect(ctx, x + 2, y + 1, 3, 1, "#b9cad0");
    yardRect(ctx, x + 3, y + 3, 2, 2, "#243341");
  }

  yardPlate(ctx, 24, 23, 16, 13, 2, "#513521");
  yardRect(ctx, 25, 24, 14, 10, "#ffe5ac");
  yardPoly(ctx, [28, 29, 32, 25, 36, 29, 34, 29, 34, 32, 30, 32, 30, 29], "#7a4225");
  yardRect(ctx, 27, 33, 10, 1, "#99562b");

  yardRect(ctx, 16, 47, 5, 5, "#493328");
  yardRect(ctx, 43, 47, 5, 5, "#493328");
  yardRect(ctx, 23, 48, 18, 2, cue);

  if (delivered) {
    yardPlate(ctx, 24, 23, 16, 13, 2, "#222c35");
    yardPoly(ctx, [26, 29, 29, 26, 32, 29, 37, 24, 39, 27, 32, 34], "#f7d8ff");
  }
}

function yardWorker(ctx) {
  const cue = "#70E7FF";
  const ink = "#081321";

  yardPlate(ctx, 13, 44, 39, 13, 5, "#0c1826");
  yardPlate(ctx, 16, 48, 32, 9, 4, "#091421");

  yardPlate(ctx, 19, 40, 12, 15, 3, ink);
  yardPlate(ctx, 34, 40, 12, 15, 3, ink);
  yardRect(ctx, 21, 43, 8, 7, "#355573");
  yardRect(ctx, 36, 43, 8, 7, "#355573");
  yardRect(ctx, 20, 50, 10, 4, "#20334a");
  yardRect(ctx, 35, 50, 10, 4, "#20334a");
  yardRect(ctx, 21, 50, 7, 1, "#88a4b6");
  yardRect(ctx, 36, 50, 7, 1, "#88a4b6");

  yardPlate(ctx, 14, 29, 36, 19, 5, ink);
  yardPlate(ctx, 15, 31, 9, 15, 3, "#197a9d");
  yardPlate(ctx, 40, 31, 9, 15, 3, "#197a9d");
  yardRect(ctx, 16, 33, 6, 6, cue);
  yardRect(ctx, 42, 33, 6, 6, cue);
  yardRect(ctx, 15, 40, 8, 6, "#d8883c");
  yardRect(ctx, 41, 40, 8, 6, "#d8883c");
  yardRect(ctx, 16, 40, 6, 2, "#ffce80");
  yardRect(ctx, 42, 40, 6, 2, "#ffce80");

  yardPlate(ctx, 21, 29, 22, 20, 3, ink);
  yardRect(ctx, 23, 32, 18, 14, "#167a9b");
  yardRect(ctx, 24, 33, 5, 11, cue);
  yardRect(ctx, 35, 33, 5, 11, cue);
  yardRect(ctx, 29, 35, 6, 9, "#25536b");
  yardRect(ctx, 23, 43, 18, 4, "#283345");
  yardRect(ctx, 29, 43, 6, 4, "#efb253");
  yardRect(ctx, 31, 44, 2, 2, "#6d492f");

  yardPoly(ctx, [20, 29, 28, 31, 24, 39, 15, 36], "#a74038");
  yardPoly(ctx, [20, 29, 27, 31, 22, 35, 16, 34], "#ff7655");
  yardPlate(ctx, 21, 28, 22, 8, 3, "#bd4d39");
  yardRect(ctx, 24, 30, 16, 3, "#ff8960");

  yardRect(ctx, 44, 13, 3, 11, ink);
  yardRect(ctx, 44, 12, 3, 4, "#f7c769");

  yardPlate(ctx, 15, 13, 34, 21, 6, ink);
  yardPlate(ctx, 17, 14, 30, 18, 5, "#226482");
  yardPlate(ctx, 18, 16, 28, 16, 4, "#e69b63");
  yardRect(ctx, 21, 25, 22, 5, "#f3bc83");

  yardPlate(ctx, 18, 19, 28, 10, 3, "#15293e");
  yardRect(ctx, 21, 21, 22, 5, "#24435a");
  yardRect(ctx, 24, 21, 3, 5, "#e9faff");
  yardRect(ctx, 37, 21, 3, 5, "#e9faff");
  yardRect(ctx, 21, 20, 20, 1, "#4f829b");
  yardRect(ctx, 30, 29, 5, 1, "#784732");

  yardPlate(ctx, 13, 19, 6, 11, 2, ink);
  yardPlate(ctx, 45, 19, 6, 11, 2, ink);
  yardRect(ctx, 14, 21, 4, 7, "#3098b2");
  yardRect(ctx, 46, 21, 4, 7, "#3098b2");

  yardPlate(ctx, 15, 9, 34, 13, 5, ink);
  yardPlate(ctx, 17, 8, 30, 12, 5, "#1d889f");
  yardPlate(ctx, 19, 8, 26, 10, 4, cue);
  yardRect(ctx, 23, 8, 17, 2, "#ccf9ff");
  yardRect(ctx, 29, 8, 6, 10, "#36b1ce");
  yardRect(ctx, 30, 8, 3, 9, "#92f3ff");
  yardPlate(ctx, 14, 15, 36, 6, 2, ink);
  yardRect(ctx, 16, 16, 32, 3, cue);
  yardRect(ctx, 19, 19, 26, 1, "#2c96b4");

  yardPlate(ctx, 27, 11, 10, 8, 2, "#19374b");
  yardRect(ctx, 29, 12, 6, 5, "#fff3b4");
  yardRect(ctx, 30, 12, 4, 2, "#fffbe4");
}

function yardOverlay(ctx, t, lights, badge) {
  if (t === "a" || t === "b") {
    const on = (lights & (t === "a" ? 1 : 2)) !== 0;
    const cue = on ? "#D8FF67" : "#8777FF";
    yardRect(ctx, 5, 21, 5, 22, cue);
    yardRect(ctx, 54, 21, 5, 22, cue);
    yardPlate(ctx, 2, 2, 13, 13, 2, "#091421");
    yardRect(ctx, 4, 4, 9, 9, cue);
    const ink = "#172039";
    if (t === "a") {
      yardRect(ctx, 7, 5, 3, 1, ink);
      yardRect(ctx, 6, 6, 1, 6, ink);
      yardRect(ctx, 10, 6, 1, 6, ink);
      yardRect(ctx, 7, 8, 3, 1, ink);
    } else {
      yardRect(ctx, 6, 5, 1, 7, ink);
      yardRect(ctx, 7, 5, 3, 1, ink);
      yardRect(ctx, 7, 8, 3, 1, ink);
      yardRect(ctx, 7, 11, 3, 1, ink);
      yardRect(ctx, 10, 6, 1, 2, ink);
      yardRect(ctx, 10, 9, 1, 2, ink);
    }
  } else if (t === "G") {
    const cue = yardOpen(lights) ? "#38F2A6" : "#FF465D";
    yardRect(ctx, 4, 12, 6, 15, cue);
    yardRect(ctx, 54, 12, 6, 15, cue);
    yardRect(ctx, 4, 37, 6, 15, cue);
    yardRect(ctx, 54, 37, 6, 15, cue);
    yardRect(ctx, 18, 59, 28, 3, cue);
  } else if (t === "D") {
    const cue = "#E769FF";
    yardRect(ctx, 4, 4, 4, 15, cue);
    yardRect(ctx, 56, 4, 4, 15, cue);
    yardRect(ctx, 4, 45, 4, 15, cue);
    yardRect(ctx, 56, 45, 4, 15, cue);
    yardRect(ctx, 4, 56, 15, 4, cue);
    yardRect(ctx, 45, 56, 15, 4, cue);
  } else if (t === "q" && !badge) {
    const cue = "#FFF2A6";
    for (let i = 0; i < 3; i++) {
      yardRect(ctx, 5, 17 + i * 11, 5, 7, cue);
      yardRect(ctx, 54, 17 + i * 11, 5, 7, cue);
    }
    yardRect(ctx, 19, 57, 26, 3, cue);
    yardPlate(ctx, 2, 2, 15, 14, 2, "#171d26");
    yardRect(ctx, 4, 4, 11, 10, cue);
    yardRect(ctx, 8, 5, 3, 4, "#493320");
    yardRect(ctx, 6, 8, 7, 3, "#493320");
    yardRect(ctx, 6, 12, 7, 1, "#8e6739");
  }
}

function draw(ctx, rows, s) {
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  ctx.shadowColor = "rgba(0,0,0,0)";
  ctx.filter = "none";

  yardRect(ctx, 0, 0, 576, 448, "#091321");

  for (let y = 0; y < 7; y++) {
    for (let x = 0; x < 9; x++) {
      const id = y * 9 + x;
      const t = rows[y][x];
      ctx.save();
      ctx.translate(x * 64, y * 64);

      if (t === "#") {
        yardWall(ctx, rows, x, y);
      } else {
        yardFloor(ctx, x, y);

        if (y > 0 && rows[y - 1][x] === "#") {
          yardRect(ctx, 0, 0, 64, 5, "#101c2d");
          yardRect(ctx, 3, 5, 58, 2, "#152336");
        }
        if (x > 0 && rows[y][x - 1] === "#") {
          yardRect(ctx, 0, 0, 3, 64, "#101d2e");
        }

        if (t === "a" || t === "b") {
          yardButton(ctx, t, (s.lights & (t === "a" ? 1 : 2)) !== 0);
        } else if (t === "D") {
          yardBay(ctx, s.c === id);
        } else if (t === "G") {
          yardGate(ctx, yardOpen(s.lights));
        } else if (t === "q" && !s.badge) {
          yardStamp(ctx);
        }

        if (s.c === id) yardCargo(ctx, t === "D");
        if (s.p === id) yardWorker(ctx);
        if (s.c === id || s.p === id) {
          yardOverlay(ctx, t, s.lights, s.badge);
        }
      }

      ctx.restore();
    }
  }

  ctx.restore();
}
return {initial,move,draw,migrate,choose};
})()
]
const REPORT={"aggregate":[{"rev":1,"gameplay":5,"mapped":5,"both":5,"correct":38908,"transitions":38908,"migrations":0,"saves":0,"visuals":356,"frames":356},{"rev":2,"gameplay":5,"mapped":5,"both":5,"correct":77004,"transitions":77004,"migrations":4694,"saves":4694,"visuals":786,"frames":786}],"scores":[{"rev":1,"level":1,"chosen":null,"tested":null,"oldDistance":14,"distance":14,"loss":0,"start":true,"migrations":0,"saves":0,"choiceOK":true,"correct":10816,"transitions":10816,"visuals":78,"frames":78,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null},{"rev":1,"level":2,"chosen":null,"tested":null,"oldDistance":21,"distance":21,"loss":0,"start":true,"migrations":0,"saves":0,"choiceOK":true,"correct":3920,"transitions":3920,"visuals":57,"frames":57,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null},{"rev":1,"level":3,"chosen":null,"tested":null,"oldDistance":10,"distance":10,"loss":0,"start":true,"migrations":0,"saves":0,"choiceOK":true,"correct":7796,"transitions":7796,"visuals":62,"frames":62,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null},{"rev":1,"level":4,"chosen":null,"tested":null,"oldDistance":21,"distance":21,"loss":0,"start":true,"migrations":0,"saves":0,"choiceOK":true,"correct":6808,"transitions":6808,"visuals":85,"frames":85,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null},{"rev":1,"level":5,"chosen":null,"tested":null,"oldDistance":21,"distance":21,"loss":0,"start":true,"migrations":0,"saves":0,"choiceOK":true,"correct":9568,"transitions":9568,"visuals":74,"frames":74,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null},{"rev":2,"level":1,"chosen":10,"tested":10,"oldDistance":14,"distance":22,"loss":0,"start":true,"migrations":1419,"saves":1419,"choiceOK":true,"correct":21456,"transitions":21456,"visuals":172,"frames":172,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null},{"rev":2,"level":2,"chosen":32,"tested":32,"oldDistance":21,"distance":25,"loss":0,"start":true,"migrations":571,"saves":571,"choiceOK":true,"correct":7800,"transitions":7800,"visuals":95,"frames":95,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null},{"rev":2,"level":3,"chosen":10,"tested":10,"oldDistance":10,"distance":16,"loss":0,"start":true,"migrations":898,"saves":898,"choiceOK":true,"correct":15420,"transitions":15420,"visuals":177,"frames":177,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null},{"rev":2,"level":4,"chosen":25,"tested":25,"oldDistance":21,"distance":27,"loss":0,"start":true,"migrations":873,"saves":873,"choiceOK":true,"correct":13408,"transitions":13408,"visuals":171,"frames":171,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null},{"rev":2,"level":5,"chosen":16,"tested":16,"oldDistance":21,"distance":27,"loss":0,"start":true,"migrations":933,"saves":933,"choiceOK":true,"correct":18920,"transitions":18920,"visuals":171,"frames":171,"gameplay":true,"mapped":true,"pass":true,"firstTransition":null,"firstVisual":null}]}
