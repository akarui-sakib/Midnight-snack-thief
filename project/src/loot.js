import { T, scene, group, S, C, K, R } from "./art.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { gold, ink, ivory } from "./house.js";
export const foods = [
  ["Cookie", "🍪", "Chocolate chips. Evidence everywhere.", -1, -23.6, 1.23],
  ["Cheese", "🧀", "Smells like a good idea.", 0.9, -24.36, 1.23],
  ["Drumstick", "🍗", "The last piece. Naturally.", -3.24, -28.31, 1.49],
  ["Bread", "🥖", "One loaf for another.", 3.36, -28.4, 1.49],
  ["Sausage", "🌭", "Left by the bin. Still counts.", -3.89, -21, 0],
  ["Salmon", "🐟", "The fridge jackpot. Double points!", 4, -23.94, 0.49],
].map(([name, icon, desc, x, z, y], i) => {
  let g = group(scene, x, y, z),
    c = 0xf39652;

  C(g, 0xd7e6dd, 0, 0.047, 0, 0.809, 0.048);
  for (let j of [0, 1]) {
    let ring = new T.Mesh(
      new T.TorusGeometry(0.384 - 0.034 * j, 0.023 - 0.014 * j, 8, 42),
      new T.MeshStandardMaterial({ color: j ? 0x327689 : ivory }),
    );
    ring.position.y = 0.076;
    ring.rotation.x = 1.57;
    g.add(ring);
  }
  let bite = group(g);
  if (!i) {
    S(bite, 0xd7883c, 0, 0.147, 0, 0.654, 0.174, 0.654);
    for (let j = 0; j < 22; j++) {
      let d = 0.264 * Math.sqrt(j / 22);
      S(
        bite,
        j % 3 ? 0x5a281e : 0xffc170,
        d * Math.sin(j * 2.4),
        0.226 - 0.69 * d * d,
        d * Math.cos(j * 2.4),
        0.061,
        0.045,
        0.063,
      );
    }
  }
  if (i == 1) {
    const shape = new T.Shape();
    shape.moveTo(-0.326, -0.12);
    shape.lineTo(0.184, -0.202);
    shape.quadraticCurveTo(0.371, 0, 0.236, 0.231);
    shape.closePath();
    const wedge = new T.Mesh(
      new T.ExtrudeGeometry(shape, {
        depth: 0.231,
        bevelThickness: 0.015,
        bevelSize: 0.014,
        bevelSegments: 3,
      }),
      new T.MeshStandardMaterial({ color: 0xffbb32 }),
    );
    wedge.rotation.x = -Math.PI / 2;
    wedge.position.y = 0.097;
    bite.add(wedge);
    for (let j of [-1, 0, 1]) {
      S(
        bite,
        0xca6819,
        j * 0.129,
        0.345,
        0.057,
        0.069 + 0.018 * j,
        0.009,
        0.081,
      );
      S(
        bite,
        0xe3861c,
        j * 0.136,
        0.19 + 0.044 * j,
        0.171 + j * 0.021,
        0.076,
        0.071,
        0.019,
      );
    }
  }
  if (i == 2) {
    let drum = group(bite, 0, 0.236, 0);
    drum.rotation.z = 0.291;
    S(drum, 0xaa3b13, -0.108, 0, 0, 0.481, 0.346, 0.382);
    S(drum, 0xc55620, 0.032, 0.001, 0, 0.422, 0.239, 0.282);
    S(drum, ivory, 0.253, 0, 0, 0.271, 0.076, 0.091);
    for (let k of [-1, 1])
      S(drum, ivory, 0.368, 0.041 * k, 0, 0.112, 0.099, 0.117);
    for (let k = 0; k < 13; k++)
      S(
        drum,
        k % 2 ? 0x693718 : 0x6c812a,
        -0.194 + 0.018 * k,
        0.163,
        0.067 * Math.sin(6 * k),
        0.029,
        0.014,
        0.026,
      );
    for (let k = 0; k < 3; k++)
      S(
        bite,
        0x529441,
        -0.22 + k * 0.08,
        0.102,
        0.212,
        0.14,
        0.039,
        0.169,
      ).rotation.y = k;
  }
  if (i == 3) {
    S(bite, 0xb96527, 0, 0.222, 0, 0.733, 0.317, 0.395);
    for (let j = -2; j <= 2; j++) {
      let lump = group(bite, 0.128 * j, 0.236 - 0.012 * j * j, 0);
      lump.rotation.y = -0.31;
      S(
        lump,
        0xf1aa4a,
        0,
        0,
        0,
        0.198,
        0.331 - 0.024 * j * j,
        0.374 - 0.034 * j * j,
      );
      S(lump, 0xffdd93, 0.055, 0.137 - 0.013 * j * j, 0, 0.045, 0.03, 0.184);
    }
  }
  if (i == 4)
    for (let j of [-1, 1]) {
      const line = new T.QuadraticBezierCurve3(
        new T.Vector3(-0.29, 0.173, 0.104 * j),
        new T.Vector3(0, 0.205, 0.228 * j),
        new T.Vector3(0.29, 0.173, 0.104 * j),
      );
      bite.add(
        new T.Mesh(
          new T.TubeGeometry(line, 18, 0.082, 12),
          new T.MeshStandardMaterial({ color: 0xc24b2a, roughness: 0.41 }),
        ),
      );
      for (let k of [-1, 1])
        S(bite, 0xa32c1b, 0.284 * k, 0.174, 0.104 * j, 0.156, 0.161, 0.153);
      for (let k of [-1, 0, 1])
        R(
          bite,
          0x81271b,
          k * 0.115,
          0.267,
          0.157 * j,
          0.022,
          0.019,
          0.092,
        ).rotation.y = 0.5;
    }
  if (i == 5) {
    S(bite, 0x74aab0, 0.036, 0.22, 0, 0.633, 0.276, 0.217);
    S(bite, 0xc3dbcf, 0.036, 0.184, 0, 0.59, 0.179, 0.218);
    for (let j of [-1, 1]) {
      S(
        bite,
        0x437480,
        -0.273,
        0.223 + 0.056 * j,
        0,
        0.209,
        0.087,
        0.053,
      ).rotation.z = -j * 0.72;
      S(bite, ink, 0.247, 0.249, 0.077 * j, 0.053);
      for (let k = 0; k < 4; k++)
        S(
          bite,
          0x548e96,
          0.108 - k * 0.072,
          0.302,
          0.081 * j,
          0.028,
          0.082,
          0.026,
        ).rotation.z = 0.42;
    }
  }
  return { name, icon, desc, x, z, y, g, bite, value: i == 5 ? 200 : 100 };
});
// Only uncollected food gets a gold glTF marker.
const verts = new Float32Array([
  0, 1, 0, 0, -1, 0, 1, 0, 0, 0, 0, 1, -1, 0, 0, 0, 0, -1,
]);
const data = new Uint8Array(96);
data.set(new Uint8Array(verts.buffer));
data.set(
  [0, 3, 2, 0, 4, 3, 0, 5, 4, 0, 2, 5, 1, 2, 3, 1, 3, 4, 1, 4, 5, 1, 5, 2],
  72,
);
export const goal = group(scene);
// Double-sided sculpted paw, anchored at the current checkpoint.
for (let side of [-1, 1]) {
  for (let i = -2; i <= 2; i++) {
    let x = i == 0 ? 0 : Math.sign(i) * (Math.abs(i) == 1 ? 0.093 : 0.24),
      y = !i ? -0.113 : Math.abs(i) == 1 ? 0.188 : 0.088;
    let w = i ? 0.142 : 0.418,
      h = i ? 0.213 : 0.321;
    S(
      goal,
      0xffebbe,
      x,
      y,
      0.014 * side,
      w + 0.061,
      h + 0.056,
      0.139,
    ).rotation.z = -i * 0.236;
    S(goal, 0xf78e94, x, y, 0.082 * side, w, h, 0.067).rotation.z = -i * 0.236;
  }
}
new GLTFLoader().parse(
  JSON.stringify({
    asset: { version: "2.0" },
    buffers: [
      {
        uri:
          "data:application/octet-stream;base64," +
          btoa(String.fromCharCode(...data)),
        byteLength: 96,
      },
    ],
    bufferViews: [
      { buffer: 0, byteLength: 72 },
      { buffer: 0, byteOffset: 72, byteLength: 24 },
    ],
    accessors: [
      {
        bufferView: 0,
        componentType: 5126,
        count: 6,
        type: "VEC3",
        min: [-1, -1, -1],
        max: [1, 1, 1],
      },
      { bufferView: 1, componentType: 5121, count: 24, type: "SCALAR" },
    ],
    meshes: [{ primitives: [{ attributes: { POSITION: 0 }, indices: 1 }] }],
    nodes: [{ mesh: 0 }],
    scenes: [{ nodes: [0] }],
    scene: 0,
  }),
  "",
  (res) => {
    for (let f of foods) {
      let m = res.scene.children[0].clone();
      m.material = new T.MeshBasicMaterial({ color: 0xffec77 });
      m.scale.set(0.125, 0.236, 0.125);
      if (f) {
        f.marker = m;
        f.g.add(m);
        m.position.y = 0.8;
      }
    }
  },
);
