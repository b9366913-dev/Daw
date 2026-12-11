export function buildStandaloneStudioHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#07070a">
<title>GothicPulse — Offline Dark Trap Studio</title>
<style>
  :root {
    --bg: #07070a;
    --panel: #0e0e14;
    --card: #14141d;
    --line: #262634;
    --ink: #f2f2f6;
    --muted: #8c8ca2;
    --crimson: #dc2626;
    --crimson-dim: rgba(185, 28, 28, 0.28);
    --purple: #7c3aed;
    --purple-dim: rgba(124, 58, 237, 0.26);
  }
  * { box-sizing: border-box; -webkit-tap-highlight-color: transparent; }
  body {
    margin: 0;
    background: var(--bg);
    color: var(--ink);
    font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, sans-serif;
    padding-bottom: 76px;
  }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-variant-numeric: tabular-nums; }
  header {
    position: sticky; top: 0; z-index: 20;
    display: flex; align-items: center; justify-content: space-between;
    height: 50px; padding: 0 14px;
    background: rgba(10, 10, 15, 0.94); border-bottom: 1px solid var(--line);
    backdrop-filter: blur(8px);
  }
  .brand { font-weight: 700; font-size: 16px; letter-spacing: -0.02em; display: flex; align-items: center; gap: 8px; }
  .mark { width: 10px; height: 10px; border-radius: 2px; background: var(--crimson); box-shadow: 0 0 10px var(--crimson); }
  main { max-width: 960px; margin: 0 auto; padding: 14px; display: grid; gap: 14px; }
  .panel { background: var(--panel); border: 1px solid var(--line); border-radius: 14px; padding: 14px; }
  h2 { margin: 0 0 4px 0; font-size: 14px; font-weight: 600; }
  .sub { margin: 0 0 12px 0; font-size: 12px; color: var(--muted); }
  .grid2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 8px; }
  .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; }
  .grid4 { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; }
  .grid8 { display: grid; grid-template-columns: repeat(8, 1fr); gap: 4px; }
  label { display: block; font-size: 12px; color: var(--muted); margin-bottom: 6px; }
  select, button {
    min-height: 44px; border-radius: 10px; border: 1px solid var(--line);
    background: var(--card); color: var(--ink); font-size: 13px; font-weight: 600;
    padding: 0 10px; cursor: pointer;
  }
  select { width: 100%; font-weight: 500; }
  button.active-p { border-color: var(--purple); background: var(--purple-dim); color: #fff; }
  button.active-r { border-color: var(--crimson); background: var(--crimson-dim); color: #fff; }
  button.primary { background: #b91c1c; border-color: #dc2626; color: #fff; }
  .row { display: flex; align-items: center; gap: 8px; }
  .between { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
  .slot { padding: 10px 12px; border: 1px solid var(--line); border-radius: 12px; background: #0c0c11; margin-bottom: 8px; }
  .slot.on { border-color: rgba(124, 58, 237, 0.55); background: #13121c; }
  .steps { display: grid; grid-template-columns: repeat(16, minmax(0, 1fr)); gap: 4px; margin-top: 10px; }
  .step-cell { height: 32px; border-radius: 4px; background: #12121a; border: 1px solid #1e1e2a; display: flex; align-items: center; justify-content: center; font-size: 10px; color: var(--muted); }
  .step-cell.has-note { background: rgba(124, 58, 237, 0.55); border-color: #8b5cf6; color: #fff; }
  .step-cell.head { outline: 2px solid #dc2626; }
  nav.bottom {
    position: fixed; bottom: 0; left: 0; right: 0; z-index: 20;
    display: grid; grid-template-columns: repeat(4, 1fr);
    background: rgba(10, 10, 15, 0.96); border-top: 1px solid var(--line);
    padding-bottom: env(safe-area-inset-bottom, 0px);
  }
  nav.bottom button { border: 0; border-radius: 0; background: transparent; min-height: 54px; color: var(--muted); font-size: 12px; }
  nav.bottom button.nav-active { color: #fff; box-shadow: inset 0 2px 0 var(--crimson); }
  .hide { display: none; }
</style>
</head>
<body>
<header>
  <div class="brand"><span class="mark"></span>GothicPulse</div>
  <div class="row">
    <span id="hdrInfo" class="mono" style="font-size:12px;color:#b8b8cc"></span>
    <button id="hdrPlay" class="primary" style="min-height:36px;padding:0 14px">Play</button>
  </div>
</header>

<main>
  <section id="tab-studio" class="panel">
    <h2>Modular Studio Rack</h2>
    <p class="sub">Dark trap archetypes, quick rack macros &amp; extensible plugin slots</p>
    <div style="margin-bottom:12px">
      <label for="archStudioSel">Dark Trap Archetype</label>
      <select id="archStudioSel"></select>
    </div>
    <div class="grid2" style="margin-bottom:12px">
      <button id="macSolo">Melody Only</button>
      <button id="macFull" class="active-r">Arm Full Dark Rack</button>
    </div>
    <div id="slotList"></div>
  </section>

  <section id="tab-melody" class="panel hide">
    <h2>Core Melody Generator</h2>
    <p class="sub">Menu-driven haunting dark-trap melody synthesis</p>
    <div style="display:grid;gap:12px">
      <div>
        <label for="presetSel">Dark Trap Archetype</label>
        <select id="presetSel"></select>
      </div>
      <div class="grid2">
        <div><label for="rootSel">Root</label><select id="rootSel"></select></div>
        <div><label for="scaleSel">Scale (11 Modes)</label><select id="scaleSel"></select></div>
      </div>
      <div class="grid2">
        <div>
          <label for="voiceSel">Sound Palette</label>
          <select id="voiceSel">
            <option value="music_box">Detuned Music Box</option>
            <option value="hollow_bell">Hollow Bell</option>
            <option value="ghost_choir">Ghostly Choir Pad</option>
            <option value="reverse_piano">Reversed Ghost Piano</option>
            <option value="haunted_organ">Catacomb Pipe Organ</option>
            <option value="rusted_harpsichord">Rusted Harpsichord</option>
            <option value="glass_drone">Frozen Glass Harmonica</option>
            <option value="industrial_pluck">Cold Iron Pluck</option>
          </select>
        </div>
        <div>
          <label for="contourSel">Melodic Contour</label>
          <select id="contourSel">
            <option value="descending">Descending Sigh</option>
            <option value="pendulum">Pendulum Creep</option>
            <option value="rising_dread">Rising Dread</option>
            <option value="broken_arp">Broken Arpeggio</option>
            <option value="frozen_pedal">Frozen Pedal</option>
          </select>
        </div>
      </div>
      <div class="grid2">
        <div>
          <label for="voicingSel">Harmonic Voicing</label>
          <select id="voicingSel">
            <option value="single">Single Lead</option>
            <option value="octave_drop">Octave Drop (-12)</option>
            <option value="dissonant_cluster">b2 / Tritone Cluster</option>
            <option value="hollow_fifth">Hollow Fifth</option>
          </select>
        </div>
        <div>
          <label for="phraseSel">Phrase Structure</label>
          <select id="phraseSel">
            <option value="abab_prime">A · B · A · B'</option>
            <option value="bar4_drop">Bar 4 Drop / Mute</option>
            <option value="evolving_drift">Evolving Drift</option>
            <option value="ostinato_lock">Locked Ostinato</option>
          </select>
        </div>
      </div>
      <div class="row">
        <div style="flex:1"><label for="bpmSel">Master BPM</label><select id="bpmSel"></select></div>
        <div style="padding-top:20px"><button id="halfBtn">Half-Time: ON</button></div>
      </div>
      <div>
        <label>Bars</label>
        <div class="grid4" id="barsRow"></div>
      </div>
      <div>
        <label>Octave Range</label>
        <div class="grid4" id="octRow"></div>
      </div>
      <div>
        <label>Rhythm / Density</label>
        <div class="grid4" id="densRow"></div>
      </div>
      <div>
        <label>Variation Take (1–8)</label>
        <div class="grid8" id="varRow"></div>
      </div>
      <div>
        <label>Deterministic Seed</label>
        <div class="row">
          <button id="seedDown">-1</button>
          <div id="seedBox" class="mono" style="flex:1;text-align:center;font-weight:700;color:#c4b5fd"></div>
          <button id="seedUp">+1</button>
          <button id="seedRand" class="active-r">New Seed</button>
        </div>
      </div>
    </div>
  </section>

  <section id="tab-preview" class="panel hide">
    <div class="between">
      <div>
        <h2>Live Web Audio Preview</h2>
        <p id="barStatus" class="sub mono">Bar 01 · Ready</p>
      </div>
      <div class="row">
        <button id="loopBtn" class="active-p">Loop: ON</button>
        <button id="mainPlay" class="primary">Play</button>
      </div>
    </div>
    <div id="barTabs" class="row" style="margin-top:8px"></div>
    <div id="stepGrid" class="steps"></div>
  </section>

  <section id="tab-export" class="panel hide">
    <h2>Multi-Stem .mid Export</h2>
    <p class="sub">Standard MIDI File Format 1 (480 PPQN) for Caustic 3 &amp; n-Track Studio</p>
    <div class="grid2">
      <button id="expMulti" class="primary">Export Multi-Stem .mid</button>
      <button id="expMelody">Export Melody Only .mid</button>
    </div>
    <p id="expNote" class="sub" style="margin-top:12px"></p>
  </section>
</main>

<nav class="bottom">
  <button data-nav="studio" class="nav-active">Studio</button>
  <button data-nav="melody">Melody</button>
  <button data-nav="preview">Preview</button>
  <button data-nav="export">Export</button>
</nav>

<script>
(() => {
  const ROOTS = ['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
  const SCALES = {
    natural_minor: { name: 'Natural Minor', iv: [0,2,3,5,7,8,10] },
    phrygian: { name: 'Phrygian', iv: [0,1,3,5,7,8,10] },
    harmonic_minor: { name: 'Harmonic Minor', iv: [0,2,3,5,7,8,11] },
    hungarian_minor: { name: 'Hungarian Minor', iv: [0,2,3,6,7,8,11] },
    double_harmonic: { name: 'Double Harmonic', iv: [0,1,4,5,7,8,11] },
    phrygian_dominant: { name: 'Phrygian Dominant', iv: [0,1,4,5,7,8,10] },
    locrian: { name: 'Locrian', iv: [0,1,3,5,6,8,10] },
    neapolitan_minor: { name: 'Neapolitan Minor', iv: [0,1,3,5,7,8,11] },
    neapolitan_major: { name: 'Neapolitan Major', iv: [0,1,3,5,7,9,11] },
    enigmatic: { name: 'Enigmatic', iv: [0,1,4,6,8,10,11] },
    super_locrian: { name: 'Super Locrian', iv: [0,1,3,4,6,8,10] }
  };
  const ARCHETYPES = [
    { id:'catacombs', name:'Catacombs Music Box', bpm:140, half:true, root:2, scale:'phrygian', bars:4, oct:'high', dens:'haunted', voice:'music_box', contour:'descending', voicing:'octave_drop', phrase:'abab_prime' },
    { id:'shadow_choir', name:'Shadow Choir Vigil', bpm:72, half:true, root:0, scale:'neapolitan_minor', bars:4, oct:'mid', dens:'sparse', voice:'ghost_choir', contour:'pendulum', voicing:'hollow_fifth', phrase:'bar4_drop' },
    { id:'midnight_808', name:'Midnight 808 Dirge', bpm:144, half:true, root:6, scale:'hungarian_minor', bars:4, oct:'mid', dens:'sparse', voice:'hollow_bell', contour:'pendulum', voicing:'single', phrase:'bar4_drop' },
    { id:'cryptic_creep', name:'Cryptic Phantom Creep', bpm:136, half:true, root:4, scale:'enigmatic', bars:4, oct:'wide', dens:'haunted', voice:'reverse_piano', contour:'broken_arp', voicing:'dissonant_cluster', phrase:'evolving_drift' },
    { id:'attic_toybox', name:'Haunted Attic Toybox', bpm:76, half:false, root:7, scale:'harmonic_minor', bars:4, oct:'high', dens:'sparse', voice:'music_box', contour:'descending', voicing:'single', phrase:'ostinato_lock' },
    { id:'industrial_bell', name:'Industrial Bell Ritual', bpm:152, half:true, root:1, scale:'phrygian_dominant', bars:4, oct:'mid', dens:'mid', voice:'industrial_pluck', contour:'rising_dread', voicing:'dissonant_cluster', phrase:'bar4_drop' },
    { id:'void_organ', name:'Hollow Void Organ', bpm:68, half:true, root:11, scale:'locrian', bars:8, oct:'low', dens:'sparse', voice:'haunted_organ', contour:'frozen_pedal', voicing:'hollow_fifth', phrase:'evolving_drift' },
    { id:'banshee_requiem', name:'Banshee Swell Requiem', bpm:148, half:true, root:9, scale:'double_harmonic', bars:4, oct:'wide', dens:'mid', voice:'rusted_harpsichord', contour:'broken_arp', voicing:'octave_drop', phrase:'abab_prime' }
  ];
  const BPMS = [64,68,72,76,80,84,130,136,140,144,148,152,158,164];
  const state = {
    tab: 'studio', preset:'catacombs', bpm:140, halfTime:true, root:2, scale:'phrygian',
    bars:4, oct:'high', dens:'haunted', voice:'music_box', contour:'descending', voicing:'octave_drop', phrase:'abab_prime',
    seed:4091, variation:1, loop:true, viewBar:0,
    slots: {
      melody: { name:'Melody Module', ch:1, on:true },
      counterMelody: { name:'Counter-Melody', ch:2, on:false },
      bass808: { name:'808 / Sub Bass', ch:3, on:false },
      kick: { name:'Kick', ch:10, on:false },
      snare: { name:'Snare / Rim', ch:10, on:false },
      hihats: { name:'Hi-Hats', ch:10, on:false }
    }
  };
  try { Object.assign(state, JSON.parse(localStorage.getItem('gp_offline_v2') || '{}')); } catch {}
  const save = () => { try { localStorage.setItem('gp_offline_v2', JSON.stringify(state)); } catch {} };

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function noteName(m) { return ROOTS[m % 12] + (Math.floor(m / 12) - 1); }

  function generate() {
    const out = { melody:[], counterMelody:[], bass808:[], kick:[], snare:[], hihats:[] };
    const iv = SCALES[state.scale].iv;
    const octMap = { low:[3,4], mid:[4,5], high:[5,6], wide:[3,6] };
    const [lo, hi] = octMap[state.oct] || [4,5];
    const pool = [];
    for (let o = lo; o <= hi; o++) for (const i of iv) pool.push((o + 1) * 12 + state.root + i);
    const densMap = { sparse:0.22, haunted:0.35, mid:0.52, dense:0.72 };
    const d = densMap[state.dens] || 0.35;
    const r = rng((state.seed ^ Math.imul(state.variation, 0x9e3779b1)) >>> 0);
    let cur = Math.max(0, pool.findIndex(m => m % 12 === state.root));
    const total = state.bars * 16;
    for (let step = 0; step < total; step++) {
      const s = step % 16;
      const bar = Math.floor(step / 16);
      const dropMute = state.phrase === 'bar4_drop' && bar % 4 === 3 && s >= 8;
      const w = s === 0 ? 1.75 : (s === 8 || s === 3 || s === 11 ? 1.15 : 0.65);
      if (!dropMute && state.slots.melody.on && (step === 0 || r() < d * w)) {
        const dir = state.contour === 'rising_dread' ? (r() < 0.6 ? 1 : -1) : (r() < 0.55 ? -1 : 1);
        cur = Math.max(0, Math.min(pool.length - 1, cur + dir * (state.contour === 'broken_arp' ? 2 : 1)));
        const n = pool[cur];
        out.melody.push({ step, note: n, vel: s % 8 === 0 ? 96 : 74, dur: s % 8 === 0 ? 3.4 : 1.9 });
        if (state.voicing === 'octave_drop' && s % 8 === 0 && n - 12 >= 36) out.melody.push({ step, note: n - 12, vel: 72, dur: 3.4 });
        if (state.voicing === 'hollow_fifth' && s % 4 === 0) out.melody.push({ step, note: Math.min(102, n + 7), vel: 68, dur: 2.4 });
        if (state.voicing === 'dissonant_cluster' && s % 8 === 0) out.melody.push({ step, note: Math.min(102, n + 1), vel: 64, dur: 1.4 });
      }
      if (state.slots.counterMelody.on && (s === 4 || s === 12) && r() < 0.58) {
        out.counterMelody.push({ step, note: pool[Math.min(pool.length - 1, cur + 2)], vel: 68, dur: 2.2 });
      }
      if (state.slots.bass808.on && (s === 0 || s === 10)) {
        out.bass808.push({ step, note: 36 + state.root + (s === 10 && r() < 0.45 ? iv[1] : 0), vel: 108, dur: 3.5 });
      }
      if (state.slots.kick.on && (s === 0 || (s === 10 && r() < 0.72))) out.kick.push({ step, note: 36, vel: 112, dur: 0.7 });
      if (state.slots.snare.on && (state.halfTime ? s === 8 : (s === 4 || s === 12))) out.snare.push({ step, note: 38, vel: 108, dur: 0.7 });
      if (state.slots.hihats.on && s % 2 === 0) out.hihats.push({ step, note: s === 14 && r() < 0.35 ? 46 : 42, vel: 72, dur: 0.35 });
    }
    return out;
  }

  let ctx = null, playing = false, timer = null, curStep = 0, nextTime = 0, patterns = generate();
  function playVoice(time, freq, dur, voice, vel) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = voice === 'hollow_bell' || voice === 'glass_drone' ? 'sine' : (voice === 'ghost_choir' || voice === 'rusted_harpsichord' ? 'sawtooth' : (voice === 'haunted_organ' || voice === 'industrial_pluck' ? 'square' : 'triangle'));
    o.frequency.setValueAtTime(freq, time);
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime((vel / 127) * 0.24, time + (voice === 'reverse_piano' ? dur * 0.7 : 0.01));
    g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.25, dur));
    o.connect(g); g.connect(ctx.destination);
    o.start(time); o.stop(time + Math.max(0.3, dur + 0.05));
  }
  function togglePlay() {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    if (playing) {
      playing = false; clearInterval(timer); curStep = 0; render(); return;
    }
    playing = true; curStep = 0; nextTime = ctx.currentTime + 0.04;
    timer = setInterval(() => {
      const sd = 60 / state.bpm / 4;
      while (nextTime < ctx.currentTime + 0.12) {
        if (curStep >= state.bars * 16) {
          if (state.loop) curStep = 0; else { togglePlay(); return; }
        }
        const s = curStep;
        Object.keys(patterns).forEach((k) => {
          if (!state.slots[k].on) return;
          patterns[k].forEach((ev) => {
            if (ev.step !== s) return;
            const freq = 440 * Math.pow(2, (ev.note - 69) / 12);
            playVoice(nextTime, freq, ev.dur * sd, state.voice, ev.vel);
          });
        });
        const delay = Math.max(0, (nextTime - ctx.currentTime) * 1000);
        setTimeout(() => { if (playing) { state.viewBar = Math.floor(s / 16); renderGrid(s); } }, delay);
        nextTime += sd; curStep++;
      }
    }, 25);
    render();
  }

  function exportMidi(stems) {
    const PPQN = 480, T16 = 120;
    const vlq = (v) => { const b = [v & 127]; v >>= 7; while (v > 0) { b.unshift((v & 127) | 128); v >>= 7; } return b; };
    const u32 = (v) => [(v>>>24)&255,(v>>>16)&255,(v>>>8)&255,v&255];
    const u16 = (v) => [(v>>>8)&255,v&255];
    const str = (s) => [...s].map(c => c.charCodeAt(0) & 127);
    const mpqn = Math.round(60000000 / state.bpm);
    const cond = [0,0xff,0x51,3,(mpqn>>>16)&255,(mpqn>>>8)&255,mpqn&255, 0,0xff,0x58,4,4,2,24,8, 0,0xff,0x2f,0];
    const tracks = [ [...str('MTrk'), ...u32(cond.length), ...cond] ];
    for (const id of stems) {
      const evs = patterns[id] || [];
      if (!evs.length) continue;
      const ch = state.slots[id].ch - 1;
      const msgs = [];
      for (const e of evs) {
        const st = e.step * T16, en = Math.round(st + e.dur * T16);
        msgs.push({ t: st, d: [0x90 | ch, e.note, e.vel] }, { t: en, d: [0x80 | ch, e.note, 0] });
      }
      msgs.sort((a,b) => a.t - b.t);
      const body = []; let prev = 0;
      for (const m of msgs) { body.push(...vlq(m.t - prev), ...m.d); prev = m.t; }
      body.push(0,0xff,0x2f,0);
      tracks.push([...str('MTrk'), ...u32(body.length), ...body]);
    }
    const hdr = [...str('MThd'), ...u32(6), ...u16(1), ...u16(tracks.length), ...u16(PPQN)];
    const bytes = new Uint8Array([...hdr, ...tracks.flat()]);
    const url = URL.createObjectURL(new Blob([bytes], { type:'audio/midi' }));
    const a = document.createElement('a'); a.href = url; a.download = 'gothicpulse-' + state.seed + '-v' + state.variation + '.mid';
    document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url);
    document.getElementById('expNote').textContent = 'Exported ' + bytes.length + ' bytes (' + (tracks.length - 1) + ' tracks).';
  }

  function renderGrid(headStep = -1) {
    document.getElementById('barStatus').textContent = 'Bar ' + String(state.viewBar + 1).padStart(2,'0') + ' / ' + String(state.bars).padStart(2,'0') + ' · V' + state.variation;
    const barTabs = document.getElementById('barTabs');
    barTabs.innerHTML = '';
    for (let b = 0; b < state.bars; b++) {
      const btn = document.createElement('button');
      btn.textContent = 'B' + (b + 1);
      if (state.viewBar === b) btn.className = 'active-p';
      btn.onclick = () => { state.viewBar = b; renderGrid(headStep); };
      barTabs.appendChild(btn);
    }
    const grid = document.getElementById('stepGrid');
    grid.innerHTML = '';
    for (let i = 0; i < 16; i++) {
      const abs = state.viewBar * 16 + i;
      const ev = patterns.melody.find(e => e.step === abs);
      const div = document.createElement('div');
      div.className = 'step-cell mono' + (ev ? ' has-note' : '') + (abs === headStep ? ' head' : '');
      div.textContent = ev ? noteName(ev.note) : (i + 1);
      grid.appendChild(div);
    }
  }

  function applyArch(id) {
    const p = ARCHETYPES.find(x => x.id === id); if (!p) return;
    Object.assign(state, { preset:p.id, bpm:p.bpm, halfTime:p.half, root:p.root, scale:p.scale, bars:p.bars, oct:p.oct, dens:p.dens, voice:p.voice, contour:p.contour, voicing:p.voicing, phrase:p.phrase, variation:1 });
    document.getElementById('presetSel').value = state.preset;
    document.getElementById('archStudioSel').value = state.preset;
    document.getElementById('rootSel').value = state.root;
    document.getElementById('scaleSel').value = state.scale;
    document.getElementById('bpmSel').value = state.bpm;
    document.getElementById('voiceSel').value = state.voice;
    document.getElementById('contourSel').value = state.contour;
    document.getElementById('voicingSel').value = state.voicing;
    document.getElementById('phraseSel').value = state.phrase;
    render();
  }

  function render() {
    patterns = generate(); save();
    document.getElementById('hdrInfo').textContent = ROOTS[state.root] + ' · ' + state.bpm + ' · #' + state.seed + ' · V' + state.variation;
    document.getElementById('hdrPlay').textContent = playing ? 'Stop' : 'Play';
    document.getElementById('mainPlay').textContent = playing ? 'Stop' : 'Play';
    document.getElementById('seedBox').textContent = '#' + state.seed;
    document.getElementById('halfBtn').textContent = 'Half-Time: ' + (state.halfTime ? 'ON' : 'OFF');
    document.getElementById('halfBtn').className = state.halfTime ? 'active-r' : '';
    document.getElementById('loopBtn').textContent = 'Loop: ' + (state.loop ? 'ON' : 'OFF');
    document.getElementById('loopBtn').className = state.loop ? 'active-p' : '';

    ['studio','melody','preview','export'].forEach(t => {
      document.getElementById('tab-' + t).classList.toggle('hide', state.tab !== t);
    });
    document.querySelectorAll('nav.bottom button').forEach(b => {
      b.classList.toggle('nav-active', b.dataset.nav === state.tab);
    });

    const slotList = document.getElementById('slotList');
    slotList.innerHTML = '';
    Object.keys(state.slots).forEach(k => {
      const s = state.slots[k];
      const div = document.createElement('div');
      div.className = 'slot between' + (s.on ? ' on' : '');
      div.innerHTML = '<div><div style="font-weight:600;font-size:14px">' + s.name + '</div><div class="mono" style="font-size:11px;color:#8c8ca2">Ch ' + s.ch + ' · ' + (patterns[k]?.length || 0) + ' events</div></div>';
      const btn = document.createElement('button');
      btn.textContent = s.on ? 'ON' : 'OFF';
      btn.className = s.on ? (k === 'melody' ? 'active-p' : 'active-r') : '';
      btn.onclick = () => { s.on = !s.on; render(); };
      div.appendChild(btn);
      slotList.appendChild(div);
    });

    const barsRow = document.getElementById('barsRow'); barsRow.innerHTML = '';
    [1,2,4,8].forEach(b => {
      const btn = document.createElement('button'); btn.textContent = b + (b===1?' Bar':' Bars');
      if (state.bars === b) btn.className = 'active-p';
      btn.onclick = () => { state.bars = b; state.viewBar = 0; render(); };
      barsRow.appendChild(btn);
    });
    const octRow = document.getElementById('octRow'); octRow.innerHTML = '';
    ['low','mid','high','wide'].forEach(o => {
      const btn = document.createElement('button'); btn.textContent = o.toUpperCase();
      if (state.oct === o) btn.className = 'active-p';
      btn.onclick = () => { state.oct = o; render(); };
      octRow.appendChild(btn);
    });
    const densRow = document.getElementById('densRow'); densRow.innerHTML = '';
    ['sparse','haunted','mid','dense'].forEach(d => {
      const btn = document.createElement('button'); btn.textContent = d.toUpperCase();
      if (state.dens === d) btn.className = 'active-r';
      btn.onclick = () => { state.dens = d; render(); };
      densRow.appendChild(btn);
    });
    const varRow = document.getElementById('varRow'); varRow.innerHTML = '';
    for (let v = 1; v <= 8; v++) {
      const btn = document.createElement('button'); btn.textContent = 'V' + v;
      btn.style.padding = '0';
      if (state.variation === v) btn.className = 'active-p';
      btn.onclick = () => { state.variation = v; render(); };
      varRow.appendChild(btn);
    }

    renderGrid(playing ? curStep : -1);
  }

  const pSel = document.getElementById('presetSel');
  const aSel = document.getElementById('archStudioSel');
  ARCHETYPES.forEach(p => {
    const o1 = document.createElement('option'); o1.value = p.id; o1.textContent = p.name + ' (' + p.bpm + ' BPM)'; pSel.appendChild(o1);
    const o2 = document.createElement('option'); o2.value = p.id; o2.textContent = p.name + ' (' + p.bpm + ' BPM)'; aSel.appendChild(o2);
  });
  pSel.value = state.preset; aSel.value = state.preset;
  pSel.onchange = () => applyArch(pSel.value);
  aSel.onchange = () => applyArch(aSel.value);

  const rSel = document.getElementById('rootSel');
  ROOTS.forEach((n,i) => { const o = document.createElement('option'); o.value = i; o.textContent = n; rSel.appendChild(o); });
  rSel.value = state.root; rSel.onchange = () => { state.root = Number(rSel.value); render(); };

  const sSel = document.getElementById('scaleSel');
  Object.keys(SCALES).forEach(k => { const o = document.createElement('option'); o.value = k; o.textContent = SCALES[k].name; sSel.appendChild(o); });
  sSel.value = state.scale; sSel.onchange = () => { state.scale = sSel.value; render(); };

  const bSel = document.getElementById('bpmSel');
  BPMS.forEach(b => { const o = document.createElement('option'); o.value = b; o.textContent = b + ' BPM'; bSel.appendChild(o); });
  bSel.value = state.bpm; bSel.onchange = () => { state.bpm = Number(bSel.value); render(); };

  document.getElementById('voiceSel').value = state.voice;
  document.getElementById('voiceSel').onchange = (e) => { state.voice = e.target.value; render(); };
  document.getElementById('contourSel').value = state.contour;
  document.getElementById('contourSel').onchange = (e) => { state.contour = e.target.value; render(); };
  document.getElementById('voicingSel').value = state.voicing;
  document.getElementById('voicingSel').onchange = (e) => { state.voicing = e.target.value; render(); };
  document.getElementById('phraseSel').value = state.phrase;
  document.getElementById('phraseSel').onchange = (e) => { state.phrase = e.target.value; render(); };

  document.getElementById('macSolo').onclick = () => { Object.keys(state.slots).forEach(k => { state.slots[k].on = (k === 'melody'); }); render(); };
  document.getElementById('macFull').onclick = () => { Object.keys(state.slots).forEach(k => { state.slots[k].on = true; }); render(); };
  document.getElementById('halfBtn').onclick = () => { state.halfTime = !state.halfTime; render(); };
  document.getElementById('loopBtn').onclick = () => { state.loop = !state.loop; render(); };
  document.getElementById('seedDown').onclick = () => { state.seed = Math.max(1, state.seed - 1); render(); };
  document.getElementById('seedUp').onclick = () => { state.seed = Math.min(99999, state.seed + 1); render(); };
  document.getElementById('seedRand').onclick = () => { state.seed = 1000 + Math.floor(Math.random() * 89999); state.variation = 1; render(); };
  document.getElementById('hdrPlay').onclick = togglePlay;
  document.getElementById('mainPlay').onclick = togglePlay;
  document.getElementById('expMulti').onclick = () => exportMidi(Object.keys(state.slots).filter(k => state.slots[k].on));
  document.getElementById('expMelody').onclick = () => exportMidi(['melody']);
  document.querySelectorAll('nav.bottom button').forEach(b => { b.onclick = () => { state.tab = b.dataset.nav; render(); }; });
  render();
})();
</script>
</body>
</html>`;
}

export function downloadStandaloneHtml(): string {
  const html = buildStandaloneStudioHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const filename = 'GothicPulse-Studio.html';
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return filename;
}
