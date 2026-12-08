import * as THREE from "three";
import { RoomEnvironment } from "./vendor/RoomEnvironment.js";

const LIQ = ["#efb98e", "#f4946f", "#f28a78", "#c4bdf0"];
const COL = ["#dd0000", "#ff6040", "#ff5000", "#2222ee"];
const NAMES = ["GINGER BEER", "MANGO · JAMAICA", "LIMONADA", "TÓNICO"];
const FRUIT = ["jengibre", "mango", "mandarina", "romero"];
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lerp = (a, b, t) => a + (b - a) * t;

function profile() {
  const v = (x, y) => new THREE.Vector2(x, y);
  return [v(0.001, 0), v(0.13, 0), v(0.145, 0.008), v(0.15, 0.03), v(0.15, 0.48), v(0.146, 0.53), v(0.13, 0.6), v(0.098, 0.67), v(0.068, 0.73), v(0.056, 0.78), v(0.052, 0.92), v(0.058, 0.93), v(0.06, 0.955), v(0.054, 0.965)];
}
function liquidProfile() {
  const v = (x, y) => new THREE.Vector2(x, y);
  return [v(0.001, 0.012), v(0.135, 0.014), v(0.14, 0.035), v(0.14, 0.48), v(0.136, 0.53), v(0.121, 0.6), v(0.09, 0.67), v(0.06, 0.73), v(0.048, 0.79), v(0.001, 0.79)];
}

function labelTexture(i, imgs) {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 400;
  const g = c.getContext("2d");
  g.fillStyle = "#f4ede1"; g.fillRect(0, 0, 1024, 400);
  // side text
  g.fillStyle = "rgba(60,40,30,.55)"; g.font = "500 13px Poppins";
  for (let k = 0; k < 14; k++) { g.fillText("agua de manantial · azúcar de caña · fruta mexicana", 24, 60 + k * 20); g.fillText("hecho en méxico · marca ficticia · 275 ml", 760, 60 + k * 20); }
  // panel
  const px = 352, pw = 320;
  g.fillStyle = COL[i]; g.fillRect(px, 96, pw, 200);
  const im = imgs[i];
  if (im) { const s = Math.min(pw * 0.8 / im.width, 180 / im.height); const w = im.width * s, h = im.height * s; g.drawImage(im, px + (pw - w) / 2, 104 + (184 - h) / 2, w, h); }
  g.fillStyle = COL[i]; g.font = "300 92px Newsreader"; g.textAlign = "center"; g.fillText("brío", 512, 82);
  g.font = "700 26px Poppins"; g.fillText(NAMES[i], 512, 338);
  g.font = "400 15px Poppins"; g.fillStyle = "#555"; g.fillText("BEBIDA BURBUJEANTE NATURAL", 512, 366);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export async function initScene(canvas, opts) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, opts.mobile ? 1.5 : 1.25));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100); cam.position.set(0, 0, 10);
  const key = new THREE.DirectionalLight(0xffffff, 1.6); key.position.set(3, 5, 6); scene.add(key);
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));

  const imgs = await Promise.all(FRUIT.map(f => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = `assets/img/${f}.webp`; })));
  await document.fonts.ready;
  const labels = [0, 1, 2, 3].map(i => labelTexture(i, imgs));

  const glassGeo = new THREE.LatheGeometry(profile(), 64); glassGeo.translate(0, -0.48, 0);
  const liqGeo = new THREE.LatheGeometry(liquidProfile(), 48); liqGeo.translate(0, -0.48, 0);
  const TH = Math.PI * 1.4;
  const labGeo = new THREE.CylinderGeometry(0.1515, 0.1515, 0.26, 64, 1, true, -TH / 2, TH); labGeo.translate(0, 0.3 - 0.48, 0);
  const capGeo = new THREE.CylinderGeometry(0.064, 0.066, 0.034, 28); capGeo.translate(0, 0.975 - 0.48, 0);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.04, transparent: true, opacity: 0.1, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.6, specularIntensity: 1, depthWrite: false });
  const capMat = new THREE.MeshStandardMaterial({ color: 0xd7d7dc, metalness: 1, roughness: 0.28 });
  const liqMats = LIQ.map(c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.12, metalness: 0, transparent: true, opacity: 0.55, envMapIntensity: 0.45 }));
  const labMats = labels.map(t => new THREE.MeshStandardMaterial({ map: t, roughness: 0.55, metalness: 0, transparent: true }));

  function bottle(i) {
    const g = new THREE.Group();
    const liq = new THREE.Mesh(liqGeo, liqMats[i]); liq.renderOrder = 1;
    const lab = new THREE.Mesh(labGeo, labMats[i]); lab.renderOrder = 2;
    const gl = new THREE.Mesh(glassGeo, glassMat); gl.renderOrder = 3;
    const cap = new THREE.Mesh(capGeo, capMat);
    g.add(liq, lab, gl, cap); g.userData = { liq, lab, i };
    scene.add(g); return g;
  }
  const setKind = (b, i) => { if (b.userData.i === i) return; b.userData.i = i; b.userData.liq.material = liqMats[i]; b.userData.lab.material = labMats[i]; };

  // hero layout: [x, y, h, tilt(deg), kind, z]
  const heroD = [[0.565, 0.55, 0.56, -12, 3, 0.6], [0.29, 0.48, 0.5, -16, 1, 0], [0.43, 0.33, 0.36, 4, 2, -1.2], [0.84, 0.44, 0.52, -36, 2, 0.2], [0.13, 0.2, 0.26, 24, 0, -2]];
  const heroM = [[0.72, 0.5, 0.26, 26, 3, 0.5], [0.24, 0.36, 0.3, -22, 1, 0], [0.74, 0.17, 0.22, 14, 0, -0.8], [0.08, 0.62, 0.22, 28, 2, -0.6], [0.45, 0.08, 0.16, -10, 2, -2]];
  const hero = heroD.map((d, k) => bottle(d[4]));
  const endD = [[0.07, 0.30, 0.24, -18, 0], [0.62, 0.52, 0.2, 22, 3], [0.93, 0.80, 0.26, -12, 2]];
  const endM = [[0.12, 0.27, 0.16, -18, 0], [0.93, 0.47, 0.13, 22, 3], [0.18, 0.84, 0.15, -12, 2]];
  const ends = endD.map(d => bottle(d[4]));

  let W = 1, H = 1, wpp = 1;
  function resize() {
    W = innerWidth; H = innerHeight; renderer.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix();
    wpp = (2 * 10 * Math.tan(THREE.MathUtils.degToRad(15))) / H;
  }
  resize(); addEventListener("resize", resize);
  const place = (o, xPx, yPx, hPx, tiltDeg, z = 0) => {
    const k = 10 / (10 - z); // keep size on screen independent of depth
    o.position.set((xPx - W / 2) * wpp / k, -(yPx - H / 2) * wpp / k, z);
    const sc = hPx * wpp / k; o.scale.set(sc * 0.86, sc, sc * 0.86);
    o.rotation.z = THREE.MathUtils.degToRad(tiltDeg);
  };
  let mx = 0, my = 0, smx = 0, smy = 0;
  addEventListener("pointermove", e => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; }, { passive: true });

  let t = 0, tPrev = performance.now();
  let intro = 0; // 0..1 entry anim
  function frame(state) {
    const nowT = performance.now(); t += Math.min(0.05, (nowT - tPrev) / 1000); tPrev = nowT;
    smx += (mx - smx) * 0.05; smy += (my - smy) * 0.05;
    const m = W <= 768;
    const HL = m ? heroM : heroD;
    const s = state.scrollY;
    const heroT = ss(0, state.prodTop, s); // hero -> first product
    const ip = state.intro;
    // product bottle target
    const PX = m ? 0.69 * W : 0.5 * W, PY = m ? 0.52 * H : 0.46 * H, PH = m ? 0.33 * H : 0.52 * H;
    // spin & kind from product reveals
    let spin = 0, kind = HL[0][4];
    state.reveals.forEach((r, k) => { spin += ss(0, 1, r) * Math.PI * 2; if (r > 0.5) kind = k + 1; });
    if (heroT > 0.55) { if (state.reveals[0] <= 0.5) kind = 0; }
    const exit = Math.max(0, s - state.prodExit); // px moved past pin end
    const visibleMain = s < state.prodExit + H * 1.1;
    hero.forEach((b, k) => {
      const d = HL[k];
      const bob = Math.sin(t * 0.9 + k * 1.7) * 0.012 * H;
      const enterY = (1 - ip) * (0.6 + k * 0.12) * H;
      if (k === 0) {
        const x = lerp(d[0] * W, PX, heroT), y = lerp(d[1] * H, PY, heroT) + bob * (1 - heroT) + enterY - exit;
        const h = lerp(d[2] * H, PH, heroT), tilt = lerp(d[3], 0, heroT);
        place(b, x + smx * 20 * (1 - heroT), y + smy * 14 * (1 - heroT), h, tilt, lerp(d[5], 0, heroT));
        b.rotation.y = (1 - heroT) * (t * 0.5) + heroT * (Math.sin(t * 0.6) * 0.18) + spin;
        b.rotation.x = smy * 0.12;
        setKind(b, heroT < 0.55 ? d[4] : kind);
        b.visible = visibleMain;
      } else {
        const fly = heroT * (1.1 + k * 0.15) * H;
        place(b, d[0] * W + smx * (30 + k * 10) + (d[0] - 0.5) * heroT * W * 0.6, d[1] * H - fly + bob + enterY, d[2] * H, d[3] + heroT * 30 * (k % 2 ? 1 : -1), d[5]);
        b.rotation.y = t * (0.35 + k * 0.08) + k;
        b.visible = heroT < 0.98;
      }
    });
    // ending bottles parallax around appEnd section
    const EL = m ? endM : endD;
    const eTop = state.endTop - s, eH = state.endH;
    const endVis = eTop < H && eTop + eH > 0;
    ends.forEach((b, k) => {
      b.visible = endVis;
      if (!endVis) return;
      const d = EL[k];
      const y = eTop + d[1] * eH * 0.9 + (eTop) * (0.15 + k * 0.08);
      place(b, d[0] * W, y, d[2] * H, d[3] + Math.sin(t * 0.7 + k) * 4, 0);
      b.rotation.y = t * 0.4 + k * 2;
    });
    renderer.render(scene, cam);
  }
  return { frame, renderer };
}
