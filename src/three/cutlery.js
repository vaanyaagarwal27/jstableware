import * as THREE from 'three';

// The fork, spoon, teaspoon and knife live in one small binary file.
// cutlery.json says where each part starts; positions and normals are packed as integers.
export async function loadCutlery() {
  const [meta, bin] = await Promise.all([
    fetch(`${import.meta.env.BASE_URL}models/cutlery.json`).then((r) => r.json()),
    fetch(`${import.meta.env.BASE_URL}models/cutlery.bin`).then((r) => r.arrayBuffer()),
  ]);
  const geo = {};
  for (const part of meta.parts) {
    const p16 = new Int16Array(bin, part.pos, part.v * 4);
    const n16 = new Int16Array(bin, part.nor, part.v * 4);
    const pos = new Float32Array(part.v * 3);
    const nor = new Float32Array(part.v * 3);
    for (let i = 0; i < part.v; i++) {
      for (let a = 0; a < 3; a++) {
        pos[i * 3 + a] = (p16[i * 4 + a] / 32767) * meta.scale;
        nor[i * 3 + a] = n16[i * 4 + a] / 32767;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(bin, part.idx, part.i), 1));
    geo[part.name] = g;
  }
  return geo;
}
