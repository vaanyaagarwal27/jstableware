import * as THREE from 'three';
import { finishes } from './finishes.js';

const pack = (f) => ({
  head: new THREE.Color(f.head),
  handle: new THREE.Color(f.handle),
  // x: head roughness, y: handle roughness, z: handle metalness, w: rainbow on/off
  p: new THREE.Vector4(f.rough, f.handleRough, f.handleMetal ?? 1, f.rainbow ?? 0),
});
const packed = finishes.map(pack);

// A metal that can wear two finishes at once. `front` is the line between them:
// moving it along the piece looks like the new finish is being poured on.
export function cutleryMetal(index = 0, split = 2.6) {
  const u = {
    aHead: { value: packed[index].head }, aHandle: { value: packed[index].handle }, aP: { value: packed[index].p },
    bHead: { value: packed[index].head }, bHandle: { value: packed[index].handle }, bP: { value: packed[index].p },
    front: { value: -14 }, split: { value: split },
  };
  const m = new THREE.MeshPhysicalMaterial({ metalness: 1, roughness: 0.1, clearcoat: 0, side: THREE.DoubleSide });
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vRaw;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvRaw = position;');
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vRaw;
        uniform vec3 aHead, aHandle, bHead, bHandle; uniform vec4 aP, bP; uniform float front, split;
        vec3 mixCol; vec2 mixPar; float seam;
        vec3 rainbow(float t){ return .55 + .45*cos(6.2831*(t + vec3(0.,.33,.67))); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float edge = vRaw.y + sin(vRaw.x*3.1 + vRaw.y*.7)*.45 + sin(vRaw.x*7.3)*.12;
        float isB = 1. - smoothstep(front-.03, front+.03, edge);
        seam = exp(-abs(edge-front)*2.2);
        float hd = 1. - smoothstep(split-.025, split+.025, vRaw.y);
        vec4 par = mix(aP, bP, isB);
        float sheen = dot(normalize(vNormal), normalize(vViewPosition));
        vec3 rb = rainbow(vRaw.y*.055 + sheen*.75);
        vec3 hA = mix(aHandle, rb, aP.w), hB = mix(bHandle, rb, bP.w);
        mixCol = mix(mix(aHead, bHead, isB), mix(hA, hB, isB), hd);
        mixPar = vec2(mix(par.x, par.y, hd), mix(1., par.z, hd));
        diffuseColor.rgb = mixCol;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mixPar.x;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mixPar.y;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance += mix(bHead, vec3(1.), .5) * seam * step(-12., front) * step(front, 12.5) * .7;`);
  };
  m.setBlend = (from, to, t) => {
    const A = packed[from], B = packed[to];
    u.aHead.value = A.head; u.aHandle.value = A.handle; u.aP.value = A.p;
    u.bHead.value = B.head; u.bHandle.value = B.handle; u.bP.value = B.p;
    u.front.value = THREE.MathUtils.lerp(-13.5, 13.5, t);
  };
  m.setSplit = (v) => { u.split.value = v; };
  return m;
}

// Studio lighting: a dark room with long soft lights. Polished metal has no look
// of its own, it only shows what is around it, so these strips do most of the work.
export function studio(renderer) {
  const s = new THREE.Scene();
  s.background = new THREE.Color('#06110f');
  const lamp = (w, h, pos, power, color = '#ffffff') => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(0, 0, 0); s.add(m);
  };
  lamp(5, 16, [-11, 3, 5], 5.5);
  lamp(1.4, 18, [-6, 0, 12], 7);
  lamp(3, 14, [12, 2, 3], 4.2, '#fff3dc');
  lamp(16, 5, [0, 13, 2], 5);
  lamp(10, 3, [3, -12, 6], 1.1, '#dff5f0');
  lamp(7, 9, [4, 4, -13], 2.4);
  lamp(1.2, 9, [6.5, -1, 11], 4.5);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: '#2b3533' }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -14; s.add(floor);
  const pm = new THREE.PMREMGenerator(renderer);
  const tex = pm.fromScene(s, 0.012, 0.1, 100).texture;
  pm.dispose();
  return tex;
}

// Hammer marks: a tile of shallow round dents, turned into a normal map.
export function hammered(size = 512, cells = 9) {
  const seeds = [];
  for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) {
    const r = (n) => { const v = Math.sin((x * 127.1 + y * 311.7 + n * 74.7)) * 43758.5453; return v - Math.floor(v); };
    seeds.push([(x + 0.5 + (y % 2) * 0.5 + (r(1) - 0.5) * 0.35) / cells, (y + 0.5 + (r(2) - 0.5) * 0.35) / cells]);
  }
  const h = new Float32Array(size * size);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    let d = 9;
    for (const [sx, sy] of seeds) {
      let dx = Math.abs(i / size - (sx % 1)), dy = Math.abs(j / size - sy);
      dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy);
      d = Math.min(d, dx * dx + dy * dy);
    }
    h[j * size + i] = d * cells * cells;
  }
  const data = new Uint8Array(size * size * 4);
  for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) {
    const at = (a, b) => h[((b + size) % size) * size + ((a + size) % size)];
    const nx = (at(i - 1, j) - at(i + 1, j)) * 9, ny = (at(i, j - 1) - at(i, j + 1)) * 9;
    const l = 1 / Math.hypot(nx, ny, 1), k = (j * size + i) * 4;
    data[k] = (nx * l * 0.5 + 0.5) * 255; data[k + 1] = (ny * l * 0.5 + 0.5) * 255; data[k + 2] = (l * 0.5 + 0.5) * 255; data[k + 3] = 255;
  }
  const t = new THREE.DataTexture(data, size, size);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true;
  return t;
}
