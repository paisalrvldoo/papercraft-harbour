// harbour-pieces.js — Original papercraft pieces, silhouettes, layered collage prints,
// and 3D folded constructions for the Golden Hour Harbour diorama.
// Built solely on papercraft/lib/paperkit-2d.js and paperkit-3d.js (zero example imports).
import * as THREE from 'three';
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, crossCard, layeredCard, fanCard, boxFold, prismFold, platform } from 'papercraft/lib/paperkit-3d.js';

const D = P2.draw2;

// ---- Derived Golden-Hour Coastal Harbour Palette (no hexes from example/gallery) ----
export const PAL = {
  stock: '#f5efe4',           // matte warm cream cardstock
  // Printed ground (authored pale & muted so pieces carry colour under golden key + ACES)
  quayLight: '#dfd2be',       // weathered limestone & sunlit apricot-cream quay
  quayMid: '#cdc0aa',         // warm quay stone wash
  quayDark: '#b8a78f',        // damp cobble & quay edge shadow wash
  sand: '#e5d4b6',            // pale cove sand patch at headland foot
  plankGround: '#bd9d7c',     // printed dock plank strip along the quay
  // Printed harbour water (authored a step bluer so golden grade keeps it coastal teal-navy)
  waterFoamRim: '#e3dbc8',    // pale torn coastal shallows / salt edge
  waterShallow: '#468491',    // shallow cove teal-blue
  waterMid: '#2d6175',        // mid harbour basin teal-navy
  waterDeep: '#1d4258',       // deep harbour channel navy-teal
  foam: '#f1e9d8',            // warm cream paper wave crests & ripples
  // Folded headland cliff sails (stepped lighter back -> front)
  cliff4: '#5b6c6a',          // back tallest headland sail (deep coastal slate-sage)
  cliff3: '#6f8079',          // second sail
  cliff2: '#869588',          // third sail
  cliff1: '#9ea997',          // fourth sail
  cliff0: '#b6bca7',          // nearest low headland shoulder
  cliffGrass: '#829166',      // muted coastal turf crest band
  cliffRock: '#8d8b84',       // granite coastal boulder
  cliffRockDark: '#646665',   // shaded granite facet
  // Lighthouse
  lhCream: '#efe3cb',         // warm whitewash plaster
  lhRed: '#ba4236',           // weathered brick-red maritime band & cap
  lhStone: '#7b7d7c',         // granite tower plinth
  lhIron: '#3c313b',          // plum-iron lantern mullions & gallery rail
  // Fishing boats & sails
  boatOchre: '#d89a38',       // mustard-ochre trawler & dory
  boatCoral: '#cf5b48',       // coral-terracotta dory & trim
  boatSlate: '#42667a',       // coastal slate-blue sailboat hull
  boatTeal: '#357978',        // sea-teal skiff & wheelhouse trim
  boatNavy: '#29495e',        // deep keel & accent stripe
  sailCream: '#f2e6cf',       // stitched canvas cream sail
  // Cottages & harbour timber
  cottageWall: '#e9dac0',     // warm coastal limewash wall
  cottageWallB: '#dfd3be',    // cool limestone cottage wall
  roofTerracotta: '#b64f3e',  // brick-terracotta shingle roof
  roofSlate: '#4c6375',       // coastal slate-blue shingle roof
  timber: '#875c3e',          // weathered pier & mast timber
  timberDark: '#5f3e2a',      // damp piling timber
  timberPale: '#b48b63',      // sun-bleached crate & plank wood
  rope: '#d7c299',            // hemp mooring rope
  netTeal: '#3e6e6c',         // dyed coastal fishing net
  netPlum: '#5d4759',         // tarred fishing net
  // Flora (muted coastal greens, never neon/autumn)
  seaGrass: '#778a5d',        // marram grass
  seaGrassLight: '#97a677',   // sunlit grass blades
  coastalPine: '#4f6d5a',     // hardy wind-sculpted coastal pine
  thriftPink: '#d38a7c',      // coastal sea-thrift flower accent
  // Glowing golden-hour practicals & gulls
  lanternGlow: '#ffbe52',     // warm lit pane & lantern glow (P.glow)
  lanternAmber: '#e48a3c',    // lantern rib paper
  lanternRed: '#c84f3a',      // lantern tassel / cap accent
  gullCream: '#f3ebdd',       // paper gull body & wing
  gullSlate: '#687987',       // gull mantle & covert feathers
  fishSilver: '#8ca9b5',      // mackerel catch in crates
  // Ink, shadow & atmosphere
  ink: '#2d1e2b',             // deep plum-umber ink (never #000)
  shadowLeak: '#674666',      // warm-violet coastal shadow tint (NOT grey)
  aoTint: '#442b42',          // contact occlusion plum-violet
  haze: '#dba97f',            // subtle warm apricot far coastal haze
};

// ---- Small print helpers ----
function roundedRectPath(g, x, y, w, h, r) {
  const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.lineTo(x + w - rr, y);
  g.quadraticCurveTo(x + w, y, x + w, y + rr);
  g.lineTo(x + w, y + h - rr);
  g.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  g.lineTo(x + rr, y + h);
  g.quadraticCurveTo(x, y + h, x, y + h - rr);
  g.lineTo(x, y + rr);
  g.quadraticCurveTo(x, y, x + rr, y);
  g.closePath();
}

function snapBase(pts, eps = 0.04) {
  return pts.map(([x, y]) => [x, y < eps ? 0 : y]);
}

/** Patch a card mesh so its mirrored back face ALSO glows (essential for hanging lanterns & sails). */
function mirrorGlowOnMesh(mesh) {
  const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
  if (mats.length >= 3 && mats[0].emissiveMap && !mats[2].emissiveMap) {
    const e2 = mats[0].emissiveMap.clone();
    e2.repeat.copy(mats[2].map.repeat);
    e2.offset.copy(mats[2].map.offset);
    e2.needsUpdate = true;
    mats[2].emissiveMap = e2;
    mats[2].emissive.copy(mats[0].emissive);
    mats[2].emissiveIntensity = mats[0].emissiveIntensity;
    mats[2].needsUpdate = true;
    mesh.userData.setGlow = (v) => {
      mats[0].emissiveIntensity = v;
      mats[2].emissiveIntensity = v;
    };
  }
}

/** Enable glow on all faces (front + mirrored back) of a crossCard or card group. */
export function enableDoubleGlow(root) {
  root.traverse((o) => {
    if (o.isMesh) mirrorGlowOnMesh(o);
  });
}

// ====================================================================================
// 1. HEADLAND CLIFF SAILS (stepped nested curved cards)
// ====================================================================================
export function headlandSailOutline(r, { w = 13, h = 5.5, peakX = -0.15, bumps = 3 } = {}) {
  const n = 96;
  const ph = [r() * 6.28, r() * 6.28, r() * 6.28];
  const top = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    const x = -w / 2 + u * w;
    // Asymmetric coastal headland: broad summit toward left/centre, sloping down to water on right
    const dx = (u - (0.5 + peakX)) / 0.56;
    const ridge = Math.max(0.14, Math.exp(-dx * dx * 1.45) * 0.88 + 0.14);
    const wave = 1 + 0.08 * Math.sin(u * Math.PI * bumps + ph[0]) + 0.04 * Math.sin(u * Math.PI * (bumps * 2.1) + ph[1]);
    const endDrop = Math.sin(Math.min(1, Math.min(u, 1 - u) * 5.5) * Math.PI / 2) ** 0.55;
    const y = Math.max(h * 0.14, h * ridge * wave * (0.35 + 0.65 * endDrop));
    top.push([x, y]);
  }
  return snapBase([[-w / 2, 0], ...top, [w / 2, 0]]);
}

export function paintHeadlandSail(baseCol, { grass = PAL.cliffGrass, strataCol = null, flowers = true } = {}) {
  const darkCol = strataCol || P2.shade(baseCol, -0.26);
  const litCol = P2.mix(baseCol, PAL.quayLight, 0.24);
  return (P) => {
    const { box, r, pts } = P;
    P.gradient(P2.shade(baseCol, 0.12), P2.shade(baseCol, -0.16), 0.55);
    P.felt(0.9);
    // Darker lower rock shelf band
    P.layer((g) => {
      g.beginPath();
      g.moveTo(box.x0 - 0.5, box.y0 - 0.2);
      for (let i = 0; i <= 18; i++) {
        const u = i / 18;
        const x = box.x0 + u * box.w;
        const y = box.y0 + box.h * (0.28 + 0.1 * Math.sin(u * 5.2 + 0.8) + 0.06 * Math.cos(u * 11));
        g.lineTo(x, y);
      }
      g.lineTo(box.x1 + 0.5, box.y0 - 0.2);
      g.closePath();
      g.fill();
    }, darkCol, { depth: 0.9, rim: 0.2 });

    // Angled faceted cliff strata plates (3-4 bold cut rock planes)
    P.layer((g) => {
      for (let k = 0; k < 5; k++) {
        const cx = box.x0 + box.w * (0.14 + k * 0.18 + (r() - 0.5) * 0.06);
        const cy = box.y0 + box.h * (0.36 + (r() - 0.5) * 0.16);
        const rw = box.w * (0.11 + r() * 0.06), rh = box.h * (0.18 + r() * 0.12);
        g.fillStyle = k % 2 === 0 ? litCol : P2.shade(baseCol, -0.18);
        g.beginPath();
        g.moveTo(cx - rw * 0.5, cy - rh * 0.4);
        g.lineTo(cx - rw * 0.15, cy + rh * 0.5);
        g.lineTo(cx + rw * 0.55, cy + rh * 0.25);
        g.lineTo(cx + rw * 0.3, cy - rh * 0.45);
        g.closePath();
        g.fill();
      }
    }, litCol, { depth: 0.85, shadow: 0.9 });

    // Glued coastal turf crest band following the top silhouette
    const topPts = pts.filter(([, y]) => y > 0.05);
    if (topPts.length > 4) {
      P.layer((g) => {
        g.beginPath();
        topPts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y + 0.15) : g.lineTo(x, y + 0.15)));
        for (let i = topPts.length - 1; i >= 0; i--) {
          const [x, y] = topPts[i];
          const dip = box.h * (0.16 + 0.05 * Math.sin(i * 0.7));
          g.lineTo(x, Math.max(0.15, y - dip));
        }
        g.closePath();
        g.fill();
      }, grass, { depth: 0.9, rim: 0.55 });

      // Sparse seaside thrift blooms & sunlit grass tufts along crest
      if (flowers) {
        P.layer((g) => {
          for (let k = 0; k < 10; k++) {
            const pt = topPts[Math.floor((0.12 + 0.76 * r()) * topPts.length)];
            if (!pt) continue;
            const [tx, ty] = pt;
            const yy = ty - box.h * (0.07 + r() * 0.07);
            g.fillStyle = k % 3 === 0 ? PAL.thriftPink : k % 3 === 1 ? PAL.foam : PAL.seaGrassLight;
            g.beginPath();
            g.arc(tx, yy, 0.13 + r() * 0.08, 0, Math.PI * 2);
            g.fill();
          }
        }, PAL.thriftPink, { depth: 0.5, shadow: 0.6 });
      }
    }

    P.marks('dab', { color: P2.shade(baseCol, -0.35), alpha: 0.28, size: 0.18, units: true, density: 0.55 });
    P.innerShade(PAL.ink, { alpha: 0.34, blurPx: 10 });
  };
}

// ====================================================================================
// 2. LIGHTHOUSE (octagonal prism tower + gallery rail + glowing lamp room + red cap)
// ====================================================================================
export function buildLighthouse(H, { x, z, yaw = 0.22, seed = 401 } = {}) {
  const cardOpts = H.cardOpts(x, z, 1, null, 1.0);
  const towerH = 8.9;
  const plinthFrac = 0.27; // lower 2.4 units blend with coastal granite rock

  const makeTowerWallPaint = (isDoorWall) => (P) => {
    const { box, g } = P;
    P.gradient(P2.shade(PAL.lhCream, 0.06), P2.shade(PAL.lhCream, -0.1), 0.45);
    P.felt(0.85);

    // Granite stone plinth at bottom
    const py = box.y0 + box.h * plinthFrac;
    P.layer((mg) => { mg.fillRect(box.x0 - 0.1, box.y0 - 0.1, box.w + 0.2, py - box.y0 + 0.1); }, PAL.lhStone, { depth: 0.85, rim: 0.3 });
    P.marks('brick', { color: P2.shade(PAL.lhStone, -0.38), alpha: 0.55, size: 0.28, units: true, region: { ...box, y1: py } });

    // Alternating brick-red maritime bands as glued paper strips
    const bands = [[0.34, 0.50], [0.64, 0.79], [0.91, 1.01]];
    P.layer((mg) => {
      for (const [b0, b1] of bands) {
        mg.fillRect(box.x0 - 0.1, box.y0 + box.h * b0, box.w + 0.2, box.h * (b1 - b0));
      }
    }, PAL.lhRed, { depth: 0.85, rim: 0.35 });

    // Subtle mortar & weather speckle on cream bands
    P.marks('dot', { color: P2.shade(PAL.lhCream, -0.3), alpha: 0.25, size: 0.08, units: true, density: 0.5 });

    // Arched door on front wall OR small glowing stair window slits on alternating walls
    if (isDoorWall) {
      const dw = box.w * 0.48, dh = box.h * 0.17, dx = (box.x0 + box.x1) / 2 - dw / 2, dy = box.y0 + box.h * 0.03;
      P.layer((mg) => {
        mg.beginPath();
        mg.moveTo(dx, dy);
        mg.lineTo(dx + dw, dy);
        mg.lineTo(dx + dw, dy + dh * 0.65);
        mg.arc(dx + dw / 2, dy + dh * 0.65, dw / 2, 0, Math.PI, false);
        mg.closePath();
        mg.fill();
      }, PAL.lhIron, { depth: 0.7, rim: 0.25 });
      P.layer((mg) => {
        const iw = dw * 0.72, ih = dh * 0.84, ix = dx + (dw - iw) / 2;
        mg.beginPath();
        mg.moveTo(ix, dy + 0.03);
        mg.lineTo(ix + iw, dy + 0.03);
        mg.lineTo(ix + iw, dy + ih * 0.65);
        mg.arc(ix + iw / 2, dy + ih * 0.65, iw / 2, 0, Math.PI, false);
        mg.closePath();
        mg.fill();
      }, PAL.boatTeal, { depth: 0.6 });
    }

    // Small glowing slit windows on upper tower
    const wy = isDoorWall ? box.y0 + box.h * 0.56 : box.y0 + box.h * 0.42;
    const ww = box.w * 0.26, wh = box.h * 0.075, wx = (box.x0 + box.x1) / 2 - ww / 2;
    P.layer((mg) => { roundedRectPath(mg, wx - 0.06, wy - 0.06, ww + 0.12, wh + 0.12, 0.06); mg.fill(); }, PAL.lhIron, { depth: 0.65 });
    P.draw((mg) => { mg.fillStyle = PAL.lanternGlow; mg.fillRect(wx, wy, ww, wh); });
    P.glow((gc) => { gc.fillRect(wx, wy, ww, wh); });

    P.innerShade(PAL.ink, { alpha: 0.28, blurPx: 8 });
  };

  const galleryDeckPaint = (P) => {
    P.gradient(P2.shade(PAL.lhStone, 0.16), P2.shade(PAL.lhStone, -0.14), 0.5);
    P.felt(0.8);
    P.marks('panel', { color: PAL.lhIron, alpha: 0.45, size: 0.45, units: true });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 6 });
  };

  const walls = Array.from({ length: 8 }, (_, i) => makeTowerWallPaint(i === 0));
  const tower = prismFold(P2.shape.ngon(8, 2.05), {
    h: towerH, roof: 'flat', center: true, paper: H.paper, seed,
    paints: { wall: walls, roof: galleryDeckPaint }, print: cardOpts,
  });
  const towerHandle = H.popup(null, null, { node: tower, x, z, yaw, height: towerH, level: true });
  H.glowing(tower);

  // Gallery parapet railing riding tower.userData.top
  const railPaint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.lhCream, 0.04), P2.shade(PAL.lhCream, -0.14), 0.5);
    P.felt(0.75);
    // Dark plum iron vertical stanchions + top rail coping
    P.layer((mg) => {
      mg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.24, box.w + 0.2, box.h * 0.26);
      mg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.22);
      const n = 4;
      for (let i = 0; i < n; i++) {
        const px = box.x0 + (i + 0.5) * (box.w / n);
        mg.fillRect(px - box.w * 0.06, box.y0, box.w * 0.12, box.h);
      }
    }, PAL.lhIron, { depth: 0.55 });
    P.layer((mg) => {
      mg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.18, box.w + 0.2, box.h * 0.18);
    }, PAL.lhRed, { depth: 0.55, rim: 0.35 });
    P.innerShade(PAL.ink, { alpha: 0.25, blurPx: 5 });
  };

  const galleryRail = prismFold(P2.shape.ngon(8, 2.38), {
    h: 0.72, roof: 'none', center: true, paper: H.paper, seed: seed + 17,
    paints: { wall: railPaint }, print: cardOpts,
  });
  const railHandle = H.popup(null, null, { node: galleryRail, parent: tower.userData.top, x: 0, z: 0, yaw: 0, height: 0.72, level: true });

  // Glowing Lamp Room + Red Conical Cap riding tower.userData.top
  const lampWallPaint = (P) => {
    const { box } = P;
    P.fill(PAL.lhIron);
    P.felt(0.6);
    // Glowing golden glass panes
    const padX = box.w * 0.14, padY0 = box.h * 0.22, padY1 = box.h * 0.16;
    const gx = box.x0 + padX, gy = box.y0 + padY0, gw = box.w - 2 * padX, gh = box.h - padY0 - padY1;
    P.draw((mg) => {
      const gr = mg.createLinearGradient(0, gy, 0, gy + gh);
      gr.addColorStop(0, '#ffd478');
      gr.addColorStop(0.5, '#fff0b2');
      gr.addColorStop(1, '#ffbe52');
      mg.fillStyle = gr;
      mg.fillRect(gx, gy, gw, gh);
      // Warm iron mullion cross
      mg.fillStyle = PAL.lhIron;
      mg.fillRect(gx + gw * 0.45, gy, gw * 0.1, gh);
      mg.fillRect(gx, gy + gh * 0.46, gw, gh * 0.08);
    });
    P.glow((gc) => {
      gc.fillRect(gx, gy, gw * 0.44, gh * 0.45);
      gc.fillRect(gx + gw * 0.56, gy, gw * 0.44, gh * 0.45);
      gc.fillRect(gx, gy + gh * 0.55, gw * 0.44, gh * 0.45);
      gc.fillRect(gx + gw * 0.56, gy + gh * 0.55, gw * 0.44, gh * 0.45);
    });
    // Base red sill skirt
    P.layer((mg) => { mg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, padY0); }, PAL.lhRed, { depth: 0.6, rim: 0.3 });
    P.layer((mg) => { mg.fillRect(box.x0 - 0.1, box.y1 - padY1, box.w + 0.2, padY1 + 0.05); }, PAL.lhIron, { depth: 0.6 });
  };

  const capPaint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.lhRed, 0.16), P2.shade(PAL.lhRed, -0.22), 0.5);
    P.felt(0.85);
    P.layer((mg) => {
      mg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.22);
    }, P2.shade(PAL.lhRed, -0.22), { depth: 0.6, rim: 0.4 });
    P.marks('rivet', { color: PAL.lhIron, alpha: 0.5, size: 0.14, units: true, density: 0.8 });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 6 });
  };

  const lampRoom = prismFold(P2.shape.ngon(8, 1.5), {
    h: 2.15, roof: 'pyramid', roofH: 1.75, center: true, paper: H.paper, seed: seed + 31,
    paints: { wall: lampWallPaint, roof: capPaint }, print: cardOpts,
  });
  const lampHandle = H.popup(null, null, { node: lampRoom, parent: tower.userData.top, x: 0, z: 0, yaw: 0, height: 3.9, level: true });
  H.glowing(lampRoom);

  // Chunky crossed copper/red finial dome ball sitting on top of the cap
  const finialPts = P2.fromDrawing((g) => {
    D.rect(g, -0.14, 0, 0.28, 0.55);
    D.ell(g, 0, 0.72, 0.36, 0.36);
    D.poly(g, [[-0.08, 1.0], [0.08, 1.0], [0, 1.45]]);
  }, { w: 0.9, h: 1.55, name: 'lh-finial' });
  const finial = crossCard(finialPts, {
    paper: H.paper, seed: seed + 47, ...cardOpts,
    paint: (P) => {
      P.gradient(PAL.boatOchre, P2.shade(PAL.boatOchre, -0.28), 0.5);
      P.felt(0.7);
      P.layer((mg) => { D.ell(mg, 0, 0.72, 0.22, 0.22); }, PAL.lhCream, { depth: 0.5 });
      P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 4 });
    },
  });
  finial.position.set(0, 2.15 + 1.62, 0);
  lampRoom.add(finial);

  // Practical warm lighthouse lantern pool
  H.lamp(x, towerH + 1.2, z, 1.45, 18);

  return { towerHandle, railHandle, lampHandle };
}

// ====================================================================================
// 3. 3D PAPER FISHING BOATS (parallel-fold hulls + cabin/mast/sail/crates riding deck)
// ====================================================================================
function hullFacePts(w, h) {
  // Flared boat hull profile: straight flat keel base on y = 0, straight gunwale fold on y = h
  const kw = w * 0.36;
  return [
    [-kw, 0], [kw, 0],
    [w * 0.46, h * 0.36], [w * 0.5, h],
    [-w * 0.5, h], [-w * 0.44, h * 0.38],
  ];
}

function hullSupportPts(w, h) {
  // Same silhouette shifted to hang from y = 0 down to y = -h for platform support
  return hullFacePts(w, h).map(([x, y]) => [x, y - h]);
}

function boatDeckPts(w, d) {
  // Boat deck shape: straight folds on y = 0 (front) and y = d (back) spanning [-w*0.44..w*0.42], pointed bow on right
  return [
    [-w * 0.44, 0], [w * 0.38, 0],
    [w * 0.56, d * 0.5],
    [w * 0.38, d], [-w * 0.44, d],
    [-w * 0.50, d * 0.5],
  ];
}

function paintBoatHull({ main, stripe, lower, name = '', portholes = 0, net = false }) {
  return (P) => {
    const { box, g } = P;
    P.gradient(P2.shade(main, 0.1), P2.shade(main, -0.15), 0.55);
    P.felt(0.85);
    // Lower waterline / anti-fouling hull band
    P.layer((mg) => {
      mg.fillRect(box.x0 - 0.1, box.y0 - 0.1, box.w + 0.2, box.h * 0.34);
    }, lower, { depth: 0.7, rim: 0.3 });
    // Horizontal clinker plank seams
    P.marks('hatch', { color: P2.shade(main, -0.38), alpha: 0.4, size: 0.2, units: true, angle: 0 });
    // Contrasting sheer stripe & cream rubbing strake near gunwale
    P.layer((mg) => {
      mg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.64, box.w + 0.2, box.h * 0.16);
    }, stripe, { depth: 0.65, rim: 0.3 });
    P.layer((mg) => {
      mg.fillRect(box.x0 - 0.1, box.y1 - box.h * 0.14, box.w + 0.2, box.h * 0.16);
    }, PAL.timber, { depth: 0.6 });

    // Glowing brass-ring portholes if trawler/large boat
    if (portholes > 0) {
      const r0 = Math.min(box.h * 0.11, 0.17);
      for (let i = 0; i < portholes; i++) {
        const px = box.x0 + box.w * (0.28 + i * (0.44 / Math.max(1, portholes - 1 || 1)));
        const py = box.y0 + box.h * 0.5;
        P.layer((mg) => { D.ell(mg, px, py, r0 * 1.35, r0 * 1.35); }, PAL.ink, { depth: 0.45 });
        P.draw((mg) => { mg.fillStyle = PAL.lanternGlow; D.ell(mg, px, py, r0 * 0.9, r0 * 0.9); });
        P.glow((gc) => { gc.beginPath(); gc.arc(px, py, r0 * 0.95, 0, Math.PI * 2); gc.fill(); });
      }
    }

    // Draped fishing net accent on dories
    if (net) {
      P.layer((mg) => {
        mg.beginPath();
        mg.moveTo(box.x0 + box.w * 0.16, box.y1 + 0.05);
        mg.quadraticCurveTo(box.x0 + box.w * 0.34, box.y0 + box.h * 0.32, box.x0 + box.w * 0.56, box.y1 + 0.05);
        mg.closePath();
        mg.fill();
      }, PAL.netTeal, { depth: 0.65, rim: 0.35 });
      P.marks('hatch', {
        color: PAL.foam, alpha: 0.45, size: 0.14, units: true, angle: 0.7,
        region: { x0: box.x0 + box.w * 0.16, x1: box.x0 + box.w * 0.56, y0: box.y0 + box.h * 0.35, y1: box.y1 },
      });
    }

    // Printed boat name or hull number near bow (flip Y for upright canvas text)
    if (name) {
      P.draw((mg) => {
        mg.save();
        mg.translate(box.x0 + box.w * 0.72, box.y0 + box.h * 0.52);
        mg.scale(1, -1);
        mg.fillStyle = PAL.foam;
        mg.font = `bold ${Math.max(0.2, box.h * 0.18)}px Georgia, serif`;
        mg.textAlign = 'center';
        mg.textBaseline = 'middle';
        mg.fillText(name, 0, 0);
        mg.restore();
      });
    }

    P.innerShade(PAL.ink, { alpha: 0.34, blurPx: 7 });
  };
}

function paintBoatDeck({ plank = PAL.timberPale, trim = PAL.boatTeal, openCoaming = false } = {}) {
  return (P) => {
    const { box } = P;
    P.gradient(P2.shade(plank, 0.12), P2.shade(plank, -0.14), 0.4);
    P.felt(0.85);
    P.marks('hatch', { color: P2.shade(plank, -0.4), alpha: 0.5, size: 0.22, units: true, angle: 0 });
    // Gunwale border trim & thwarts
    P.layer((mg) => {
      const m = box.h * 0.12;
      mg.fillRect(box.x0 + box.w * 0.25, box.y0 + m, box.w * 0.1, box.h - 2 * m);
      mg.fillRect(box.x0 + box.w * 0.55, box.y0 + m, box.w * 0.1, box.h - 2 * m);
    }, trim, { depth: 0.55 });
    if (openCoaming) {
      // Printed recessed boat bilge & coiled rope
      P.layer((mg) => {
        roundedRectPath(mg, box.x0 + box.w * 0.16, box.y0 + box.h * 0.2, box.w * 0.62, box.h * 0.6, 0.2);
        mg.fill();
      }, P2.shade(plank, -0.26), { depth: 0.5 });
      P.layer((mg) => {
        D.ell(mg, box.x0 + box.w * 0.68, box.y0 + box.h * 0.5, box.h * 0.18, box.h * 0.16);
      }, PAL.rope, { depth: 0.55 });
    }
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 6 });
  };
}

/** Hero Fishing Trawler: 3D folded hull + boxFold wheelhouse cabin + crossed mast & pennant + deck crates. */
export function buildTrawler(H, { x, z, yaw = 0.22, seed = 501 } = {}) {
  const w = 6.8, d = 2.4, h = 1.55;
  const opts = H.cardOpts(x, z, 1, null, 1.0);
  const hull = platform({
    w, d, h, paper: H.paper, seed, print: opts,
    facePts: hullFacePts(w, h),
    deckPts: boatDeckPts(w, d),
    supportPts: hullSupportPts(w, h),
    paints: {
      face: paintBoatHull({ main: PAL.boatOchre, stripe: PAL.sailCream, lower: PAL.boatCoral, name: 'STELLA', portholes: 3 }),
      deck: paintBoatDeck({ plank: PAL.timberPale, trim: PAL.timber }),
      support: paintBoatHull({ main: PAL.boatOchre, stripe: PAL.sailCream, lower: PAL.boatCoral, portholes: 2 }),
    },
  });
  const hullHandle = H.popup(null, null, { node: hull, x, z, yaw, height: h, level: true });
  H.glowing(hull);

  // Wheelhouse cabin (boxFold) riding the trawler deck
  const cabinFront = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.sailCream, 0.06), P2.shade(PAL.sailCream, -0.1), 0.5);
    P.felt(0.8);
    P.layer((mg) => { mg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.32); }, PAL.boatTeal, { depth: 0.65, rim: 0.3 });
    // Two glowing wheelhouse bridge windows
    const wy = box.y0 + box.h * 0.44, wh = box.h * 0.38, ww = box.w * 0.28;
    for (const fx of [0.16, 0.56]) {
      const wx = box.x0 + box.w * fx;
      P.layer((mg) => { roundedRectPath(mg, wx - 0.06, wy - 0.06, ww + 0.12, wh + 0.12, 0.05); mg.fill(); }, PAL.timberDark, { depth: 0.5 });
      P.draw((mg) => { mg.fillStyle = PAL.lanternGlow; mg.fillRect(wx, wy, ww, wh); });
      P.glow((gc) => { gc.fillRect(wx, wy, ww, wh); });
    }
    P.innerShade(PAL.ink, { alpha: 0.26, blurPx: 5 });
  };
  const cabinRoof = (P) => {
    P.gradient(P2.shade(PAL.boatCoral, 0.12), P2.shade(PAL.boatCoral, -0.18), 0.4);
    P.felt(0.8);
    P.marks('panel', { color: PAL.ink, alpha: 0.35, size: 0.35, units: true });
    P.innerShade(PAL.ink, { alpha: 0.28, blurPx: 5 });
  };
  const cabin = boxFold({
    w: 2.1, d: 1.55, wallH: 1.55, roofH: 0.48, overhang: 0.14, paper: H.paper, seed: seed + 13, print: opts,
    paints: { front: cabinFront, gable: cabinFront, roof: cabinRoof },
  });
  const cabinHandle = H.popup(null, null, { node: cabin, parent: hull.userData.deck, x: -0.7, z: -d * 0.2, yaw: 0, height: 2.0, level: true });
  H.glowing(cabin);

  // Trawler mast + derrick boom + red pennant flag riding deck
  const mastPts = P2.fromDrawing((g) => {
    D.rect(g, -0.16, 0, 0.32, 4.4);                           // chunky wooden mast
    D.poly(g, [[0.08, 1.3], [1.95, 2.55], [1.82, 2.84], [0.08, 1.62]]); // derrick boom touching mast
    D.poly(g, [[-0.08, 3.65], [-1.35, 3.92], [-0.08, 4.25]]); // masthead pennant
    D.rect(g, -0.65, 2.9, 1.3, 0.26, 0.06);                   // yardarm cross-spar
    D.ell(g, 0, 4.42, 0.22, 0.22);                            // mast truck ball
  }, { w: 4.1, h: 4.8, name: 'trawler-mast' });
  const mastPaint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.timber, 0.14), P2.shade(PAL.timberDark, -0.1), 0.5);
    P.felt(0.8);
    P.layer((mg) => {
      mg.beginPath();
      mg.moveTo(-0.08, 3.65); mg.lineTo(-1.35, 3.92); mg.lineTo(-0.08, 4.25); mg.closePath();
      mg.fill();
    }, PAL.lhRed, { depth: 0.65, rim: 0.35 });
    P.layer((mg) => { D.rect(mg, -0.16, 1.8, 0.32, 0.5); }, PAL.sailCream, { depth: 0.5 });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 5 });
  };
  const mastHandle = H.popup(mastPts, mastPaint, {
    parent: hull.userData.deck, x: 1.05, z: -d * 0.5, yaw: 0.35, cross: 'half', second: { scale: 0.65, ymax: 3.1 }, res: 0.9,
  });

  // Deck fish crate + rolled net card riding deck at stern
  const cratePts = P2.fromDrawing((g) => {
    D.rect(g, -0.58, 0, 1.16, 0.62, 0.06);
    D.ell(g, -0.18, 0.65, 0.38, 0.28);
    D.ell(g, 0.26, 0.60, 0.32, 0.24);
  }, { w: 1.4, h: 1.05, name: 'deck-crates' });
  const crateHandle = H.popup(cratePts, (P) => {
    const { box } = P;
    P.gradient(PAL.timberPale, PAL.timber, 0.5);
    P.felt(0.8);
    P.layer((mg) => { D.ell(mg, -0.18, 0.65, 0.36, 0.26); D.ell(mg, 0.26, 0.60, 0.30, 0.22); }, PAL.netTeal, { depth: 0.55, rim: 0.3 });
    P.marks('hatch', { color: PAL.timberDark, alpha: 0.5, size: 0.14, units: true });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 4 });
  }, { parent: hull.userData.deck, x: -2.25, z: -d * 0.5, yaw: 0.15, res: 0.85 });

  // Warm cabin light spill on deck
  H.lamp(x, h + 1.1, z, 0.45, 7);

  return { hullHandle, children: [cabinHandle, mastHandle, crateHandle], baseY: hullHandle.group.position.y, bobPhase: 0.4, bobAmp: 0.026 };
}

/** Cream-Sail Fishing Sloop / Sailboat: slate-blue folded hull + tall billowy layered cream canvas sail & jib. */
export function buildSailboat(H, { x, z, yaw = -0.28, seed = 531 } = {}) {
  const w = 5.4, d = 1.95, h = 1.32;
  const opts = H.cardOpts(x, z, 1, null, 1.0);
  const hull = platform({
    w, d, h, paper: H.paper, seed, print: opts,
    facePts: hullFacePts(w, h),
    deckPts: boatDeckPts(w, d),
    supportPts: hullSupportPts(w, h),
    paints: {
      face: paintBoatHull({ main: PAL.boatSlate, stripe: PAL.sailCream, lower: PAL.boatCoral, name: 'ALBA', portholes: 2 }),
      deck: paintBoatDeck({ plank: PAL.timberPale, trim: PAL.boatSlate, openCoaming: true }),
      support: paintBoatHull({ main: PAL.boatSlate, stripe: PAL.sailCream, lower: PAL.boatCoral, portholes: 2 }),
    },
  });
  const hullHandle = H.popup(null, null, { node: hull, x, z, yaw, height: h, level: true });
  H.glowing(hull);

  // Billowy cream canvas mainsail + jib + chunky timber mast as a crossed sail assembly
  const sailPts = P2.fromDrawing((g) => {
    D.rect(g, -0.14, 0, 0.28, 5.2);                                        // chunky mast
    D.rect(g, -2.05, 0.55, 2.25, 0.24, 0.06);                              // horizontal boom
    // Curved mainsail (left of mast)
    g.beginPath();
    g.moveTo(-0.06, 0.72);
    g.lineTo(-1.95, 0.72);
    g.quadraticCurveTo(-1.72, 2.85, -0.06, 4.95);
    g.closePath(); g.fill();
    // Curved jib sail (right of mast)
    g.beginPath();
    g.moveTo(0.08, 0.85);
    g.lineTo(1.75, 0.75);
    g.quadraticCurveTo(1.25, 2.65, 0.08, 4.45);
    g.closePath(); g.fill();
    // Little coral burgee pennant at masthead
    D.poly(g, [[-0.08, 4.85], [0.85, 5.05], [-0.08, 5.25]]);
  }, { w: 4.3, h: 5.5, name: 'sailboat-sail' });

  const sailPaint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.sailCream, 0.06), P2.shade(PAL.sailCream, -0.12), 0.55);
    P.felt(0.85);
    // Horizontal stitched canvas panel seams
    P.marks('hatch', { color: P2.shade(PAL.sailCream, -0.28), alpha: 0.42, size: 0.42, units: true, angle: 0.04 });
    // Bold coral maritime sail stripe across mainsail & jib
    P.layer((mg) => {
      mg.fillRect(-1.85, 1.95, 1.85, 0.46);
      mg.fillRect(0.08, 1.65, 1.4, 0.36);
    }, PAL.boatCoral, { depth: 0.65, rim: 0.3 });
    // Ochre accent reef band
    P.layer((mg) => {
      mg.fillRect(-1.65, 2.52, 1.62, 0.24);
    }, PAL.boatOchre, { depth: 0.55 });
    // Timber mast & boom layer on top
    P.layer((mg) => {
      D.rect(mg, -0.14, 0, 0.28, 5.18);
      D.rect(mg, -2.02, 0.55, 2.2, 0.24, 0.05);
    }, PAL.timber, { depth: 0.7 });
    // Coral burgee at top
    P.layer((mg) => {
      D.poly(mg, [[-0.08, 4.85], [0.85, 5.05], [-0.08, 5.25]]);
    }, PAL.lhRed, { depth: 0.55 });
    P.innerShade(PAL.ink, { alpha: 0.26, blurPx: 8 });
  };

  // Use a half-cross mast/sail so the sail reads full from the front and has sturdy 3D thickness from the side
  const sailHandle = H.popup(sailPts, sailPaint, {
    parent: hull.userData.deck, x: 0.15, z: -d * 0.5, yaw: 0.18,
    cross: 'half', second: { pts: P2.fromDrawing((g) => { D.rect(g, -0.15, 0, 0.30, 5.0); D.rect(g, -0.65, 0.55, 1.3, 0.24, 0.05); }, { w: 1.5, h: 5.2 }), scale: 0.85 },
    res: 0.95,
  });

  return { hullHandle, children: [sailHandle], baseY: hullHandle.group.position.y, bobPhase: 2.1, bobAmp: 0.032 };
}

/** Small Open Fishing Dory (coral, mustard, or sea-teal): folded hull + deck cargo (oars, net, crate, optional small lugsail). */
export function buildDory(H, { x, z, yaw = 0.12, color = PAL.boatCoral, stripe = PAL.sailCream, lower = PAL.boatNavy, name = '', lugsail = false, seed = 561 } = {}) {
  const w = 4.15, d = 1.55, h = 1.05;
  const opts = H.cardOpts(x, z, 1, null, 0.9);
  const hull = platform({
    w, d, h, paper: H.paper, seed, print: opts,
    facePts: hullFacePts(w, h),
    deckPts: boatDeckPts(w, d),
    supportPts: hullSupportPts(w, h),
    paints: {
      face: paintBoatHull({ main: color, stripe, lower, name, net: true }),
      deck: paintBoatDeck({ plank: PAL.timberPale, trim: color, openCoaming: true }),
      support: paintBoatHull({ main: color, stripe, lower }),
    },
  });
  const hullHandle = H.popup(null, null, { node: hull, x, z, yaw, height: h, level: true });

  const children = [];
  if (lugsail) {
    const lugPts = P2.fromDrawing((g) => {
      D.rect(g, -0.11, 0, 0.22, 2.75);
      D.poly(g, [[-0.08, 0.55], [1.35, 0.72], [1.05, 2.38], [-0.08, 2.6]]);
    }, { w: 2.9, h: 2.9, name: 'dory-lugsail' });
    const lugPaint = (P) => {
      P.gradient(PAL.boatOchre, P2.shade(PAL.boatOchre, -0.18), 0.5);
      P.felt(0.8);
      P.layer((mg) => { mg.fillRect(-0.08, 1.35, 1.35, 0.34); }, PAL.sailCream, { depth: 0.55, rim: 0.25 });
      P.layer((mg) => { D.rect(mg, -0.11, 0, 0.22, 2.75); }, PAL.timber, { depth: 0.6 });
      P.innerShade(PAL.ink, { alpha: 0.28, blurPx: 5 });
    };
    children.push(H.popup(lugPts, lugPaint, { parent: hull.userData.deck, x: 0.25, z: -d * 0.5, yaw: 0.22, res: 0.85 }));
  } else {
    // Stacked fish basket + resting wooden oars + tiny brass boat lantern
    const cargoPts = P2.fromDrawing((g) => {
      D.rect(g, -0.82, 0, 0.92, 0.62, 0.08);       // fish crate
      D.ell(g, 0.42, 0.42, 0.44, 0.44);             // woven fish basket
      D.poly(g, [[-1.05, 0.5], [1.15, 0.88], [1.12, 1.06], [-1.08, 0.68]]); // chunky wooden oar
    }, { w: 2.5, h: 1.2, name: 'dory-cargo' });
    const cargoPaint = (P) => {
      P.gradient(PAL.timberPale, PAL.timber, 0.5);
      P.felt(0.8);
      P.layer((mg) => { D.ell(mg, 0.42, 0.42, 0.42, 0.42); }, PAL.rope, { depth: 0.55, rim: 0.25 });
      P.layer((mg) => { D.ell(mg, -0.36, 0.58, 0.32, 0.14); }, PAL.fishSilver, { depth: 0.5 });
      P.layer((mg) => { D.poly(mg, [[-1.05, 0.5], [1.15, 0.88], [1.12, 1.06], [-1.08, 0.68]]); }, PAL.boatCoral, { depth: 0.55 });
      P.innerShade(PAL.ink, { alpha: 0.28, blurPx: 4 });
    };
    children.push(H.popup(cargoPts, cargoPaint, { parent: hull.userData.deck, x: -0.1, z: -d * 0.5, yaw: 0.08, res: 0.85 }));
  }

  return { hullHandle, children, baseY: hullHandle.group.position.y, bobPhase: seed * 0.13, bobAmp: 0.03 };
}

// ====================================================================================
// 4. OPEN WOODEN JETTY / PIER (built OPEN on posts with cut gaps down to base)
// ====================================================================================
function pierPostsOutline(w, h, nPosts = 4, beamH = 0.42) {
  // Open-bottom comb: top cross-beam at y = h-beamH..h with nPosts chunky timber pilings down to y = 0
  const postW = Math.min(0.62, w / (nPosts * 2.5));
  const gap = (w - nPosts * postW) / Math.max(1, nPosts - 1);
  const pts = [[-w / 2, h], [w / 2, h]];
  for (let i = nPosts - 1; i >= 0; i--) {
    const x1 = -w / 2 + i * (postW + gap) + postW;
    const x0 = x1 - postW;
    pts.push([x1, 0], [x0, 0]);
    if (i > 0) pts.push([x0, h - beamH], [x0 - gap, h - beamH]);
  }
  return pts;
}

export function buildJetty(H, { x, z, w = 8.4, d = 3.3, h = 1.55, yaw = 0.34, seed = 601 } = {}) {
  const opts = H.cardOpts(x, z, 1, null, 0.95);
  const facePts = pierPostsOutline(w, h, 4, 0.44);
  const supportPts = pierPostsOutline(w * 0.94, h, 4, 0.44).map(([px, py]) => [px, py - h]);

  const paintPosts = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.timber, 0.08), PAL.timberDark, 0.5);
    P.felt(0.85);
    // Horizontal top beam layer
    P.layer((mg) => { mg.fillRect(box.x0 - 0.1, box.y1 - 0.44, box.w + 0.2, 0.46); }, PAL.timberPale, { depth: 0.7, rim: 0.3 });
    // Damp dark waterline stain at foot of pilings
    P.layer((mg) => { mg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.26); }, PAL.boatNavy, { depth: 0.5, alpha: 0.55 });
    P.marks('rivet', { color: PAL.ink, alpha: 0.55, size: 0.16, units: true, region: { ...box, y0: box.y1 - 0.42 } });
    P.innerShade(PAL.ink, { alpha: 0.32, blurPx: 6 });
  };

  const paintDeck = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.timberPale, 0.1), P2.shade(PAL.timber, -0.08), 0.35);
    P.felt(0.9);
    // Individual cross-planks with alternating tones & nail dots
    const nPlanks = 12, pw = box.w / nPlanks;
    P.layer((mg) => {
      for (let i = 0; i < nPlanks; i++) {
        if (i % 2 === 0) mg.fillRect(box.x0 + i * pw + 0.04, box.y0 + 0.06, pw - 0.08, box.h - 0.12);
      }
    }, P2.shade(PAL.timberPale, -0.12), { depth: 0.5 });
    // Stringer rails along front & back edge
    P.layer((mg) => {
      mg.fillRect(box.x0, box.y0, box.w, 0.22);
      mg.fillRect(box.x0, box.y1 - 0.22, box.w, 0.22);
    }, PAL.timberDark, { depth: 0.65, rim: 0.3 });
    P.marks('dot', { color: PAL.ink, alpha: 0.45, size: 0.1, units: true, density: 0.45 });
    P.innerShade(PAL.ink, { alpha: 0.28, blurPx: 7 });
  };

  const node = platform({
    w, d, h, paper: H.paper, seed, print: opts,
    facePts, supportPts,
    paints: { face: paintPosts, deck: paintDeck, support: paintPosts },
  });
  const handle = H.popup(null, null, { node, x, z, yaw, height: h, level: true });
  return { handle, deck: node.userData.deck, w, d, h };
}

// ====================================================================================
// 5. HANGING PAPER LANTERNS (3D ribbed glowing lanterns on swinging pendulums)
// ====================================================================================
function buildSwingingLantern(H, { scale = 1.0, bodyColor = PAL.lanternAmber, seed = 701, phase = 0, cardOpts }) {
  // Pivot sits at top cord attachment (y = 0); lantern hangs down from y = -0.15 to y = -1.25 * scale
  const pivot = new THREE.Group();
  const s = scale;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.07 * s, 0.0, 0.14 * s, 1.32 * s);                 // cord + tassel spine
    D.rect(g, -0.26 * s, 0.24 * s, 0.52 * s, 0.14 * s, 0.04 * s);  // bottom cap
    D.ell(g, 0, 0.68 * s, 0.42 * s, 0.44 * s);                     // plump paper lantern globe
    D.rect(g, -0.26 * s, 1.02 * s, 0.52 * s, 0.15 * s, 0.04 * s);  // top cap
    D.poly(g, [[-0.14 * s, 0.0], [0.14 * s, 0.0], [0.06 * s, 0.26 * s], [-0.06 * s, 0.26 * s]]); // tassel
  }, { w: 1.05 * s, h: 1.42 * s, name: 'hanging-lantern' });

  const paint = (P) => {
    const { box } = P;
    P.gradient('#ffd67a', bodyColor, 0.5);
    P.felt(0.7);
    // Glowing golden lantern windows between dark vertical ribs
    P.draw((mg) => {
      const gr = mg.createRadialGradient(0, 0.68 * s, 0.05 * s, 0, 0.68 * s, 0.42 * s);
      gr.addColorStop(0, '#fff4c2');
      gr.addColorStop(0.55, PAL.lanternGlow);
      gr.addColorStop(1, bodyColor);
      mg.fillStyle = gr;
      D.ell(mg, 0, 0.68 * s, 0.39 * s, 0.40 * s);
    });
    P.glow((gc) => {
      gc.beginPath();
      gc.ellipse(0, 0.68 * s, 0.34 * s, 0.35 * s, 0, 0, Math.PI * 2);
      gc.fill();
    });
    // Vertical & horizontal lantern ribs + dark caps + coral tassel
    P.layer((mg) => {
      D.rect(mg, -0.26 * s, 0.24 * s, 0.52 * s, 0.14 * s, 0.04 * s);
      D.rect(mg, -0.26 * s, 1.02 * s, 0.52 * s, 0.15 * s, 0.04 * s);
      // Printed ribs
      mg.fillRect(-0.04 * s, 0.32 * s, 0.08 * s, 0.72 * s);
      mg.fillRect(-0.22 * s, 0.38 * s, 0.055 * s, 0.60 * s);
      mg.fillRect(0.165 * s, 0.38 * s, 0.055 * s, 0.60 * s);
      mg.fillRect(-0.36 * s, 0.65 * s, 0.72 * s, 0.055 * s);
    }, PAL.lhIron, { depth: 0.45 });
    P.layer((mg) => {
      D.poly(mg, [[-0.14 * s, 0.0], [0.14 * s, 0.0], [0.06 * s, 0.26 * s], [-0.06 * s, 0.26 * s]]);
    }, PAL.lanternRed, { depth: 0.45 });
  };

  const node = crossCard(pts, {
    ...cardOpts, paper: H.paper, seed, paint, back: 'mirror', glow: 1.4, glowColor: '#ffc254',
  });
  enableDoubleGlow(node);
  node.position.y = -1.32 * s;
  pivot.add(node);
  H.glowing(node);
  return { pivot, node, phase, amp: 0.075 + (seed % 5) * 0.008 };
}

/** Harbour Lantern Gantry / String Span: two chunky timber posts + arched garland/bunting string + 2-3 swinging glowing lanterns! */
export function buildLanternGantry(H, { x, z, span = 5.4, h = 4.5, nLanterns = 3, yaw = 0, parent = null, seed = 710, scale = 1 } = {}) {
  const cardOpts = H.cardOpts(x, z, scale, parent, 0.95);
  const g = new THREE.Group();
  const postW = 0.42;

  // Build open arch gantry card: two chunky timber posts + arched cross-beam & catenary festoon cord with small pennants!
  const gantryPts = P2.fromDrawing((ctx) => {
    // Left & right chunky timber harbour posts standing on y = 0
    D.rect(ctx, -span / 2 - postW / 2, 0, postW, h, 0.06);
    D.rect(ctx, span / 2 - postW / 2, 0, postW, h, 0.06);
    // Decorative post caps & side brackets
    D.rect(ctx, -span / 2 - postW * 0.72, h - 0.24, postW * 1.44, 0.26, 0.05);
    D.rect(ctx, span / 2 - postW * 0.72, h - 0.24, postW * 1.44, 0.26, 0.05);
    D.poly(ctx, [[-span / 2, h - 1.05], [-span / 2 + 0.9, h - 0.28], [-span / 2 + 0.9, h - 0.56], [-span / 2, h - 1.32]]);
    D.poly(ctx, [[span / 2, h - 1.05], [span / 2 - 0.9, h - 0.28], [span / 2 - 0.9, h - 0.56], [span / 2, h - 1.32]]);
    // Thick catenary rope + bunting pennants spanning between posts (never thinner than ~0.22 units so never a sliver!)
    const segs = 20;
    ctx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const u = i / segs, px = -span / 2 + u * span;
      const sag = 0.58 * 4 * u * (1 - u);
      const py = h - 0.34 - sag;
      if (i === 0) ctx.moveTo(px, py + 0.14);
      else ctx.lineTo(px, py + 0.14);
    }
    for (let i = segs; i >= 0; i--) {
      const u = i / segs, px = -span / 2 + u * span;
      const sag = 0.58 * 4 * u * (1 - u);
      const py = h - 0.34 - sag;
      ctx.lineTo(px, py - 0.14);
    }
    ctx.closePath();
    ctx.fill();
    // Little bunting pennant triangles hanging along the cord
    const nFlags = Math.max(4, Math.round(span * 1.1));
    for (let i = 1; i < nFlags; i++) {
      const u = i / nFlags, px = -span / 2 + u * span;
      const sag = 0.58 * 4 * u * (1 - u), py = h - 0.34 - sag;
      D.poly(ctx, [[px - 0.22, py - 0.04], [px + 0.22, py - 0.04], [px, py - 0.44]]);
    }
  }, { w: span + postW * 2.2, h: h + 0.4, name: 'lantern-gantry' });

  const gantryPaint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.timber, 0.1), PAL.timberDark, 0.5);
    P.felt(0.85);
    // Rope cord band in hemp cream
    P.layer((mg) => {
      const segs = 20;
      mg.beginPath();
      for (let i = 0; i <= segs; i++) {
        const u = i / segs, px = -span / 2 + u * span, py = h - 0.34 - 0.58 * 4 * u * (1 - u);
        if (i === 0) mg.moveTo(px, py + 0.11); else mg.lineTo(px, py + 0.11);
      }
      for (let i = segs; i >= 0; i--) {
        const u = i / segs, px = -span / 2 + u * span, py = h - 0.34 - 0.58 * 4 * u * (1 - u);
        mg.lineTo(px, py - 0.11);
      }
      mg.closePath(); mg.fill();
    }, PAL.rope, { depth: 0.55 });
    // Coloured bunting pennants
    const flagCols = [PAL.boatCoral, PAL.sailCream, PAL.boatOchre, PAL.boatTeal];
    const nFlags = Math.max(4, Math.round(span * 1.1));
    for (let i = 1; i < nFlags; i++) {
      const u = i / nFlags, px = -span / 2 + u * span, py = h - 0.34 - 0.58 * 4 * u * (1 - u);
      P.layer((mg) => {
        D.poly(mg, [[px - 0.21, py - 0.05], [px + 0.21, py - 0.05], [px, py - 0.42]]);
      }, flagCols[(i + seed) % flagCols.length], { depth: 0.45 });
    }
    // Iron post caps & base bands
    P.layer((mg) => {
      D.rect(mg, -span / 2 - postW * 0.7, h - 0.24, postW * 1.4, 0.26, 0.04);
      D.rect(mg, span / 2 - postW * 0.7, h - 0.24, postW * 1.4, 0.26, 0.04);
      D.rect(mg, -span / 2 - postW / 2, 0, postW, 0.55);
      D.rect(mg, span / 2 - postW / 2, 0, postW, 0.55);
    }, PAL.lhIron, { depth: 0.55 });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 5 });
  };

  const frameCard = makeCard(gantryPts, { ...cardOpts, paper: H.paper, seed, paint: gantryPaint, back: 'mirror' });
  g.add(frameCard);

  // Add swinging glowing lanterns along the catenary cord
  const lanterns = [];
  const lanternCols = [PAL.lanternAmber, '#e89d42', '#d9763e'];
  for (let i = 0; i < nLanterns; i++) {
    const u = (i + 1) / (nLanterns + 1);
    const lx = -span / 2 + u * span;
    const ly = h - 0.42 - 0.58 * 4 * u * (1 - u);
    const lan = buildSwingingLantern(H, {
      scale: 0.88 + (i % 2) * 0.1,
      bodyColor: lanternCols[(i + seed) % lanternCols.length],
      seed: seed + 17 + i * 19,
      phase: seed * 0.37 + i * 1.7,
      cardOpts,
    });
    lan.pivot.position.set(lx, ly, 0.12); // slightly proud of gantry cord so zero clipping
    g.add(lan.pivot);
    lanterns.push(lan);
  }

  // Follow parent hinge: keep lanterns folded parallel to card while p < 0.7, cross planes unfold with p
  g.userData.follow = (p) => {
    for (const lan of lanterns) {
      if (lan.node.userData.follow) lan.node.userData.follow(p);
    }
  };
  g.userData.follow(1);

  const handle = H.popup(null, null, { node: g, parent, x, z, yaw, height: h, scale, level: true });
  return { handle, lanterns };
}

/** Single Overhanging Harbour Lantern Post (great for quay corners and foreground bokeh framing). */
export function buildLanternPost(H, { x, z, h = 4.6, armDir = 1, yaw = 0, scale = 1, parent = null, seed = 760 } = {}) {
  const cardOpts = H.cardOpts(x, z, scale, parent, 0.9);
  const g = new THREE.Group();
  const armLen = 1.45;
  const postPts = P2.fromDrawing((ctx) => {
    D.rect(ctx, -0.32, 0, 0.64, 0.55, 0.08);                      // stone/iron plinth foot
    D.rect(ctx, -0.20, 0.4, 0.40, h - 0.4, 0.06);                 // sturdy timber post
    D.rect(ctx, armDir > 0 ? -0.15 : -armLen, h - 0.42, armLen + 0.15, 0.26, 0.06); // cross-arm
    D.poly(ctx, [[0, h - 1.15], [armDir * 0.85, h - 0.35], [armDir * 0.85, h - 0.62], [0, h - 1.42]]); // brace
    D.ell(ctx, 0, h + 0.06, 0.24, 0.24);                          // finial knob
  }, { w: armLen * 2.2 + 0.6, h: h + 0.5, name: 'lantern-post' });

  const postPaint = (P) => {
    P.gradient(P2.shade(PAL.timber, 0.1), PAL.timberDark, 0.5);
    P.felt(0.85);
    P.layer((mg) => {
      D.rect(mg, -0.32, 0, 0.64, 0.55, 0.06);
      D.ell(mg, 0, h + 0.06, 0.24, 0.24);
    }, PAL.lhIron, { depth: 0.6 });
    P.layer((mg) => {
      D.rect(mg, -0.18, 1.4, 0.36, 0.45);
    }, PAL.boatTeal, { depth: 0.5, rim: 0.25 });
    P.innerShade(PAL.ink, { alpha: 0.32, blurPx: 5 });
  };

  const postMesh = makeCard(postPts, { ...cardOpts, paper: H.paper, seed, paint: postPaint, back: 'mirror' });
  g.add(postMesh);

  const lan = buildSwingingLantern(H, {
    scale: 1.02, bodyColor: PAL.lanternAmber, seed: seed + 23, phase: seed * 0.41, cardOpts,
  });
  lan.pivot.position.set(armDir * (armLen - 0.25), h - 0.38, 0.12);
  g.add(lan.pivot);

  g.userData.follow = (p) => { if (lan.node.userData.follow) lan.node.userData.follow(p); };
  g.userData.follow(1);

  const handle = H.popup(null, null, { node: g, parent, x, z, yaw, height: h, scale, level: true });
  return { handle, lanterns: [lan] };
}

// ====================================================================================
// 6. PAPER GULLS (folded V-wing gliding gulls + chunky perched gulls)
// ====================================================================================
/** 3D Folded V-Wing Gliding Gull: body card + left & right wing cards hinged on shoulder creases. */
export function buildGlidingGull(H, { homeX, homeZ, orbitX, orbitZ, rx, rz, alt, speed, phase, scale = 1.0, seed = 801 } = {}) {
  const cardOpts = H.cardOpts(orbitX, orbitZ, scale, null, 0.95);
  const g = new THREE.Group();

  // Body card (in YZ plane, facing +Z)
  const bodyPts = P2.fromDrawing((ctx) => {
    D.ell(ctx, 0, 0.34, 0.62, 0.24);                              // plump gull body
    D.ell(ctx, 0.56, 0.44, 0.24, 0.22);                           // gull head
    D.poly(ctx, [[0.72, 0.46], [1.08, 0.36], [0.72, 0.32]]);      // ochre beak
    D.poly(ctx, [[-0.45, 0.30], [-0.95, 0.46], [-0.88, 0.20]]);   // tail fan
  }, { w: 2.3, h: 0.95, name: 'gull-body' });

  const bodyPaint = (P) => {
    P.gradient(PAL.gullCream, P2.shade(PAL.gullCream, -0.1), 0.5);
    P.felt(0.75);
    P.layer((mg) => { D.poly(mg, [[0.72, 0.46], [1.08, 0.36], [0.72, 0.32]]); }, PAL.boatOchre, { depth: 0.45 });
    P.layer((mg) => { D.ell(mg, -0.08, 0.40, 0.45, 0.14); }, PAL.gullSlate, { depth: 0.45 });
    P.draw((mg) => { mg.fillStyle = PAL.ink; D.ell(mg, 0.62, 0.48, 0.055, 0.055); });
    P.innerShade(PAL.ink, { alpha: 0.22, blurPx: 4 });
  };

  const bodyMesh = makeCard(bodyPts, { ...cardOpts, paper: H.paper, seed, paint: bodyPaint, back: 'mirror', folds: [] });
  bodyMesh.rotation.y = Math.PI / 2; // nose along -Z -> turn so nose points along +Z: -PI/2 puts +x onto +z
  bodyMesh.rotation.y = -Math.PI / 2;
  bodyMesh.castShadow = false; // flyers don't drop dark speckled dots when high
  g.add(bodyMesh);

  // Swept chunky paper gull wing card (base edge on y = 0 lies along body crease, spans x = -0.35..+0.45, y = 0..1.55)
  const wingPts = [
    [-0.28, 0], [0.36, 0],
    [0.42, 0.58], [0.16, 1.32], [-0.14, 1.56],
    [-0.36, 1.44], [-0.30, 0.72],
  ];
  const wingPaint = (P) => {
    P.gradient(PAL.gullCream, P2.shade(PAL.gullCream, -0.08), 0.5);
    P.felt(0.75);
    // Slate-grey coastal gull mantle band
    P.layer((mg) => {
      D.poly(mg, [[-0.24, 0.08], [0.32, 0.08], [0.36, 0.58], [0.18, 1.05], [-0.26, 0.92]]);
    }, PAL.gullSlate, { depth: 0.55, rim: 0.35 });
    // Dark plum-charcoal wingtip primaries
    P.layer((mg) => {
      D.poly(mg, [[-0.24, 1.02], [0.22, 1.10], [0.10, 1.38], [-0.14, 1.55], [-0.34, 1.42]]);
    }, PAL.ink, { depth: 0.55 });
    // White trailing edge dots
    P.layer((mg) => { D.ell(mg, -0.10, 1.34, 0.07, 0.07); }, PAL.gullCream, { depth: 0.3 });
    P.innerShade(PAL.ink, { alpha: 0.2, blurPx: 4 });
  };

  const wingL = new THREE.Group();
  wingL.position.set(0.06, 0.38, 0);
  const meshL = makeCard(wingPts, { ...cardOpts, paper: H.paper, seed: seed + 5, paint: wingPaint, back: 'mirror', folds: ['bottom'] });
  meshL.rotation.y = -Math.PI / 2;
  meshL.rotation.z = -Math.PI / 2; // wing extends along +X, flat in XZ when pivot rotation.z = 0
  meshL.castShadow = false;
  wingL.add(meshL);

  const wingR = new THREE.Group();
  wingR.position.set(-0.06, 0.38, 0);
  const meshR = makeCard(wingPts, { ...cardOpts, paper: H.paper, seed: seed + 11, paint: wingPaint, back: 'mirror', folds: ['bottom'] });
  meshR.rotation.y = Math.PI / 2;
  meshR.rotation.z = Math.PI / 2; // wing extends along -X
  meshR.castShadow = false;
  wingR.add(meshR);

  g.add(wingL, wingR);

  // Set default V-dihedral so at rest/standing it reads as a crisp folded paper gull
  const setFlap = (ang) => {
    wingL.rotation.z = 0.24 + ang;
    wingR.rotation.z = -0.24 - ang;
  };
  setFlap(0);

  const handle = H.popup(null, null, { node: g, x: homeX, z: homeZ, yaw: 0, height: 1.2, scale, level: true });
  return {
    handle, body: g, setFlap,
    homeX, homeZ, orbitX, orbitZ, rx, rz, alt, speed, phase,
  };
}

/** Chunky Perched Paper Gull (for bollards, posts & masts). */
export function perchedGullSpec(seed = 850) {
  return P2.drawnPiece((g, ink) => {
    const r = P2.rng(seed);
    g.fillStyle = ink(PAL.boatOchre);
    D.rect(g, -0.18, 0, 0.11, 0.34);
    D.rect(g, 0.08, 0, 0.11, 0.34);
    g.fillStyle = ink(PAL.gullCream);
    D.ell(g, -0.05, 0.56, 0.54, 0.34);                        // chest & body
    D.ell(g, 0.34, 0.90, 0.28, 0.26);                         // head
    g.fillStyle = ink(PAL.boatOchre);
    D.poly(g, [[0.54, 0.95], [0.92, 0.84], [0.54, 0.78]]);    // beak
    g.fillStyle = ink(PAL.gullSlate);
    D.poly(g, [[-0.56, 0.44], [0.22, 0.74], [-0.08, 0.38], [-0.72, 0.30]]); // folded wing
    g.fillStyle = ink(PAL.ink);
    D.poly(g, [[-0.54, 0.34], [-0.76, 0.28], [-0.52, 0.48]]); // dark wingtip
    g.fillStyle = ink(PAL.ink, 'print');
    D.ell(g, 0.42, 0.94, 0.06, 0.06);                         // eye
    void r;
  }, { w: 2.0, h: 1.35, name: 'perched-gull' });
}

// ====================================================================================
// 7. FISHERMEN COTTAGES (boxFold coastal houses + chimney smoke emitters)
// ====================================================================================
export function buildCottage(H, { x, z, w = 4.2, d = 3.2, wallH = 2.6, roofH = 1.75, yaw = 0.4, wallCol = PAL.cottageWall, roofCol = PAL.roofTerracotta, trimCol = PAL.boatTeal, seed = 901 } = {}) {
  const opts = H.cardOpts(x, z, 1, null, 0.9);

  const paintWall = (hasDoor) => (P) => {
    const { box } = P;
    P.gradient(P2.shade(wallCol, 0.08), P2.shade(wallCol, -0.1), 0.5);
    P.felt(0.9);
    // Stone plinth & corner quoins
    P.layer((mg) => {
      mg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, box.h * 0.18);
      for (let i = 0; i < 4; i++) {
        const qy = box.y0 + box.h * (0.22 + i * 0.18), qw = i % 2 ? 0.34 : 0.24;
        mg.fillRect(box.x0, qy, qw, box.h * 0.12);
        mg.fillRect(box.x1 - qw, qy, qw, box.h * 0.12);
      }
    }, PAL.quayDark, { depth: 0.65, rim: 0.25 });

    // Glowing golden windows with coastal shutters
    const drawWin = (wx, wy, ww, wh) => {
      // Shutters on sides
      P.layer((mg) => {
        mg.fillRect(wx - ww * 0.44, wy, ww * 0.38, wh);
        mg.fillRect(wx + ww * 1.06, wy, ww * 0.38, wh);
      }, trimCol, { depth: 0.55, rim: 0.2 });
      // Frame + sill
      P.layer((mg) => {
        mg.fillRect(wx - 0.06, wy - 0.06, ww + 0.12, wh + 0.12);
        mg.fillRect(wx - 0.14, wy - 0.12, ww + 0.28, 0.12);
      }, PAL.timberDark, { depth: 0.55 });
      // Lit 2x2 panes
      P.draw((mg) => {
        mg.fillStyle = PAL.lanternGlow;
        mg.fillRect(wx, wy, ww, wh);
        mg.fillStyle = PAL.timberDark;
        mg.fillRect(wx + ww * 0.46, wy, ww * 0.08, wh);
        mg.fillRect(wx, wy + wh * 0.46, ww, wh * 0.08);
      });
      P.glow((gc) => { gc.fillRect(wx, wy, ww, wh); });
    };

    if (hasDoor) {
      // Timber cottage door + one glowing window beside it
      const dw = box.w * 0.24, dh = box.h * 0.52, dx = box.x0 + box.w * 0.18, dy = box.y0 + 0.04;
      P.layer((mg) => { roundedRectPath(mg, dx - 0.08, dy, dw + 0.16, dh + 0.08, 0.14); mg.fill(); }, PAL.timberDark, { depth: 0.6 });
      P.layer((mg) => { roundedRectPath(mg, dx, dy + 0.02, dw, dh, 0.1); mg.fill(); }, trimCol, { depth: 0.55, rim: 0.25 });
      P.draw((mg) => { mg.fillStyle = PAL.boatOchre; D.ell(mg, dx + dw * 0.78, dy + dh * 0.45, 0.06, 0.06); });
      drawWin(box.x0 + box.w * 0.58, box.y0 + box.h * 0.36, box.w * 0.22, box.h * 0.34);
    } else {
      // Gable wall: glowing window + upper attic round porthole window
      drawWin(box.x0 + box.w * 0.36, box.y0 + box.h * 0.22, box.w * 0.28, box.h * 0.24);
      const ax = (box.x0 + box.x1) / 2, ay = box.y0 + box.h * 0.68;
      P.layer((mg) => { D.ell(mg, ax, ay, 0.26, 0.26); }, PAL.timberDark, { depth: 0.5 });
      P.draw((mg) => { mg.fillStyle = PAL.lanternGlow; D.ell(mg, ax, ay, 0.18, 0.18); });
      P.glow((gc) => { gc.beginPath(); gc.arc(ax, ay, 0.19, 0, Math.PI * 2); gc.fill(); });
    }
    P.marks('dab', { color: P2.shade(wallCol, -0.25), alpha: 0.25, size: 0.16, units: true, density: 0.5 });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 7 });
  };

  const paintRoof = (P) => {
    P.gradient(P2.shade(roofCol, 0.1), P2.shade(roofCol, -0.18), 0.5);
    P.felt(0.85);
    P2.scallopTiles(P, P.box, { color: roofCol, rows: 5 });
    P.innerShade(PAL.ink, { alpha: 0.32, blurPx: 7 });
  };

  const node = boxFold({
    w, d, wallH, roofH, overhang: 0.24, paper: H.paper, seed, print: opts,
    paints: { front: paintWall(true), gable: paintWall(false), roof: paintRoof },
  });

  // Chunky stone/brick chimney riding the roof ridge
  const chimPts = P2.fromDrawing((g) => {
    D.rect(g, -0.34, 0, 0.68, 1.05, 0.05);
    D.rect(g, -0.44, 0.92, 0.88, 0.22, 0.04);
  }, { w: 1.0, h: 1.25, name: 'chimney' });
  const chim = makeCard(chimPts, {
    ...opts, paper: H.paper, seed: seed + 19, back: 'mirror',
    paint: (P) => {
      P.gradient(PAL.lhStone, P2.shade(PAL.lhStone, -0.22), 0.5);
      P.felt(0.8);
      P.marks('brick', { color: PAL.ink, alpha: 0.48, size: 0.22, units: true });
      P.layer((mg) => { D.rect(mg, -0.44, 0.92, 0.88, 0.22, 0.04); }, PAL.lhRed, { depth: 0.55, rim: 0.3 });
      P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 4 });
    },
  });
  chim.position.set(w * 0.22, -0.15, 0);
  node.userData.ridge.add(chim);

  const handle = H.popup(null, null, { node, x, z, yaw, height: wallH + roofH, level: true });
  H.glowing(node);
  H.lamp(x, wallH * 0.65, z + 1.4, 0.55, 9);

  return { handle, chimneyEmitter: { object: chim, offset: [0, 1.18, 0] } };
}

// ====================================================================================
// 8. HARBOUR PROPS & COASTAL DRESSING (4-6 seeded variants per kind via factory)
// ====================================================================================

/** Harbour mooring bollard with coiled cream rope. */
export function bollardSpec(r, { scale = 1 } = {}) {
  const h = (1.65 + r() * 0.35) * scale, w = (0.72 + r() * 0.14) * scale;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -w * 0.72, 0, w * 1.44, h * 0.22, 0.06 * scale);     // base flange
    D.rect(g, -w * 0.45, h * 0.16, w * 0.90, h * 0.66, 0.06 * scale); // stout body
    D.ell(g, 0, h * 0.82, w * 0.62, h * 0.16);                     // mushroom cap
    D.ell(g, w * 0.56, h * 0.26, w * 0.52, h * 0.24);              // rope coil beside foot
  }, { w: w * 2.5, h: h * 1.1, name: 'bollard' });
  const bodyCol = r() < 0.5 ? PAL.lhIron : PAL.timberDark;
  const paint = (P) => {
    P.gradient(P2.shade(bodyCol, 0.14), P2.shade(bodyCol, -0.18), 0.5);
    P.felt(0.85);
    // Coiled rope wraps around waist & foot
    P.layer((mg) => {
      D.ell(mg, w * 0.56, h * 0.26, w * 0.48, h * 0.21);
      D.rect(mg, -w * 0.48, h * 0.36, w * 0.96, h * 0.14, 0.05 * scale);
      D.rect(mg, -w * 0.46, h * 0.52, w * 0.92, h * 0.12, 0.05 * scale);
    }, PAL.rope, { depth: 0.65, rim: 0.3 });
    // Painted white/red maritime top cap
    P.layer((mg) => {
      D.ell(mg, 0, h * 0.82, w * 0.56, h * 0.13);
    }, r() < 0.5 ? PAL.sailCream : PAL.boatCoral, { depth: 0.55 });
    P.innerShade(PAL.ink, { alpha: 0.34, blurPx: 5 });
  };
  return [pts, paint];
}

/** Stacked wooden fish crates with mackerel catch & stencil. */
export function fishCrateSpec(r, { scale = 1 } = {}) {
  const w = (1.85 + r() * 0.35) * scale, h = (1.45 + r() * 0.35) * scale;
  const twoHigh = r() < 0.65;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -w * 0.5, 0, w, h * 0.58, 0.06 * scale);
    if (twoHigh) {
      D.rect(g, -w * 0.42, h * 0.52, w * 0.78, h * 0.46, 0.06 * scale);
      D.ell(g, -w * 0.12, h * 0.98, w * 0.24, h * 0.12);
    } else {
      D.ell(g, 0, h * 0.58, w * 0.34, h * 0.16);
    }
  }, { w: w * 1.25, h: h * 1.22, name: 'fish-crate' });
  const accent = [PAL.boatTeal, PAL.boatCoral, PAL.boatOchre][Math.floor(r() * 3)];
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(PAL.timberPale, 0.12), PAL.timber, 0.45);
    P.felt(0.85);
    // Horizontal wooden slats
    P.layer((mg) => {
      for (let i = 0; i < 4; i++) {
        mg.fillRect(box.x0 + 0.06, box.y0 + i * (box.h * 0.24) + 0.04, box.w - 0.12, box.h * 0.16);
      }
    }, P2.shade(PAL.timberPale, -0.14), { depth: 0.55 });
    // Silvery mackerel fish peeking out the top!
    P.layer((mg) => {
      const fy = twoHigh ? h * 0.95 : h * 0.58;
      D.ell(mg, -w * 0.14, fy, w * 0.22, h * 0.11);
      D.ell(mg, w * 0.10, fy - 0.04 * scale, w * 0.18, h * 0.09);
    }, PAL.fishSilver, { depth: 0.55, rim: 0.35 });
    // Painted harbour stencil corner band
    P.layer((mg) => {
      mg.fillRect(-w * 0.44, h * 0.16, w * 0.32, h * 0.26);
    }, accent, { depth: 0.45 });
    P.marks('rivet', { color: PAL.ink, alpha: 0.5, size: 0.12, units: true, density: 0.7 });
    P.innerShade(PAL.ink, { alpha: 0.32, blurPx: 5 });
  };
  return [pts, paint];
}

/** Coopered harbour barrel with iron hoops. */
export function barrelSpec(r, { scale = 1 } = {}) {
  const h = (1.7 + r() * 0.3) * scale, w = h * (0.76 + r() * 0.08);
  const pts = P2.fromDrawing((g) => {
    D.ell(g, 0, h * 0.5, w * 0.54, h * 0.50);
    D.rect(g, -w * 0.42, 0, w * 0.84, h, 0.06 * scale);
  }, { w: w * 1.35, h: h * 1.15, name: 'barrel' });
  const woodCol = r() < 0.5 ? PAL.timber : P2.shade(PAL.timber, -0.14);
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(woodCol, 0.14), P2.shade(woodCol, -0.18), 0.3);
    P.felt(0.85);
    // Vertical barrel staves
    P.marks('hatch', { color: PAL.timberDark, alpha: 0.48, size: 0.2, units: true, angle: Math.PI / 2 - 0.05 });
    // Two dark iron hoops + ochre chalk mark
    P.layer((mg) => {
      mg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.18, box.w + 0.2, box.h * 0.12);
      mg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.70, box.w + 0.2, box.h * 0.12);
    }, PAL.lhIron, { depth: 0.6, rim: 0.25 });
    P.layer((mg) => { D.ell(mg, 0, box.y0 + box.h * 0.48, box.w * 0.16, box.h * 0.1); }, PAL.sailCream, { depth: 0.45 });
    P.innerShade(PAL.ink, { alpha: 0.35, blurPx: 5 });
  };
  return [pts, paint];
}

/** Wooden Fishing-Net Drying Rack (open frame with draped scalloped teal/plum mesh). */
export function netRackSpec(r) {
  const w = 3.2 + r() * 0.6, h = 2.4 + r() * 0.35;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -w * 0.46, 0, 0.32, h, 0.04);                        // left timber post
    D.rect(g, w * 0.46 - 0.32, 0, 0.32, h, 0.04);                  // right timber post
    D.rect(g, -w * 0.52, h - 0.32, w * 1.04, 0.32, 0.05);          // top cross-pole
    // Draped scalloped fishing net hanging down to mid-post (leaving open gap underneath!)
    g.beginPath();
    g.moveTo(-w * 0.40, h - 0.24);
    g.lineTo(w * 0.40, h - 0.24);
    g.lineTo(w * 0.38, h * 0.36);
    g.quadraticCurveTo(w * 0.14, h * 0.18, 0, h * 0.42);
    g.quadraticCurveTo(-w * 0.18, h * 0.15, -w * 0.38, h * 0.38);
    g.closePath(); g.fill();
  }, { w: w * 1.15, h: h + 0.25, name: 'net-rack' });
  const netCol = r() < 0.6 ? PAL.netTeal : PAL.netPlum;
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(netCol, 0.12), P2.shade(netCol, -0.18), 0.5);
    P.felt(0.85);
    P.marks('hatch', { color: PAL.foam, alpha: 0.45, size: 0.18, units: true, angle: 0.65 });
    P.marks('hatch', { color: PAL.ink, alpha: 0.35, size: 0.18, units: true, angle: -0.65 });
    // Timber frame posts & top rail
    P.layer((mg) => {
      D.rect(mg, -w * 0.46, 0, 0.32, h, 0.04);
      D.rect(mg, w * 0.46 - 0.32, 0, 0.32, h, 0.04);
      D.rect(mg, -w * 0.52, h - 0.32, w * 1.04, 0.32, 0.04);
    }, PAL.timber, { depth: 0.65, rim: 0.25 });
    // Cork floats along the net edge
    P.layer((mg) => {
      for (let i = 0; i < 4; i++) {
        const fx = -w * 0.28 + i * (w * 0.19);
        D.ell(mg, fx, h * 0.36 + (i % 2) * 0.12, 0.13, 0.10);
      }
    }, PAL.boatOchre, { depth: 0.5 });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 5 });
  };
  return [pts, paint];
}

/** Folded Fishing Net Pile + Cork Floats (layered mound). */
export function netPileSpec(r, { scale = 1 } = {}) {
  const w = (2.6 + r() * 0.6) * scale, h = (1.35 + r() * 0.3) * scale;
  const pts = snapBase(P2.roughen(P2.shape.mound(r, { w, h, lobes: 5, depth: 0.14 }), r));
  const base = r() < 0.5 ? PAL.netTeal : PAL.netPlum;
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(base, 0.14), P2.shade(base, -0.18), 0.5);
    P.felt(0.9);
    // Overlapping folded net drape
    P.layer((mg) => { D.ell(mg, -w * 0.14, h * 0.42, w * 0.34, h * 0.36); }, P2.shade(base, 0.18), { depth: 0.65, rim: 0.3 });
    P.marks('hatch', { color: PAL.foam, alpha: 0.45, size: 0.16, units: true, angle: 0.6 });
    P.marks('hatch', { color: PAL.ink, alpha: 0.35, size: 0.16, units: true, angle: -0.6 });
    // Coiled rope & bright coral/ochre cork floats
    P.layer((mg) => {
      for (let i = 0; i < 5; i++) {
        D.ell(mg, box.x0 + box.w * (0.2 + i * 0.15), box.y0 + box.h * (0.28 + (i % 2) * 0.28), 0.14 * scale, 0.11 * scale);
      }
    }, PAL.boatCoral, { depth: 0.55 });
    P.layer((mg) => { D.ell(mg, w * 0.24, h * 0.24, w * 0.16, h * 0.18); }, PAL.rope, { depth: 0.55 });
    P.innerShade(PAL.ink, { alpha: 0.34, blurPx: 5 });
  };
  return [pts, paint];
}

/** Wicker Lobster / Crab Pot Trap with coral marker buoy. */
export function crabPotSpec(r) {
  const w = 1.65 + r() * 0.35, h = 1.15 + r() * 0.25;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -w * 0.46, 0, w * 0.92, h * 0.46, 0.08);
    D.ell(g, 0, h * 0.46, w * 0.46, h * 0.46);
    D.ell(g, w * 0.42, h * 0.22, 0.24, 0.22); // buoy beside trap
  }, { w: w * 1.4, h: h * 1.05, name: 'crab-pot' });
  const paint = (P) => {
    P.gradient(PAL.rope, P2.shade(PAL.timber, -0.1), 0.5);
    P.felt(0.85);
    P.marks('hatch', { color: PAL.timberDark, alpha: 0.55, size: 0.15, units: true, angle: 0.5 });
    P.marks('hatch', { color: PAL.timberDark, alpha: 0.45, size: 0.15, units: true, angle: -0.5 });
    P.layer((mg) => { D.ell(mg, 0, h * 0.48, w * 0.16, h * 0.16); }, PAL.ink, { depth: 0.5 });
    P.layer((mg) => { D.ell(mg, w * 0.42, h * 0.22, 0.22, 0.20); }, r() < 0.5 ? PAL.boatCoral : PAL.boatOchre, { depth: 0.55, rim: 0.3 });
    P.innerShade(PAL.ink, { alpha: 0.32, blurPx: 4 });
  };
  return [pts, paint];
}

/** Striped Maritime Channel Buoy (crossed card on water or quay). */
export function buoySpec(r) {
  const h = 1.85 + r() * 0.35, w = 1.15 + r() * 0.15;
  const pts = P2.fromDrawing((g) => {
    D.ell(g, 0, h * 0.28, w * 0.48, h * 0.28);
    D.poly(g, [[-w * 0.36, h * 0.26], [w * 0.36, h * 0.26], [w * 0.18, h * 0.78], [-w * 0.18, h * 0.78]]);
    D.ell(g, 0, h * 0.86, w * 0.22, h * 0.14);
  }, { w: w * 1.28, h: h * 1.18, name: 'buoy' });
  const col = r() < 0.55 ? PAL.lhRed : PAL.boatOchre;
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(col, 0.12), P2.shade(col, -0.18), 0.5);
    P.felt(0.8);
    P.layer((mg) => { mg.fillRect(box.x0 - 0.1, box.y0 + box.h * 0.38, box.w + 0.2, box.h * 0.24); }, PAL.sailCream, { depth: 0.55, rim: 0.3 });
    P.layer((mg) => { D.ell(mg, 0, h * 0.86, w * 0.18, h * 0.11); }, PAL.lanternGlow, { depth: 0.45 });
    P.glow((gc) => { gc.beginPath(); gc.arc(0, h * 0.86, w * 0.14, 0, Math.PI * 2); gc.fill(); });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 4 });
  };
  return [pts, paint];
}

/** Slanted Two-Tone Coastal Granite Rock Outcrop. */
export function coastalRockSpec(r, { scale = 1 } = {}) {
  const w = (2.8 + r() * 1.5) * scale, h = (1.6 + r() * 1.1) * scale;
  const lean = (r() - 0.5) * 0.4;
  const pts = snapBase(P2.roughen([
    [-w * 0.5, 0], [w * 0.5, 0],
    [w * 0.44, h * 0.46], [w * (0.16 + lean * 0.3), h * 0.96],
    [w * (-0.18 + lean * 0.3), h * 0.88], [-w * 0.46, h * 0.42],
  ], r, { amp: 0.08 * scale }));
  const tone = r() < 0.5 ? PAL.cliffRock : PAL.cliff2;
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(tone, 0.14), P2.shade(tone, -0.16), 0.5);
    P.felt(0.9);
    // Shaded right facet
    P.layer((mg) => {
      D.poly(mg, [[0, 0], [box.x1 + 0.2, 0], [box.x1 + 0.2, box.y1 + 0.2], [box.w * 0.04, box.y1 + 0.2]]);
    }, P2.shade(tone, -0.26), { depth: 0.75 });
    // Pale sunlit left ledge & coastal lichen/grass tuft
    P.layer((mg) => {
      D.poly(mg, [[box.x0, box.y0 + box.h * 0.35], [-box.w * 0.02, box.y0 + box.h * 0.88], [-box.w * 0.32, box.y0 + box.h * 0.62]]);
    }, P2.mix(tone, PAL.quayLight, 0.32), { depth: 0.65, rim: 0.25 });
    P.layer((mg) => {
      D.ell(mg, -box.w * 0.08, box.y0 + box.h * 0.78, box.w * 0.22, box.h * 0.14);
    }, PAL.cliffGrass, { depth: 0.5, rim: 0.3 });
    P.marks('dab', { color: PAL.ink, alpha: 0.25, size: 0.14, units: true, density: 0.5 });
    P.innerShade(PAL.ink, { alpha: 0.35, blurPx: 6 });
  };
  return [pts, paint];
}

/** Coastal Marram Grass & Sea-Thrift Tuft. */
export function seaGrassSpec(r, { flowers = true, scale = 1 } = {}) {
  const w = (2.4 + r() * 0.9) * scale, h = (1.6 + r() * 0.6) * scale;
  const pts = snapBase(P2.shape.mound(r, { w, h, lobes: 7 + Math.floor(r() * 3), depth: 0.34 }));
  const base = r() < 0.5 ? PAL.seaGrass : PAL.cliffGrass;
  const paint = (P) => {
    const { box, r: pr } = P;
    P.gradient(P2.shade(base, 0.14), P2.shade(base, -0.18), 0.5);
    P.felt(0.85);
    // Fan of fat tapered coastal grass blades
    P.layer((mg) => {
      for (let i = 0; i < 6; i++) {
        const t = i / 5 - 0.5;
        const bx = t * box.w * 0.55;
        const tx = bx + t * box.w * 0.35 + (pr() - 0.5) * 0.2;
        const ty = box.h * (0.68 + 0.24 * (1 - Math.abs(t)));
        P2.fillLimb(mg, bx, 0, (bx + tx) / 2, ty * 0.55, tx, ty, 0.22 * scale, 0.07 * scale);
      }
    }, PAL.seaGrassLight, { depth: 0.55, rim: 0.25 });
    if (flowers) {
      P.layer((mg) => {
        for (let k = 0; k < 5; k++) {
          const fx = box.x0 + box.w * (0.2 + k * 0.15 + (pr() - 0.5) * 0.06);
          const fy = box.y0 + box.h * (0.48 + pr() * 0.34);
          mg.fillStyle = k % 2 === 0 ? PAL.thriftPink : PAL.foam;
          D.ell(mg, fx, fy, 0.13 * scale, 0.13 * scale);
        }
      }, PAL.thriftPink, { depth: 0.45 });
    }
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 5 });
  };
  return [pts, paint];
}

/** Wind-sculpted Hardy Coastal Tree / Cypress Pine (crossed card, muted coastal greens). */
export function coastalTreeSpec(r) {
  const h = 5.4 + r() * 1.8, w = h * (0.58 + r() * 0.14);
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -w * 0.14, 0, w * 0.28, h * 0.32, 0.06);
    // 3 chunky scalloped coastal wind-swept foliage clouds
    D.ell(g, -w * 0.16, h * 0.44, w * 0.34, h * 0.20);
    D.ell(g, w * 0.18, h * 0.54, w * 0.34, h * 0.20);
    D.ell(g, -w * 0.04, h * 0.72, w * 0.36, h * 0.22);
    D.ell(g, w * 0.08, h * 0.86, w * 0.24, h * 0.14);
  }, { w: w * 1.15, h: h * 1.05, name: 'coastal-tree' });
  const leaf = r() < 0.5 ? PAL.coastalPine : PAL.cliffGrass;
  const paint = (P) => {
    const { box, r: pr } = P;
    P.gradient(P2.shade(leaf, 0.14), P2.shade(leaf, -0.18), 0.55);
    P.felt(0.9);
    // Tapered weathered bark trunk & branches
    P.layer((mg) => {
      P2.fillLimb(mg, 0, 0, -w * 0.04, h * 0.25, -w * 0.06, h * 0.62, w * 0.24, w * 0.08);
      P2.fillLimb(mg, 0, h * 0.34, w * 0.08, h * 0.46, w * 0.22, h * 0.56, w * 0.12, w * 0.05);
      P2.fillLimb(mg, -w * 0.04, h * 0.42, -w * 0.14, h * 0.52, -w * 0.22, h * 0.60, w * 0.10, w * 0.04);
    }, PAL.timberDark, { depth: 0.7 });
    // Layered coastal foliage clusters (contrasting pale sage + deep sea-pine + cream cones)
    P.layer((mg) => {
      for (let i = 0; i < 16; i++) {
        const lx = (pr() - 0.5) * w * 0.68;
        const ly = h * (0.34 + pr() * 0.56);
        mg.fillStyle = i % 3 === 0 ? PAL.seaGrassLight : i % 3 === 1 ? P2.shade(leaf, -0.26) : PAL.boatTeal;
        P2.fillLeaf(mg, lx, ly, w * (0.24 + pr() * 0.10), (pr() - 0.5) * 1.6, 0.42);
      }
    }, PAL.seaGrassLight, { depth: 0.65, rim: 0.25 });
    // Small cream/ochre pine cones / blossoms
    P.layer((mg) => {
      for (let i = 0; i < 6; i++) {
        D.ell(mg, (pr() - 0.5) * w * 0.5, h * (0.42 + pr() * 0.42), 0.12, 0.12);
      }
    }, PAL.sailCream, { depth: 0.4 });
    P.innerShade(PAL.ink, { alpha: 0.34, blurPx: 7 });
  };
  return [pts, paint];
}

/** Weathered Harbour Rail Fence (open-bottom timber rails & posts). */
export function harbourFenceSpec(r, { w = 4.6, h = 1.45 } = {}) {
  const posts = 4, pw = 0.34, gap = (w - posts * pw) / (posts - 1);
  const pts = P2.fromDrawing((g) => {
    for (let i = 0; i < posts; i++) {
      const px = -w / 2 + i * (pw + gap);
      D.rect(g, px, 0, pw, h * (0.94 + (i % 2) * 0.06), 0.06);
    }
    D.rect(g, -w / 2 + 0.04, h * 0.64, w - 0.08, 0.24, 0.04);
    D.rect(g, -w / 2 + 0.04, h * 0.26, w - 0.08, 0.22, 0.04);
  }, { w: w + 0.3, h: h + 0.2, name: 'harbour-fence' });
  const paint = (P) => {
    P.gradient(PAL.timberPale, PAL.timber, 0.5);
    P.felt(0.85);
    P.layer((mg) => {
      D.rect(mg, -w / 2 + 0.04, h * 0.64, w - 0.08, 0.24, 0.04);
    }, P2.shade(PAL.timberPale, 0.12), { depth: 0.55, rim: 0.25 });
    P.layer((mg) => {
      for (let i = 0; i < posts; i++) {
        const px = -w / 2 + i * (pw + gap);
        D.rect(mg, px, 0, pw, h * 0.24);
      }
    }, PAL.timberDark, { depth: 0.5 });
    P.marks('rivet', { color: PAL.ink, alpha: 0.5, size: 0.12, units: true, density: 0.6 });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 4 });
  };
  return [pts, paint];
}

/** Harbour Bunting / Maritime Signal Flagpole (crossed card). */
export function buntingPostSpec(r) {
  const h = 4.6 + r() * 0.8;
  const pts = P2.fromDrawing((g) => {
    D.rect(g, -0.15, 0, 0.30, h, 0.05);
    D.rect(g, -0.36, 0, 0.72, 0.34, 0.06);
    D.rect(g, -0.95, h * 0.72, 1.9, 0.20, 0.04); // yardarm
    D.poly(g, [[0.10, h * 0.74], [1.45, h * 0.82], [1.22, h * 0.90], [1.45, h * 0.98], [0.10, h * 0.98]]); // swallowtail flag
    D.poly(g, [[-0.85, h * 0.72], [-0.45, h * 0.72], [-0.65, h * 0.44]]); // pennant
    D.poly(g, [[0.45, h * 0.72], [0.85, h * 0.72], [0.65, h * 0.46]]);   // pennant
  }, { w: 3.1, h: h + 0.3, name: 'bunting-post' });
  const flagCol = r() < 0.5 ? PAL.boatCoral : PAL.boatOchre;
  const paint = (P) => {
    P.gradient(PAL.timber, PAL.timberDark, 0.5);
    P.felt(0.8);
    P.layer((mg) => {
      D.poly(mg, [[0.10, h * 0.74], [1.45, h * 0.82], [1.22, h * 0.90], [1.45, h * 0.98], [0.10, h * 0.98]]);
    }, flagCol, { depth: 0.6, rim: 0.3 });
    P.layer((mg) => { D.rect(mg, 0.42, h * 0.80, 0.32, h * 0.14); }, PAL.sailCream, { depth: 0.45 });
    P.layer((mg) => { D.poly(mg, [[-0.85, h * 0.72], [-0.45, h * 0.72], [-0.65, h * 0.44]]); }, PAL.boatTeal, { depth: 0.5 });
    P.layer((mg) => { D.poly(mg, [[0.45, h * 0.72], [0.85, h * 0.72], [0.65, h * 0.46]]); }, PAL.sailCream, { depth: 0.5 });
    P.innerShade(PAL.ink, { alpha: 0.3, blurPx: 4 });
  };
  return [pts, paint];
}

/** Beached Rowing Dinghy resting on the cobble quay (layered card pair). */
export function beachedDinghySpec(r) {
  const w = 3.2, h = 1.3;
  const pts = P2.fromDrawing((g) => {
    D.poly(g, [[-w * 0.44, 0], [w * 0.44, 0], [w * 0.52, h * 0.68], [-w * 0.48, h * 0.64]]);
    D.poly(g, [[-w * 0.35, h * 0.55], [w * 0.42, h * 0.96], [w * 0.36, h * 1.08], [-w * 0.42, h * 0.68]]); // resting oar
  }, { w: w * 1.15, h: h * 1.2, name: 'beached-dinghy' });
  const main = r() < 0.5 ? PAL.boatTeal : PAL.boatCoral;
  const paint = (P) => {
    const { box } = P;
    P.gradient(P2.shade(main, 0.1), P2.shade(main, -0.18), 0.5);
    P.felt(0.85);
    P.layer((mg) => { mg.fillRect(box.x0 - 0.1, box.y0, box.w + 0.2, h * 0.26); }, PAL.sailCream, { depth: 0.6, rim: 0.3 });
    P.layer((mg) => {
      D.poly(mg, [[-w * 0.35, h * 0.55], [w * 0.42, h * 0.96], [w * 0.36, h * 1.08], [-w * 0.42, h * 0.68]]);
    }, PAL.timberPale, { depth: 0.6, rim: 0.25 });
    P.marks('hatch', { color: PAL.ink, alpha: 0.35, size: 0.18, units: true });
    P.innerShade(PAL.ink, { alpha: 0.32, blurPx: 5 });
  };
  return [pts, paint];
}
