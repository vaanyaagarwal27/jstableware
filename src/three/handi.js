import * as THREE from 'three';
import { hammered } from './metal.js';

const curve = (pts, n = 90) => new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r, y, 0)), false, 'centripetal')
  .getPoints(n).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));

// A copper handi modelled on catalogue piece JS 798. The lid is its own group so it can lift.
export function makeHandi() {
  const map = hammered(); map.repeat.set(6, 1.5);
  const copper = new THREE.MeshPhysicalMaterial({ color: '#f08a5a', metalness: 1, roughness: 0.16, normalMap: map, normalScale: new THREE.Vector2(0.4, 0.4) });
  const plain = new THREE.MeshPhysicalMaterial({ color: '#f39a6d', metalness: 1, roughness: 0.12, side: THREE.DoubleSide });
  const steel = new THREE.MeshPhysicalMaterial({ color: '#dfe7e5', metalness: 1, roughness: 0.2, side: THREE.DoubleSide });
  const brass = new THREE.MeshPhysicalMaterial({ color: '#f0c25c', metalness: 1, roughness: 0.12 });
  const g = new THREE.Group(), lid = new THREE.Group();
  const lathe = (pts, mat) => new THREE.Mesh(new THREE.LatheGeometry(curve(pts), 128), mat);

  g.add(lathe([[0, -3.1], [2.6, -3.05], [4.6, -2.5], [6, -1.2], [6.3, 0], [5.9, 1.1], [5.2, 1.8], [5.1, 2.1], [5.6, 2.45], [6.1, 2.55]], copper));
  g.add(lathe([[6.1, 2.55], [5.5, 2.35], [4.95, 2.05], [5.05, 1.7], [5.7, 1], [6.05, 0], [5.8, -1.1], [4.4, -2.3], [2.5, -2.85], [0, -2.9]], steel));

  lid.add(lathe([[5.95, 2.6], [5.6, 2.85], [5, 3.1], [3.9, 3.45], [2.8, 4.1], [2.1, 5], [1.5, 5.9], [0.7, 6.4], [0.35, 6.5]], plain));
  lid.add(lathe([[0.35, 6.45], [0.75, 6.6], [0.45, 6.85], [0.4, 7.1], [0.8, 7.4], [0.95, 7.8], [0.7, 8.2], [0, 8.35]], brass));
  g.add(lid);

  for (const s of [-1, 1]) {
    const path = new THREE.CatmullRomCurve3([[5.6, 1.7, -1.5], [7, 2.1, -1.7], [8.3, 2.7, -1.1], [8.7, 2.9, 0], [8.3, 2.7, 1.1], [7, 2.1, 1.7], [5.6, 1.7, 1.5]].map(([x, y, z]) => new THREE.Vector3(x * s, y, z)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(path, 60, 0.32, 18), brass));
  }
  g.userData.lid = lid;
  return g;
}
