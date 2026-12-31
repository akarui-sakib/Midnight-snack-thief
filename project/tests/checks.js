() => {
  let g = testGame,
    out = [],
    step = (n) => {
      for (let i = 0; i < n; i++) g.frame(1 / 60);
    },
    key = (code) =>
      window.dispatchEvent(new KeyboardEvent("keydown", { code })),
    click = (t) =>
      Array.from(document.querySelectorAll("button"))
        .find((b) => b.innerText.includes(t))
        .click();
  click("Main menu");
  click("Settings");
  let r = document.querySelector("input");
  r.value = 25;
  r.dispatchEvent(new Event("input"));
  click("Back");
  click("Settings");
  out.push(document.querySelector("input").value);
  click("Back");
  click("Level Select");
  click("Dog Is Awake");
  step(3);
  let { p, s, keys } = g.info;
  keys.KeyA = true;
  step(86);
  keys.KeyA = false;
  keys.KeyW = true;
  step(24);
  keys.KeyW = false;
  key("KeyE");
  step(36);
  keys.KeyC = keys.KeyW = true;
  step(57);
  out.push({ cabinet: s.cabinet, hidden: p.hidden, x: p.x, z: p.z });
  g.go("retry");
  step(2);
  key("KeyM");
  step(3);
  out.push(g.agents[2].state);
  step(480);
  out.push(g.info.mode, g.agents[2].state);
  g.go("resume", JSON.parse(localStorage.thieflevel5));
  g.info.s.left = 0.1;
  step(10);
  out.push(g.info.mode, g.info.s.left);
  click("Retry");
  out.push(g.info.mode, g.info.s.left);
  g.go("start", 1);
  step(5);
  let a = g.camera.position.clone();
  key("ArrowRight");
  step(50);
  out.push("camera movement", a.distanceTo(g.camera.position));
  g.info.keys.ArrowRight = false;
  g.go("home");
  localStorage.thiefsave = "bad data";
  click("Continue");
  out.push(g.info.mode);
  return out;
};
