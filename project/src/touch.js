import {play} from "./audio.js";
import titleFont from "./assets/fredoka.woff2?inline";
import uiFont from "./assets/quicksand.woff2?inline";
for (const [name, file] of [
  ["Fredoka", titleFont],
  ["Quicksand", uiFont],
]) {
  let font = new FontFace(name, "url(" + file + ")", { weight: "700" });
  document.fonts.add(font);
  font.load();
}
export const stick = { x: 0, z: 0 };
const root = document.createElement("div");
root.id = "touch";
root.innerHTML =
  '<div id="pad"><div></div></div><div id="tools"></div><div id="moves"></div>';
document.body.append(root);
if (navigator.maxTouchPoints || matchMedia("(pointer: coarse)").matches)
  document.body.classList.add("mobile");
let pad = root.firstChild,
  owner;
export function clearTouch() {
  owner = null;
  stick.x = stick.z = 0;
  pad.firstChild.style.transform = "";
  root.querySelectorAll(".on").forEach((o) => o.classList.remove("on"));
}
function move(e) {
  if (e.pointerId !== owner) return;
  let a = pad.getBoundingClientRect(),
    dx = e.clientX - a.left - a.width / 2,
    dz = e.clientY - a.top - a.height / 2;
  let n = Math.max(a.width * 0.32, Math.hypot(dx, dz));
  stick.x = dx / n;
  stick.z = dz / n;
  pad.firstChild.style.transform =
    "translate(" +
    stick.x * a.width * 0.32 +
    "px," +
    stick.z * a.width * 0.32 +
    "px)";
}
pad.onpointerdown = (e) => {
  owner = e.pointerId;
  pad.setPointerCapture(owner);
  move(e);
};
pad.onpointermove = move;
pad.onlostpointercapture = (e) => {
  if (e.pointerId === owner) clearPad();
};
function clearPad() {
  owner = null;
  stick.x = stick.z = 0;
  pad.firstChild.style.transform = "";
}
for (let [label, code] of [
  ["Bag", "KeyI"],
  ["Ⅱ", "Escape"],
  ["Meow", "KeyM"],
  ["Sneak", "KeyC"],
  ["Run", "ShiftLeft"],
  ["Jump", "Space"],
  ["Use", "KeyE"],
]) {
  let el = document.createElement("button");
  el.textContent = label;
  el.id = code;
  root
    .querySelector(["Escape", "KeyI"].includes(code) ? "#tools" : "#moves")
    .append(el);
  function send(on) {
    window.dispatchEvent(new KeyboardEvent(on ? "keydown" : "keyup", { code }));
    el.classList.toggle("on", on);
  }
  el.onpointerdown = (e) => {
    e.preventDefault();
    if(code==="Escape"||code==="KeyI")play("click");
    if (code == "ShiftLeft" || code == "KeyC") {
      const other = document.getElementById(
        code == "KeyC" ? "ShiftLeft" : "KeyC",
      );
      if (other.classList.contains("on")) {
        other.classList.remove("on");
        window.dispatchEvent(new KeyboardEvent("keyup", { code: other.id }));
      }
      send(!el.classList.contains("on"));
      return;
    }
    send(true);
    send(false);
  };
}
