import { stick, clearTouch } from "./touch.js";
import { T, scene, lights, pet, camera, bake, shade } from "./art.js";
import {
  doors,
  cans,
  cupboard,
  panel,
  lamps,
  fridge,
  cold,
  solids,
} from "./house.js";
import { walk, dist, near, clear, reset, clamp } from "./physics.js";
import { agents, add, rest, hear, tick } from "./ai.js";
import { foods, goal } from "./loot.js";
import { play, silence } from "./audio.js";
import { show, load, write, settings, names, score } from "./menu.js";
const renderer = new T.WebGLRenderer({ antialias: true });
document.body.prepend(renderer.domElement);
function resize() {
  renderer.setPixelRatio(
    Math.min(devicePixelRatio, navigator.maxTouchPoints ? 1.35 : 1.6) *
      (0.55 + 0.006 * settings.Quality),
  );
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
}
window.onresize = resize;
resize();
add(4, -38.4, true);
bake();
let cat = pet(),
  shadow = shade(0, 0, 1.6, 1.7),
  p = {},
  s,
  mode,
  prev = "home",
  keys = {},
  timer = 0,
  world = 0,
  noise = 0,
  tip = "",
  tipTime = 0,
  animation = "",
  animTime = 0,
  stepTime = 0,
  quiet = 0,
  pitch = 0.38,
  drag = false,
  focus = new T.Vector3(),
  jump = false,
  use = false,
  climbing = null;
const $ = (id) => document.getElementById(id);
function say(str) {
  tip = str;
  tipTime = 2;
}
function act(str, d) {
  animation = str;
  animTime = d;
}
function sound(key, r) {
  play(key);
  noise = Math.max(noise, r);
  hear(p, r);
}
function start(l, old) {
  let z = [0, 2.86, -6.72, -18.75, -30.8, -40][l];
  return {
    x: 0,
    y: l == 1 ? 1 : 0,
    z,
    l,
    time: old?.time || 0,
    bag: old?.bag || [],
    caught: old?.caught || 0,
    seen: old?.seen || 0,
    left: 48,
    yaw: l == 5 ? Math.PI : 0,
    open: doors.map((d, i) => i < l - 1),
    cold: old?.cold || false,
  };
}
function save(key = "save") {
  if (climbing) return;
  Object.assign(s, {
    x: p.x,
    y: p.y,
    z: p.z,
    open: doors.map((d) => !!d.a.off),
    score: score(s),
    completed: s.l - 1,
  });
  write(key, s);
}
function spawn(data) {
  s = data;
  reset(s.l);
  panel.off = !!s.cabinet;
  cupboard.rotation.y = panel.off ? -1.56 : 0;
  doors.forEach(({ a, g }, i) => {
    a.off = !!s.open[i];
    g.rotation.y = a.off ? 1.57 : 0;
  });
  if (s.l === 5 && s.returnPaws == null)
    s.returnPaws = Number(s.z >= -30) + Number(s.z >= -18) + Number(s.z >= -6);
  p = { x: s.x, y: s.y, z: s.z, v: 0, ground: true };
  if (!clear(p.x, p.z, p.y, 0.58, 0.2))
    Object.assign(p, (({ x, y, z }) => ({ x, y, z }))(start(s.l)));
  cat.root.rotation.y = s.yaw + Math.PI;
  focus.set(p.x, p.y + 0.7, p.z);
  pitch = 0.38;
  agents.forEach((a) => {
    rest(a);
    a.active = a.dog ? s.l >= 4 : s.l == 2 || s.l == 5;
    a.root.visible = a.shadow.visible = a.active;
    if (a.active && s.l == 5) {
      a.timer = a.dog ? 0.01 : 7;
      a.awake = a.dog ? 1 : 0;
    }
  });
  climbing = null;
  noise = animTime = tipTime = quiet = 0;
  fridge.rotation.y = s.cold ? 1.52 : 0;
  foods.forEach((f, i) => {
    f.g.position.set(f.x, f.y, f.z);
    f.g.scale.setScalar(1);
    f.g.visible = !s.bag.includes(i);
    f.fly = 0;
    f.bite.scale.setScalar(1);
    f.bite.position.set(0, 0, 0);
    if (f.marker) f.marker.visible = true;
  });
  if (s.l == 4) say("Hide under a sofa or open the teal cupboard.");
  if (s.l == 1 && p.z > 2) {
    act("sleep", 0.72);
    say("Midnight. Empty bowl. Unacceptable.");
    play("purr");
  }
  if (s.l == 5) say("48 seconds to sunrise. Get back to bed!");
}
function go(m, v) {
  if (
    ["settings", "help", "levels", "bag", "empty", "locked"].includes(m) &&
    !["locked", "levels"].includes(mode)
  )
    prev = mode;
  if (m == "locked") prev = "levels";
  if (m == "levels") prev = "home";
  if (m == "home") {
    play("stop");
    spawn(start(1));
    cat.root.rotation.y = 0.45;
  }
  if (m == "advance" || m == "start" || m == "resume" || m == "retry") {
    play("stop");
    let data =
      m == "advance"
        ? start(s.l + 1, s)
        : m == "resume"
          ? v
          : m == "retry"
            ? {
                ...(load("level" + s.l) || start(s.l, s)),
                time: s.time,
                caught: s.caught,
                seen: s.seen,
              }
            : start(v);
    spawn(data);
    if (m != "resume") save("level" + s.l);
    save();
    m = "play";
  }
  if (m == "fail") {
    s.caught++;
    play("alert");
    let snap = load("level" + s.l) || start(s.l, s);
    write("save", { ...snap, time: s.time, caught: s.caught, seen: s.seen });
  }
  if (m == "feast") {
    write("completed", 5);
    agents.forEach((a) => (a.root.visible = a.shadow.visible = false));
    play("win");
    write("best", Math.max(+localStorageSafe() || 0, score(s, true)));
    write("save", null);
    cat.root.rotation.y = 0.52;
    p.x = 0;
    p.z = 2.34;
    p.y = 1;
  }
  if (mode == "play" && ["pause", "bag"].includes(m)) save();
  clearTouch();
  if (
    m == "home" ||
    m == "fail" ||
    m == "feast" ||
    (m == "play" && mode == "fail")
  )
    silence();
  if (m === "next" || m === "feast") play("paw");
  mode = m;
  timer = 0;
  keys = {};
  drag = jump = use = false;
  show(m, s, prev, go, resize);
}
function localStorageSafe() {
  try {
    return localStorage.getItem("thiefbest");
  } catch {
    return 0;
  }
}
go("home");
window.onkeydown = (e) => {
  let k = e.code;
  if (e.repeat) return;
  if (k == "Escape") {
    if (mode == "play") go("pause");
    else if (mode == "pause") go("play");
    else if (["bag", "settings", "help", "levels"].includes(mode)) go(prev);
    return;
  }
  if (k == "KeyI" && mode == "bag") return go(prev);
  if (mode != "play") return;
  keys[k] = true;
  if (k == "Space") {
    e.preventDefault();
    jump = true;
  }
  if (k == "KeyE") use = true;
  if (k == "KeyI") go("bag");
  if (k == "KeyM") {
    act("talk", 1.94);
    say("Meoww :3");
    sound("meow", 12);
  }
};
window.onkeyup = (e) => (keys[e.code] = false);
window.onblur = () => {
  if (mode == "play") go("pause");
};
window.onpagehide = () => {
  if (mode == "play") save();
};

renderer.domElement.onpointerdown = (e) => {
  if (mode != "play") return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY };
  renderer.domElement.setPointerCapture(e.pointerId);
};
renderer.domElement.onlostpointercapture = (e) => {
  if (drag.id === e.pointerId) drag = false;
};
renderer.domElement.onpointermove = (e) => {
  if (!drag || drag.id !== e.pointerId || mode != "play") return;
  let f = 0.001 + settings.Mouse * 0.00009;
  s.yaw -= (e.clientX - drag.x) * f;
  pitch = clamp(pitch + (e.clientY - drag.y) * f, 0.03, 1.22);
  drag.x = e.clientX;
  drag.y = e.clientY;
};
function interaction() {
  let l = s.l,
    point = {
      x: 0,
      z:
        l == 5
          ? p.z < -30
            ? -30
            : p.z < -18
              ? -18
              : p.z < -6
                ? -6
                : 2.86
          : l == 4
            ? -40
            : 6 - 12 * l,
    };
  let task = [
      "",
      "Open the bedroom door",
      "Cross the hall quietly",
      "Steal 3 snacks",
      "Reach the lounge clock",
      "Jump onto your bed",
    ][l],
    prompt = "",
    doIt;
  if (l == 3 && s.bag.length < 3) {
    let f = foods
      .filter((f, i) => !s.bag.includes(i))
      .sort((a, b) => dist(a, p) - dist(b, p))[0];
    point = f;
  } else if (l == 3) task = "Leave through the lounge door";
  if (l < 4 && doors[l - 1].a.off) task = "Go through the open door";
  goal.userData.skip = l == 3 && s.bag.length < 3;
  goal.position.set(
    point.x,
    l == 5 && point.z == 2.86 ? 1.89 : 1.31,
    point.z + (l == 5 && point.z < 0 ? -0.45 : 0.45),
  );
  goal.rotation.y = world * 2;
  if (l === 5) {
    const crossed = Number(p.z >= -30) + Number(p.z >= -18) + Number(p.z >= -6);
    if (crossed > (s.returnPaws ?? 0)) {
      s.returnPaws = crossed;
      play("paw");
    }
  }
  let door = doors[l - 1];
  if (door && !door.a.off && dist(p, point) < 1.55 && point.z == door.z) {
    prompt = "Open door";
    doIt = () => {
      door.a.off = true;
      sound("door", 4);
      save();
    };
  }
  if (l == 3) {
    if (!s.cold && dist(p, { x: 4, z: -23.6 }) < 1.5) {
      prompt = "Open fridge";
      doIt = () => {
        s.cold = true;
        sound("fridge", 7);
        save();
      };
    }
    foods.forEach((f, i) => {
      if (s.bag.includes(i) || (i == 5 && !s.cold)) return;
      if (dist(p, f) < 1.03 && Math.abs(p.y - f.y) < 0.57 && p.ground) {
        prompt = "Steal " + f.name + "  +" + f.value;
        doIt = () => {
          s.bag.push(i);
          act("eat", 0.53);
          sound("food", 2);
          say(f.icon + " " + f.desc);
          f.fly = 0.44;
          save();
        };
      }
    });
  }
  if (!panel.off && dist(p, panel) < 1.46) {
    prompt = navigator.maxTouchPoints
      ? "Open cupboard · Sneak"
      : "Open cupboard · C to hide";
    doIt = () => {
      s.cabinet = panel.off = true;
      sound("door", 4);
      save();
    };
  }
  let a = near(p.x, p.z, 0.52).find((a) => a.climb && p.y < 0.2);
  if (a && !prompt) {
    prompt = "Climb dresser";
    doIt = () => {
      climbing = { a, x: p.x, z: p.z, t: 0 };
      sound("jump", 4);
    };
  }
  if (use && doIt && !climbing) doIt();
  use = false;
  $("action").textContent = prompt
    ? (navigator.maxTouchPoints ? "Use · " : "E · ") + prompt
    : "";
  $("task").innerHTML =
    "<small>" + l + " / 5  ·  " + names[l] + "</small><br>" + task;
  if ((l < 4 && p.z < door.z - 0.48) || (l == 4 && dist(p, point) < 1.25))
    go("next");
  else if (l == 5 && p.y >= 0.99 && p.ground && dist(p, point) < 1.5)
    go("feast");
}
function update(dt) {
  let k = (key) => +!!keys[key],
    turn = (0.6 + settings.Camera * 0.028) * dt;
  s.yaw += (k("ArrowLeft") - k("ArrowRight")) * turn;
  pitch = clamp(pitch + (k("ArrowDown") - k("ArrowUp")) * turn, 0.03, 1.22);
  let x = k("KeyD") - k("KeyA") + stick.x,
    z = k("KeyS") - k("KeyW") + stick.z,
    r = Math.hypot(x, z),
    low = k("KeyC") || k("ControlLeft"),
    run = k("ShiftLeft") || k("ShiftRight"),
    speed =
      r > 0.12 ? Math.min(1, r * 1.35) * (low ? 1.55 : run ? 5.6 : 3.25) : 0;
  let dx = ((x * Math.cos(s.yaw) + z * Math.sin(s.yaw)) * speed) / (r || 1),
    dz = ((z * Math.cos(s.yaw) - x * Math.sin(s.yaw)) * speed) / (r || 1);
  s.time += dt;
  animTime -= dt;
  tipTime -= dt;
  noise = Math.max(0, noise - dt * 8);
  if (s.l == 5 && (s.left -= dt) <= 0) return go("fail");
  if (climbing) {
    let { a, x, z } = climbing,
      t = (climbing.t += dt * 1.5);
    p.y = Math.min(1, t * 1.64) * a.h;
    p.x = T.MathUtils.lerp(x, a.x, clamp((t - 0.62) * 2.7, 0, 1));
    p.z = T.MathUtils.lerp(z, a.z, clamp((t - 0.62) * 2.7, 0, 1));
    if (t >= 1) climbing = null;
  } else {
    if (jump && p.ground && !p.hidden) sound("jump", 5);
    walk(p, dx, dz, dt, low, jump);
    if (p.landed) {
      sound("land", p.low ? 3 : 7);
      act("land", 0.14);
    }
  }
  jump = false;
  if (speed) {
    quiet = 0;
    let d = Math.atan2(dx, dz) - cat.root.rotation.y;
    cat.root.rotation.y += Math.atan2(Math.sin(d), Math.cos(d)) * dt * 14;
    if (p.ground && (stepTime -= dt) < 0) {
      stepTime = 0.96 / speed;
      sound(
        "step",
        (p.low ? 0.64 : run ? 9 : 3.1) *
          (Math.abs(p.x) < 1.6 && Math.abs(p.z + 12) < 5.4 ? 0.54 : 1),
      );
    }
  } else quiet += dt;
  for (let c of cans) {
    if (!c.down && dist(c, p) < 0.38 && p.y < 0.41) {
      c.down = true;
      sound("can", 13);
      act("talk", 0.44);
      say("CLANG! That was already like that.");
    }
    if (c.down) c.g.rotation.z = Math.min(1.48, c.g.rotation.z + dt * 7);
  }
  let danger = 0,
    status = "Quiet";
  for (let a of agents)
    if (a.active) {
      let last = a.state,
        caught = tick(a, p, world, dt, play);
      if (a.state == "chase" && last != "chase") {
        s.seen++;
        act("talk", 0.31);
        say(a.dog ? "Biscuit spotted you!" : "You’ve been spotted!");
      }
      if (caught) return go("fail");
      if (a.alert > danger || (!danger && a.state != "sleep")) {
        danger = a.alert;
        status = (a.dog ? "Dog · " : a.mother ? "Mom · " : "Dad · ") + a.state;
      }
    }
  p.speed = speed;
  interaction();
  if (mode != "play") return;
  let l = s.l;
  $("meter").innerHTML =
    "<b>☾ " +
    (l == 5
      ? Math.ceil(s.left) + "s left"
      : ["", "12", "01", "02", "04"][l] +
        ":" +
        String(Math.floor(timer / 2) % 60).padStart(2, "0") +
        " AM") +
    " &nbsp; 🍪 " +
    s.bag.length +
    "/6</b><br>" +
    (p.hidden ? "Hidden" : status) +
    ' <meter min=0 max=1 high=".6" optimum="0" value="' +
    danger +
    '"></meter><br>Noise <meter max=13 high=6 optimum=0 value="' +
    noise +
    '"></meter>';
  $("note").textContent = tipTime > 0 ? tip : "";
  $("tips").textContent =
    l == 1
      ? timer < 7
        ? "WASD  Move    ·    Drag or arrows  Look    ·    Space  Jump"
        : "Hold C to crawl under the bed   ·   E interact   ·   Esc pause"
      : l == 3
        ? "Jump onto tables and counters   ·   E steal   ·   I inventory"
        : "C sneak   ·   Shift sprint   ·   M meow   ·   Esc pause";
  if (Math.floor(s.time / 3) != Math.floor((s.time - dt) / 3) && p.ground)
    save();
}

function view(dt) {
  let end = mode == "feast" || mode == "end",
    home =
      mode == "home" ||
      (prev == "home" &&
        ["help", "settings", "levels", "empty", "locked"].includes(mode));
  let state = home
    ? "sit"
    : end
      ? mode == "end"
        ? "sleep"
        : timer < 0.87
          ? "talk"
          : "eat"
      : animTime > 0
        ? animation
        : climbing || !p.ground
          ? "jump"
          : p.low
            ? "hide"
            : quiet > 3
              ? "sit"
              : "";
  let y = p.y + (Math.abs(p.x) < 2 && p.z > 1.2 && p.y >= 1 ? 0.113 : 0);
  cat.root.position.set(p.x, y, p.z);
  cat.pose(world, dt, end || home ? 0 : p.speed || 0, state);
  shadow.position.set(p.x, y + 0.035, p.z);
  shadow.visible = p.ground;
  goal.visible = mode == "play" && !goal.userData.skip;
  if (end || home) {
    camera.position.set(1.86 + Math.sin(world * 0.45) * 0.1, 2.39, 4.54);
    camera.lookAt(-0.88, 1.83, 3.44);
    camera.fov = 51;
    if (camera.aspect < 0.8) {
      camera.position.set(1.45, 2.56, 4.49);
      camera.lookAt(0, 1.12, 2.88);
      camera.fov = Math.min(89, 47 / camera.aspect);
    }
    if (mode == "feast") {
      camera.position.set(2.32, 2.19, 2.92);
      camera.lookAt(0.176, 1.65, 2.702);
      camera.fov = camera.aspect < 0.8 ? 84 : 42;
    }
    if (mode == "end") camera.lookAt(-0.73, 1.53, 3.13);
    if (end) {
      let f = foods[s.bag[0]];
      if (f) {
        f.g.visible = mode == "feast";
        f.g.position.set(0.49, 1.13, 3.154);
        if (f.marker) f.marker.visible = false;
        const n = Math.max(0, timer - 0.86);
        if (mode == "feast" && timer >= 0.87 && timer - dt < 0.87) play("food");
        if (mode == "feast" && timer >= 2.38 && timer - dt < 2.38) play("food");
        let chew = (1 + Math.sin(world * 9)) * 0.5;
        f.bite.scale.setScalar(
          Math.max(0, 1 - 0.21 * Math.floor(n * 1.44) - 0.075 * chew),
        );
        f.bite.position.y = n > 0 ? 0.045 * (1 - chew) : 0;
        f.g.scale.setScalar(1);
      }
      if (mode == "feast" && timer > 4) {
        play("purr");
        go("end");
      }
    }
  } else {
    camera.fov = camera.aspect < 0.8 ? 78 : 62;
    focus.lerp(
      new T.Vector3(p.x, y + (p.low ? 0.36 : 0.71), p.z),
      1 - Math.exp(-18 * dt),
    );
    let vec = new T.Vector3(
      Math.sin(s.yaw) * Math.cos(pitch),
      Math.sin(pitch),
      Math.cos(s.yaw) * Math.cos(pitch),
    );
    function length(v) {
      let d = 0.055;
      for (; d < 3.85; d += 0.068)
        if (
          !clear(
            focus.x + v.x * d,
            focus.z + v.z * d,
            focus.y + v.y * d - 0.065,
            0.13,
            0.095,
          )
        )
          break;
      return d - 0.068;
    }
    let d = length(vec);
    if (d < 2.1 && !p.hidden) {
      for (let a = pitch + 0.08; a < 1.45; a += 0.08) {
        let v = new T.Vector3(
            Math.sin(s.yaw) * Math.cos(a),
            Math.sin(a),
            Math.cos(s.yaw) * Math.cos(a),
          ),
          n = length(v);
        if (n > d) {
          d = n;
          vec = v;
        }
        if (d > 2.1) break;
      }
    }
    camera.position.copy(focus).addScaledVector(vec, Math.max(0.03, d));
    camera.lookAt(focus);
    cat.root.visible = d > 0.85;
  }
  if (home || end) cat.root.visible = true;
  camera.updateProjectionMatrix();
}
function frame(dt) {
  world += dt;
  timer += dt;
  if (mode == "play") update(dt);
  doors.forEach(
    (d) =>
      (d.g.rotation.y = T.MathUtils.damp(
        d.g.rotation.y,
        d.a.off ? 1.57 : 0,
        8,
        dt,
      )),
  );
  cupboard.rotation.y = T.MathUtils.damp(
    cupboard.rotation.y,
    panel.off ? -1.56 : 0,
    7,
    dt,
  );
  fridge.rotation.y = T.MathUtils.damp(
    fridge.rotation.y,
    s.cold ? 1.52 : 0,
    7,
    dt,
  );
  cold.intensity = s.cold ? 4 : 0;
  lamps.forEach(
    (l, i) =>
      (l.intensity = T.MathUtils.damp(
        l.intensity,
        s.l == 5 ||
          (i == 1 && agents.some((a) => a.active && !a.dog && a.awake > 0.6))
          ? 23
          : 8,
        4,
        dt,
      )),
  );
  foods.forEach((f, i) => {
    if (f.fly > 0) {
      f.fly -= dt;
      f.g.position.y += dt * 1.9;
      f.g.scale.setScalar(Math.max(0, f.fly / 0.44));
      if (f.fly <= 0) f.g.visible = false;
    } else if (!s.bag.includes(i)) f.g.visible = i != 5 || s.cold;
  });
  view(dt);
}
let last = performance.now();
function loop(now) {
  let dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  while (dt > 0) {
    let h = Math.min(1 / 60, dt);
    frame(h);
    dt -= h;
  }
  lights.sort(
    (a, b) => Math.abs(p.z - a.position.z) - Math.abs(p.z - b.position.z),
  );
  lights.forEach((l, i) => (l.visible = i < 5));
  scene.getObjectByName("interior").children.forEach((mesh, i) => {
    mesh.visible = Math.abs(camera.position.z + 12 * i) < 22;
  });
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
if (import.meta.env.DEV)
  window.testGame = {
    frame,
    go,
    agents,
    foods,
    doors,
    cat,
    camera,
    get info() {
      return { p, s, mode, keys };
    },
  };
