import { unlock, sfx } from "./audio.js";
import { drawFighter, drawFx, drawHud, drawWorld } from "./draw.js";
import { createInput } from "./input.js";
import { createMatch, resetTrain, ROSTER, tickMatch } from "./match.js";
import { load, persist } from "./save.js";

const canvas = document.getElementById("c");
const ctx = canvas.getContext("2d");
const overlay = document.getElementById("overlay");
const pad = document.getElementById("pad");
const trainBar = document.getElementById("train");
const input = createInput();
input.bind(pad);

let save = load();
let match = null;
let screen = "menu";
let view = { w: 960, h: 540 };
let time = 0;
const qa = new URLSearchParams(location.search).get("qa");

function resize() {
  view.w = window.innerWidth;
  view.h = window.innerHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(view.w * dpr);
  canvas.height = Math.round(view.h * dpr);
}

function begin(opts) {
  unlock();
  match = createMatch({ ...opts, mute: save.mute });
  screen = "fight";
  document.body.dataset.mode = "fight";
  document.body.dataset.layout = opts.mode === "versus" ? "2p" : "1p";
  overlay.hidden = true;
  trainBar.hidden = opts.mode !== "train";
  pad.querySelector(".p2").hidden = opts.mode !== "versus";
}

function show(name) {
  screen = name;
  document.body.dataset.mode = name === "fight" ? "fight" : "menu";
  trainBar.hidden = true;
  if (name !== "fight") overlay.hidden = false;
  const gold = `${save.wins} thắng · ${save.losses} thua · chuỗi ${save.bestSurvival}`;
  let html = "";
  if (name === "menu") {
    html = `<div class="wood"><h1>Bò Chiến Sĩ</h1></div>
      <p class="sub">Đấu trường ngang · ${gold}</p>
      <div class="row">
        <button data-go="vs">Đấu với AI</button>
        <button data-go="arcade">Arcade</button>
        <button data-go="survival">Sinh tồn</button>
        <button data-go="boss">Đấu Boss</button>
        <button data-go="train">Luyện combo</button>
        <button data-go="versus">Đấu 2 người</button>
      </div>
      <p class="help">Một máy hai người: bên trái là người 1, bên phải là người 2. Bàn phím người 2 dùng phím mũi tên và phím 1–5.</p>
      <button data-go="mute">${save.mute ? "Bật tiếng" : "Tắt tiếng"}</button>`;
  } else if (name === "vs") {
    html = `<h2>Chọn đối thủ</h2>
      <div class="row">
        <button data-who="slime">Slime</button>
        <button data-who="wolf">Sói</button>
        <button data-who="boss">Nấm Chúa</button>
      </div>
      <h2>Độ khó</h2>
      <div class="row">
        <button data-level="easy">Dễ</button>
        <button data-level="medium">Vừa</button>
        <button data-level="hard">Khó</button>
      </div>
      <p class="sub" id="pick">Đang chọn: Slime · Vừa</p>
      <button class="go" data-go="start-vs">Chiến</button>
      <button data-go="menu">Về sân</button>`;
  } else if (name === "result") {
    const win = match.over === "p1" || (match.mode === "versus" && match.over !== "tie");
    html = resultHtml(win);
  } else if (name === "help") {
    html = `<h2>Cách đấu</h2>
      <p class="help">Trái phải để tiến lùi. Nhảy, ngồi, đỡ, né. Đánh thường nối sang đòn mạnh, đòn mạnh nối sang Húc, Húc nối sang Nộ khi thanh dưới đầy.</p>
      <p class="help">Ngồi đỡ đòn thấp. Đứng đỡ đòn nhảy. Vừa đỡ xong bấm Đánh để phản đòn.</p>
      <button data-go="menu">Về sân</button>`;
  }
  overlay.innerHTML = `<div class="panel">${html}</div>`;
}

let pickWho = "slime";
let pickLevel = "medium";

function resultHtml() {
  const m = match;
  const title = m.banner;
  let extra = "";
  if (m.mode === "arcade" && m.over === "p1" && m.round < 2) extra = `<button class="go" data-go="next">Trận sau</button>`;
  if (m.mode === "arcade" && m.over === "p1" && m.round >= 2) extra = `<p class="sub">Hết arcade.</p>`;
  if (m.mode === "survival" && m.over === "p1") extra = `<button class="go" data-go="next">Sóng tiếp · ${m.streak + 1}</button>`;
  return `<h2>${title}</h2>
    <p class="sub">${m.p1.def.name} ${Math.ceil(m.p1.hp)} · ${m.p2.def.name} ${Math.ceil(m.p2.hp)}</p>
    <p class="sub">Combo cao nhất trận này: ${m.bestCombo}</p>
    ${extra}
    <button class="go" data-go="retry">Đấu lại</button>
    <button data-go="menu">Về sân</button>`;
}

overlay.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  unlock();
  if (b.dataset.who) {
    pickWho = b.dataset.who;
    const label = document.getElementById("pick");
    if (label) label.textContent = `Đang chọn: ${ROSTER[pickWho].name} · ${levelName(pickLevel)}`;
  }
  if (b.dataset.level) {
    pickLevel = b.dataset.level;
    const label = document.getElementById("pick");
    if (label) label.textContent = `Đang chọn: ${ROSTER[pickWho].name} · ${levelName(pickLevel)}`;
  }
  const go = b.dataset.go;
  if (go === "menu") show("menu");
  else if (go === "vs") show("vs");
  else if (go === "start-vs") begin({ mode: "vs", who: pickWho, level: pickLevel });
  else if (go === "arcade") begin({ mode: "arcade", round: 0 });
  else if (go === "survival") begin({ mode: "survival", streak: 0 });
  else if (go === "boss") begin({ mode: "boss" });
  else if (go === "train") begin({ mode: "train" });
  else if (go === "versus") begin({ mode: "versus" });
  else if (go === "mute") {
    save.mute = !save.mute;
    persist(save);
    show("menu");
  } else if (go === "retry" && match) {
    begin(retryOpts());
  } else if (go === "next" && match) {
    if (match.mode === "arcade") begin({ mode: "arcade", round: match.round + 1 });
    if (match.mode === "survival") begin({ mode: "survival", streak: match.streak + 1 });
  }
});

function retryOpts() {
  return { mode: match.mode, who: pickWho, level: match.level, round: match.round, streak: match.streak };
}

function levelName(id) {
  return id === "easy" ? "Dễ" : id === "hard" ? "Khó" : "Vừa";
}

document.getElementById("pause").addEventListener("click", () => {
  if (!match || screen !== "fight") return;
  match.pause = !match.pause;
  match.banner = match.pause ? "Tạm dừng" : "";
});

trainBar.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || !match) return;
  if (b.dataset.dummy === "reset") resetTrain(match);
  else match.dummy = b.dataset.dummy;
});

function record() {
  if (!match || match.recorded) return;
  match.recorded = true;
  if (match.mode === "versus" || match.mode === "train") return;
  if (match.over === "p1") {
    save.wins += 1;
    if (match.mode === "arcade" && match.round >= 2) save.arcade += 1;
    if (match.mode === "survival") save.bestSurvival = Math.max(save.bestSurvival, match.streak + 1);
  } else if (match.over === "p2") save.losses += 1;
  save.bestCombo = Math.max(save.bestCombo, match.bestCombo);
  persist(save);
}

let acc = 0;
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  acc += dt;
  time += 1;
  while (acc >= 1 / 60) {
    acc -= 1 / 60;
    if (match && screen === "fight") {
      tickMatchSafe();
      if (match.over && !match.recorded) {
        record();
        screen = "result";
        document.body.dataset.mode = "menu";
        show("result");
      }
    }
  }
  paint();
  requestAnimationFrame(frame);
}

function tickMatchSafe() {
  const inputs = input.sample();
  tickMatch(match, inputs, view);
  const ult = document.getElementById("b-super");
  if (ult) ult.classList.toggle("hot", match.p1.super >= 100);
}

function paint() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, view.w, view.h);
  const stage = match ? match.stage : { u: view.h / 540, w: view.w / (view.h / 540), h: 540, ground: 300, left: 90, right: view.w / (view.h / 540) - 90 };
  ctx.scale(stage.u, stage.u);
  drawWorld(ctx, stage, match ? match.arena : "forest", time);
  if (match) {
    drawFighter(ctx, match.p2, stage, time);
    drawFighter(ctx, match.p1, stage, time);
    drawFx(ctx, match.fx);
    drawHud(ctx, match, stage);
  }
}

window.__controlsTest = {
  getX: () => (match ? match.p1.x : 0),
  getSpeed: () => (match ? match.p1.vx : 0),
  getYaw: () => (match ? match.p1.facing : 1),
  setKeys: (codes) => input.setKeys(codes),
  getHp: () => (match ? [match.p1.hp, match.p2.hp] : [0, 0]),
  setPos: (a, b) => {
    if (!match) return;
    match.p1.x = a;
    match.p2.x = b;
    match.intro = 0;
    match.banner = "";
  },
  holdP2: (held) => {
    if (!match) return;
    match.script = held;
    match.intro = 0;
  },
};

resize();
addEventListener("resize", resize);
if (qa === "fight") begin({ mode: "vs", who: "slime", level: "easy" });
else if (qa === "train") begin({ mode: "train" });
else show("menu");
requestAnimationFrame(frame);
