() => {
  const g = testGame,
    log = [];
  function key(code) {
    window.dispatchEvent(new KeyboardEvent("keydown", { code }));
    window.dispatchEvent(new KeyboardEvent("keyup", { code }));
  }
  function snap() {
    let { p, s, mode } = g.info;
    log.push([
      mode,
      s.l,
      ...[p.x, p.y, p.z].map((x) => x.toFixed(1)),
      s.bag.join("/"),
      s.seen,
      g.agents.map((a) => a.state).join("/"),
    ]);
  }
  function step(n = 1) {
    for (let i = 0; i < n; i++) g.frame(1 / 60);
  }
  function move(f, target, jump = false, fast = true) {
    if (jump) key("Space");
    for (let i = 0; i < 400 && g.info.mode == "play"; i++) {
      let { p, keys, s } = g.info,
        d = target - p[f];
      if (Math.abs(d) < 0.057) break;
      let sign = d * (s.l == 5 ? -1 : 1);
      keys[
        f == "z" ? (sign > 0 ? "KeyS" : "KeyW") : sign > 0 ? "KeyD" : "KeyA"
      ] = true;
      keys.ShiftLeft = fast;
      step();
      for (let k in keys) keys[k] = false;
    }
  }
  function E() {
    key("KeyE");
    step(3);
  }
  function next() {
    snap();
    if (g.info.mode != "next") throw Error("incomplete");
    document.querySelector("button").click();
    step(2);
  }
  let z = (...a) => move("z", ...a),
    x = (...a) => move("x", ...a);
  try {
    document.querySelector("button").click();
    step(60);
    z(-5);
    E();
    z(-7);
    next();
    z(-17, false, false);
    E();
    log.push([g.doors.map((d) => d.a.off), document.body.innerText]);
    z(-19);
    next();
    z(-21);
    x(-3.8);
    E();
    snap();
    x(0);
    z(-22.2);
    z(-23.6, true, false);
    step(30);
    x(-1);
    E();
    x(0.92);
    z(-24.33);
    E();
    snap();
    key("KeyI");
    log.push(document.querySelector("section").innerText);
    key("KeyI");
    key("Escape");
    document.querySelector("section button:last-child").click();
    document.querySelectorAll("button")[1].click();
    snap();
    x(0);
    z(-26.8);
    x(-3.3);
    z(-28.4, true, false);
    step(35);
    E();
    snap();
    z(-26.7);
    x(3.36);
    z(-28.4, true, false);
    step(35);
    E();
    snap();
    z(-26.8);
    x(0);
    z(-22.2, true);
    x(4);
    z(-23.16);
    E();
    step(30);
    E();
    snap();
    z(-22.1);
    x(0);
    z(-26.7, true);
    z(-29);
    E();
    z(-31);
    next();
    z(-40);
    next();
    z(-27);
    x(-3.3);
    z(-20);
    x(0);
    z(-17.1);
    x(4);
    for (let i = 0; i < 125; i++) {
      g.info.keys.KeyC = g.info.keys.KeyW = true;
      step();
    }
    g.info.keys.KeyC = g.info.keys.KeyW = false;
    z(-9.55);
    x(0);
    z(0.47);
    z(2.9, true, false);
    step(320);
    snap();
    log.push(document.body.innerText);
  } catch (e) {
    log.push(e.message);
  }
  return log;
};
