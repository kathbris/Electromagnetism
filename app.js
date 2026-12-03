/* Left-Hand Rules Trainer — electron flow (− to +) convention
 * Tab 1: Left-hand rule for conductors
 * Tab 2: Left-hand rule for coils
 * Tab 3: Fleming's left-hand rule for generators
 * Plain HTML/CSS/JS — no external dependencies (Brightspace / GitHub Pages friendly).
 */
(() => {
  'use strict';

  /* ---------------- Utilities ---------------- */
  const rand = (a) => a[Math.floor(Math.random() * a.length)];
  const coin = () => Math.random() < 0.5;
  const f = (n) => Number(n).toFixed(1);

  // Arrowhead whose TIP is at (x, y), pointing at screen angle angDeg (0 = right, 90 = down)
  function head(x, y, angDeg, s, cls) {
    const a = (angDeg * Math.PI) / 180, c = Math.cos(a), si = Math.sin(a);
    const bx = x - c * s * 1.6, by = y - si * s * 1.6;
    const nx = -si * s * 0.8, ny = c * s * 0.8;
    return `<polygon class="${cls}" points="${f(x)},${f(y)} ${f(bx + nx)},${f(by + ny)} ${f(bx - nx)},${f(by - ny)}"/>`;
  }
  // Arrowhead centred on (x, y) — used on circles and coil turns
  function midHead(x, y, angDeg, s, cls) {
    const a = (angDeg * Math.PI) / 180;
    return head(x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.8, angDeg, s, cls);
  }
  function line(x1, y1, x2, y2, cls) {
    return `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" class="${cls}"/>`;
  }
  function arrow(x1, y1, x2, y2, lineCls, headCls, s = 7) {
    const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    const a = (ang * Math.PI) / 180;
    const ex = x2 - Math.cos(a) * s * 1.4, ey = y2 - Math.sin(a) * s * 1.4;
    return line(x1, y1, ex, ey, lineCls) + head(x2, y2, ang, s, headCls);
  }
  function dblArrow(x1, y1, x2, y2) {
    const ang = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    return line(x1, y1, x2, y2, 'unk-line') + head(x2, y2, ang, 6, 'unk-head') + head(x1, y1, ang + 180, 6, 'unk-head');
  }
  function txt(x, y, s, cls = 'lbl', anchor = 'middle') {
    return `<text x="${f(x)}" y="${f(y)}" class="${cls}" text-anchor="${anchor}" dominant-baseline="central">${s}</text>`;
  }
  function svgWrap(inner, label) {
    return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">${inner}</svg>`;
  }
  // Conductor cross-section (end view). type: 'out' (dot), 'in' (cross), '?'
  function conductorEnd(cx, cy, r, type) {
    let g = `<circle cx="${cx}" cy="${cy}" r="${r}" class="copper"/>`;
    if (type === 'out') g += `<circle cx="${cx}" cy="${cy}" r="${f(r * 0.24)}" class="on-copper"/>`;
    else if (type === 'in') {
      const k = r * 0.5;
      g += line(cx - k, cy - k, cx + k, cy + k, 'on-copper-line') + line(cx - k, cy + k, cx + k, cy - k, 'on-copper-line');
    } else g += txt(cx, cy + 1, '?', 'pole-txt');
    return g;
  }
  // Small flux symbol (side view). type: 'out', 'in', '?'
  function fluxSymbol(cx, cy, type) {
    if (type === '?') return txt(cx, cy, '?', 'q-small');
    let g = `<circle cx="${cx}" cy="${cy}" r="11" class="sym-bg"/>`;
    if (type === 'out') g += `<circle cx="${cx}" cy="${cy}" r="3.5" class="sym"/>`;
    else g += line(cx - 5.5, cy - 5.5, cx + 5.5, cy + 5.5, 'sym-line') + line(cx - 5.5, cy + 5.5, cx + 5.5, cy - 5.5, 'sym-line');
    return g;
  }

  const CUR_WORD = { out: 'out of the page (toward you, •)', in: 'into the page (away from you, ×)' };

  /* =========================================================
   * TAB 1 — LEFT-HAND RULE FOR CONDUCTORS
   * Thumb = electron flow, fingers = flux.
   * End view: electron flow out (•) → flux clockwise; in (×) → counter-clockwise.
   * Side view: electron flow to the right → flux into page above, out of page below.
   * ======================================================= */
  function genConductor(mode) {
    const view = rand(['end', 'side']);
    const find = mode === 'mixed' ? rand(['flux', 'current']) : mode;
    let g = '', prompt, options, correct, expl, caption, label;

    if (view === 'end') {
      const cur = rand(['out', 'in']);
      const flux = cur === 'out' ? 'cw' : 'ccw';
      [64, 104].forEach((r) => {
        g += `<circle cx="200" cy="150" r="${r}" class="flux-line"/>`;
        if (find !== 'flux') {
          [270, 0, 90, 180].forEach((t) => {
            const a = (t * Math.PI) / 180;
            g += midHead(200 + r * Math.cos(a), 150 + r * Math.sin(a), t + (flux === 'cw' ? 90 : -90), 7, 'flux-head');
          });
        }
      });
      if (find === 'flux') { g += txt(200, 30, '?', 'q') + txt(200, 270, '?', 'q'); }
      g += conductorEnd(200, 150, 30, find === 'current' ? '?' : cur);
      caption = 'End view of the conductor. Blue circles are magnetic lines of flux.';
      const fluxW = flux === 'cw' ? 'clockwise' : 'counter-clockwise';
      if (find === 'flux') {
        prompt = 'The electron flow in the conductor is shown. Which way does the magnetic flux circle the conductor?';
        options = [{ v: 'cw', t: 'Clockwise ↻' }, { v: 'ccw', t: 'Counter-clockwise ↺' }];
        correct = flux;
        label = `End view of a conductor with electron flow ${CUR_WORD[cur]}. Flux direction unknown.`;
        expl = `<p>Grasp the conductor with your <strong>left hand</strong> and point your thumb ${CUR_WORD[cur]} — the direction of electron flow.</p><p>Your fingers curl <strong>${fluxW}</strong>, so the flux circles the conductor ${fluxW}.</p>`;
      } else {
        prompt = 'The direction of the flux around the conductor is shown. Which way is the electron flow in the conductor?';
        options = [{ v: 'out', t: 'Out of the page, toward you (•)' }, { v: 'in', t: 'Into the page, away from you (×)' }];
        correct = cur;
        label = `End view of a conductor with flux circling ${fluxW}. Electron flow unknown.`;
        expl = `<p>Grasp the conductor with your <strong>left hand</strong> so your fingers curl ${fluxW}, matching the flux.</p><p>Your thumb points <strong>${CUR_WORD[cur]}</strong> — that is the direction of electron flow.</p>`;
      }
      return { svg: svgWrap(g, label), caption, prompt, options, correct, expl, key: `end-${find}-${cur}` };
    }

    // Side view
    const dir = rand(['right', 'left']);
    const above = dir === 'right' ? 'in' : 'out';
    const below = above === 'in' ? 'out' : 'in';
    [110, 200, 290].forEach((x) => { g += `<ellipse cx="${x}" cy="150" rx="13" ry="55" class="flux-ring"/>`; });
    g += `<rect x="30" y="138" width="340" height="24" rx="8" class="copper"/>`;
    [110, 200, 290].forEach((x) => {
      g += fluxSymbol(x, 95, find === 'flux' ? '?' : above);
      g += fluxSymbol(x, 205, find === 'flux' ? '?' : below);
    });
    if (find !== 'current') {
      g += dir === 'right' ? arrow(60, 150, 345, 150, 'e-line-on', 'e-head-on', 6) : arrow(340, 150, 55, 150, 'e-line-on', 'e-head-on', 6);
      g += txt(dir === 'right' ? 62 : 338, 122, 'e⁻ flow', 'e-txt');
    } else {
      g += txt(200, 150, '?', 'q-small');
      g += txt(60, 122, 'e⁻ flow ?', 'e-txt');
    }
    caption = 'Side view of the conductor. Dashed blue rings show flux in perspective; • = out of the page, × = into the page.';
    const dirW = dir === 'right' ? 'to the right' : 'to the left';
    const aboveW = above === 'in' ? 'into' : 'out of';
    const belowW = below === 'in' ? 'into' : 'out of';
    if (find === 'flux') {
      prompt = 'Electron flow along the conductor is shown. What is the direction of the flux above and below the conductor?';
      options = [
        { v: 'inAbove', t: 'Above: into the page (×) · Below: out of the page (•)' },
        { v: 'outAbove', t: 'Above: out of the page (•) · Below: into the page (×)' },
      ];
      correct = above === 'in' ? 'inAbove' : 'outAbove';
      label = `Side view of a conductor with electron flow ${dirW}. Flux direction unknown.`;
      expl = `<p>Grasp the conductor with your <strong>left hand</strong>, thumb pointing ${dirW} (electron flow).</p><p>Your fingers wrap over the top going <strong>${aboveW} the page</strong> and come back underneath <strong>${belowW} the page</strong>.</p>`;
    } else {
      prompt = 'The flux around the conductor is shown. Which way is the electron flow in the conductor?';
      options = [{ v: 'right', t: 'Left → right' }, { v: 'left', t: 'Right → left' }];
      correct = dir;
      label = `Side view of a conductor. Flux is ${aboveW} the page above and ${belowW} the page below. Electron flow unknown.`;
      expl = `<p>Wrap your <strong>left hand</strong> around the conductor so your fingers go ${aboveW} the page above the conductor and ${belowW} the page below it.</p><p>Your thumb points <strong>${dirW}</strong>, so electron flow is ${dir === 'right' ? 'left → right' : 'right → left'}.</p>`;
    }
    return { svg: svgWrap(g, label), caption, prompt, options, correct, expl, key: `side-${find}-${dir}` };
  }

  /* =========================================================
   * TAB 2 — LEFT-HAND RULE FOR COILS
   * Fingers curl with electron flow, thumb points to North.
   * Geometry: front (solid) turns drawn over the core, back (dashed) behind.
   * Winding 'A': front turns run bottom-left → top-right.
   * Winding 'B': front turns run top-left → bottom-right.
   * Electrons travelling UP across the front turns → North on the RIGHT.
   * ======================================================= */
  function coilSvg(o) {
    const x0 = 110, p = 36, n = 5, top = 100, bot = 180;
    const sY = o.hand === 'A' ? bot : top;
    const oY = o.hand === 'A' ? top : bot;
    let back = '', front = '', heads = '';
    for (let i = 0; i < n; i++) {
      const x = x0 + i * p;
      front += line(x, sY, x + p / 2, oY, 'wire');
      back += line(x + p / 2, oY, x + p, sY, 'wire-back');
      if (o.frontUp !== null && o.frontUp !== undefined) {
        // direction vector from bottom point to top point (or reverse)
        const bx = sY === bot ? x : x + p / 2;
        const tx = sY === bot ? x + p / 2 : x;
        let ang = (Math.atan2(top - bot, tx - bx) * 180) / Math.PI; // upward
        if (!o.frontUp) ang += 180;
        heads += midHead(x + p / 4, 140, ang, 6.5, 'e-head');
      }
    }
    const xEnd = x0 + n * p;
    let g = back;
    g += `<rect x="70" y="112" width="260" height="56" rx="4" class="core"/>`;
    g += txt(90, 141, o.poleL, 'core-txt') + txt(310, 141, o.poleR, 'core-txt');
    g += front + heads;
    g += `<path d="M ${x0} ${sY} H 40 V 249" class="wire"/>`;
    g += `<path d="M ${xEnd} ${sY} H 360 V 249" class="wire"/>`;
    g += `<circle cx="40" cy="263" r="14" class="term"/>` + txt(40, 264, o.termA, 'term-txt') + txt(66, 266, 'A', 'lbl');
    g += `<circle cx="360" cy="263" r="14" class="term"/>` + txt(360, 264, o.termB, 'term-txt') + txt(334, 266, 'B', 'lbl');
    if (o.frontUp !== null && o.frontUp !== undefined) g += txt(200, 210, 'e⁻ flow shown on front turns', 'e-txt');
    return g;
  }

  function genCoil(mode) {
    const hand = rand(['A', 'B']);
    const aNeg = coin();
    const frontUp = (hand === 'A') === aNeg;
    const northRight = frontUp;
    const poleL = northRight ? 'S' : 'N';
    const poleR = northRight ? 'N' : 'S';
    const entry = aNeg ? 'A' : 'B';
    const exit = aNeg ? 'B' : 'A';
    const upW = frontUp ? 'upward' : 'downward';
    const nSide = northRight ? 'right' : 'left';
    const sSide = northRight ? 'left' : 'right';
    const find = mode === 'mixed' ? rand(['pole', 'current']) : mode;
    const caption = 'Coil wound on an iron core. Solid turns are on the front (facing you); dashed turns are behind the core. Terminals A and B connect to a DC source.';
    let g, prompt, options, correct, expl, label, key;

    if (find === 'pole') {
      const givenAs = rand(['terminals', 'arrows']);
      const askEnd = rand(['left', 'right']);
      g = coilSvg({
        hand,
        termA: givenAs === 'terminals' ? (aNeg ? '−' : '+') : '',
        termB: givenAs === 'terminals' ? (aNeg ? '+' : '−') : '',
        frontUp: givenAs === 'arrows' ? frontUp : null,
        poleL: '?', poleR: '?',
      });
      prompt = givenAs === 'terminals'
        ? `The polarity of the supply at terminals A and B is shown. Which magnetic pole forms at the <strong>${askEnd.toUpperCase()}</strong> end of the core?`
        : `The direction of electron flow across the front turns is shown. Which magnetic pole forms at the <strong>${askEnd.toUpperCase()}</strong> end of the core?`;
      options = [{ v: 'N', t: 'North (N)' }, { v: 'S', t: 'South (S)' }];
      correct = askEnd === 'left' ? poleL : poleR;
      label = givenAs === 'terminals'
        ? `Coil with terminal A ${aNeg ? 'negative' : 'positive'} and terminal B ${aNeg ? 'positive' : 'negative'}. Poles unknown.`
        : `Coil with electron flow travelling ${upW} across the front turns. Poles unknown.`;
      const s1 = givenAs === 'terminals'
        ? `<p>Electron flow leaves the negative terminal, so electrons enter the coil at terminal <strong>${entry}</strong>. Following the winding, they travel <strong>${upW}</strong> across the front (solid) turns.</p>`
        : `<p>The arrows show electrons travelling <strong>${upW}</strong> across the front (solid) turns.</p>`;
      expl = s1 + `<p>Curl the fingers of your <strong>left hand</strong> around the coil in that direction. Your thumb points <strong>${nSide}</strong>, so the ${nSide} end is North and the ${sSide} end is South.</p><p>The ${askEnd} end is <strong>${correct === 'N' ? 'North' : 'South'}</strong>.</p>`;
      key = `pole-${givenAs}-${hand}-${aNeg}-${askEnd}`;
    } else {
      const askAs = rand(['terminal', 'arrows']);
      const askTerm = rand(['A', 'B']);
      g = coilSvg({
        hand,
        termA: askAs === 'terminal' ? '?' : '',
        termB: askAs === 'terminal' ? '?' : '',
        frontUp: null,
        poleL, poleR,
      });
      label = `Coil with North on the ${nSide} end and South on the ${sSide} end. Current direction unknown.`;
      const s1 = `<p>North is on the <strong>${nSide}</strong> end, so point your <strong>left thumb</strong> ${nSide}. Your fingers then curl <strong>${upW}</strong> across the front (solid) turns — that is the direction of electron flow.</p>`;
      if (askAs === 'terminal') {
        prompt = `The magnetic poles of the core are shown. What is the polarity of terminal <strong>${askTerm}</strong>?`;
        options = [{ v: 'neg', t: 'Negative (−)' }, { v: 'pos', t: 'Positive (+)' }];
        correct = (askTerm === entry) ? 'neg' : 'pos';
        expl = s1 + `<p>For this winding, electrons moving ${upW} across the front must enter at terminal <strong>${entry}</strong> and leave at terminal ${exit}. Electron flow leaves the negative terminal, so ${entry} is negative (−) and ${exit} is positive (+).</p><p>Terminal ${askTerm} is <strong>${correct === 'neg' ? 'negative (−)' : 'positive (+)'}</strong>.</p>`;
      } else {
        prompt = 'The magnetic poles of the core are shown. Which way does electron flow travel across the <strong>front</strong> (solid) turns?';
        options = [{ v: 'up', t: 'Upward ↑ across the front turns' }, { v: 'down', t: 'Downward ↓ across the front turns' }];
        correct = frontUp ? 'up' : 'down';
        expl = s1;
      }
      key = `cur-${askAs}-${askTerm}-${hand}-${aNeg}`;
    }
    return { svg: svgWrap(g, label), caption, prompt, options, correct, expl, key };
  }

  /* =========================================================
   * TAB 3 — FLEMING'S LEFT-HAND RULE FOR GENERATORS (electron flow)
   * Thumb = motion of conductor relative to field, first finger = flux (N→S),
   * second finger = induced electron flow.
   * Math coords (x right, y up, z out of page): e⁻ direction = −(v × B).
   * ======================================================= */
  const DIRV = { up: [0, 1], down: [0, -1], left: [-1, 0], right: [1, 0] };
  const OPP = { up: 'down', down: 'up', left: 'right', right: 'left' };
  function fluxVec(orient, nFirst) {
    // nFirst: N pole on the left (h) or on top (v). Flux runs N → S.
    if (orient === 'h') return nFirst ? [1, 0] : [-1, 0];
    return nFirst ? [0, -1] : [0, 1];
  }
  function inducedFlow(orient, nFirst, vrel) {
    const B = fluxVec(orient, nFirst), v = DIRV[vrel];
    const cz = v[0] * B[1] - v[1] * B[0];
    return -cz > 0 ? 'out' : 'in';
  }

  function genSvg(o) {
    let g = '';
    if (o.orient === 'h') {
      // magnet motion indicator positions use magnet centres x = 55 and 345
      [{ x: 20, lab: o.nFirst ? 'N' : 'S' }, { x: 310, lab: o.nFirst ? 'S' : 'N' }].forEach((p) => {
        const lab = o.fluxKnown ? p.lab : '?';
        const cls = !o.fluxKnown ? 'pole-u' : (lab === 'N' ? 'pole-n' : 'pole-s');
        g += `<rect x="${p.x}" y="75" width="70" height="150" rx="6" class="${cls}"/>` + txt(p.x + 35, 151, lab, 'pole-txt');
      });
      [95, 150, 205].forEach((y) => {
        if (y === 150) g += line(90, y, 168, y, 'flux-line') + line(232, y, 310, y, 'flux-line');
        else g += line(90, y, 310, y, 'flux-line');
        if (o.fluxKnown) [130, 280].forEach((x) => { g += midHead(x, y, o.nFirst ? 0 : 180, 6.5, 'flux-head'); });
      });
      if (o.magnetMotion) {
        [55, 345].forEach((x) => {
          if (o.magnetMotion === '?') g += dblArrow(x, 22, x, 66) + txt(x + 18, 30, '?', 'q-small');
          else if (o.magnetMotion === 'up') g += arrow(x, 68, x, 18, 'motion-line', 'motion-head');
          else g += arrow(x, 232, x, 282, 'motion-line', 'motion-head');
        });
      }
      if (o.conductorMotion === '?') g += dblArrow(200, 45, 200, 255) + txt(220, 45, '?', 'q-small');
      g += conductorEnd(200, 150, 26, o.cond);
      if (o.magnetMotion) g += txt(200, 189, 'stationary', 'stat-txt');
      if (o.conductorMotion === 'up') g += arrow(200, 120, 200, 40, 'motion-line', 'motion-head') + txt(238, 52, 'motion', 'motion-txt');
      if (o.conductorMotion === 'down') g += arrow(200, 180, 200, 260, 'motion-line', 'motion-head') + txt(238, 248, 'motion', 'motion-txt');
    } else {
      [{ y: 15, lab: o.nFirst ? 'N' : 'S' }, { y: 230, lab: o.nFirst ? 'S' : 'N' }].forEach((p) => {
        const lab = o.fluxKnown ? p.lab : '?';
        const cls = !o.fluxKnown ? 'pole-u' : (lab === 'N' ? 'pole-n' : 'pole-s');
        g += `<rect x="90" y="${p.y}" width="220" height="55" rx="6" class="${cls}"/>` + txt(200, p.y + 28, lab, 'pole-txt');
      });
      [130, 200, 270].forEach((x) => {
        if (x === 200) g += line(x, 70, x, 124, 'flux-line') + line(x, 176, x, 230, 'flux-line');
        else g += line(x, 70, x, 230, 'flux-line');
        if (o.fluxKnown) [97, 210].forEach((y) => { g += midHead(x, y, o.nFirst ? 90 : 270, 6.5, 'flux-head'); });
      });
      if (o.magnetMotion) {
        [42, 257].forEach((y) => {
          if (o.magnetMotion === '?') g += dblArrow(322, y, 388, y) + txt(355, y - 18, '?', 'q-small');
          else if (o.magnetMotion === 'right') g += arrow(318, y, 388, y, 'motion-line', 'motion-head');
          else g += arrow(82, y, 12, y, 'motion-line', 'motion-head');
        });
      }
      if (o.conductorMotion === '?') g += dblArrow(70, 150, 330, 150) + txt(345, 150, '?', 'q-small');
      g += conductorEnd(200, 150, 26, o.cond);
      if (o.conductorMotion === 'right') g += arrow(230, 150, 330, 150, 'motion-line', 'motion-head') + txt(300, 132, 'motion', 'motion-txt');
      if (o.conductorMotion === 'left') g += arrow(170, 150, 70, 150, 'motion-line', 'motion-head') + txt(100, 132, 'motion', 'motion-txt');
      if (o.magnetMotion) g += txt(236, 182, 'stationary', 'stat-txt');
    }
    return g;
  }

  function genGenerator(mode, allowMoving) {
    const orient = rand(['h', 'v']);
    const nFirst = coin();
    const fieldMoving = allowMoving && coin();
    const shown = orient === 'h' ? rand(['up', 'down']) : rand(['left', 'right']);
    const vrel = fieldMoving ? OPP[shown] : shown;
    const cur = inducedFlow(orient, nFirst, vrel);
    const find = mode === 'mixed' ? rand(['current', 'flux', 'motion']) : mode;

    const svgInner = genSvg({
      orient, nFirst,
      fluxKnown: find !== 'flux',
      cond: find === 'current' ? '?' : cur,
      conductorMotion: fieldMoving ? null : (find === 'motion' ? '?' : shown),
      magnetMotion: fieldMoving ? (find === 'motion' ? '?' : shown) : null,
    });

    const fluxW = orient === 'h'
      ? (nFirst ? 'left → right (N pole on the left)' : 'right → left (N pole on the right)')
      : (nFirst ? 'top → bottom (N pole on top)' : 'bottom → top (N pole on the bottom)');
    const who = fieldMoving ? 'Magnets move' : 'Conductor moves';
    let prompt, options, correct;

    if (find === 'current') {
      prompt = 'Determine the direction of the <strong>induced electron flow</strong> in the conductor.';
      options = [{ v: 'out', t: 'Out of the page, toward you (•)' }, { v: 'in', t: 'Into the page, away from you (×)' }];
      correct = cur;
    } else if (find === 'flux') {
      prompt = 'Determine the <strong>direction of the magnetic flux</strong> (which pole is North).';
      options = orient === 'h'
        ? [{ v: 'n1', t: 'N on the left — flux left → right' }, { v: 'n0', t: 'N on the right — flux right → left' }]
        : [{ v: 'n1', t: 'N on top — flux top → bottom' }, { v: 'n0', t: 'N on the bottom — flux bottom → top' }];
      correct = nFirst ? 'n1' : 'n0';
    } else {
      prompt = fieldMoving
        ? 'The conductor is stationary. Determine which way the <strong>magnets are moving</strong>.'
        : 'Determine which way the <strong>conductor is moving</strong> through the field.';
      const dirs = orient === 'h' ? ['up', 'down'] : ['left', 'right'];
      const sym = { up: '↑', down: '↓', left: '←', right: '→' };
      options = dirs.map((d) => ({ v: d, t: `${who} ${d} ${sym[d]}` }));
      correct = shown;
    }

    const ans = (k) => (find === k ? ' <strong>← answer</strong>' : '');
    let expl = '';
    if (fieldMoving) {
      expl += `<p>The thumb shows motion of the conductor <em>relative to the field</em>. The magnets move ${shown}, so relative to the field the conductor moves <strong>${vrel}</strong>${find === 'motion' ? ` — therefore the magnets must be moving ${shown}` : ''}.</p>`;
    }
    expl += '<p>Using your <strong>left hand</strong> with thumb, first finger and second finger at right angles:</p><ul>';
    expl += `<li><b>Thumb</b> (relative motion of conductor): ${vrel}${ans('motion')}</li>`;
    expl += `<li><b>First finger</b> (flux, N → S): ${fluxW}${ans('flux')}</li>`;
    expl += `<li><b>Second finger</b> (induced electron flow): ${CUR_WORD[cur]}${ans('current')}</li></ul>`;
    expl += '<p>Line up the two known fingers with the diagram — the remaining finger gives the answer.</p>';

    const label = `Conductor between ${orient === 'h' ? 'side' : 'top and bottom'} magnet poles. ` +
      (find === 'flux' ? 'Pole polarity unknown. ' : `Flux ${fluxW}. `) +
      (find === 'current' ? 'Induced current unknown. ' : `Electron flow ${CUR_WORD[cur]}. `) +
      (find === 'motion' ? 'Motion unknown.' : `${who} ${shown}.`);
    const caption = (fieldMoving
      ? 'The conductor is stationary and the magnet assembly moves (green arrows). '
      : 'The conductor moves through the field (green arrow). ') +
      'Conductor shown in end view: • = toward you, × = away from you.';

    return {
      svg: svgWrap(svgInner, label), caption, prompt, options, correct, expl,
      key: `${orient}-${nFirst}-${fieldMoving}-${shown}-${find}`,
    };
  }

  /* ---------------- Tab definitions ---------------- */
  const TABS = [
    {
      id: 'cond',
      title: 'Left-Hand Rule for Conductors',
      modes: [['mixed', 'Mixed'], ['flux', 'Find flux direction'], ['current', 'Find electron flow']],
      gen: (st) => genConductor(st.mode),
      rule: `<p>Grasp the conductor with your <strong>left hand</strong>:</p>
        <ul><li><b>Thumb</b> → direction of electron flow (− to +)</li>
        <li><b>Curled fingers</b> → direction of the magnetic lines of flux around the conductor</li></ul>
        <p>In an end view, a <b>dot (•)</b> is the point of an arrow coming toward you (out of the page) and a <b>cross (×)</b> is the tail of an arrow going away from you (into the page).</p>
        <p>Reversing the current reverses the direction of the flux.</p>`,
    },
    {
      id: 'coil',
      title: 'Left-Hand Rule for Coils',
      modes: [['mixed', 'Mixed'], ['pole', 'Find the poles'], ['current', 'Find current direction']],
      gen: (st) => genCoil(st.mode),
      rule: `<p>Grasp the coil with your <strong>left hand</strong>:</p>
        <ul><li><b>Fingers</b> → curl around the turns in the direction of electron flow</li>
        <li><b>Thumb</b> → points to the <b>North</b> pole of the coil</li></ul>
        <ol><li>Electron flow leaves the <b>negative (−)</b> terminal and returns to the positive (+).</li>
        <li>Trace the wire into the coil and note which way electrons cross the <b>front</b> (solid) turns.</li>
        <li>Curl your left fingers that way; your thumb shows North.</li></ol>
        <p>Pole polarity depends on <b>both</b> the current direction and the direction the coil is wound.</p>`,
    },
    {
      id: 'gen',
      title: 'Fleming’s Left-Hand Rule for Generators',
      modes: [['mixed', 'Mixed'], ['current', 'Find induced current'], ['flux', 'Find flux direction'], ['motion', 'Find relative motion']],
      extra: true,
      gen: (st) => genGenerator(st.mode, st.moving),
      rule: `<p>Hold the thumb, first finger and second finger of your <strong>left hand</strong> at right angles to each other:</p>
        <ul><li><b>Thumb</b> → motion (thrust) of the conductor relative to the field</li>
        <li><b>First finger</b> → flux direction, from <b>N to S</b></li>
        <li><b>Second finger</b> → induced electron flow (− to +)</li></ul>
        <p>Only <em>relative</em> motion matters. If the conductor is stationary and the magnets move one way, the conductor is moving the <b>opposite</b> way relative to the field — point your thumb that way.</p>`,
    },
  ];

  /* ---------------- State & UI ---------------- */
  const state = {};
  TABS.forEach((t) => {
    state[t.id] = { mode: 'mixed', moving: true, ch: null, answered: false, att: 0, ok: 0, streak: 0, best: 0, lastKey: '' };
  });
  let activeId = 'cond';

  function buildPanel(t) {
    const panel = document.getElementById(`panel-${t.id}`);
    const opts = t.modes.map(([v, l]) => `<option value="${v}">${l}</option>`).join('');
    panel.innerHTML = `
      <div class="panel-head">
        <h2>${t.title}</h2>
        <div class="controls">
          <label>Challenge type<select data-role="mode">${opts}</select></label>
          ${t.extra ? '<label class="check"><input type="checkbox" data-role="moving" checked> Include moving-magnet (stationary conductor) challenges</label>' : ''}
        </div>
      </div>
      <div class="workarea">
        <figure class="figure"><div data-role="fig"></div><figcaption data-role="cap"></figcaption></figure>
        <div class="qa">
          <p class="prompt" data-role="prompt"></p>
          <div class="options" role="group" aria-label="Answer choices" data-role="opts"></div>
          <div class="feedback" aria-live="polite" data-role="fb"></div>
          <div class="actions">
            <button type="button" class="btn" data-role="next">New challenge (N)</button>
            <button type="button" class="btn btn-ghost" data-role="hint">Show the rule</button>
          </div>
          <div class="stats" data-role="stats"></div>
        </div>
      </div>
      <details class="rule" data-role="rule"><summary>How to use the rule</summary>${t.rule}</details>`;

    const st = state[t.id];
    panel.querySelector('[data-role="mode"]').addEventListener('change', (e) => { st.mode = e.target.value; newChallenge(t); });
    const mv = panel.querySelector('[data-role="moving"]');
    if (mv) mv.addEventListener('change', (e) => { st.moving = e.target.checked; newChallenge(t); });
    panel.querySelector('[data-role="next"]').addEventListener('click', () => newChallenge(t));
    panel.querySelector('[data-role="hint"]').addEventListener('click', () => {
      const d = panel.querySelector('[data-role="rule"]');
      d.open = !d.open;
      if (d.open) d.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  }

  function q(t, role) { return document.querySelector(`#panel-${t.id} [data-role="${role}"]`); }

  function newChallenge(t) {
    const st = state[t.id];
    let ch, tries = 0;
    do { ch = t.gen(st); tries++; } while (ch.key === st.lastKey && tries < 8);
    st.lastKey = ch.key;
    st.ch = ch;
    st.answered = false;
    q(t, 'fig').innerHTML = ch.svg;
    q(t, 'cap').textContent = ch.caption;
    q(t, 'prompt').innerHTML = ch.prompt;
    q(t, 'fb').innerHTML = '';
    const box = q(t, 'opts');
    box.innerHTML = '';
    ch.options.forEach((o, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.v = o.v;
      b.innerHTML = `<span class="key">${i + 1}.</span> ${o.t}`;
      b.addEventListener('click', () => answer(t, o.v));
      box.appendChild(b);
    });
    renderStats(t);
  }

  function answer(t, v) {
    const st = state[t.id];
    if (st.answered || !st.ch) return;
    st.answered = true;
    const ok = v === st.ch.correct;
    st.att++;
    if (ok) { st.ok++; st.streak++; st.best = Math.max(st.best, st.streak); } else st.streak = 0;
    q(t, 'opts').querySelectorAll('.opt').forEach((b) => {
      b.disabled = true;
      if (b.dataset.v === st.ch.correct) b.classList.add('correct');
      else if (b.dataset.v === v) b.classList.add('wrong');
    });
    q(t, 'fb').innerHTML = `<p class="result ${ok ? 'ok' : 'bad'}">${ok ? '✔ Correct!' : '✘ Not quite — the correct answer is highlighted.'}</p><div class="why">${st.ch.expl}</div>`;
    renderStats(t);
    q(t, 'next').focus();
  }

  function renderStats(t) {
    const st = state[t.id];
    const pct = st.att ? Math.round((st.ok / st.att) * 100) : 0;
    q(t, 'stats').innerHTML = `<span>Score: <b>${st.ok} / ${st.att}</b> (${pct}%)</span><span>Streak: <b>${st.streak}</b></span><span>Best streak: <b>${st.best}</b></span>`;
    let a = 0, o = 0;
    TABS.forEach((x) => { a += state[x.id].att; o += state[x.id].ok; });
    document.getElementById('sessionScore').textContent = `Session: ${o} / ${a}${a ? ` (${Math.round((o / a) * 100)}%)` : ''}`;
  }

  function activate(id, focusTab) {
    activeId = id;
    TABS.forEach((t) => {
      const on = t.id === id;
      const tab = document.getElementById(`tab-${t.id}`);
      tab.classList.toggle('active', on);
      tab.setAttribute('aria-selected', String(on));
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(`panel-${t.id}`).hidden = !on;
      if (on && focusTab) tab.focus();
    });
  }

  /* ---------------- Init ---------------- */
  TABS.forEach((t) => { buildPanel(t); newChallenge(t); });

  TABS.forEach((t, i) => {
    const tab = document.getElementById(`tab-${t.id}`);
    tab.addEventListener('click', () => activate(t.id));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const n = (i + (e.key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
        activate(TABS[n].id, true);
      }
    });
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    TABS.forEach((t) => {
      Object.assign(state[t.id], { att: 0, ok: 0, streak: 0, best: 0 });
      newChallenge(t);
    });
  });

  document.addEventListener('keydown', (e) => {
    const tag = (e.target && e.target.tagName) || '';
    if (['SELECT', 'INPUT', 'TEXTAREA'].includes(tag) || e.ctrlKey || e.metaKey || e.altKey) return;
    const t = TABS.find((x) => x.id === activeId);
    const st = state[t.id];
    if (e.key.toLowerCase() === 'n') { newChallenge(t); return; }
    const idx = parseInt(e.key, 10) - 1;
    if (!Number.isNaN(idx) && st.ch && idx >= 0 && idx < st.ch.options.length) answer(t, st.ch.options[idx].v);
  });
})();
