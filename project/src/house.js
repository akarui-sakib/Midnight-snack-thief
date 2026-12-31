import paintings from "./assets/gallery.jpg?inline";
import {
  scene,
  room as r,
  put,
  light,
  shade,
  B,
  C,
  S,
  K,
  R,
  group,
  T,
} from "./art.js";
export const solids = [],
  doors = [],
  cans = [],
  lamps = [];
export const wood = 0x955340,
  gold = 0xffbb54,
  ivory = 0xffdeb0,
  ink = 0x322745,
  teal = 0x26898a;
export function block(x, z, w, d, h, base = 0, climb = false) {
  let a = { x, z, w: w / 2, d: d / 2, h, base, climb };
  solids.push(a);
  if (h < 4) shade(x, z, w + 1.3, d + 1.2);
  return a;
}
function wall(x, z, w, d, c) {
  block(x, z, w, d, 5);
  B(r, c, x, 2.5, z, w, 5, d);
  for (let y of [0.13, 1.19, 4.8]) B(r, ink, x, y, z, w + 0.08, 0.12, d + 0.08);
  B(r, 0x444574, x, 0.6, z, w + 0.04, 1.1, d + 0.04);
}
export function door(z) {
  let g = group(scene, -1.23, 0, z);
  R(g, wood, 1.23, 1.68, 0, 2.46, 3.36, 0.14);
  for (let y of [1, 2.45])
    for (let i of [0.65, 1.8]) R(g, 0xb47852, i, y, 0.091, 0.95, 1.21, 0.05);
  S(g, gold, 2.14, 1, 0.21, 0.19);
  for (let i of [-1, 1]) B(r, ivory, i * 1.31, 1.7, z, 0.18, 3.4, 0.36);
  B(r, ivory, 0, 3.45, z, 2.8, 0.18, 0.38);
  B(r, ink, 0, 4.3, z, 2.6, 1.51, 0.25);
  doors.push({ g, a: block(0, z, 2.5, 0.22, 4), z });
}
const gallery = new T.TextureLoader().load(paintings, (t) =>
  frames.forEach((m) => {
    m.map.image = t.image;
    m.map.needsUpdate = true;
  }),
);
gallery.colorSpace = T.SRGBColorSpace;
const frames = Array.from({ length: 4 }, (_, i) => {
  const map = gallery.clone();
  map.repeat.set(0.48, 0.48);
  map.offset.set(0.01 + (i % 2) * 0.5, 0.51 - Math.floor(i / 2) * 0.5);
  return new T.MeshBasicMaterial({ map, color: 0xeee7e6 });
});
export function area(n, c) {
  let z = -12 * n;
  for (let j = 0; j < 24; j++) {
    B(
      r,
      [0x995d51, 0x9e6455, 0x89504c, 0x935951][(j * 7 + (j % 3)) % 4],
      0,
      -0.051,
      z - 5.75 + j * 0.5,
      12,
      0.1,
      0.494,
    );
    B(
      r,
      ink,
      ((j * 7) % 11) - 5,
      -0.001,
      z - 5.75 + j * 0.5,
      0.014,
      0.003,
      0.49,
    );
  }
  B(r, ink, 0, 5, z, 12, 0.1, 12);
  for (let i of [-1, 1]) {
    wall(i * 6, z, 0.2, 12, c);
    if (n < 3) wall(i * 3.65, z - 6, 4.75, 0.23, c);
    for (let j = -5; j < 6; j++)
      B(r, 0x535381, i * 5.85, 0.62, z + j, 0.07, 1, 0.055);
    for (let a of [-4, 4]) {
      B(r, wood, i * 5.83, 2.67, z + a, 0.13, 1.76, 1.42);
      B(r, ivory, i * 5.75, 2.67, z + a, 0.05, 1.57, 1.25);
      let idx =
        n == 2 && i < 0 && a < 0
          ? 0
          : (n + (a > 0 ? 1 : 0) + (i > 0 ? 2 : 0)) % 4;
      put(
        scene,
        new T.Mesh(new T.PlaneGeometry(1.107, 1.413), frames[idx]),
        i * 5.706,
        2.67,
        z + a,
      ).rotation.y = (-i * Math.PI) / 2;
      for (let j of [-1, 1]) {
        B(r, gold, i * 5.697, 2.67 + 0.721 * j, z + a, 0.027, 0.022, 1.148);
        B(r, gold, i * 5.697, 2.67, z + a + 0.562 * j, 0.027, 1.46, 0.023);
      }
    }
  }
  if (n < 3) door(z - 6);
  B(r, 0x327acf, 5.86, 2.75, z, 0.09, 3, 4);
  S(r, 0xfffbd4, 5.78, 3.51, z - 0.91, 0.1, 0.84, 0.84);
  for (let j = 0; j < 20; j++)
    S(
      r,
      ivory,
      5.77,
      1.5 + ((j * 13) % 17) * 0.15,
      z - 1.85 + ((j * 17) % 23) * 0.16,
      0.04,
    );
  for (let j of [-2, 0, 2]) B(r, ivory, 5.71, 2.72, z + j, 0.2, 3.21, 0.096);
  for (let j of [1.18, 2.72, 4.26]) B(r, ivory, 5.72, j, z, 0.24, 0.105, 4.25);
  for (let i of [-1, 1])
    for (let j = 0; j < 5; j++)
      R(
        r,
        j % 2 ? 0x97486d : 0xb55773,
        5.53,
        2.5,
        z + i * (1.67 + j * 0.188),
        0.31,
        3.97,
        0.24,
      );
  light(4.8, 2.8, z, 0x629aff, 13);
  lamps.push(light(-3.9, 2, z + 2, 0xff9b46, 10));
}
const jcolor = (n) => [0xff965c, 0x627dd9, 0xdf7184, 0xffbd59][n];
export function rug(x, z, w, d, c) {
  for (let [j, col] of [c, ivory, c].entries())
    R(r, col, x, 0.006 + j * 0.004, z, w - j * 0.2, 0.009, d - j * 0.2);
  for (let i of [-1, 1])
    for (let j = -2; j <= 2; j++)
      B(
        r,
        ivory,
        x + j * 0.34,
        0.02,
        z + i * (d / 2 - 0.48),
        0.15,
        0.01,
        0.15,
      ).rotation.y = 0.785;
}
export function table(x, z, w, d, h, c, open = true, climb = false) {
  block(x, z, w, d, h, open ? 0.68 : 0, climb);
  R(r, c, x, open ? (h + 0.68) / 2 : h / 2, z, w, open ? h - 0.68 : h, d);
  for (let i of [-1, 1])
    for (let j of [-1, 1]) {
      let a = x + i * (w / 2 - 0.13),
        b = z + j * (d / 2 - 0.13);
      if (open) {
        B(r, wood, a, 0.34, b, 0.14, 0.68, 0.14);
        block(a, b, 0.14, 0.14, 0.68);
      }
    }
  if (!open)
    for (let j = 0.36; j < h; j += 0.48) {
      R(r, wood, x, j, z + d / 2, w * 0.94, 0.42, 0.06);
      S(r, gold, x, j, z + d / 2 + 0.04, 0.12);
    }
}
export function lamp(x, y, z) {
  C(r, gold, x, y + 0.3, z, 0.076, 0.6);
  C(r, wood, x, y + 0.04, z, 0.4, 0.08);
  // Keep the luminous fabric separate from the baked furniture.
  const shade = C(scene, 0xffcd68, x, y + 0.64, z, 0.76, 0.56);
  shade.material = new T.MeshStandardMaterial({
    color: 0x925529,
    emissive: 0xffae48,
    emissiveIntensity: 1.55,
    roughness: 0.95,
  });
  for (const offset of [-0.274, 0.274]) {
    const trim = C(scene, 0xffc572, x, y + 0.64 + offset, z, 0.769, 0.013);
    trim.material = new T.MeshBasicMaterial({ color: 0xffdd8e });
  }
  light(x, y + 0.63, z, 0xffa744, 8.2);
}
export function plant(x, y, z) {
  C(r, 0xed794b, x, y + 0.26, z, 0.64, 0.52);
  for (let j = 0; j < 9; j++) {
    let g = group(r, x, y + 0.44, z);
    g.rotation.y = j * 2.4;
    S(
      g,
      j % 2 ? 0x57b994 : 0x269483,
      0.22,
      0.36 + (j % 3) * 0.1,
      0,
      0.25,
      0.99,
      0.28,
    ).rotation.z = -0.57;
  }
}
export function can(x, z) {
  let g = group(scene, x, 0.03, z);
  C(g, 0xe84442, 0, 0.22, 0, 0.26, 0.44);
  C(g, ivory, 0, 0.22, 0, 0.27, 0.15);
  C(g, 0xa4cada, 0, 0.447, 0, 0.25, 0.023);
  cans.push({ g, x, z });
}
area(0, 0x7776a5);
wall(0, 6, 12, 0.2, 0x7776a5);
rug(0, -1, 5.7, 5.8, 0x277989);
table(0, 3, 4, 3.6, 1, 0xffd599);
R(r, 0x883f42, 0, 1.08, 4.82, 4.2, 2.16, 0.21);
block(0, 4.82, 4.2, 0.22, 2.16);
R(r, 0xcb5270, 0, 1.04, 2.5, 4.08, 0.13, 2.63);
for (let i of [-1, 1]) {
  R(r, ivory, i * 0.98, 1.23, 4.19, 1.73, 0.39, 0.89);
  table(i * 3, 3.9, 1.45, 1.45, 1.24, wood, false);
  lamp(i * 3, 1.24, 3.53);
}
for (let i = -5; i <= 5; i++)
  B(r, 0xff9386, i * 0.36, 1.11, 1.67, 0.18, 0.014, 0.18).rotation.y = 0.785;
C(r, teal, 1.13, 1.21, 2.86, 0.68, 0.2);
C(r, ink, 1.13, 1.32, 2.86, 0.57, 0.025);
table(-4.6, -2, 2, 2, 1.77, wood, false, true);
plant(-4.8, 1.77, -2);
table(4.75, -3, 1.6, 2, 1.2, teal);
plant(4.75, 1.2, -3);
area(1, 0x8b7394);
rug(0, -12, 3.3, 10.8, 0x9d3957);
for (let i of [-1, 1]) {
  table(i * 4.7, -8, 2, 2, 1.24, wood, false);
  plant(i * 4.7, 1.24, -8);
  if (i > 0) table(i * 4, -15.7, 3, 1.5, 1.24, teal);
  for (let j of [-1, 1])
    R(r, ink, i * 2.3 + j * 0.23, 0.14, -7.42, 0.37, 0.28, 0.72);
}
table(-1.76, -10, 2.45, 1.65, 1.01, 0xc28759, false);
table(1.86, -13.6, 2.65, 1.6, 1.33, wood, false);
can(0.38, -10.2);
can(-0.34, -13.2);
for (let z of [-11, -15]) {
  R(r, 0x554878, -5.34, 0.15, z, 1, 0.3, 2.3);
  R(r, ivory, -5.38, 0.37, z - 0.72, 0.84, 0.2, 0.68);
}

area(2, 0x559398);
rug(0, -24, 5, 4, 0xc66644);
table(0, -24, 3.4, 2, 1.23, wood);
for (let i of [-1, 1]) {
  R(r, teal, i * 2.39, 0.42, -24, 0.88, 0.84, 1);
  block(i * 2.39, -24, 0.88, 1, 0.84);
  R(r, teal, i * 2.78, 1.1, -24, 0.14, 1.18, 1);
  table(i * 4, -28.8, 3.5, 1.94, 1.43, teal, false);
  R(r, ivory, i * 4, 1.44, -28.8, 3.6, 0.09, 2);
  B(r, wood, i * 4, 2.62, -29.44, 3.6, 0.13, 0.8);
  for (let j = -2; j <= 2; j++)
    C(r, j % 2 ? gold : ivory, i * 4 + j * 0.55, 2.94, -29.44, 0.4, 0.51);
}
C(r, ink, -5, 0.61, -21, 1, 1.22);
C(r, teal, -5, 1.24, -21, 1.09, 0.12);
block(-5, -21, 1, 1, 1.3);
C(r, teal, 2.8, 0.1, -20, 0.91, 0.2);
C(r, ink, 2.8, 0.21, -20, 0.78, 0.02);
can(-2, -21);
can(1.8, -27);
R(r, 0xcee3de, 4, 1.76, -25, 2.22, 3.52, 1.64);
block(4, -25, 2.22, 1.64, 3.52);
B(r, 0x558395, 4, 1.55, -24.16, 2, 2.76, 0.08);
for (let y of [0.43, 1.3, 2.35]) B(r, ivory, 4, y, -24, 2, 0.1, 0.42);
for (let x of [3.46, 4, 4.54]) C(r, gold, x, 1.63, -24, 0.31, 0.58);
export const fridge = group(scene, 5.12, 0, -23.71);
R(fridge, 0x9cd5d0, -1.12, 1.75, 0, 2.24, 3.5, 0.18);
R(fridge, ink, -1.93, 1.86, 0.14, 0.1, 1, 0.13);
export const cold = light(4, 1.5, -23.55, 0x83ffff, 0);
area(3, 0x62768f);
wall(0, -42, 12, 0.2, 0x62768f);
rug(0, -36, 7, 7, 0x327f86);
for (let i of [-1, 1]) {
  let x = i * 2.34,
    z = -36 + i * 1.35;
  table(x, z, 3.9, 1.7, 1.16, 0x995279);
  R(r, 0xb96077, x, 1.46, z - 0.7, 3.91, 0.91, 0.34);
  block(x, z - 0.7, 3.91, 0.34, 1.92, 0.69);
  for (let j of [-1, 1])
    R(
      r,
      j == 1 ? gold : teal,
      x + j * 1.22,
      1.46,
      z,
      0.84,
      0.76,
      0.36,
    ).rotation.z = 0.25 * j;
  table(i * 4, -41, 3, 1.48, 1.82, wood, false, true);
  lamp(i * 4, 1.82, -41);
  if (i > 0) plant(i * 5, 0, -32);
}
table(-2.5, -33, 2, 1.3, 0.86, wood);
C(r, 0xdb9054, 4, 0.08, -38.4, 2, 0.16);
C(r, 0x824253, 4, 0.155, -38.4, 1.69, 0.055);
R(r, ink, 0, 1.42, -41.75, 3, 1.6, 0.23);
can(0, -35);
can(-1, -40);
// A low cupboard with a working door and a crawl space.
export const cupboard = group(scene, -5.6, 0, -32.89);
R(cupboard, teal, 0.91, 0.56, 0, 1.82, 1.12, 0.14);
S(cupboard, gold, 1.56, 0.61, 0.13, 0.126);
export const panel = block(-4.69, -32.89, 1.82, 0.14, 1.12);
for (let x of [-5.64, -3.74]) {
  B(r, wood, x, 0.6, -33.62, 0.12, 1.2, 1.52);
  block(x, -33.62, 0.12, 1.52, 1.2);
}
B(r, wood, -4.69, 0.6, -34.36, 1.9, 1.2, 0.12);
block(-4.69, -34.36, 1.9, 0.12, 1.2);
R(r, teal, -4.69, 1, -33.62, 2, 0.58, 1.58);
block(-4.69, -33.62, 2, 1.58, 1.29, 0.71);
plant(-4.82, 1.29, -33.62);
// The two sleeping alcoves are recessed behind screens.
for (let z of [-12.55, -9.47, -16.88]) {
  B(r, 0x615984, -4.68, 1.75, z, 2.37, 3.5, 0.14);
  block(-4.68, z, 2.37, 0.14, 3.5);
  B(r, ivory, -3.47, 1.75, z, 0.1, 3.5, 0.17);
}
// Individual spines and bookends on the lounge shelves.
for (let side of [-1, 1])
  for (let i = 0; i < 6; i++) {
    let x = side * (2.94 + i * 0.14),
      h = 0.36 + 0.12 * (i % 3);
    B(
      r,
      [0xd65445, gold, teal][i % 3],
      x,
      1.82 + h / 2,
      -40.72,
      0.127,
      h,
      0.35,
    );
    B(r, ivory, x, 1.94, -40.54, 0.12, 0.026, 0.02);
  }

// Kitchen tile seams, pulls, cutting boards and glass jars.
for (let side of [-1, 1]) {
  for (let k = -5; k <= 5; k++)
    B(r, 0x8cb9ad, side * 3.95 + k * 0.352, 2.01, -29.86, 0.335, 1.02, 0.035);
  for (let j = 0; j < 3; j++)
    B(r, 0x457573, side * 3.95, 1.67 + j * 0.333, -29.83, 3.86, 0.015, 0.03);
  for (let j = -2; j < 3; j++) {
    let x = 4 * side + j * 0.55;
    C(r, wood, x, 3.216, -29.44, 0.419, 0.066);
    C(r, 0xffebc6, x, 2.924, -29.44, 0.411, 0.142);
  }
  for (let j of [-1, 0, 1]) {
    let x = side * 4 + j * 1.123;
    R(r, 0x327c79, x, 0.747, -27.79, 1.11, 1.29, 0.087);
    R(r, 0x49918b, x, 0.747, -27.736, 0.99, 1.155, 0.021);
    R(r, gold, x, 1.176, -27.694, 0.356, 0.051, 0.063);
  }
  R(r, 0xd09253, side * 4.94, 1.534, -28.57, 0.926, 0.075, 0.746);
}
// quilt piping and small stitches
for (let side of [-1, 1]) {
  R(r, 0xffaba0, side * 1.961, 1.066, 2.51, 0.041, 0.036, 2.407);
  for (let j = 0; j < 13; j++)
    B(r, ivory, side * 1.774, 1.11, 1.37 + j * 0.186, 0.014, 0.008, 0.091);
}
// Seven-segment bedside clock in the lounge.
for (let [j, digit] of ["0", "4", "5", "9"].entries()) {
  let x = (j - 1.5) * 0.586 + (j < 2 ? -0.077 : 0.077);
  for (let [k, [a, b]] of [
    [0, 1],
    [1, 0.5],
    [1, -0.5],
    [0, -1],
    [-1, -0.5],
    [-1, 0.5],
    [0, 0],
  ].entries()) {
    let on = { 0: "012345", 4: "1256", 5: "02356", 9: "012356" }[
      digit
    ].includes(k);
    B(
      r,
      on ? 0xffce70 : 0x3f3351,
      x + a * 0.186,
      1.42 + b * 0.416,
      -41.619,
      a ? 0.049 : 0.336,
      a ? 0.354 : 0.053,
      0.04,
    );
  }
}
for (let i of [-1, 1]) {
  S(r, gold, 0, 1.42 + 0.14 * i, -41.605, 0.076);
  let x = i * 2.34,
    z = -36 + i * 1.35;
  for (let j of [-1, 0, 1]) {
    R(r, 0xc76a80, x + j * 1.236, 1.11, z + 0.11, 1.219, 0.169, 1.399);
    for (let k of [-1, 1])
      S(
        r,
        0x923d5a,
        x + j * 1.236 + k * 0.252,
        1.652,
        z - 0.523,
        0.079,
        0.079,
        0.04,
      );
  }
  for (let j of [-1, 1]) {
    R(r, 0xa44e68, x + j * 1.82, 1.255, z, 0.262, 0.519, 1.677);
    S(r, ivory, x + 1.22 * j, 1.46, z + 0.188, 0.107, 0.107, 0.027);
  }
}
