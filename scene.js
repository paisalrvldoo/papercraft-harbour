// scene.js — Golden Hour Harbour: 3D Pop-Up Papercraft Diorama & 8-Second Film
// Built from scratch with papercraft/lib/* and ./harbour-pieces.js (no example imports).
/*
PAPER SPEC (SKILL.md Section 3):
BRIEF      Tiny harbour at golden hour: fishing boats on printed water, a lighthouse on a folded headland,
           hanging lanterns, and a few gulls. Matte cardstock, thin cut edges, soft world-tinted shadows,
           tilt-shift macro lens looking down, hinged fold-up choreography, 8 s 16:9 MP4 with slow camera
           move and paper sound. No hero/walking, no sky/horizon/table in view.
SUBJECT    A sheltered golden-hour fishing cove: a curved limestone & plank quay wraps around a layered
           teal-navy harbour basin facing a 5-sail folded cliff headland crowned by a red-and-cream striped
           lighthouse. First look: the ochre fishing trawler & cream-sail sloop on printed water with the
           glowing lighthouse off-centre upper-left and warm hanging lanterns along the open wooden jetty.
STOCK      Matte warm cream cardstock (#f5efe4), kraft backs on folded panels, mirrored prints on crosses/sails,
           quiet paper fibre (P.felt 0.75-0.9, card normalScale 0.7, ground normalScale 0.9).
PALETTE    Derived fresh for golden-hour harbour: ground quay #dfd2be / #cdc0aa, plank #bd9d7c, sand #e5d4b6;
           water #468491 / #2d6175 / #1d4258 with foam #f1e9d8; headland #5b6c6a..#b6bca7 + turf #829166;
           lighthouse #efe3cb / #ba4236; boats #d89a38 / #cf5b48 / #42667a / #357978 + sail #f2e6cf;
           lit lanterns #ffbe52 / #e48a3c; deep plum ink #2d1e2b; warm-violet shadow leak #674666; haze #dba97f.
LIGHT      Golden hour low warm key #ffbf82 (ki 3.35, elev ~26 deg, dir [-0.82, 0.44, 0.37]), cool teal-blue
           frontal fill #8cb6cc (fi 0.88), hemisphere #ffe0bd / #5d7080 (si 0.42), shadow leak #674666,
           lit panes glow 1.35, warm lantern PointLight pools (lamp 3.6). Deep shadow box (distance 130, maxPenumbra 0.82).
LENS       26 deg vertical FOV, pitch 47 -> 43.5 deg down, focusBand 0.30..0.34, ramp 0.29, maxBlur 17->15.5 px@1080,
           greenDesat 0.08 (keeps teal water & accents true); big blurred foreground bollard, crates, net pile &
           lantern post overlapping bottom edge.
FORMAT     1280x720 16:9 interactive web page + 8.0 s 30 fps MP4 (renders/harbour-8s.mp4) with 48 kHz AAC audio.
GROUND     One continuous printed sheet (156 x 130 units, far beyond every camera angle): layered torn-paper
           teal-navy wave bands with cream foam crests, concentric boat ripple arcs, lantern reflection dashes,
           torn-paper cobble quay apron, plank dock strip, sandy headland cove, winding cliff path & flat-print guides.
LAYOUT     S-curved diagonal quay leading line (bends twice in frame) cradling the harbour basin; off-centre
           headland & lighthouse upper-left; open timber jetty mid-right; 5 varied boats in the sharp band;
           4 fishermen cottages & 15+ dense quay/coastal clusters (~200 standing cards across 22 distinct kinds).
MOTION     autoOpen: false; flat-stack hinged fold-up via H.cue/H.fold (8-15% overshoot, 4.5 Hz quiver, 0.05-0.1 s
           stagger): 0-0.65 s flat print -> ground/quay/jetty/cottages -> headland sails -> lighthouse -> boats &
           masts -> lantern gantries -> gulls (settled by ~4.3 s, leaving 3.7 s idle life: boat bob, lantern
           pendulum swing, gliding gull loops + V-wing flap, wind sway). Single committed 8 s camera orbit (~30 deg)
           + gentle dolly-in (64 -> 50) via glideSchedule + polarCameraPos, passing checkContinuity().
LIFE       4 harbour-native kinds: cottage chimney paper smoke puffs, golden sea-spray dust motes, drifting foam/
           feather flecks, plus 3 gliding V-wing paper gulls & 2 perched gulls (5 gulls total).
TYPES      prismFold (lighthouse tower, gallery rail, lamp room+cap), H.stack (5 headland cliff sails), platform
           (open timber jetty on posts; parallel-fold boat hulls), boxFold (4 fishermen cottages, trawler cabin),
           crossCard (masts, hanging ribbed lanterns, coastal pines, buoys, bunting posts), layeredCard/fanCard
           (sea grass, net piles, rocks), custom hinged V-wing gull, facing cards (crates, barrels, bollards,
           net racks, crab pots, fences, perched gulls).
SOUND      Harness warm paper flaps (FLAP_PRESETS.warm) logged on every H.fold + soft warm felt-piano harbour
           score via paper-music.js (paper mixed cleanly underneath, >= 80% energy below 1.5 kHz).
BANNED     No gloss/specular, no grey/black shadows, no sky/horizon/table, no straight ground edges >15% width,
           no flat fills or stamped clones, no countryside example imports or hexes, no Math.random.
QA         test, key (?diag=key), overview, midrise, time=0.3, time=2, time=4, time=7.5 + 3x edge/lantern/gull crops
           at 1280x720, zero page errors, measure.py --profile dusk, then 8 s 30 fps MP4 verified with ffprobe.
*/
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { glideSchedule, polarCameraPos, checkContinuity, smootherstep } from 'papercraft/lib/paper-motion.js';
import { FLAP_PRESETS } from 'papercraft/lib/paper-sound.js';
import { renderScoreOffline } from 'papercraft/lib/paper-music.js';
import { createHarness, MOODS } from './harness.js';
import {
  PAL,
  headlandSailOutline, paintHeadlandSail,
  buildLighthouse,
  buildTrawler, buildSailboat, buildDory,
  buildJetty,
  buildLanternGantry, buildLanternPost,
  buildGlidingGull, perchedGullSpec,
  buildCottage,
  bollardSpec, fishCrateSpec, barrelSpec, netRackSpec, netPileSpec,
  crabPotSpec, buoySpec, coastalRockSpec, seaGrassSpec, coastalTreeSpec,
  harbourFenceSpec, buntingPostSpec, beachedDinghySpec,
} from './harbour-pieces.js';

// ---- 1. Golden-hour lighting & harness configuration ----
const HARBOUR_GOLDEN = {
  key: '#ffbf82',
  ki: 3.35,
  dir: [-0.82, 0.44, 0.37],     // elevation ~26.1 deg, azimuth ~65 deg left & slightly front
  fill: '#8cb6cc',              // cool coastal teal-blue frontal fill
  fi: 0.88,
  sky: '#ffe0bd',
  skyG: '#5d7080',
  si: 0.42,
  leak: PAL.shadowLeak,         // warm-violet coastal shadow tint (never grey)
  wrap: 0.30,
  glow: 1.35,                   // warm glowing lighthouse lamp, hanging lanterns & cottage windows
  lamp: 3.6,                    // intimate warm PointLight pools around lanterns & jetty
  post: {
    exposure: 0.86,
    tint: [1.02, 0.99, 0.98],
    saturation: 1.0,
    contrast: 1.15,
    greenDesat: 0.08,           // preserve coastal teal water & muted sage greens
    aoTint: PAL.aoTint,
    shadowTint: '#2b1c33',
    shadowLift: 0.035,
    haze: PAL.haze,
    hazeStart: 38,
    hazeEnd: 98,
    hazeAmount: 0.24,
    vignette: 0.065,
    vignetteColor: '#24182c',
  },
};

const BOUNDS = { x0: -78, x1: 78, z0: -76, z1: 54 };

const H = createHarness({
  bounds: BOUNDS,
  ground: PAL.quayLight,
  stock: PAL.stock,
  view: { pitch: 47, dist: 64, fov: 26, target: [0.8, 1.8, -4.5] },
  testView: { dist: 36, target: [-0.5, 2.5, -3.0] },
  heroHeight: 3.6,
  mood: 'golden',
  moods: { ...MOODS, golden: HARBOUR_GOLDEN },
  autoOpen: false,
  roam: true,
  crossTurn: 40,
  flapVoicing: FLAP_PRESETS.warm,
  light: {
    target: new THREE.Vector3(-1, 0, -6),
    keyDir: HARBOUR_GOLDEN.dir,
    key: HARBOUR_GOLDEN.key,
    keyIntensity: HARBOUR_GOLDEN.ki,
    fill: HARBOUR_GOLDEN.fill,
    fillIntensity: HARBOUR_GOLDEN.fi,
    sky: HARBOUR_GOLDEN.sky,
    ground: HARBOUR_GOLDEN.skyG,
    skyIntensity: HARBOUR_GOLDEN.si,
    leak: PAL.shadowLeak,
    shadowExtent: 56,
    distance: 130,              // deeper shadow box for low 26 deg golden-hour sun
    mapSize: 4096,
    softness: 0.24,
    maxPenumbra: 0.82,          // keeps long golden-hour shadows crisp and shaped
  },
  lens: {
    focusBand: 0.31,
    ramp: 0.29,
    maxBlur: 17,
    nearGain: 1.6,
    depthWeight: 0.8,
    greenDesat: 0.08,
    aoTint: PAL.aoTint,
    shadowTint: '#2b1c33',
    haze: PAL.haze,
    hazeStart: 38,
    hazeEnd: 98,
    hazeAmount: 0.24,
    vignette: 0.065,
    vignetteColor: '#24182c',
  },
});

const { flags } = H;

// ---- 2. Harbour coastline geometry (S-curved diagonal leading line, bends twice in frame) ----
const QUAY_CTRL = [
  [38, -68],
  [28, -44],
  [20, -29],
  [13.8, -17.5],
  [11.2, -9.2],
  [8.6, -1.8],
  [4.8, 4.6],
  [-1.6, 7.6],
  [-10.2, 8.2],
  [-21.5, 10.6],
  [-36, 15.2],
  [-74, 24],
];
const QUAY_LINE = P2.pathLine(QUAY_CTRL, { step: 0.8 });

// Headland rocky promontory jutting into the harbour basin from upper-left
const HEADLAND_POLY = [
  [-82, -19.5], [-34, -18.5], [-21.5, -17.2], [-14.2, -16.2],
  [-9.2, -14.6], [-6.8, -12.2], [-7.5, -9.4], [-11.5, -7.8],
  [-16.8, -8.2], [-23.5, -10.2], [-36, -11.5], [-82, -11.8],
];

// Full water polygon: wraps past left/top edges, runs down QUAY_LINE to lower-left
const WATER_POLY = [
  [-84, -80], [38, -80],
  ...QUAY_LINE.pts,
  [-84, 26],
];

// Boat anchor positions (shared between printed water ripple rings and 3D boat placements)
const BOAT_SPOTS = [
  { id: 'trawler', x: -1.8, z: -2.6, rx: 4.1, rz: 1.9, yaw: 0.24 },
  { id: 'sailboat', x: -8.6, z: -1.2, rx: 3.4, rz: 1.65, yaw: -0.22 },
  { id: 'dory1', x: 3.6, z: -6.8, rx: 2.7, rz: 1.3, yaw: 0.36 },
  { id: 'dory2', x: 1.6, z: 2.6, rx: 2.6, rz: 1.25, yaw: -0.18 },
  { id: 'skiff', x: -6.2, z: 4.0, rx: 2.5, rz: 1.2, yaw: 0.32 },
];

// Winding footpath along the quay village and a little rocky path up the headland foot
const QUAY_PATH = P2.pathLine([
  [24, -44], [19.5, -26], [15.5, -13], [13.2, -1.5], [10.4, 7.2], [2.5, 11.4], [-9.5, 12.6], [-26, 17.2],
], { step: 0.7 });

const HEADLAND_PATH = P2.pathLine([
  [-24, -12.8], [-18.5, -11.4], [-13.5, -10.4], [-9.8, -11.5], [-11.8, -12.4],
], { step: 0.5 });

// ---- 3. Printed ground: layered torn-paper harbour water + stone/plank quay ----
H.printGround(({ g, ppu, X, Z, rnd, washes, torn, bandOf, line, drifts }) => {
  // Base warm limestone washes across the quay & surrounding ground
  washes([PAL.quayMid, PAL.quayLight, PAL.quayMid, PAL.sand, PAL.quayDark], {
    scales: [[55, 170, 440, 0.32], [180, 50, 145, 0.20], [520, 12, 34, 0.12]],
  });

  // 1) Printed Quay Cobblestone Apron (curved torn-paper stone plaza parallel to the shoreline)
  const cobbleBand = bandOf(QUAY_LINE.pts.map(([x, z]) => [x + 3.4, z + 2.4]), 4.4);
  torn(cobbleBand, PAL.quayMid, 'rgba(247,238,220,0.72)');

  // Printed dock timber plank promenade hugging the water's edge
  const plankEdge = bandOf(QUAY_LINE.pts.map(([x, z]) => [x + 1.0, z + 0.75]), 1.35);
  torn(plankEdge, PAL.plankGround, 'rgba(245,235,214,0.68)');
  g.save();
  g.strokeStyle = P2.rgba(PAL.timberDark, 0.42);
  g.lineWidth = 0.08 * ppu;
  for (let i = 0; i < QUAY_LINE.pts.length - 1; i += 2) {
    const [x0, z0] = QUAY_LINE.pts[i], [x1, z1] = QUAY_LINE.pts[i + 1];
    const tx = x1 - x0, tz = z1 - z0, n = Math.hypot(tx, tz) || 1;
    const nx = -tz / n, nz = tx / n;
    const cx = x0 + 1.0, cz = z0 + 0.75;
    g.beginPath();
    g.moveTo(X(cx - nx * 1.15), Z(cz - nz * 1.15));
    g.lineTo(X(cx + nx * 1.15), Z(cz + nz * 1.15));
    g.stroke();
  }
  g.restore();

  // 2) Harbour Basin Printed Paper Water — layered torn-paper wave bands in 4 blue-teal values!
  const waterRim = WATER_POLY.map(([x, z]) => [x + 0.9, z + 0.7]);
  torn(waterRim, PAL.waterFoamRim, 'rgba(252,246,232,0.8)');
  torn(WATER_POLY, PAL.waterShallow, 'rgba(245,238,222,0.75)');

  g.save();
  g.beginPath();
  WATER_POLY.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z))));
  g.closePath();
  g.clip();

  const waveBands = [
    { zOff: -48, amp: 2.2, col: PAL.waterDeep, fringe: 'rgba(235,230,214,0.34)' },
    { zOff: -33, amp: 1.9, col: PAL.waterMid, fringe: 'rgba(242,236,220,0.44)' },
    { zOff: -20, amp: 1.7, col: PAL.waterDeep, fringe: 'rgba(235,230,214,0.38)' },
    { zOff: -10, amp: 1.5, col: PAL.waterMid, fringe: 'rgba(245,238,222,0.52)' },
    { zOff: -2.2, amp: 1.2, col: '#255469', fringe: 'rgba(245,238,222,0.50)' },
    { zOff: 4.2, amp: 1.1, col: PAL.waterShallow, fringe: 'rgba(248,242,228,0.58)' },
  ];
  for (let b = 0; b < waveBands.length; b++) {
    const wb = waveBands[b];
    const poly = [];
    for (let x = -84; x <= 40; x += 2.2) {
      const scalloped = Math.abs(Math.sin(x * 0.28 + b * 1.7)) * 0.85;
      const z = wb.zOff + x * 0.14 + Math.sin(x * 0.12 + b * 1.4) * wb.amp - scalloped;
      poly.push([x, z]);
    }
    poly.push([40, wb.zOff - 16], [-84, wb.zOff - 16]);
    torn(poly, P2.rgba(wb.col, 0.86), wb.fringe);
  }

  // Printed cream paper foam crests along the inner quay edge
  g.strokeStyle = P2.rgba(PAL.foam, 0.78);
  g.lineWidth = 0.15 * ppu;
  g.setLineDash([1.15 * ppu, 0.7 * ppu]);
  g.beginPath();
  QUAY_LINE.pts.forEach(([x, z], i) => {
    const fx = x - 0.85, fz = z - 0.6;
    if (i === 0) g.moveTo(X(fx), Z(fz)); else g.lineTo(X(fx), Z(fz));
  });
  g.stroke();
  g.setLineDash([]);

  // Drifted cream & deep-teal ripple marks across the printed water
  g.lineCap = 'round';
  for (let k = 0; k < 400; k++) {
    const wx = -58 + rnd() * 86;
    const wz = -58 + rnd() * 76;
    const len = (0.7 + rnd() * 1.35) * ppu;
    const pale = k % 3 !== 0;
    g.strokeStyle = pale ? P2.rgba(PAL.foam, 0.65) : P2.rgba(PAL.waterDeep, 0.6);
    g.lineWidth = (pale ? 0.10 : 0.08) * ppu;
    g.beginPath();
    g.moveTo(X(wx) - len / 2, Z(wz));
    g.quadraticCurveTo(X(wx), Z(wz) - 0.14 * ppu, X(wx) + len / 2, Z(wz));
    g.stroke();
  }

  // Soft curved wake ripple arcs & subtle keel-footprint shadows under each boat (flat print previews what rises!)
  for (const b of BOAT_SPOTS) {
    g.save();
    g.translate(X(b.x), Z(b.z));
    g.rotate(-b.yaw);
    g.fillStyle = P2.rgba(PAL.waterDeep, 0.36);
    g.beginPath();
    g.ellipse(0, 0, b.rx * 0.76 * ppu, b.rz * 0.60 * ppu, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = P2.rgba(PAL.foam, 0.48);
    g.lineWidth = 0.09 * ppu;
    g.beginPath();
    g.ellipse(0, 0, b.rx * 1.12 * ppu, b.rz * 1.12 * ppu, 0, 0.25, 1.35);
    g.stroke();
    g.beginPath();
    g.ellipse(0, 0, b.rx * 1.12 * ppu, b.rz * 1.12 * ppu, 0, 1.85, 2.85);
    g.stroke();
    g.beginPath();
    g.ellipse(0, 0, b.rx * 1.12 * ppu, b.rz * 1.12 * ppu, 0, 3.45, 4.75);
    g.stroke();
    g.beginPath();
    g.ellipse(0, 0, b.rx * 1.12 * ppu, b.rz * 1.12 * ppu, 0, 5.1, 6.0);
    g.stroke();
    g.restore();
  }

  // Printed warm golden lantern reflection dashes on the water near the jetty & trawler
  const refSpots = [[5.5, -1.6], [6.8, -0.5], [4.2, 2.2], [-1.5, -1.4], [-9.2, -9.0]];
  for (const [rx, rz] of refSpots) {
    for (let j = 0; j < 7; j++) {
      const dy = j * 0.42 + rnd() * 0.15;
      const wDash = (1.05 - j * 0.10) * ppu;
      g.strokeStyle = P2.rgba(PAL.lanternGlow, 0.46 - j * 0.05);
      g.lineWidth = 0.10 * ppu;
      g.beginPath();
      g.moveTo(X(rx + (rnd() - 0.5) * 0.5) - wDash / 2, Z(rz + dy));
      g.lineTo(X(rx + (rnd() - 0.5) * 0.5) + wDash / 2, Z(rz + dy));
      g.stroke();
    }
  }
  g.restore(); // end water clip

  // 3) Headland Coastal Cape & Sandy Cove on top of water edge
  const hlRim = HEADLAND_POLY.map(([x, z]) => [x + 0.65, z + 0.55]);
  torn(hlRim, PAL.foam, 'rgba(248,242,226,0.78)');
  torn(HEADLAND_POLY, PAL.sand, 'rgba(245,235,214,0.72)');
  const hlTurf = HEADLAND_POLY.map(([x, z]) => [x - 0.85, z * 0.92 - 0.9]);
  torn(hlTurf, P2.mix(PAL.quayLight, PAL.cliffGrass, 0.34), 'rgba(245,238,220,0.6)');
  torn(bandOf(HEADLAND_PATH.pts, 0.75), PAL.quayLight, 'rgba(250,244,228,0.65)');

  // Faint printed lighthouse stone footprint ring visible during 0..0.65 s flat print
  g.save();
  g.strokeStyle = P2.rgba(PAL.ink, 0.28);
  g.lineWidth = 0.08 * ppu;
  g.setLineDash([0.35 * ppu, 0.28 * ppu]);
  g.beginPath();
  g.arc(X(-12.2), Z(-11.8), 2.3 * ppu, 0, Math.PI * 2);
  g.stroke();
  g.setLineDash([]);
  g.restore();

  // 4) Winding Quay Village Cobble Path
  torn(bandOf(QUAY_PATH.pts, 1.45), PAL.sand, 'rgba(252,245,230,0.7)');
  line(QUAY_PATH.pts, 0.65, P2.rgba('#f4ead4', 0.45));

  // Cobblestone courses & coastal pebbles gathered in drifts on the quay
  drifts((px, py) => {
    const wx = BOUNDS.x0 + px / ppu, wz = BOUNDS.z0 + py / ppu;
    if (wx < 4 && wz < 7 && wz > -10 && wx > -20) return;
    if (rnd() < 0.62) {
      g.fillStyle = P2.rgba(rnd() < 0.5 ? PAL.quayDark : PAL.lhStone, 0.46);
      g.beginPath();
      g.ellipse(px, py, (0.14 + rnd() * 0.14) * ppu, (0.10 + rnd() * 0.10) * ppu, rnd() * 3, 0, Math.PI * 2);
      g.fill();
    } else {
      g.strokeStyle = P2.rgba(PAL.seaGrass, 0.62);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(px, py);
      g.lineTo(px + (rnd() - 0.5) * 3, py - 4.5 - rnd() * 4);
      g.stroke();
    }
  }, { n: 7500, inside: 0.48, outside: 0.008, threshold: 0.66 });
}, { ppu: 20, seed: 20 });

// ---- 4. ?test branch (Workflow step 2: prove material, light, cut edges & glow close-up) ----
if (flags.TEST) {
  const tr = P2.rng(77);
  const testHandles = [];
  const lh = buildLighthouse(H, { x: -5.4, z: -5.2, yaw: 0.25, seed: 401 });
  testHandles.push(lh.towerHandle, lh.railHandle, lh.lampHandle);

  const traw = buildTrawler(H, { x: 0.2, z: -1.8, yaw: 0.22, seed: 501 });
  testHandles.push(traw.hullHandle, ...traw.children);

  const dory = buildDory(H, { x: -3.2, z: 0.5, yaw: 0.18, color: PAL.boatCoral, stripe: PAL.sailCream, name: 'MIRA', seed: 561 });
  testHandles.push(dory.hullHandle, ...dory.children);

  const gan = buildLanternGantry(H, { x: 4.8, z: -2.4, span: 4.8, h: 4.2, nLanterns: 3, yaw: -0.22, seed: 710 });
  testHandles.push(gan.handle);

  const [rPts, rPaint] = coastalRockSpec(tr, { scale: 1.0 });
  testHandles.push(H.popup(rPts, rPaint, { x: -1.6, z: 1.4 }));
  const [gPts, gPaint] = seaGrassSpec(tr, { scale: 1.0 });
  testHandles.push(H.popup(gPts, gPaint, { x: 2.2, z: 1.2 }));

  H.cue(0.05, () => {
    testHandles.forEach((h, i) => H.fold(h, true, i * 0.04));
  });
  H.start();
} else {
  // ---- 5. FULL HARBOUR DIORAMA ----
  const rnd = P2.rng(2026);
  const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
  const between = (a, b) => a + rnd() * (b - a);

  const gGround = [];
  const gHeadland = [];
  const gLighthouse = [];
  const gBoats = [];      // { hullHandle, children, baseY, bobPhase, bobAmp }
  const gLanterns = [];   // { handle, lanterns }
  const gGulls = [];      // { handle, perched? | gliding? }
  const chimneyEmitters = [];

  // Seeded variant stamp pools (4-6 distinct variants per prop kind: zero stamped clones & fast build!)
  const makePool = (count, factory, { res = 0.8, cross = false } = {}) => {
    const pool = [];
    for (let i = 0; i < count; i++) {
      const [pts, paint] = factory(rnd);
      const materials = H.printed(pts, paint, { res, cross });
      pool.push({ pts, materials });
    }
    return pool;
  };

  const POOLS = {
    bollard: makePool(5, (r) => bollardSpec(r), { res: 0.85 }),
    crate: makePool(5, (r) => fishCrateSpec(r), { res: 0.85 }),
    barrel: makePool(5, (r) => barrelSpec(r), { res: 0.85, cross: true }),
    netRack: makePool(4, (r) => netRackSpec(r), { res: 0.82 }),
    netPile: makePool(5, (r) => netPileSpec(r), { res: 0.82 }),
    crabPot: makePool(4, (r) => crabPotSpec(r), { res: 0.82 }),
    buoy: makePool(4, (r) => buoySpec(r), { res: 0.85, cross: true }),
    rock: makePool(6, (r) => coastalRockSpec(r), { res: 0.80 }),
    grass: makePool(6, (r) => seaGrassSpec(r, { flowers: rnd() < 0.65 }), { res: 0.78 }),
    tree: makePool(5, (r) => coastalTreeSpec(r), { res: 0.75, cross: true }),
    fence: makePool(4, (r) => harbourFenceSpec(r), { res: 0.78 }),
    bunting: makePool(4, (r) => buntingPostSpec(r), { res: 0.80, cross: true }),
    dinghy: makePool(3, (r) => beachedDinghySpec(r), { res: 0.82 }),
  };

  const placeFrom = (poolName, x, z, opts = {}) => {
    const v = pick(POOLS[poolName]);
    const h = H.popup(v.pts, null, {
      x, z, materials: v.materials,
      scale: opts.scale ?? between(0.88, 1.14),
      yaw: opts.yaw ?? null,
      cross: opts.cross ?? false,
      sway: opts.sway ?? 0,
      parent: opts.parent ?? null,
    });
    if (opts.glow) H.glowing(h.group);
    return h;
  };

  // ---- A. FOLDED HEADLAND (5 stepped curved cliff sails + lighthouse on summit + foot details) ----
  const hlX = -12.6, hlZ = -12.2;
  const sailDefs = [
    { w: 17.5, h: 6.4, d: -2.9, dx: -0.6, yaw: -0.14, col: PAL.cliff4, peakX: -0.05 },
    { w: 15.8, h: 5.3, d: -1.6, dx: 0.4,  yaw: -0.06, col: PAL.cliff3, peakX: -0.12 },
    { w: 13.8, h: 4.1, d: 1.5,  dx: -0.5, yaw: 0.05,  col: PAL.cliff2, peakX: -0.18 },
    { w: 11.6, h: 3.0, d: 2.7,  dx: 0.7,  yaw: 0.11,  col: PAL.cliff1, peakX: -0.10 },
    { w: 9.2,  h: 2.0, d: 3.8,  dx: 1.4,  yaw: 0.17,  col: PAL.cliff0, peakX: -0.22 },
  ];
  const sailLayers = sailDefs.map((s) => ({
    pts: headlandSailOutline(rnd, { w: s.w, h: s.h, peakX: s.peakX, bumps: 3 }),
    paint: paintHeadlandSail(s.col, { flowers: s.h < 5.5 }),
    d: s.d, dx: s.dx, yaw: s.yaw,
  }));
  const headlandHandles = H.stack(hlX, hlZ, sailLayers, { yaw: 0.14, res: 0.85 });
  gHeadland.push(...headlandHandles.slice().reverse()); // nearest sail rises first!

  // Flanking coastal rocks, sea grass & footpath fence at headland foot
  const headlandFootProps = [
    ['rock', -7.8, -8.8, 1.05], ['rock', -16.8, -8.8, 1.15], ['rock', -19.8, -10.5, 1.25],
    ['rock', -6.8, -11.4, 0.88], ['rock', -22.5, -13.5, 1.15], ['rock', -15.5, -15.8, 1.05],
    ['grass', -9.6, -8.3, 0.92], ['grass', -14.8, -8.5, 1.0], ['grass', -18.5, -9.8, 1.08],
    ['grass', -11.2, -7.9, 0.82], ['grass', -20.5, -12.6, 1.0],
    ['fence', -14.4, -9.4, 0.85, 0.22], ['fence', -18.2, -10.6, 0.82, -0.16],
    ['tree', -21.2, -14.8, 0.92], ['tree', -24.5, -13.2, 1.02], ['tree', -17.6, -15.4, 0.84],
  ];
  for (const [kind, px, pz, sc, yw] of headlandFootProps) {
    gHeadland.push(placeFrom(kind, px, pz, {
      scale: sc, yaw: yw ?? null,
      cross: kind === 'tree',
      sway: kind === 'grass' ? 0.5 : kind === 'tree' ? 0.35 : 0,
    }));
  }

  // ---- B. LIGHTHOUSE ON THE HEADLAND ----
  const lighthouse = buildLighthouse(H, { x: -12.2, z: -11.8, yaw: 0.26, seed: 401 });
  gLighthouse.push(lighthouse.towerHandle, lighthouse.railHandle, lighthouse.lampHandle);
  H.spots.lighthouse = [-12.2, -11.8];

  // ---- C. OPEN WOODEN JETTY / PIER ----
  const jetty = buildJetty(H, { x: 8.6, z: -1.6, w: 8.2, d: 3.2, h: 1.55, yaw: 0.28, seed: 601 });
  gGround.push(jetty.handle);
  H.spots.jetty = [8.6, -1.6];

  gGround.push(placeFrom('bollard', -3.3, -0.45, { parent: jetty.deck, scale: 0.78, yaw: -0.2 }));
  gGround.push(placeFrom('bollard', 2.8, -0.42, { parent: jetty.deck, scale: 0.78, yaw: -0.25 }));
  gGround.push(placeFrom('crate', 1.4, -2.15, { parent: jetty.deck, scale: 0.82, yaw: -0.18 }));
  gGround.push(placeFrom('barrel', 2.55, -2.35, { parent: jetty.deck, scale: 0.76, cross: true, yaw: -0.15 }));
  gGround.push(placeFrom('crabPot', -1.8, -2.3, { parent: jetty.deck, scale: 0.80, yaw: -0.22 }));

  // ---- D. 5 FISHING BOATS ON THE PRINTED WATER ----
  const trawler = buildTrawler(H, { x: BOAT_SPOTS[0].x, z: BOAT_SPOTS[0].z, yaw: BOAT_SPOTS[0].yaw, seed: 501 });
  const sailboat = buildSailboat(H, { x: BOAT_SPOTS[1].x, z: BOAT_SPOTS[1].z, yaw: BOAT_SPOTS[1].yaw, seed: 531 });
  const dory1 = buildDory(H, { x: BOAT_SPOTS[2].x, z: BOAT_SPOTS[2].z, yaw: BOAT_SPOTS[2].yaw, color: PAL.boatCoral, stripe: PAL.sailCream, lower: PAL.boatNavy, name: 'MIRA', seed: 561 });
  const dory2 = buildDory(H, { x: BOAT_SPOTS[3].x, z: BOAT_SPOTS[3].z, yaw: BOAT_SPOTS[3].yaw, color: PAL.boatOchre, stripe: PAL.boatTeal, lower: PAL.boatNavy, name: 'SOL', seed: 577 });
  const skiff = buildDory(H, { x: BOAT_SPOTS[4].x, z: BOAT_SPOTS[4].z, yaw: BOAT_SPOTS[4].yaw, color: PAL.boatTeal, stripe: PAL.sailCream, lower: PAL.boatCoral, lugsail: true, seed: 593 });
  gBoats.push(trawler, sailboat, dory1, dory2, skiff);
  H.spots.boats = [-1.8, -2.6];

  for (const [bx, bz, sc] of [[-14.2, -3.6, 0.92], [-4.2, -13.4, 0.88], [1.2, -15.5, 0.86]]) {
    const bh = placeFrom('buoy', bx, bz, { scale: sc, cross: true, glow: true });
    gBoats.push({ hullHandle: bh, children: [], baseY: bh.group.position.y, bobPhase: bx * 0.5, bobAmp: 0.036 });
  }

  // ---- E. HANGING PAPER LANTERNS (9 glowing swinging lanterns on gantries & quay posts) ----
  const jettyGantry = buildLanternGantry(H, {
    x: -0.4, z: -1.5, span: 5.8, h: 4.3, nLanterns: 3, yaw: -0.15, parent: jetty.deck, seed: 710,
  });
  gLanterns.push(jettyGantry);
  H.lamp(8.2, 4.8, -1.6, 1.05, 13);

  const quaySpan1 = buildLanternGantry(H, {
    x: 8.4, z: 6.2, span: 5.0, h: 4.5, nLanterns: 2, yaw: -0.48, seed: 724,
  });
  gLanterns.push(quaySpan1);
  H.lamp(8.4, 4.2, 6.2, 0.9, 12);

  const quaySpan2 = buildLanternGantry(H, {
    x: 13.0, z: -8.2, span: 5.2, h: 4.5, nLanterns: 2, yaw: 0.36, seed: 738,
  });
  gLanterns.push(quaySpan2);
  H.lamp(13.0, 4.2, -8.2, 0.9, 12);

  const quayPost1 = buildLanternPost(H, { x: 1.8, z: 8.6, h: 4.4, armDir: -1, yaw: 0.14, seed: 752 });
  gLanterns.push(quayPost1);
  H.lamp(1.2, 4.0, 8.6, 0.8, 10);

  const fgLantern = buildLanternPost(H, { x: 10.2, z: 12.6, h: 4.8, armDir: -1, yaw: -0.24, scale: 1.32, seed: 766 });
  gLanterns.push(fgLantern);
  H.lamp(9.2, 4.5, 12.6, 0.75, 11);

  // ---- F. FISHERMEN COTTAGES (4 boxFold coastal houses along the quay village) ----
  const cottageSpecs = [
    { x: 16.4, z: -1.8, w: 4.4, d: 3.3, wallH: 2.7, roofH: 1.8, yaw: -0.52, wallCol: PAL.cottageWall, roofCol: PAL.roofTerracotta, trimCol: PAL.boatTeal, seed: 901 },
    { x: 19.6, z: -10.8, w: 4.1, d: 3.1, wallH: 2.5, roofH: 1.7, yaw: -0.34, wallCol: PAL.cottageWallB, roofCol: PAL.roofSlate, trimCol: PAL.boatCoral, seed: 919 },
    { x: 15.8, z: 7.4, w: 4.5, d: 3.3, wallH: 2.7, roofH: 1.85, yaw: -0.66, wallCol: PAL.cottageWall, roofCol: PAL.roofSlate, trimCol: PAL.boatOchre, seed: 937 },
    { x: 24.4, z: -20.5, w: 4.3, d: 3.2, wallH: 2.6, roofH: 1.75, yaw: -0.28, wallCol: PAL.cottageWallB, roofCol: PAL.roofTerracotta, trimCol: PAL.boatTeal, seed: 955 },
  ];
  for (const cs of cottageSpecs) {
    const c = buildCottage(H, cs);
    gGround.push(c.handle);
    chimneyEmitters.push(c.chimneyEmitter);
  }

  // ---- G. DENSE QUAY & COASTAL CLUSTERS (groups of 4-8 different pieces) ----
  const quayClusters = [
    { cx: 5.4, cz: 7.8, kinds: ['netRack', 'crate', 'barrel', 'netPile', 'bollard', 'crabPot'] },
    { cx: 12.6, cz: 2.6, kinds: ['bunting', 'crate', 'barrel', 'crabPot', 'netPile', 'bollard'] },
    { cx: 15.0, cz: -12.6, kinds: ['netRack', 'dinghy', 'barrel', 'crate', 'bollard', 'grass'] },
    { cx: 18.8, cz: -22.8, kinds: ['tree', 'rock', 'fence', 'crate', 'grass', 'barrel'] },
    { cx: -4.2, cz: 9.6, kinds: ['bollard', 'netPile', 'crate', 'crabPot', 'grass', 'rock'] },
    { cx: -11.4, cz: 10.6, kinds: ['netRack', 'dinghy', 'barrel', 'bollard', 'rock', 'grass'] },
    { cx: -19.5, cz: 12.6, kinds: ['tree', 'rock', 'netPile', 'fence', 'grass', 'barrel'] },
    { cx: 22.8, cz: -4.5, kinds: ['tree', 'rock', 'fence', 'grass', 'barrel', 'crate'] },
    { cx: 22.5, cz: 4.5, kinds: ['tree', 'netRack', 'rock', 'grass', 'crate', 'bunting'] },
    { cx: 26.8, cz: -13.5, kinds: ['tree', 'rock', 'tree', 'grass', 'fence'] },
    { cx: 14.5, cz: -28.0, kinds: ['rock', 'tree', 'grass', 'buoy', 'crate'] },
    { cx: 24.0, cz: -31.0, kinds: ['tree', 'rock', 'tree', 'grass', 'fence'] },
    { cx: -27.5, cz: -14.5, kinds: ['rock', 'tree', 'grass', 'rock', 'grass'] },
    { cx: -26.5, cz: 14.8, kinds: ['tree', 'rock', 'grass', 'netPile', 'crate'] },
    { cx: -32.0, cz: -12.5, kinds: ['rock', 'rock', 'tree', 'grass'] },
  ];

  let clSeed = 1100;
  for (const cl of quayClusters) {
    const spots = clusterLayout(cl.cx, cl.cz, { n: cl.kinds.length, size: 3.1, seed: clSeed += 37, spread: 0.65 });
    cl.kinds.forEach((kind, i) => {
      const sp = spots[i];
      gGround.push(placeFrom(kind, sp.x, sp.z, {
        scale: sp.scale * between(0.92, 1.08),
        cross: kind === 'tree' || kind === 'barrel' || kind === 'bunting' || kind === 'buoy',
        sway: kind === 'tree' ? 0.32 : kind === 'grass' ? 0.55 : kind === 'bunting' ? 0.45 : kind === 'netRack' ? 0.25 : 0,
      }));
    });
  }

  const quayEdgeAccents = [
    ['bollard', 5.2, 4.6, 0.92], ['bollard', 10.6, -5.8, 0.94], ['bollard', -0.4, 8.2, 0.96],
    ['bollard', -8.0, 9.0, 0.94], ['dinghy', 11.4, 8.8, 1.02], ['bunting', 14.4, -15.4, 0.96],
    ['rock', 16.2, -21.5, 1.2], ['rock', 21.0, -25.8, 1.3], ['rock', -24.5, -16.8, 1.35],
    ['tree', 27.5, -2.5, 1.1], ['tree', 25.5, 9.5, 1.08], ['tree', 19.5, 12.2, 1.04],
    ['tree', 31.5, -18.0, 1.15], ['tree', 29.0, -27.5, 1.1],
    ['grass', 12.2, 10.4, 0.95], ['grass', 6.4, 10.8, 1.0], ['grass', -14.8, 12.2, 1.02],
    ['fence', 18.2, 1.8, 0.95, -0.45], ['fence', 16.5, -6.2, 0.92, -0.25], ['fence', 2.4, 11.8, 0.95, 0.12],
  ];
  for (const [kind, px, pz, sc, yw] of quayEdgeAccents) {
    gGround.push(placeFrom(kind, px, pz, {
      scale: sc, yaw: yw ?? null,
      cross: kind === 'tree' || kind === 'bunting',
      sway: kind === 'tree' ? 0.32 : kind === 'grass' ? 0.55 : kind === 'bunting' ? 0.45 : 0,
    }));
  }

  // Far coastal backdrop headland sails on upper-right edge
  const farHeadland = H.stack(28.5, -38.5, [
    { pts: headlandSailOutline(rnd, { w: 22, h: 7.0, peakX: 0.12 }), paint: paintHeadlandSail(PAL.cliff4, { flowers: false }), d: -2.0 },
    { pts: headlandSailOutline(rnd, { w: 18, h: 5.2, peakX: 0.05 }), paint: paintHeadlandSail(PAL.cliff3, { flowers: false }), d: 0.5 },
    { pts: headlandSailOutline(rnd, { w: 14, h: 3.6, peakX: -0.05 }), paint: paintHeadlandSail(PAL.cliff2, { flowers: false }), d: 2.6 },
  ], { yaw: -0.28, res: 0.65 });
  gGround.push(...farHeadland.slice().reverse());

  // ---- H. BIG BLURRED FOREGROUND PIECES OVERLAPPING THE BOTTOM EDGE ----
  const fgItems = [
    ['bollard', -6.8, 14.2, 1.68, false],
    ['crate', -1.8, 15.0, 1.55, false],
    ['netPile', 4.6, 14.6, 1.60, false],
    ['barrel', 7.8, 15.2, 1.48, true],
    ['rock', -13.2, 15.6, 1.52, false],
    ['grass', -10.0, 14.8, 1.45, false],
    ['grass', 1.5, 15.6, 1.40, false],
    ['bollard', 14.4, 14.2, 1.58, false],
    ['crate', -16.6, 16.4, 1.50, false],
    ['tree', 17.8, 14.8, 1.25, true],
    ['tree', -21.2, 16.8, 1.25, true],
  ];
  for (const [kind, px, pz, sc, cross] of fgItems) {
    gGround.push(placeFrom(kind, px, pz, {
      scale: sc, cross,
      sway: kind === 'grass' ? 0.5 : kind === 'tree' ? 0.25 : 0,
    }));
  }

  // ---- I. 5 PAPER GULLS (2 perched + 3 folded V-wing gliding gulls) ----
  const [pgPts, pgPaint] = perchedGullSpec(850);
  const pgMats = H.printed(pgPts, pgPaint, { res: 0.95 });
  const perch1 = H.popup(pgPts, null, { parent: jetty.deck, x: -3.3, z: -0.45, yaw: -0.35, scale: 0.85, materials: pgMats });
  perch1.group.position.y += 1.28;
  const perch2 = H.popup(pgPts, null, { x: 5.2, z: 4.6, yaw: 0.42, scale: 0.88, materials: pgMats });
  perch2.group.position.y += 1.48;
  gGulls.push({ handle: perch1, perched: true, phase: 0.8 }, { handle: perch2, perched: true, phase: 2.3 });

  const glidingGulls = [
    buildGlidingGull(H, { homeX: -9.8, homeZ: -8.6, orbitX: -4.2, orbitZ: -5.4, rx: 8.2, rz: 4.8, alt: 5.8, speed: 0.44, phase: 0.4, scale: 1.08, seed: 801 }),
    buildGlidingGull(H, { homeX: -14.2, homeZ: -9.0, orbitX: -6.8, orbitZ: -3.2, rx: 7.4, rz: 4.4, alt: 6.9, speed: 0.39, phase: 2.5, scale: 1.02, seed: 817 }),
    buildGlidingGull(H, { homeX: 4.8, homeZ: 6.8, orbitX: 1.6, orbitZ: -2.4, rx: 6.8, rz: 4.2, alt: 6.2, speed: 0.42, phase: 4.4, scale: 0.98, seed: 833 }),
  ];
  for (const gg of glidingGulls) gGulls.push({ handle: gg.handle, gliding: gg });

  // ---- 6. HARBOUR LIVING WORLD (paper-life.js) ----
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 42, wind: [0.85, 0.38] });
  life.puffs({
    at: chimneyEmitters, perEmitter: 3, life: 4.6, rise: 0.42, size: [0.16, 0.38],
    drift: 0.34, wobble: 0.06, spin: 0.45, colors: ['#f5ece0', '#ebe0ce'],
  });
  life.motes({
    count: 42, colors: ['#ffdfa0', '#f7ecd6', '#ffd282'], cut: 'disc',
    size: [0.035, 0.058], speed: [0.18, 0.42], height: [0.4, 2.4], rise: 0.04, glow: 0.9, near: 9,
  });
  life.fallers({
    count: 18, colors: [PAL.foam, PAL.sailCream], cut: 'petal',
    size: [0.08, 0.13], fall: [0.35, 0.65], sway: 0.55, tumble: 1.4, land: 3.5, wind: 0.85,
  });
  life.setNight(0.15);

  H.onRestart(() => {
    life.reset(H.target);
    for (const gg of glidingGulls) {
      gg.handle.group.position.set(gg.homeX, 0.04, gg.homeZ);
      gg.handle.group.rotation.y = 0;
      gg.body.rotation.set(0, 0, 0);
      gg.setFlap(0);
    }
    for (const b of gBoats) {
      b.hullHandle.group.position.y = b.baseY;
      b.hullHandle.group.rotation.z = 0;
    }
    for (const lg of gLanterns) {
      for (const lan of lg.lanterns) lan.pivot.rotation.set(0, 0, 0);
    }
  });

  // ---- 7. DETERMINISTIC IDLE LIFE & MOTION STEP HOOK ----
  H.onStep((t, dt) => {
    life.update(dt, H.target);

    for (const b of gBoats) {
      const k = smootherstep(0.88, 1.0, b.hullHandle.p);
      if (k <= 0) continue;
      b.hullHandle.group.rotation.z = Math.sin(t * 1.45 + b.bobPhase) * b.bobAmp * k;
      b.hullHandle.group.position.y = b.baseY + Math.sin(t * 1.9 + b.bobPhase * 1.3) * 0.065 * k;
    }

    for (const lg of gLanterns) {
      const k = smootherstep(0.75, 1.0, lg.handle.p);
      for (const lan of lg.lanterns) {
        lan.pivot.rotation.z = Math.sin(t * 2.1 + lan.phase) * lan.amp * k;
        lan.pivot.rotation.x = Math.cos(t * 1.65 + lan.phase * 1.3) * (lan.amp * 0.45) * k;
      }
    }

    for (const gItem of gGulls) {
      if (gItem.perched) {
        const k = smootherstep(0.9, 1.0, gItem.handle.p);
        gItem.handle.pivot.rotation.y = Math.sin(t * 0.9 + gItem.phase) * 0.14 * k;
      } else if (gItem.gliding) {
        const gg = gItem.gliding;
        const lift = smootherstep(3.25, 4.45, t);
        const ang = gg.phase + (t - 3.25) * gg.speed;
        const ox = gg.orbitX + Math.cos(ang) * gg.rx;
        const oz = gg.orbitZ + Math.sin(ang) * gg.rz;
        const oy = gg.alt + Math.sin(t * 1.3 + gg.phase) * 0.35;
        const vx = -Math.sin(ang) * gg.rx;
        const vz = Math.cos(ang) * gg.rz;
        const heading = Math.atan2(vx, vz);

        gg.handle.group.position.set(
          THREE.MathUtils.lerp(gg.homeX, ox, lift),
          THREE.MathUtils.lerp(0.04, oy, lift),
          THREE.MathUtils.lerp(gg.homeZ, oz, lift),
        );
        gg.handle.group.rotation.y = heading * lift;
        gg.body.rotation.z = -0.14 * lift;
        const flapCycle = Math.sin(t * 3.8 + gg.phase * 2.1);
        const glideMask = 0.35 + 0.65 * Math.max(0, Math.sin(t * 0.85 + gg.phase));
        gg.setFlap(flapCycle * 0.34 * glideMask * lift);
      }
    }
  });

  // ---- 8. HINGED FOLD-UP CHOREOGRAPHY (0..0.65 s flat -> flat-stack rises -> settled ~4.3 s) ----
  const sortNearestFirst = (arr) => arr.slice().sort((a, b) => (b.z ?? 0) - (a.z ?? 0));

  // Group 1 (0.65 .. 1.32 s): Ground-level quay props, jetty, cottages, coastal rocks/trees
  H.cue(0.65, () => {
    const ordered = sortNearestFirst(gGround);
    const span = 0.68;
    ordered.forEach((h, i) => {
      const delay = (i / Math.max(1, ordered.length - 1)) * span;
      H.fold(h, true, delay);
    });
  });

  // Group 2 (1.18 .. 1.56 s): Folded headland cliff sails (nearest sail first) + headland foot
  H.cue(1.18, () => {
    gHeadland.forEach((h, i) => {
      const delay = i < 5 ? i * 0.08 : 0.06 + ((i - 5) / Math.max(1, gHeadland.length - 5)) * 0.36;
      H.fold(h, true, delay);
    });
  });

  // Group 3 (1.62 .. 1.88 s): Lighthouse tower -> gallery parapet -> glowing lamp room + cap
  H.cue(1.62, () => {
    H.fold(lighthouse.towerHandle, true, 0);
    H.fold(lighthouse.railHandle, true, 0.14);
    H.fold(lighthouse.lampHandle, true, 0.22);
  });

  // Group 4 (1.94 .. 2.52 s): Fishing boats on the water + cabins/masts/sails
  H.cue(1.94, () => {
    const sortedBoats = gBoats.slice().sort((a, b) => b.hullHandle.z - a.hullHandle.z);
    sortedBoats.forEach((b, i) => {
      const d0 = i * 0.085;
      H.fold(b.hullHandle, true, d0);
      b.children.forEach((ch, j) => H.fold(ch, true, d0 + 0.09 + j * 0.07));
    });
  });

  // Group 5 (2.48 .. 2.94 s): Hanging lantern posts & gantries
  H.cue(2.48, () => {
    const sortedLanterns = gLanterns.slice().sort((a, b) => (b.handle.z ?? 0) - (a.handle.z ?? 0));
    sortedLanterns.forEach((lg, i) => H.fold(lg.handle, true, i * 0.085));
  });

  // Group 6 (2.96 .. 3.24 s): Paper gulls (perched & V-wing gliding gulls unfold on hinges, then take flight!)
  H.cue(2.96, () => {
    gGulls.forEach((gItem, i) => H.fold(gItem.handle, true, i * 0.065));
  });

  // ---- 9. CINEMATIC 8-SECOND CAMERA CONTROLLER ----
  const FILM_DUR = 8.0;
  const glide = glideSchedule({
    duration: FILM_DUR, fps: 60,
    holdStart: 0.40, easeIn: 1.65, easeOut: 1.45, holdEnd: 0.30,
  });

  const evalCam = (t) => {
    const u = glide(Math.min(t, FILM_DUR));
    const extra = Math.max(0, t - FILM_DUR);
    const liveMix = extra > 0 ? (1 - Math.exp(-extra * 0.6)) : 0;
    const idleAz = liveMix * Math.sin(extra * 0.32) * 0.06;
    const idleDist = liveMix * Math.sin(extra * 0.24) * 1.1;

    const tgt = [
      THREE.MathUtils.lerp(0.8, -1.8, u),
      THREE.MathUtils.lerp(1.8, 2.1, u),
      THREE.MathUtils.lerp(-4.5, -6.4, u),
    ];
    const azim = THREE.MathUtils.lerp(-0.30, 0.22, u) + idleAz;   // ~29.8 deg smooth azimuth orbit
    const pitchDeg = THREE.MathUtils.lerp(47.0, 43.5, u);          // strictly within 42-52 deg down
    const dist = THREE.MathUtils.lerp(64.0, 50.0, u) + idleDist;   // wide harbour -> medium boats + lighthouse
    const pos = polarCameraPos({ target: tgt, azim, pitchDeg, dist, time: t, drift: 0.08 });
    return { u, tgt, yaw: azim, azim, pitchDeg, dist, pos };
  };

  const cont = checkContinuity(evalCam, { duration: FILM_DUR, fps: 60 });
  if (!cont.ok) console.warn('harbour camera continuity issues:', cont.issues);

  H.setCameraController((t, dt, ctx) => {
    const c = evalCam(t);
    ctx.target.set(c.tgt[0], c.tgt[1], c.tgt[2]);
    ctx.camera.position.set(c.pos[0], c.pos[1], c.pos[2]);
    ctx.camera.lookAt(ctx.target);
    ctx.setFocus(
      THREE.MathUtils.lerp(-3.2, -5.2, c.u),
      2.2,
      THREE.MathUtils.lerp(-5.0, -6.2, c.u),
    );
    ctx.post.o.focusBand = THREE.MathUtils.lerp(0.30, 0.34, c.u);
    ctx.post.o.ramp = 0.29;
    ctx.post.o.maxBlur = THREE.MathUtils.lerp(17.0, 15.5, c.u);
    ctx.fitShadow(ctx.lights, ctx.target);
  });

  // ---- 10. WARM FELT-PIANO HARBOUR SCORE (optional accompaniment underneath paper flaps) ----
  const HARBOUR_SCORE = {
    bpm: 64,
    seed: 108,
    gain: 0.50,
    dry: 0.84,
    wet: 0.36,
    reverbDuration: 2.6,
    startOffset: 0.12,
    fadeIn: 0.35,
    fadeOut: 1.25,
    bars: [
      { beats: 4, chord: [41, 48, 53, 57], chordVel: 0.16, bass: [[0, 41, 0.24], [2, 48, 0.17]], melody: [[0.5, 60, 0.19], [2.0, 64, 0.20], [3.0, 62, 0.16]] },
      { beats: 4, chord: [38, 45, 52, 57], chordVel: 0.16, bass: [[0, 38, 0.24], [2, 43, 0.18]], melody: [[0.5, 60, 0.18], [1.5, 57, 0.17], [2.75, 60, 0.21]] },
      { beats: 4, chord: [46, 53, 57, 62], chordVel: 0.15, bass: [[0, 46, 0.22], [2, 45, 0.18]], melody: [[0.5, 65, 0.18], [2.0, 62, 0.19], [3.0, 60, 0.17]] },
    ],
    flourishes: [
      { t: 1.85, notes: [60, 64, 67, 72], step: 0.085, vel: 0.10, pan: -0.2 },
    ],
    bells: [
      { t: 4.35, midi: 65, vel: 0.08, pan: 0.1, dur: 2.5 },
    ],
  };

  H.setMusicRenderer((seconds, sampleRate, from) =>
    renderScoreOffline(HARBOUR_SCORE, seconds, { sampleRate, from }));

  window.__harbour = { gulls: glidingGulls.map(g => g.handle.group) };
  H.start();
}
