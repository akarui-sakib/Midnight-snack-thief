import { speaking, family } from "./audio.js";
import { T, scene, group, S, R, C, pet, shade } from "./art.js";
import { dist, line, route, clear } from "./physics.js";
export const agents = [];
export function add(x, z, dog = false) {
  let model = dog ? pet(true) : { root: group(scene) },
    root = model.root,
    b = group(root),
    legs = [];

  const mother = !dog && !agents.length;
  if (!dog) {
    const skin = 0xf3ac80,
      hair = mother ? 0x5e3025 : 0x41241f,
      shirt = mother ? 0xf0b997 : 0x598465,
      pants = mother ? 0xb57870 : 0x425676;
    let h = group(b, 0, 1.873, 0);
    model.face = h;
    S(b, shirt, 0, 1.094, 0, 0.82, 0.916, 0.56);
    C(b, shirt, 0, 0.876, 0, 0.716, 0.25, 0.51);
    S(h, skin, 0, 0, 0, 0.834, 0.821, 0.778);
    S(h, hair, 0, 0.134, -0.092, 0.884, 0.794, 0.76);
    if (mother) {
      S(h, hair, 0.18, 0.483, -0.237, 0.406, 0.382, 0.408);
      for (let j = 0; j < 3; j++)
        C(
          b,
          0xffe3c2,
          0,
          0.86 + j * 0.065,
          0,
          0.727 + j * 0.025,
          0.03,
          0.529 + j * 0.018,
        );
    } else {
      S(b, shirt, 0, 1.446, -0.135, 0.836, 0.325, 0.659);
      R(b, 0x486e56, 0, 0.976, 0.236, 0.445, 0.196, 0.09);
      for (let j = 0; j < 5; j++)
        S(
          h,
          hair,
          -0.28 + j * 0.123,
          0.38 + 0.06 * Math.sin(j),
          0.073,
          0.215,
          0.388,
          0.369,
        ).rotation.z = -0.72;
    }
    model.eyes = [];
    for (let i of [-1, 1]) {
      S(h, skin, i * 0.395, -0.024, 0, 0.149, 0.22, 0.122);
      S(h, hair, i * 0.171, 0.289, 0.207, 0.535, 0.212, 0.279).rotation.z =
        -i * (mother ? 0.61 : 0.285);
      if (mother)
        S(h, hair, i * 0.367, -0.11, 0.032, 0.124, 0.533, 0.194).rotation.z =
          0.13 * i;
      else C(b, 0xfdf3dc, i * 0.089, 1.322, 0.227, 0.018, 0.23);
      let eye = group(h, i * 0.159, -0.023, 0.347);
      model.eyes.push(eye);
      S(eye, 0xfff5e5, 0, 0, 0, 0.149, 0.169, 0.077);
      S(eye, 0x512c1f, 0, 0, 0.035, 0.105, 0.134, 0.058);
      S(eye, 0x241421, 0, 0, 0.054, 0.078, 0.102, 0.042);
      S(eye, 0xffffff, -0.018, 0.032, 0.075, 0.023);
      S(
        h,
        hair,
        i * 0.159,
        0.114,
        0.343,
        0.163,
        mother ? 0.029 : 0.055,
        0.053,
      ).rotation.z = i * -0.18;
      S(h, 0xea8c75, i * 0.227, -0.126, 0.294, 0.124, 0.06, 0.031);
      for (let j of [0, 1]) {
        let l = group(b, i * (j ? 0.418 : 0.166), j ? 1.409 : 0.795, 0);
        S(l, j ? shirt : pants, 0, -0.295, 0, 0.267, 0.776, 0.309);
        C(l, j ? shirt : pants, 0, -0.567, 0, 0.217, 0.184, 0.223);
        S(
          l,
          j ? skin : mother ? 0xeebe98 : 0x704438,
          0,
          -0.695,
          j ? 0 : 0.062,
          0.232,
          j ? 0.234 : 0.213,
          j ? 0.221 : 0.397,
        );
        legs.push(l);
      }
    }
    S(h, skin, 0, -0.085, 0.38, 0.106, 0.087, 0.097);
    model.mouth = S(h, 0x863e39, 0, -0.187, 0.342, 0.135, 0.026, 0.035);
    if (mother) root.scale.setScalar(0.941);
  } else root.scale.setScalar(1.42);
  let a = {
    x,
    z,
    dog,
    mother,
    home: { x, z },
    root,
    b,
    legs,
    model,
    shadow: shade(x, z, 1.8, 1.8),
  };
  agents.push(a);
  rest(a);
}
export function rest(a) {
  Object.assign(a, a.home, {
    state: "sleep",
    reply: null,
    timer: a.dog ? 2 : 13,
    alert: 0,
    path: [],
    repath: 0,
    angle: 1.57,
    awake: 0,
  });
}
function target(a, state, pos, time = 5) {
  if (a.reply && a.state == "sleep" && state != "sleep") return;
  if (!a.dog && a.state == "sleep" && state != "sleep") {
    if (!a.mother && agents[0].state == "sleep") {
      target(agents[0], state, pos, time);
      return;
    }
    if (a.mother) {
      family();
      agents[1].reply = { delay: 3.16, pos: { x: pos.x, z: pos.z } };
    }
  }
  a.state = state;
  a.goal = { x: pos.x, z: pos.z };
  a.timer = time;
  a.repath = 0;
}
export function hear(pos, range) {
  for (let a of agents)
    if (
      a.active &&
      a.state != "chase" &&
      dist(a, pos) < range * (a.dog ? 1.3 : 1) * (line(a, pos) ? 1 : 0.58)
    ) {
      target(a, "investigate", pos);
      a.alert = Math.max(a.alert, 0.23);
    }
}
export function tick(a, p, t, dt, sfx) {
  let { dog, root, b } = a,
    d = dist(a, p),
    sleep = a.state == "sleep";
  if (a.reply && (a.reply.delay -= dt) <= 0 && !speaking("mom")) {
    const pos = a.reply.pos;
    a.reply = null;
    if (sleep) target(a, "investigate", pos);
  }
  a.timer -= dt;
  a.awake = T.MathUtils.damp(a.awake, sleep ? 0 : 1, 6, dt);
  let sees =
    !p.hidden &&
    (!sleep || d < 1.16) &&
    d < (dog ? 6 : 5) * (p.low ? 0.64 : 1) &&
    (d < 1.45 || Math.cos(Math.atan2(p.x - a.x, p.z - a.z) - a.angle) > 0.36) &&
    line(a, p, p.low ? 0.42 : 0.91);
  a.alert = Math.min(1, Math.max(0, a.alert + dt * (sees ? 1.34 : -0.33)));
  if (sees && a.alert >= 1 && a.state != "chase") {
    target(a, "chase", p, 2);
    sfx(dog ? "bark" : "alert");
  }
  if (a.state == "chase" && sees) {
    a.goal = { x: p.x, z: p.z };
    a.timer = 2;
  }
  if (a.timer <= 0) {
    if (sleep)
      target(a, "patrol", { x: dog ? 2 : 0, z: a.home.z + Math.sin(t) * 2 }, 7);
    else if (a.state == "return") target(a, "sleep", a.home, dog ? 4 : 13);
    else if (a.state == "search") target(a, "return", a.home, 20);
    else target(a, "search", a, 2.6);
  }
  let v = 0;
  if (a.state == "search") a.angle += dt * 2.2;
  else if (a.state != "sleep" && a.awake > 0.8) {
    if ((a.repath -= dt) <= 0) {
      a.path = route(a, a.goal);
      a.repath = 0.48;
    }
    let q = a.path[0];
    if (q) {
      let ds = dist(a, q);
      a.angle = Math.atan2(q.x - a.x, q.z - a.z);
      v = Math.min(
        ds / dt,
        a.state == "chase" ? (dog ? 4.22 : 3.45) : dog ? 2 : 1.45,
      );
      let x = a.x + Math.sin(a.angle) * v * dt,
        z = a.z + Math.cos(a.angle) * v * dt;
      if (clear(x, z, 0, 2, 0.35)) {
        a.x = x;
        a.z = z;
      }
      if (ds <= v * dt + 0.001) a.path.shift();
    } else if (a.state != "chase") a.timer = 0;
    else a.angle = Math.atan2(p.x - a.x, p.z - a.z);
  }
  root.position.set(a.x, 0, a.z);
  root.rotation.y = a.angle;
  a.shadow.position.set(a.x, 0.028, a.z);
  if (dog)
    a.model.pose(
      t,
      dt,
      v,
      sleep
        ? "sleep"
        : a.state == "chase"
          ? "talk"
          : a.state == "search"
            ? "sit"
            : a.state == "investigate"
              ? "eat"
              : "",
    );
  else {
    b.rotation.x = (1 - a.awake) * 1.57;
    b.position.set(
      0,
      (1 - a.awake) * (0.62 + 0.034 * Math.sin(t * 3)),
      a.awake - 1,
    );
    if (sleep) root.rotation.y = 0;
    let talking = speaking(a.mother ? "mom" : "dad");
    a.model.mouth.scale.y = talking ? 0.054 + 0.043 * Math.sin(t * 23) : 0.024;
    a.model.face.rotation.y =
      Math.sin(t * (talking ? 3 : 1.6)) * (talking ? 0.32 : 0.162);
    a.model.face.rotation.x =
      (1 - a.awake) * 0.22 + (talking ? 0.134 * Math.cos(t * 11) : 0);
    a.model.eyes.forEach(
      (e) => (e.scale.y = sleep || t % 4 < 0.126 ? 0.08 : 1),
    );
    a.legs.forEach(
      (l, i) =>
        (l.rotation.x =
          Math.sin(t * 8) * (i == 0 || i == 3 ? 1 : -1) * v * 0.22 -
          (talking && i == (a.mother ? 1 : 3)
            ? 1.26 + 0.21 * Math.sin(t * 7)
            : 0)),
    );
  }
  if (v && dog && Math.floor(t * 4) != Math.floor((t - dt) * 4) && d < 6)
    sfx("step");
  if (sleep && !dog && d < 6 && Math.floor(t / 4) != Math.floor((t - dt) / 4))
    sfx("snore");
  return a.state == "chase" && d < 0.96 && !p.hidden && p.y < (dog ? 1.25 : 2);
}
add(-5.3, -11);
add(-5.3, -15);
