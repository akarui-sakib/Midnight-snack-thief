import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
export { T };
export const scene = new T.Scene(),
  room = new T.Group(),
  camera = new T.PerspectiveCamera(58, 1, 0.025, 65);
scene.add(room, new T.HemisphereLight(0xfff2ff, 0xf5a7ba, 1.23));
scene.background = new T.Color(0x313058);
scene.fog = new T.FogExp2(0x494174, 0.052);
let sun = new T.DirectionalLight(0xb9dbff, 1.85);
sun.position.set(5, 8, -3);
scene.add(sun);
const mats = {},
  cube = new T.BoxGeometry(),
  round = new RoundedBoxGeometry(1, 1, 1, 2, 0.15),
  sphere = new T.SphereGeometry(0.5, 18, 12),
  cyl = new T.CylinderGeometry(0.5, 0.5, 1, 24),
  cone = new T.ConeGeometry(0.5, 1, 12);
export function put(p, o, x = 0, y = 0, z = 0) {
  p.add(o);
  o.position.set(x, y, z);
  return o;
}
export const group = (...a) => put(a[0], new T.Group(), ...a.slice(1));
function shape(g) {
  return (p, c, x, y, z, w, h = w, d = w) => {
    let o = put(
      p,
      new T.Mesh(
        g,
        (mats[c] ??= new T.MeshStandardMaterial({ color: c, roughness: 0.85 })),
      ),
      x,
      y,
      z,
    );
    o.scale.set(w, h, d);
    return o;
  };
}
export const B = shape(cube),
  R = shape(round),
  S = shape(sphere),
  C = shape(cyl),
  K = shape(cone);
function textile() {
  const cloth = document.createElement("canvas");
  cloth.width = cloth.height = 256;
  const pen = cloth.getContext("2d"),
    image = pen.createImageData(256, 256);
  for (let i = 0; i < 65536; i++) {
    let x = i % 256,
      y = i >> 8;
    let grain = Math.sin(
      y * 0.44 + Math.sin(x * 0.049) * 1.6 + Math.sin(y * 0.172) * 3,
    );
    let c = 234 + grain * 7 + Math.random() * 13 + (x % 2 ? 3 : -3);
    image.data.set([c, c, c, 255], i * 4);
  }
  pen.putImageData(image, 0, 0);
  const tex = new T.CanvasTexture(cloth);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  return tex;
}
export function bake() {
  const list = [[], [], [], []];
  room.name = "interior";
  room.updateMatrixWorld();
  room.traverse((o) => {
    if (o.isMesh) {
      let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
      g.applyMatrix4(o.matrixWorld);
      let a = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < a.length; i += 3) o.material.color.toArray(a, i);
      g.setAttribute("color", new T.BufferAttribute(a, 3));
      const { position: q, normal: n, uv } = g.attributes;
      const wooden = [
        0x955340, 0x995d51, 0x9e6455, 0x89504c, 0x935951, 0xb47852, 0xd09253,
      ].includes(o.material.color.getHex());
      for (let i = 0; i < q.count; i++) {
        let x = q.getX(i),
          y = q.getY(i),
          z = q.getZ(i);
        uv.setXY(
          i,
          (Math.abs(n.getX(i)) > 0.6 ? z : x) * (wooden ? 0.4 : 1.65),
          (Math.abs(n.getY(i)) > 0.6 ? z : y) * (wooden ? 0.86 : 1.7),
        );
      }
      list[
        Math.max(0, Math.min(3, Math.round(-o.matrixWorld.elements[14] / 12)))
      ].push(g);
    }
  });
  room.clear();
  const matte = new T.MeshStandardMaterial({
    vertexColors: true,
    map: textile(),
    roughness: 0.74,
  });
  for (const zone of list) room.add(new T.Mesh(mergeGeometries(zone), matte));
}
let canvas = document.createElement("canvas");
canvas.width = canvas.height = 128;
let ctx = canvas.getContext("2d"),
  grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
grad.addColorStop(0, "white");
grad.addColorStop(1, "transparent");
ctx.fillStyle = grad;
ctx.fillRect(0, 0, 128, 128);
const tex = new T.CanvasTexture(canvas);
export function shade(x, z, w, d, y = 0.022) {
  let m = put(
    scene,
    new T.Mesh(
      new T.PlaneGeometry(w, d),
      new T.MeshBasicMaterial({
        map: tex,
        transparent: true,
        opacity: 0.62,
        color: 0x150f32,
        depthWrite: false,
      }),
    ),
    x,
    y,
    z,
  );
  m.rotation.x = -Math.PI / 2;
  return m;
}
export const lights = [];
export function light(x, y, z, c, p) {
  let l = put(scene, new T.PointLight(c, p, 7, 1.6), x, y, z);
  let a = put(
    scene,
    new T.Sprite(
      new T.SpriteMaterial({
        map: tex,
        color: c,
        transparent: true,
        opacity: 0.29,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    ),
    x,
    y,
    z,
  );
  a.scale.setScalar(2);
  if (c === 0xffa744) { a.scale.setScalar(2.35); a.material.opacity = .91; }
  lights.push(l);
  return l;
}
// Fur patterns in local coordinates follow the mesh through each pose.
function coat(obj, region, dog) {
  const g = obj.geometry.clone(),
    pos = g.attributes.position,
    rgb = [];
  for (let j = 0; j < pos.count; j++) {
    let x = Math.abs(pos.getX(j) * 2),
      y = pos.getY(j) * 2,
      z = pos.getZ(j) * 2;
    let c = new T.Color(dog ? 0xe89448 : 0xff923c),
      cream = new T.Color(0xffefd1),
      rust = new T.Color(dog ? 0xb45624 : 0xba4b19);
    const smooth = (v) => T.MathUtils.smoothstep(v, 0, 1);
    c.lerp(rust, 0.23 * (1 - y));
    if (region == "head") {
      if (dog)
        c.lerp(
          cream,
          smooth((0.17 + 0.25 * Math.max(-y, 0) - x) * 15) * smooth(z * 3),
        );
      else {
        let band = Math.abs(Math.sin((x - 0.09 * y) * 10));
        if (x < 0.65)
          c.lerp(
            rust,
            0.85 * smooth((0.48 - band) * 7) * smooth((y - 0.4 - x * 0.4) * 8),
          );
        c.lerp(
          rust,
          0.86 *
            smooth((0.39 - Math.abs(Math.cos((y + 0.2 * z) * 13))) * 6) *
            smooth((x - 0.66) * 10) *
            smooth((0.26 - Math.abs(y)) * 12),
        );
      }
      c.lerp(cream, smooth((-0.21 - y) * 3.6) * smooth((z - 0.12) * 2.6));
    } else {
      if (!dog)
        c.lerp(
          rust,
          0.82 *
            smooth((0.42 - Math.abs(Math.sin((z + 0.15 * y) * 12))) * 6) *
            smooth((y + 0.07 + Math.sin(z * 16) * 0.13) * 4),
        );
      c.lerp(cream, smooth((-y - 0.45) * 3));
    }
    c.multiplyScalar(0.965 + 0.045 * Math.random());
    rgb.push(c.r, c.g, c.b);
  }
  g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  obj.geometry = g;
  obj.material = new T.MeshStandardMaterial({ vertexColors: true });
  return obj;
}
export function pet(dog = false) {
  const root = group(scene),
    b = group(root),
    fur = dog ? 0xe59851 : 0xf98532,
    cream = 0xffedd5,
    dark = 0x2f1822,
    stripe = 0xad471d;
  let torso = S(b, fur, 0, 0.456, 0, 0.6, 0.61, 1.02);
  torso.geometry = new T.SphereGeometry(0.5, 60, 36);
  coat(torso, "body", dog);
  S(b, cream, 0, 0.436, 0.289, 0.496, 0.526, 0.466);
  if (dog) {
    C(b, 0x399673, 0, 0.586, 0.303, 0.58, 0.15);
    K(b, 0x399673, 0, 0.46, 0.53, 0.32, 0.27, 0.12).rotation.z = Math.PI;
  }
  let head = group(b, 0, 0.834, 0.398),
    ears = [],
    eyes = [],
    legs = [],
    tail = [];
  let face = S(head, fur, 0, 0, 0, 0.9, 0.822, 0.817);
  face.geometry = new T.SphereGeometry(0.5, 80, 60);
  coat(face, "head", dog);
  for (let i of [-1, 1]) {
    let ear = group(head, i * 0.285, 0.246, -0.054);
    ears.push(ear);
    if (dog) {
      ear.position.x = i * 0.373;
      S(ear, 0xb45d30, i * 0.055, -0.182, 0.095, 0.255, 0.559, 0.34);
      S(ear, 0xd47635, i * 0.026, -0.027, 0.057, 0.245, 0.327, 0.32);
    } else {
      let edge = new T.LatheGeometry(
        [
          [0.15, -0.065],
          [0.18, 0.008],
          [0.151, 0.128],
          [0.092, 0.25],
          [0.044, 0.325],
          [0.014, 0.338],
          [0, 0.338],
        ].map(([x, y]) => new T.Vector2(x, y)),
        24,
      );
      for (let k of [0, 1]) {
        let o = put(
          ear,
          new T.Mesh(
            edge,
            new T.MeshStandardMaterial({ color: k ? 0xed8780 : fur }),
          ),
          0,
          k ? 0.017 : 0,
          k ? 0.048 : 0,
        );
        o.scale.set(k ? 0.65 : 1, k ? 0.73 : 1, k ? 0.45 : 0.62);
      }
      for (let j = 0; j < 3; j++)
        S(ear, cream, i * (j - 1) * 0.046, 0.054, 0.102, 0.052, 0.092, 0.043);
    }
    let e = group(head, i * 0.184, 0.027, 0.358);
    eyes.push(e);
    e.rotation.y = i * 0.37;
    S(e, dark, 0, 0, 0, 0.236, 0.25, 0.091);
    S(e, dog ? 0xb56a31 : 0x81cb9f, 0, -0.009, 0.009, 0.222, 0.225, 0.088);
    S(e, 0x211526, -i * 0.013, 0.006, 0.035, 0.172, 0.212, 0.083);
    S(e, 0xfffbf7, -0.035, 0.047, 0.067, 0.043);
    S(e, 0xfff5d6, 0.022, -0.039, 0.069, 0.015);
    if (dog)
      S(
        head,
        0x854320,
        i * 0.186,
        0.197,
        0.295,
        0.139,
        0.047,
        0.055,
      ).rotation.z = i * -0.21;
    S(head, cream, i * 0.071, -0.126, 0.364, 0.216, 0.159, 0.158);
    if (!dog)
      for (let j of [-1, 1]) {
        let line = new T.QuadraticBezierCurve3(
          new T.Vector3(i * 0.14, -0.125, 0.407),
          new T.Vector3(i * 0.36, -0.092 + j * 0.043, 0.433),
          new T.Vector3(i * 0.59, -0.14 + j * 0.074, 0.376),
        );
        head.add(
          new T.Mesh(
            new T.TubeGeometry(line, 10, 0.004, 4),
            new T.MeshBasicMaterial({ color: cream }),
          ),
        );
      }
    for (let j of [-1, 1]) {
      let leg = group(b, i * 0.166, 0.406, j * 0.266);
      legs.push(leg);
      S(leg, fur, 0, -0.108, 0, 0.231, 0.507, 0.24);
      S(leg, fur, 0, -0.221, 0.007, 0.181, 0.337, 0.187);
      S(leg, cream, 0, -0.333, 0.035, 0.192, 0.152, 0.228);
      for (let k of [-1, 0, 1])
        S(leg, cream, 0.051 * k, -0.35, 0.102, 0.081, 0.111, 0.105);
      if (!dog) S(leg, 0xd36625, i * 0.07, -0.162, 0, 0.083, 0.038, 0.165);
    }
  }
  S(
    head,
    dog ? dark : 0xad4b57,
    0,
    -0.076,
    0.443,
    dog ? 0.16 : 0.109,
    dog ? 0.104 : 0.074,
    0.086,
  );
  S(head, 0xffddcb, -0.021, -0.058, 0.48, 0.025, 0.011, 0.01);
  let jaw = group(head, 0, -0.177, 0.375);
  S(jaw, cream, 0, -0.021, -0.042, 0.204, 0.104, 0.166);
  let tongue = S(jaw, 0xe87082, 0, -0.026, 0.035, 0.112, 0.125, 0.051);
  let a = group(b, 0, 0.443, -0.405);
  for (let j = 0; j < 11; j++) {
    a = group(a, 0, 0, -0.073);
    tail.push(a);
    S(
      a,
      j > 8 ? cream : dog || j % 3 ? fur : stripe,
      0,
      0,
      0,
      0.151,
      0.153,
      0.151,
    );
  }
  let phase = 0,
    sit = 0,
    bend = 0,
    rest = 0;
  function pose(t, dt, speed, mode) {
    let sleep = mode == "sleep",
      low = mode == "hide" || mode == "land",
      jump = mode == "jump",
      eat = mode == "eat",
      talk = mode == "talk";
    phase += dt * speed * 4.8;
    let ease = (v, d) => T.MathUtils.damp(v, +d, 12, dt);
    sit = ease(sit, mode == "sit");
    bend = ease(bend, eat);
    rest = ease(rest, sleep);
    b.scale.y = ease(b.scale.y, low ? 0.54 : 1 - 0.49 * rest);
    b.position.y =
      Math.sin(t * 3) * 0.011 + (speed ? Math.abs(Math.sin(phase)) * 0.05 : 0);
    b.rotation.x = jump ? -0.22 : -sit * 0.17;
    let bite = (1 + Math.sin(t * 9)) * 0.5;
    head.position.y = 0.834 - bend * (0.078 + 0.147 * bite) - rest * 0.16;
    head.position.z = 0.398 + 0.166 * bend - 0.24 * rest;
    head.rotation.x =
      rest * 0.21 +
      bend * (0.402 + 0.292 * bite) +
      (talk ? -0.28 : 0.035 + Math.sin(t * 2) * 0.044);
    head.rotation.y = Math.sin(t * 1.6) * 0.156 * (1 - bend) + rest * 1.31;
    head.rotation.z = sit * Math.sin(t) * 0.1 + rest * 0.38;
    tongue.visible = talk || (eat && bite > 0.41) || (dog && !sleep);
    jaw.position.y = -0.177 - (eat || talk ? 0.045 * bite : 0);
    ears.forEach((e, i) => {
      e.rotation.z =
        (i ? 1 : -1) *
        (talk ? -0.67 : dog ? 0.24 : -0.33 + Math.sin(t * 7 + i) * 0.053);
      eyes[i].scale.y =
        sleep || (t + 1) % 4 < 0.11 ? 0.046 : 1 - 0.67 * bend * bite;
    });
    legs.forEach((l, i) => {
      l.rotation.x = jump
        ? i % 2
          ? -0.85
          : 0.85
        : speed
          ? Math.sin(phase) * (i == 0 || i == 3 ? 0.64 : -0.64)
          : i % 2
            ? -0.4 * rest
            : 0.65 * sit;
      l.position.y = 0.406 + (i % 2 ? -0.044 : 0.042) * sit;
    });
    tail.forEach((l, i) => {
      l.rotation.x = (1 - rest) * (i < 5 ? 0.342 : -0.056);
      l.rotation.y =
        rest * 0.299 + Math.sin(t * (dog ? 7 : 3) + i * 0.29) * 0.115;
    });
  }
  return { root, pose };
}
