import click from "./assets/typewriter.mp3?inline";
import paw from "./assets/steam-achievement.mp3?inline";
import meow from "./assets/meow.mp3?inline";
import door from "./assets/door.mp3?inline";
import food from "./assets/food.mp3?inline";
import bark from "./assets/bark.mp3?inline";
import mom from "./assets/mom.mp3?inline";
import dad from "./assets/dad.mp3?inline";
import song from "./win.mp3?inline";
let ctx,
  fx,
  music = new Audio(song),
  settings;
export function audio(s) {
  settings = s;
  if (!ctx) {
    ctx = new AudioContext();
    fx = ctx.createGain();
    fx.connect(ctx.destination);
    let buf = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
    let data = buf.getChannelData(0),
      v = 0;
    for (let i = 0; i < data.length; i++)
      data[i] = v = 0.96 * v + 0.002 * (Math.random() - 0.5);
    let src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;
    src.connect(fx);
    src.start();
  }
  ctx.resume();
  fx.gain.value = (s.Master * s.Effects) / 10000;
  music.volume = (s.Master * s.Music) / 10000;
}
const sounds = {
  step: [135, 44, 0.07],
  jump: [270, 530, 0.12],
  land: [105, 31, 0.18],
  snore: [81, 47, 1.2],
  purr: [39, 31, 1.6],
  meow: [495, 335, 0.61],
  bark: [175, 62, 0.24],
  alert: [215, 820, 0.28],
  door: [174, 111, 0.44],
  fridge: [100, 50, 0.7],
  food: [590, 1230, 0.24],
  can: [1300, 280, 0.32],
};
export function play(key) {
  if (!ctx) return;
  if (clips[key]) return sample(key);
  if (key == "win") {
    music.currentTime = 0;
    music.play().catch(() => {});
    return;
  }
  if (key == "stop") {
    music.pause();
    return;
  }
  let [f, end, d] = sounds[key],
    o = ctx.createOscillator(),
    g = ctx.createGain(),
    t = ctx.currentTime;
  o.type = ["snore", "bark", "can", "purr"].includes(key)
    ? "sawtooth"
    : "triangle";
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(
    f * (key == "meow" ? 1.56 : 1.09),
    t + d * 0.27,
  );
  o.frequency.exponentialRampToValueAtTime(end, t + d);
  g.gain.setValueAtTime(0.001, t);
  g.gain.linearRampToValueAtTime(key == "snore" ? 0.035 : 0.14, t + 0.016);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(fx);
  o.start();
  o.stop(t + d);
}

const clips = { click, paw, meow, door, food, bark, mom, dad },
  buffers = {},
  active = new Map();
let conversation = 0;
function sample(key, done) {
  // UI cues survive scene changes and never enter the stealth system.
  const cue = key === "click" || key === "paw";
  const request = {};
  active.get(key)?.source?.stop();
  if (!cue) active.set(key, request);
  buffers[key] ??= fetch(clips[key])
    .then((r) => r.arrayBuffer())
    .then((b) => ctx.decodeAudioData(b));
  buffers[key]
    .then((buffer) => {
      if (!cue && active.get(key) !== request) return;
      let source = ctx.createBufferSource(),
        level = ctx.createGain();
      request.source = source;
      level.gain.value =
        key === "click"
          ? 0.55
          : key === "paw"
            ? 0.78
            : key == "bark"
              ? 0.62
              : 1;
      source.buffer = buffer;
      source.connect(level);
      level.connect(fx);
      source.onended = () => {
        if (active.get(key) === request) {
          active.delete(key);
          done?.();
        }
      };
      source.start();
    })
    .catch(() => {
      active.delete(key);
      done?.();
    });
}
export function family() {
  if (!ctx || active.has("mom") || active.has("dad")) return;
  const n = ++conversation;
  sample("mom", () => {
    if (n == conversation) sample("dad");
  });
}
export function speaking(key) {
  return !!active.get(key)?.source;
}
export function silence() {
  conversation++;
  for (const a of active.values()) a.source?.stop();
  active.clear();
}
