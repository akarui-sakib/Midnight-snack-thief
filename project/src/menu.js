import { foods } from "./loot.js";
import { audio, play } from "./audio.js";
export const names = [
  "",
  "The Great Escape",
  "The Sneaky Hallway",
  "The Kitchen Heist",
  "The Dog Is Awake",
  "The Great Escape Home",
];
export function read(key, def = null) {
  try {
    return JSON.parse(localStorage.getItem("thief" + key)) ?? def;
  } catch {
    return def;
  }
}
export function write(key, v) {
  try {
    localStorage.setItem("thief" + key, JSON.stringify(v));
  } catch {}
}
export let settings = {
  Master: 65,
  Music: 65,
  Effects: 72,
  Mouse: 50,
  Camera: 50,
  Quality: 80,
};
for (let k in settings) {
  let n = read("settings")?.[k];
  if (Number.isFinite(n) && n >= 0 && n <= 100) settings[k] = n;
}
export function load(key = "save") {
  let s = read(key);
  if (
    s &&
    Number.isInteger(s.l) &&
    names[s.l] &&
    [s.x, s.y, s.z, s.time, s.caught, s.seen, s.left, s.yaw].every(
      Number.isFinite,
    ) &&
    Math.abs(s.x) < 6 &&
    s.z <= 6 &&
    s.z >= -42 &&
    s.y >= 0 &&
    s.y < 5 &&
    Array.isArray(s.bag) &&
    s.bag.every((i) => Number.isInteger(i) && foods[i]) &&
    new Set(s.bag).size == s.bag.length &&
    Array.isArray(s.open) &&
    s.open.length == 3
  )
    return s;
}
export const rules =
  "★ Finish the night.<br>★★ Bring 4 snacks with at most 2 detections.<br>★★★ Bring all 6 undetected.<br><br>100 per level and snack, plus 100 for salmon and up to 300 for speed. Each detection costs 40, each failed attempt 60.";
export function score(s, won = false) {
  return Math.max(
    0,
    100 * (s.l - 1 + Number(won)) +
      s.bag.reduce((n, i) => n + foods[i].value, 0) +
      Math.max(0, 300 - Math.floor(s.time)) -
      s.seen * 40 -
      s.caught * 60,
  );
}
export function show(mode, s, prev, go, resize) {
  const ui = document.querySelector("#ui");
  ui.onclick = (event) => {
    if (event.target.closest("summary")) play("click");
  };
  ui.className = mode;
  ui.replaceChildren();
  document.querySelector("#hud").hidden = mode != "play";
  if (mode == "play" || mode == "feast") return;
  let box = document.createElement(mode == "home" ? "main" : "section");
  ui.append(box);
  function button(title, fn, primary = false, parent = box) {
    let el = document.createElement("button");
    el.textContent = title;
    el.onclick = () => {
      audio(settings);
      play("click");
      fn();
    };
    if (primary) el.className = "primary";
    parent.append(el);
  }
  function title(t, body = "", tag = "Midnight Snack Thief") {
    box.innerHTML = "<small>" + tag + "</small><h2>" + t + "</h2>" + body;
  }
  let back = () => go(prev),
    panel = (m) => () => go(m);
  if (mode == "home") {
    box.innerHTML =
      '<small>☾ &nbsp; THE &nbsp; • &nbsp; 12:00 AM</small><h1>MIDNIGHT<br><span>SNACK THIEF</span></h1><div class="grid"></div>';
    let g = box.lastChild;
    button("▸   Play", () => go("start", 1), true, g);
    button(
      "Continue",
      () => (load() ? go("resume", load()) : go("empty")),
      false,
      g,
    );
    for (let [t, m] of [
      ["Level Select", "levels"],
      ["Settings", "settings"],
      ["How to Play", "help"],
    ])
      button(t, panel(m), false, g);
    return;
  } else if (mode == "pause") {
    title("Cat nap");
    button("Resume", panel("play"), true);
    button("Inventory", panel("bag"));
    button("Settings", panel("settings"));
    button("How to Play", panel("help"));
    button("Save & quit", panel("home"));
    return;
  } else if (mode == "levels") {
    title(
      "Choose a level",
      "Replay an unlocked chapter from its checkpoint. This replaces Continue.",
    );
    for (let i = 1; i <= 5; i++) {
      let snap = load("level" + i);
      button((snap || i == 1 ? "" : "🔒 ") + i + " · " + names[i], () =>
        snap ? go("resume", snap) : i == 1 ? go("start", 1) : go("locked"),
      );
    }
  } else if (mode == "settings") {
    title("Settings");
    for (let key in settings) {
      let el = document.createElement("label");
      el.innerHTML =
        ({
          Mouse: "Mouse sensitivity",
          Camera: "Camera speed",
          Quality: "Graphics quality",
          Effects: "Sound effects",
        }[key] || key) +
        '<input type=range min=0 max=100 value="' +
        settings[key] +
        '">';
      el.lastChild.oninput = (e) => {
        settings[key] = +e.target.value;
        write("settings", settings);
        audio(settings);
        if (key == "Quality") resize();
      };
      box.append(el);
    }
    button("Toggle fullscreen", async (e) => {
      try {
        await (document.fullscreenElement
          ? document.exitFullscreen()
          : document.documentElement.requestFullscreen());
      } catch {
        box.firstChild.textContent = "Fullscreen unavailable here";
      }
    });
  } else if (mode == "help")
    title(
      "How to play",
      "On a phone, use the left stick to move and drag the scene to look around. Run and Sneak toggle on tap. Use opens doors and takes snacks.<p>WASD moves relative to your view. Drag to look or use arrow keys. Hold Shift to sprint or C to sneak and slip under furniture. Space jumps. E opens doors, climbs marked dressers and steals food. M meows. I opens your bag. Esc pauses.</p><p>Follow the spinning paw. Gold diamonds mark food. Stay behind cover to break sight. Rugs soften steps. A meow draws attention to where you were.</p>" +
        rules,
    );
  else if (mode == "bag")
    title(
      "Snack stash",
      s.bag
        .map((i) => {
          let f = foods[i];
          return (
            "<p>" +
            f.icon +
            " <b>" +
            f.name +
            " +" +
            f.value +
            "</b><br>" +
            f.desc +
            "</p>"
          );
        })
        .join("") || "Just lint. Find food in the kitchen.",
    );
  else if (mode == "empty")
    title("No saved night", "Start with Play to make your first checkpoint.");
  else if (mode == "locked")
    title("Still locked", "Finish the previous level to unlock this one.");
  else if (mode == "next") {
    title(
      names[s.l + 1],
      [
        "",
        "The bowl was empty. The hall is full of sleeping humans.",
        "Steal three snacks. The fridge holds a double-points bonus.",
        "Reach the far end of the lounge without becoming a chew toy.",
        "The alarm is ticking. Race back through the house and jump onto your bed.",
      ][s.l],
      "✓ Level " + s.l + " complete · " + score(s, true) + " pts",
    );
    button("Continue", panel("advance"), true);
    return;
  } else if (mode == "fail") {
    title(
      s.left <= 0 ? "Sunrise!" : "Busted!",
      s.left <= 0
        ? "Breakfast beat you to it."
        : "You are technically still a good cat.",
    );
    button("Retry level", panel("retry"), true);
    button("Main menu", panel("home"));
    return;
  } else if (mode == "end") {
    let stars =
      s.bag.length == 6 && !s.seen
        ? 3
        : s.bag.length >= 4 && s.seen <= 2
          ? 2
          : 1;
    title(
      "Purrfect crime",
      '<b style="font-size:28px">' +
        "★".repeat(stars) +
        "☆".repeat(3 - stars) +
        " · " +
        score(s, true) +
        " pts</b><p>" +
        s.bag.length +
        "/6 snacks · " +
        s.seen +
        " detection" +
        (s.seen == 1 ? "" : "s") +
        "<br>" +
        Math.floor(s.time) +
        "s · " +
        s.caught +
        " retries</p><details><summary>Scoring</summary>" +
        rules +
        "</details>",
      "All five levels complete",
    );
    button("Play again", () => go("start", 1), true);
    button("Main menu", panel("home"));
    return;
  }
  button("Back", back);
}
