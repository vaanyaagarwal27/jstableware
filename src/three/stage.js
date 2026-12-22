import * as THREE from 'three';
import { loadCutlery } from './cutlery.js';
import { cutleryMetal, studio } from './metal.js';
import { makeHandi } from './handi.js';

const { lerp, clamp, smoothstep } = THREE.MathUtils;
const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));

// Scroll writes numbers in here, the 3D loop reads them. Nothing else connects the two.
export const scroll = {
  scene: 'hero',            // which set is on stage: hero, finish, handi, none
  hero: 0, finish: 0, handi: 0,
  spin: 0,                  // extra turn from dragging
  pointer: { x: 0, y: 0 },
};

export class Stage {
  constructor(canvas, { calm = false } = {}) {
    this.calm = calm;
    this.canvas = canvas;
    this.r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.r.toneMapping = THREE.ACESFilmicToneMapping;
    this.r.toneMappingExposure = 1.05;
    this.s = new THREE.Scene();
    this.s.environment = studio(this.r);
    this.cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    this.look = { x: 0, y: 0 }; this.t = 0; this.intro = 0; this.ready = false;
    this.sm = { hero: 0, finish: 0, handi: 0, spin: 0 };
    this.resize();
  }

  async load() {
    const geo = await loadCutlery();
    this.hero = new THREE.Group(); this.pieces = {};
    const add = (name, finish, split) => {
      const mat = cutleryMetal(finish, split); const m = new THREE.Mesh(geo[name], mat);
      const holder = new THREE.Group(); holder.add(m); holder.userData.mesh = m; this.hero.add(holder); this.pieces[name] = holder;
    };
    add('fork', 1, 2.3); add('knife', 1, -0.6); add('spoon', 1, 2.7); add('teaspoon', 1, 2.7);

    this.finish = new THREE.Group();
    this.fMat = [cutleryMetal(0, 2.3), cutleryMetal(0, 2.7), cutleryMetal(0, -0.6)];
    this.fMesh = ['fork', 'spoon', 'knife'].map((n, i) => { const m = new THREE.Mesh(geo[n], this.fMat[i]); this.finish.add(m); return m; });

    this.handi = makeHandi();
    this.s.add(this.hero, this.finish, this.handi);
    this.ready = true;
  }

  resize() {
    const w = innerWidth, h = this.canvas.clientHeight || innerHeight;
    this.r.setPixelRatio(Math.min(devicePixelRatio, w < 700 ? 1.75 : 2));
    this.r.setSize(w, h, false);
    this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    this.aspect = w / h;
    // How much of the world fits across the screen at the depth the cutlery sits.
    this.halfH = 50 * Math.tan((15 * Math.PI) / 180); this.halfW = this.halfH * this.aspect;
  }

  poseHero(p, t) {
    const wide = this.aspect > 1, W = this.halfW, k = wide ? 1 : 0.66;
    const fly = 1 - Math.pow(1 - clamp(this.intro, 0, 1), 4);
    const set = smoothstep(p, 0.04, 0.42);    // floating -> laid in its place on the table
    const out = Math.pow(clamp((p - 0.55) / 0.4, 0, 1), 2); // the plate grows and pushes everything aside
    const plate = wide ? 8.4 : Math.min(W * 0.52, 5.2);
    // [x, y, z, tilt, lean]
    const float = wide
      ? { fork: [W * 0.17, 0.8, 3, 0.42, -0.25], spoon: [W * 0.46, -0.6, 7, -0.3, 0.2], knife: [W * 0.74, 1.6, -3, 0.16, 0.3], teaspoon: [W * 0.93, -5.2, 2, -0.55, -0.2] }
      : { fork: [-W * 0.45, 7.2, 0, 0.26, -0.2], spoon: [W * 0.12, 6.6, 3, -0.2, 0.2], knife: [W * 0.66, 7.4, -3, 0.12, 0.3], teaspoon: [W * 2.4, 6, 0, -0.4, -0.2] };
    const laid = {
      fork: [-plate - 1.9 * k, 0, 0, 0, 0], knife: [plate + 1.7 * k, 0, 0, 0, 0],
      spoon: [plate + (wide ? 4.9 : 7), 0, 0, 0, 0], teaspoon: [plate + 8 * k, -1.6, 0, 0, 0],
    };
    let i = 0;
    for (const name of ['fork', 'spoon', 'knife', 'teaspoon']) {
      const h = this.pieces[name], a = float[name], b = laid[name], q = mix(a, b, set), idle = 1 - set;
      const ph = i * 1.7; i++;
      const drift = Math.sin(t * 0.6 + ph) * 0.5 * idle;
      const dir = name === 'fork' ? [-1, 0] : [1, 0];
      h.position.set(
        q[0] + dir[0] * out * W * 2.4 + this.look.x * (0.6 + i * 0.25) * idle,
        q[1] + drift + dir[1] * out * 24 - (1 - fly) * (26 + i * 7) + this.look.y * 0.5 * idle,
        q[2],
      );
      // `idle` spin runs down to a whole number of turns so every piece lands face up
      const turn = (t * (0.35 + i * 0.05) + ph) * idle * (this.calm ? 0.12 : 1) + (1 - fly) * 9;
      h.rotation.set(q[4] * 1 + this.look.y * 0.18 * idle, 0, q[3] + this.look.x * -0.05 * idle);
      h.userData.mesh.rotation.y = turn + set * Math.PI * 2;
      const sc = (name === 'teaspoon' ? 0.7 : wide ? 0.95 : 0.47) * lerp(1, wide ? 0.72 : 0.95, set);
      h.scale.setScalar(sc);
    }
  }

  poseFinish(f, t) {
    const wide = this.aspect > 1, n = this.fMat.length;
    const from = clamp(Math.floor(f), 0, 7), to = clamp(from + 1, 0, 7), part = clamp((f - from - 0.3) / 0.4, 0, 1);
    const e = part * part * (3 - 2 * part);
    for (let i = 0; i < n; i++) {
      this.fMat[i].setBlend(from, to, e);
      const m = this.fMesh[i], o = i - 1;
      const cx = wide ? this.halfW * 0.4 : 0, cy = wide ? 0 : 5;
      const open = 1 + Math.sin(f * Math.PI) * 0.12;
      m.position.set(cx + o * (wide ? 5.4 : 3.3) * open, cy + Math.sin(t * 0.7 + i * 1.4) * 0.35 - Math.abs(o) * 0.8, -Math.abs(o) * 3);
      m.rotation.set(-0.12 + this.look.y * 0.2, f * Math.PI * 0.9 + this.sm.spin + o * 0.55 + (this.calm ? 0 : t * 0.18) + this.look.x * 0.4, -o * 0.17 * open);
      m.scale.setScalar(wide ? 0.98 : 0.56);
    }
  }

  poseHandi(p, t) {
    const wide = this.aspect > 1, h = this.handi, lid = h.userData.lid;
    const lift = smoothstep(p, 0.12, 0.62), dive = Math.pow(clamp((p - 0.5) / 0.5, 0, 1), 2.4);
    const s = (wide ? 1.05 : 0.62) * lerp(1, 5.2, dive);
    h.scale.setScalar(s);
    h.position.set(0, lerp(wide ? -4.6 : -3.4, -2, dive), 0);
    h.rotation.set(lerp(0.2, 1.42, smoothstep(p, 0.35, 0.95)), t * (this.calm ? 0 : 0.15) + p * 2.4 + this.look.x * 0.25, 0);
    lid.position.set(lift * 5 + dive * 34, lift * 9 - dive * 4, 0);
    lid.rotation.set(0, 0, -lift * 0.5);
  }

  // dt in seconds
  frame(dt) {
    if (!this.ready) return;
    this.t += dt; this.intro += dt / 2.2;
    const a = 1 - Math.exp(-dt * 7), sm = this.sm;
    for (const k of ['hero', 'finish', 'handi', 'spin']) sm[k] += (scroll[k] - sm[k]) * a;
    this.look.x += (scroll.pointer.x - this.look.x) * a * 0.5; this.look.y += (scroll.pointer.y - this.look.y) * a * 0.5;
    const on = scroll.scene;
    this.canvas.style.visibility = on === 'none' ? 'hidden' : 'visible';
    if (on === 'none') return;
    this.hero.visible = on === 'hero'; this.finish.visible = on === 'finish'; this.handi.visible = on === 'handi';
    if (on === 'hero') this.poseHero(sm.hero, this.t);
    if (on === 'finish') this.poseFinish(sm.finish, this.t);
    if (on === 'handi') this.poseHandi(sm.handi, this.t);
    this.s.environmentRotation.set(0, this.look.x * 0.5 + this.t * 0.05, 0);
    this.cam.position.set(0, 0, 50); this.cam.lookAt(0, 0, 0);
    this.r.render(this.s, this.cam);
  }
}
