// Catalog of 500 rough shape / motion patterns for the people of Elebeater.
//   node people/make.js
// writes people/gif/001.gif .. 500.gif (the number is drawn in the top left corner)
// and people/patterns.js (the parameters of every pattern, used by people/index.html).
// The figures are drawn by the person rig of ../index.php itself, so a GIF shows what the game draws.
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const W = 96, H = 112;		// GIF size [px]
const GROUND = 100;		// y of the floor
const SIZE = 6;			// person_size of the figures
const STEP = 4;			// game frames per GIF frame (the game runs at about 100 frames / sec)
const SS = 3;			// supersampling for smooth lines

// ----------------------------------------------------------------
// patterns

const KIND = [
  { key: 'man',   ja: '男性',   count: 160, child: false, female: false, leg: 5.5,  torso: 4.25, head: 2.05, neck: 0.35, height: [12.8, 14.0] },
  { key: 'woman', ja: '女性',   count: 160, child: false, female: true,  leg: 5.6,  torso: 3.9,  head: 2.0,  neck: 0.35, height: [11.8, 13.2] },
  { key: 'boy',   ja: '男の子', count: 90,  child: true,  female: false, leg: 3.25, torso: 2.9,  head: 2.15, neck: 0.25, height: [7.8, 10.4] },
  { key: 'girl',  ja: '女の子', count: 90,  child: true,  female: true,  leg: 3.25, torso: 2.9,  head: 2.15, neck: 0.25, height: [7.8, 10.4] }
];

// pace: walking speed (1 = the original 0.5 px/frame), stride: foot travel on the ground / leg length,
// bounce: up-down of the body, swing: arm swing, elbow: bend [rad], lean: forward lean [rad],
// knee_lift: height of the steps, crouch: bent knees, run_min: forced running, arms: fixed arm pose
const ADULT_GAIT = [
  { key: 'standard', ja: '標準',         pace: [0.9, 1.1],   stride: [0.75, 0.85], bounce: [0.9, 1.1], swing: [0.7, 1.0],  elbow: [0.1, 0.25],  lean: [0.02, 0.05] },
  { key: 'stride',   ja: '大股の早足',   pace: [1.25, 1.5],  stride: [0.9, 1.0],   bounce: [0.9, 1.2], swing: [1.1, 1.4],  elbow: [0.15, 0.3],  lean: [0.08, 0.13] },
  { key: 'quick',    ja: '小股の早歩き', pace: [1.15, 1.4],  stride: [0.55, 0.65], bounce: [0.8, 1.0], swing: [0.7, 1.0],  elbow: [0.3, 0.6],   lean: [0.04, 0.08], cadence: 0.75 },
  { key: 'stroll',   ja: 'ゆっくり',     pace: [0.6, 0.75],  stride: [0.65, 0.75], bounce: [0.8, 1.0], swing: [0.4, 0.7],  elbow: [0.08, 0.2],  lean: [-0.01, 0.02] },
  { key: 'trudge',   ja: 'とぼとぼ',     pace: [0.55, 0.7],  stride: [0.5, 0.6],   bounce: [0.3, 0.5], swing: [0.15, 0.3], elbow: [0.03, 0.1],  lean: [0.03, 0.06], knee_lift: 0.5 },
  { key: 'bouncy',   ja: '弾む',         pace: [0.95, 1.2],  stride: [0.75, 0.9],  bounce: [1.9, 2.4], swing: [1.0, 1.3],  elbow: [0.15, 0.3],  lean: [0, 0.04] },
  { key: 'swagger',  ja: '胸を張る',     pace: [0.85, 1.05], stride: [0.85, 0.95], bounce: [1.0, 1.3], swing: [1.3, 1.7],  elbow: [0.4, 0.6],   lean: [-0.1, -0.05] },
  { key: 'march',    ja: '行進',         pace: [0.9, 1.1],   stride: [0.7, 0.8],   bounce: [0.8, 1.0], swing: [1.6, 2.0],  elbow: [0, 0.05],    lean: [-0.02, 0.02], knee_lift: 3 },
  { key: 'phone',    ja: 'スマホ歩き',   pace: [0.65, 0.8],  stride: [0.62, 0.72], bounce: [0.7, 0.9], swing: [0.4, 0.6],  elbow: [0.1, 0.2],   lean: [0, 0.03], phone: true },
  { key: 'pocket',   ja: 'ポケットに手', pace: [0.8, 1.0],   stride: [0.7, 0.8],   bounce: [0.8, 1.1], swing: [0.8, 1.0],  elbow: [0.1, 0.2],   lean: [-0.03, 0.02], arms: [-0.25, 0.6, -0.25, 0.6], nobag: true },
  { key: 'behind',   ja: '後ろ手',       pace: [0.6, 0.8],   stride: [0.65, 0.75], bounce: [0.7, 0.9], swing: [0.5, 0.7],  elbow: [0.1, 0.2],   lean: [0.03, 0.07], arms: [-0.5, 0.1, -0.5, 0.1], nobag: true },
  { key: 'jog',      ja: '小走り',       pace: [1.5, 1.8],   stride: [0.8, 0.9],   bounce: [1.0, 1.3], swing: [0.9, 1.2],  elbow: [0.2, 0.3],   lean: [0.05, 0.1], run_min: 0.6 },
  { key: 'sprint',   ja: 'ダッシュ',     pace: [2.4, 3.0],   stride: [0.92, 0.98], bounce: [1.0, 1.3], swing: [1.3, 1.6],  elbow: [0.2, 0.3],   lean: [0.12, 0.18], run_min: 1 },
  { key: 'sneak',    ja: '忍び足',       pace: [0.5, 0.65],  stride: [0.8, 0.9],   bounce: [0.6, 0.8], swing: [0.3, 0.5],  elbow: [0.9, 1.2],   lean: [0.12, 0.18], knee_lift: 2.5, crouch: 0.1 }
];
const CHILD_GAIT = [
  { key: 'standard', ja: '標準',         pace: [0.9, 1.1],   stride: [0.75, 0.88], bounce: [1.1, 1.4], swing: [0.8, 1.2],  elbow: [0.1, 0.25],  lean: [0.01, 0.05] },
  { key: 'sprint',   ja: 'ダッシュ',     pace: [2.2, 2.8],   stride: [0.9, 0.98],  bounce: [1.2, 1.5], swing: [1.3, 1.7],  elbow: [0.2, 0.3],   lean: [0.12, 0.2], run_min: 1 },
  { key: 'jog',      ja: '小走り',       pace: [1.4, 1.7],   stride: [0.8, 0.9],   bounce: [1.2, 1.5], swing: [1.0, 1.3],  elbow: [0.2, 0.3],   lean: [0.05, 0.1], run_min: 0.6 },
  { key: 'skip',     ja: 'スキップ',     pace: [1.0, 1.25],  stride: [0.75, 0.9],  bounce: [2.6, 3.0], swing: [1.2, 1.6],  elbow: [0.2, 0.4],   lean: [0, 0.04] },
  { key: 'stomp',    ja: 'のしのし',     pace: [0.75, 0.9],  stride: [0.92, 1.0],  bounce: [1.3, 1.6], swing: [1.4, 1.8],  elbow: [0.1, 0.2],   lean: [0, 0.04], knee_lift: 2 },
  { key: 'march',    ja: '行進',         pace: [0.9, 1.1],   stride: [0.7, 0.8],   bounce: [0.9, 1.1], swing: [1.7, 2.1],  elbow: [0, 0.05],    lean: [-0.03, 0.01], knee_lift: 3 },
  { key: 'dawdle',   ja: 'のろのろ',     pace: [0.5, 0.7],   stride: [0.55, 0.7],  bounce: [0.6, 0.9], swing: [0.3, 0.6],  elbow: [0.05, 0.15], lean: [-0.02, 0.02] },
  { key: 'sneak',    ja: '忍び足',       pace: [0.5, 0.65],  stride: [0.8, 0.9],   bounce: [0.6, 0.8], swing: [0.3, 0.5],  elbow: [0.9, 1.2],   lean: [0.12, 0.18], knee_lift: 2.5, crouch: 0.1 },
  { key: 'banzai',   ja: '両手を上げて走る', pace: [1.7, 2.1], stride: [0.85, 0.95], bounce: [1.3, 1.6], swing: [1.0, 1.2], elbow: [0.2, 0.3],  lean: [0.04, 0.08], run_min: 0.8, arms: [2.7, 0.2, 2.5, 0.3], nobag: true }
];

const HEAD = [['小顔', 0.85], ['', 1.0], ['大頭', 1.2]];
const LEGS = [['脚長', 1.1, 0.9], ['', 1.0, 1.0], ['脚短', 0.88, 1.1]];
const BAG = { briefcase: ['カバン', [2.0, 1.4]], handbag: ['ハンドバッグ', [1.3, 1.1]], tote: ['トート', [1.6, 1.9]] };
const WEAR = {
  skirt: ['スカート', len => ({ from: 0.2, top: 0.25, hem: 0.9, len: len }), [0.4, 0.6]],
  dress: ['ワンピース', len => ({ from: 0.85, top: 0.3, hem: 1.0, len: len }), [0.4, 0.6]],
  coat:  ['コート', len => ({ from: 0.85, top: 0.75, hem: 0.55, len: len }), [0.25, 0.4]]
};
const HAIR = { tail: 'ポニーテール', bun: 'お団子', long: 'ロング' };
const HAT = { cap: 'キャップ', hat: '帽子' };
const OUTFIT = {
  man:   { carry: [['', 35], ['briefcase', 40], ['backpack', 15], ['tote', 10]], hat: [['', 75], ['hat', 15], ['cap', 10]], wear: [['', 78], ['coat', 22]], hair: [['', 1]] },
  woman: { carry: [['', 30], ['handbag', 40], ['tote', 20], ['backpack', 10]],   hat: [['', 92], ['hat', 8]],               wear: [['skirt', 40], ['dress', 25], ['coat', 10], ['', 25]], hair: [['tail', 35], ['bun', 20], ['long', 25], ['', 20]] },
  boy:   { carry: [['', 50], ['backpack', 50]],                                  hat: [['', 55], ['cap', 45]],              wear: [['', 1]], hair: [['', 1]] },
  girl:  { carry: [['', 55], ['backpack', 45]],                                  hat: [['', 90], ['hat', 10]],              wear: [['skirt', 50], ['dress', 25], ['', 25]], hair: [['tail', 45], ['bun', 20], ['long', 15], ['', 20]] }
};
const HABIT = { man: ['still', 'sway', 'watch', 'tap'], woman: ['still', 'sway', 'look', 'watch', 'tap'], boy: ['hop', 'sway', 'look'], girl: ['hop', 'sway', 'look'] };

function random_from(seed){	// mulberry32: the same number always gives the same pattern
  var a = seed >>> 0;
  return () => {
    a = a + 0x6D2B79F5 | 0;
    var t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
const round3 = v => Math.round(v * 1000) / 1000;

function make_pattern(id, kind, gait, variant){
  const r = random_from(id * 7919 + 13);
  const range = a => a[0] + r() * (a[1] - a[0]);
  const weighted = list => {
    var roll = r() * list.reduce((sum, c) => sum + c[1], 0);
    for(const c of list){ roll -= c[1]; if(roll < 0) return c[0]; }
    return list[list.length - 1][0];
  };
  const tags = [];
  const s = { child: kind.child, female: kind.female, character: gait.key };

  // build: every gait gets all combinations of head size and leg length
  const head_type = HEAD[variant % 3], legs_type = LEGS[Math.floor(variant / 3) % 3];
  if(head_type[0]) tags.push(head_type[0]);
  if(legs_type[0]) tags.push(legs_type[0]);
  const leg = kind.leg * legs_type[1] * range([0.96, 1.04]);
  const torso = kind.torso * legs_type[2] * range([0.96, 1.04]);
  const head = kind.head * head_type[1] * range([0.96, 1.04]);
  const k = range(kind.height) / (leg + torso + kind.neck + head * 2);
  s.leg = round3(leg * k);
  s.torso = round3(torso * k);
  s.head = round3(head * k);
  s.neck = round3(kind.neck * k);
  s.arm = round3(s.torso * range([0.95, 1.1]));
  s.foot = round3(s.leg * 0.17);

  // looks
  const outfit = OUTFIT[kind.key];
  const carry = weighted(outfit.carry), wear = weighted(outfit.wear), hair = weighted(outfit.hair), hat = weighted(outfit.hat);
  s.bag = null;
  s.backpack = carry == 'backpack';
  if(s.backpack) tags.push(kind.child ? 'ランドセル' : 'リュック');
  if(BAG[carry] && !gait.nobag && !gait.phone){
    s.bag = BAG[carry][1];
    tags.push(BAG[carry][0]);
  }
  s.wear = null;
  if(wear){
    s.wear = WEAR[wear][1](round3(range(WEAR[wear][2])));
    tags.push(WEAR[wear][0]);
  }
  s.hair = hair;
  s.hair_len = round3(s.head * (kind.child ? range([0.9, 1.3]) : range([1.1, 1.6])));
  if(hair) tags.push(HAIR[hair]);
  s.hat = hat;
  if(hat) tags.push(HAT[hat]);
  s.phone = gait.phone == true;

  // motion
  s.pace = round3(range(gait.pace));
  s.stride = round3(range(gait.stride));
  s.min_cycle = round3(34 * (gait.cadence || 1) * range([0.9, 1.15]));
  s.bounce = round3(range(gait.bounce));
  s.arm_swing = round3(range(gait.swing));
  s.elbow = round3(range(gait.elbow));
  s.lean = round3(range(gait.lean));
  s.knee_lift = gait.knee_lift || 1;
  s.crouch = gait.crouch || 0;
  s.run_min = gait.run_min || 0;
  s.arms = gait.arms || null;

  // while waiting (not shown in the GIF)
  const habits = HABIT[kind.key];
  s.habit = habits[Math.floor(r() * habits.length)];
  s.fist = !kind.child && r() < 0.6;
  s.stance = round3(range([0.3, 0.7]));
  s.breath = round3(range([0.025, 0.045]));
  s.seed = Math.floor(r() * 1000);

  // temper (not shown in the GIF). The game derives walk_speed, accel and exit_speed from these and the size
  const hurry = Math.min(Math.max((s.pace - 0.7) / 0.8, 0), 1);
  s.start = round3(range([8, 26]));			// frames to reach the walking speed
  s.exit = round3(range([1.8, 3.2]));			// speed when leaving / walking speed
  s.urgency = round3(range([0, 0.25]) + 0.3 * hurry);	// walks faster as the anger grows
  s.reaction = Math.floor(range([2, 22]) * (1.3 - 0.5 * hurry));	// frames to notice a nearer elevator
  s.turn = round3(range([0.1, 0.25]));

  return { id: id, kind: kind.key, kind_ja: kind.ja, gait: gait.key, gait_ja: gait.ja, tags: tags, style: s };
}

function make_patterns(){
  const list = [];
  for(const kind of KIND){
    const gaits = kind.child ? CHILD_GAIT : ADULT_GAIT;
    const seen = {};
    for(var n = 0; n < kind.count; n++){
      const gait = gaits[Math.floor(n * gaits.length / kind.count)];
      seen[gait.key] = (seen[gait.key] || 0) + 1;
      list.push(make_pattern(list.length + 1, kind, gait, seen[gait.key] - 1));
    }
  }
  return list;
}

// ----------------------------------------------------------------
// drawing: a tiny canvas that only strokes thin lines

const ink = new Uint8Array(W * SS * H * SS);
const pen = { x: 0, y: 0 };
function plot_line(x0, y0, x1, y1){
  x0 *= SS; y0 *= SS; x1 *= SS; y1 *= SS;
  const steps = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) + 1;
  for(var n = 0; n <= steps; n++){
    const cx = Math.round(x0 + (x1 - x0) * n / steps), cy = Math.round(y0 + (y1 - y0) * n / steps);
    for(var dy = -1; dy <= 1; dy++){
      for(var dx = -1; dx <= 1; dx++){
        const x = cx + dx, y = cy + dy;
        if(x >= 0 && y >= 0 && x < W * SS && y < H * SS) ink[y * W * SS + x] = 1;
      }
    }
  }
}
const ctx = {
  beginPath(){},
  stroke(){},
  moveTo(x, y){ pen.x = x; pen.y = y; },
  lineTo(x, y){ plot_line(pen.x, pen.y, x, y); pen.x = x; pen.y = y; },
  quadraticCurveTo(cx, cy, x, y){
    const x0 = pen.x, y0 = pen.y;
    for(var n = 1; n <= 10; n++){
      const t = n / 10, u = 1 - t;
      this.lineTo(u * u * x0 + 2 * u * t * cx + t * t * x, u * u * y0 + 2 * u * t * cy + t * t * y);
    }
  },
  arc(x, y, radius){	// full circles only
    const sides = Math.max(12, Math.ceil(radius * 4));
    this.moveTo(x + radius, y);
    for(var n = 1; n <= sides; n++) this.lineTo(x + radius * Math.cos(2 * Math.PI * n / sides), y + radius * Math.sin(2 * Math.PI * n / sides));
  },
  rect(x, y, w, h){
    this.moveTo(x, y);
    this.lineTo(x + w, y);
    this.lineTo(x + w, y + h);
    this.lineTo(x, y + h);
    this.lineTo(x, y);
  }
};

const DIGIT = [
  '01110 10001 10011 10101 11001 10001 01110', '00100 01100 00100 00100 00100 00100 01110',
  '01110 10001 00001 00010 00100 01000 11111', '11110 00001 00001 01110 00001 00001 11110',
  '00010 00110 01010 10010 11111 00010 00010', '11111 10000 11110 00001 00001 10001 01110',
  '00110 01000 10000 11110 10001 10001 01110', '11111 00001 00010 00100 01000 01000 01000',
  '01110 10001 10001 01110 10001 10001 01110', '01110 10001 10001 01111 00001 00010 01100'
].map(d => d.split(' '));
const PALETTE = [0, 1, 2, 3, 4, 5, 6, 7].map(n => { const v = Math.round(255 - n * 255 / 7); return [v, v, v]; });	// 0 white .. 7 black

// One GIF frame (palette indexes): the figure, the floor moving backward and the number
function frame_pixels(id, tick_start, tick_space){
  const px = new Uint8Array(W * H);
  for(var y = 0; y < H; y++){
    for(var x = 0; x < W; x++){
      var count = 0;
      for(var sy = 0; sy < SS; sy++){
        for(var sx = 0; sx < SS; sx++) count += ink[(y * SS + sy) * W * SS + x * SS + sx];
      }
      px[y * W + x] = Math.min(7, Math.round(count / (SS * SS) * 8));
    }
  }
  const floor = (x, y) => { if(x >= 0 && x < W && px[y * W + x] < 2) px[y * W + x] = 2; };
  for(var x = 0; x < W; x++) floor(x, GROUND + 1);
  for(var tx = tick_start; tx < W; tx += tick_space){
    for(var ty = GROUND + 2; ty <= GROUND + 5; ty++) floor(Math.round(tx), ty);
  }
  String(id).split('').forEach((c, n) => {
    DIGIT[+c].forEach((row, dy) => {
      for(var dx = 0; dx < 5; dx++) if(row[dx] == '1') px[(3 + dy) * W + 3 + n * 6 + dx] = 6;
    });
  });
  return px;
}

// ----------------------------------------------------------------
// GIF

function lzw(min_size, px, out){
  out.push(min_size);
  const clear = 1 << min_size, end = clear + 1;
  var next = end + 1, size = min_size + 1, cur = 0, shift = 0;
  var table = new Map(), block = [];
  const emit = code => {
    cur |= code << shift;
    shift += size;
    while(shift >= 8){
      block.push(cur & 255);
      cur >>>= 8;
      shift -= 8;
      if(block.length == 255){ out.push(255, ...block); block = []; }
    }
  };
  emit(clear);
  var prefix = px[0];
  for(var n = 1; n < px.length; n++){
    const key = prefix << 8 | px[n];
    const code = table.get(key);
    if(code === undefined){
      emit(prefix);
      if(next == 4096){
        emit(clear);
        next = end + 1;
        size = min_size + 1;
        table = new Map();
      }else{
        if(next >= (1 << size)) size++;
        table.set(key, next++);
      }
      prefix = px[n];
    }else{
      prefix = code;
    }
  }
  emit(prefix);
  emit(end);
  if(shift > 0) block.push(cur & 255);
  if(block.length) out.push(block.length, ...block);
  out.push(0);
}

function gif(frames, delay){	// delay [1/100 sec]
  const out = [];
  const word = v => out.push(v & 255, v >> 8 & 255);
  out.push(...Buffer.from('GIF89a'));
  word(W); word(H);
  out.push(0x80 | 2 << 4 | 2, 0, 0);			// global palette of 8 colors
  for(const c of PALETTE) out.push(c[0], c[1], c[2]);
  out.push(0x21, 0xFF, 11, ...Buffer.from('NETSCAPE2.0'), 3, 1, 0, 0, 0);	// loop forever
  for(const px of frames){
    out.push(0x21, 0xF9, 4, 0x04, delay & 255, delay >> 8, 0, 0);
    out.push(0x2C); word(0); word(0); word(W); word(H); out.push(0);
    lzw(3, px, out);
  }
  out.push(0x3B);
  return Buffer.from(out);
}

// ----------------------------------------------------------------
// the rig of index.php

const game = fs.readFileSync(path.join(ROOT, 'index.php'), 'utf8');
const game_consts = game.match(/^  const (PERSON_SIZE_MAX|PERSON_BASE_SPEED|PERSON_MIN_CYCLE_FRAMES|WALK_DUTY|RUN_DUTY|GLANCE_FRAMES)\b.*$/gm).join('\n');
const game_rig = game.slice(game.indexOf('  const rand_between'), game.indexOf('  init_game();'));
const rig = new Function('ctx', `
  var person_style = [], person_pose = [], person_size = [], person_x = [], person_y = [];
  var person_active_in_field = [], person_ride_on = [], person_angry_gauge = [];
  const NUM_OF_FLOORS = 4;
  ${game_consts}
  ${game_rig}
  return { new_person_pose, animate_person, draw_person_body, person_style, person_pose, person_size, person_x, person_y,
           person_active_in_field, person_ride_on, person_angry_gauge, PERSON_BASE_SPEED, PERSON_SIZE_MAX };
`)(ctx);

// Walk on the spot for one leg cycle. The floor marks move backward at the walking speed.
function render(pattern){
  const st = Object.assign({}, pattern.style);
  st.walk_speed = rig.PERSON_BASE_SPEED * st.pace * Math.pow(SIZE / ((rig.PERSON_SIZE_MAX + 1) / 2), 0.15);
  st.accel = st.walk_speed / st.start;
  st.exit_speed = Math.min(Math.max(st.walk_speed * st.exit, 1), 3);
  const po = rig.new_person_pose(1);
  rig.person_style[0] = st;
  rig.person_pose[0] = po;
  rig.person_size[0] = SIZE;
  rig.person_x[0] = W / 2 - 2;
  rig.person_y[0] = GROUND;
  rig.person_active_in_field[0] = true;
  rig.person_ride_on[0] = false;
  rig.person_angry_gauge[0] = 0;

  const speed = st.walk_speed;
  for(var n = 0; n < 400; n++) rig.animate_person(0, speed);	// get into the stride
  const cycle_frames = po.cycle / speed;
  const count = Math.max(6, Math.round(cycle_frames / STEP));
  const distance = po.cycle;					// walked in one loop [px]
  const tick_space = distance / Math.max(1, Math.round(distance / 22));
  const frames = [];
  for(var f = 0; f < count; f++){
    for(var n = 0; n < STEP; n++) rig.animate_person(0, speed);
    po.phase = f / count;					// so that the loop closes exactly
    ink.fill(0);
    rig.draw_person_body(0);
    if(!ink.includes(1)) throw new Error('nothing drawn for pattern ' + pattern.id);
    const scroll = -distance * f / count;
    frames.push(frame_pixels(pattern.id, ((scroll % tick_space) + tick_space) % tick_space, tick_space));
  }
  pattern.frames = count;
  pattern.speed = round3(speed);
  return gif(frames, STEP);
}

// ----------------------------------------------------------------

const patterns = make_patterns();
const gif_dir = path.join(__dirname, 'gif');
fs.mkdirSync(gif_dir, { recursive: true });
var bytes = 0;
for(const p of patterns){
  const data = render(p);
  bytes += data.length;
  fs.writeFileSync(path.join(gif_dir, String(p.id).padStart(3, '0') + '.gif'), data);
}
fs.writeFileSync(path.join(__dirname, 'patterns.js'),
  '// generated by make.js\nwindow.PEOPLE_PATTERNS = [\n' + patterns.map(p => JSON.stringify(p)).join(',\n') + '\n];\n');
console.log(patterns.length + ' patterns, ' + Math.round(bytes / 1024) + ' KB of GIF');
