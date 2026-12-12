import { playMusic, setMusicMute, unlock, sfx } from "./audio.js";
import { drawFighter, drawFx, drawHud, drawWorld, drawZones } from "./draw.js";
import { createInput } from "./input.js";
import { createMatch, resetTrain, ROSTER, ORDER, tickMatch } from "./match.js";
import { load, persist } from "./save.js";
import { QUEST, mamLine } from "./story.js";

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
  match = createMatch({ ...opts, self: opts.mode === "story" ? "bull" : (opts.self || save.fighter || "bull"), mute: save.mute });
  screen = "fight";
  document.body.dataset.mode = "fight";
  document.body.dataset.layout = opts.mode === "versus" ? "2p" : "1p";
  overlay.hidden = true;
  trainBar.hidden = opts.mode !== "train";
  pad.querySelector(".p2").hidden = opts.mode !== "versus";
  if (!qa) playMusic(opts.boss || match.arena === "cave" ? "boss" : "fight", save.mute);
}

function show(name) {
  if (name === "menu") name = "home";
  screen = name;
  document.body.dataset.mode = name === "fight" ? "fight" : "menu";
  trainBar.hidden = true;
  if (name !== "fight") overlay.hidden = false;
  const gold = `${(save.seals || []).join(" · ") || "Chưa có ấn"} · ${save.wins} thắng`;
  const beat = QUEST[save.storyAt] || null;
  let html = "";
  if (name === "home") {
    html = `<div class="wood"><h1>Trại Ngưu Binh</h1></div>
      <p class="sub">${gold}</p>
      <p class="help">${mamLine(save.storyAt || 0)}</p>
      ${beat ? `<button class="go" data-go="continue">${beat.title}</button>` : `<p class="sub">Ba miền đầu đã yên. Sân đấu vẫn mở.</p>`}
      <div class="row">
        <button data-go="cast" data-next="vs">Sân đấu</button>
        <button data-go="hall">Nhà hội ngộ</button>
        <button data-go="cast" data-next="arcade">Arcade</button>
        <button data-go="cast" data-next="train">Luyện</button>
      </div>
      <button data-go="mute">${save.mute ? "Bật tiếng" : "Tắt tiếng"}</button>`;
  } else if (name === "beat") {
    const step = QUEST[save.storyAt];
    if (!step || step.kind === "fight") html = "";
    else if (step.kind === "gift") {
      html = `<p class="sub">${step.place || "Trại"}</p><h2>${step.title}</h2><p class="help">${step.text}</p><button class="go" data-go="beat-next">Nhận</button>`;
    } else {
      html = `<p class="sub">${step.place}</p><h2>${step.title}</h2>${step.lines.map(([who, text]) => `<p class="line"><b>${who}.</b> ${text}</p>`).join("")}<button class="go" data-go="beat-next">Tiếp</button>`;
    }
  } else if (name === "hall") {
    const ids = ["bull", ...(save.party || [])];
    html = `<h2>Nhà hội ngộ</h2><div class="cast">${ids.map((id) => {
      const c = ROSTER[id];
      return `<button disabled><b>${c.name}</b><small>${c.bio || c.blurb}</small></button>`;
    }).join("")}</div><button data-go="menu">Về trại</button>`;
  } else if (name === "cast") {
    html = `<h2>Chọn võ sĩ</h2><div class="cast">${playable().map((id) => {
      const c = ROSTER[id];
      return `<button data-self="${id}"><b>${c.name}</b><small>${c.blurb}</small></button>`;
    }).join("")}</div><button data-go="menu">Về trại</button>`;
  } else if (name === "vs") {
    html = `<h2>${ROSTER[save.fighter || "bull"].name} đấu với</h2>
      <div class="cast">${playable().map((id) => `<button data-who="${id}"><b>${ROSTER[id].name}</b><small>${ROSTER[id].blurb}</small></button>`).join("")}</div>
      <div class="row">
        <button data-level="easy">Dễ</button>
        <button data-level="medium">Vừa</button>
        <button data-level="hard">Khó</button>
      </div>
      <p class="sub" id="pick">Đối thủ: ${ROSTER[pickWho].name} · ${levelName(pickLevel)}</p>
      <button class="go" data-go="start-vs">Chiến</button>
      <button data-go="menu">Về trại</button>`;
  } else if (name === "versus") {
    html = `<h2>Người 2 chọn</h2>
      <div class="cast">${ORDER.map((id) => `<button data-who="${id}" data-go="start-versus"><b>${ROSTER[id].name}</b><small>${ROSTER[id].blurb}</small></button>`).join("")}</div>
      <button data-go="menu">Về sân</button>`;
  } else if (name === "result") {
    const win = match.over === "p1" || (match.mode === "versus" && match.over !== "tie");
    html = resultHtml(win);
  } else if (name === "help") {
    html = `<h2>Cách đấu</h2>
      <p class="help">Đánh thường có thể nối thêm một Đánh, rồi Mạnh. Mạnh nối chiêu của võ sĩ. Chiêu nối Nộ. Ngồi đỡ đòn thấp. Đứng đỡ đòn nhảy. Vừa đỡ xong bấm Đánh để phản đòn.</p>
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
  if (m.mode === "story" && m.over === "p1") extra = `<button class="go" data-go="continue">Tiếp tục hành trình</button>`;
  if (m.mode === "arcade" && m.over === "p1" && m.round < 5) extra = `<button class="go" data-go="next">Trận sau</button>`;
  if (m.mode === "arcade" && m.over === "p1" && m.round >= 5) extra = `<p class="sub">Hết arcade.</p>`;
  if (m.mode === "survival" && m.over === "p1") extra = `<button class="go" data-go="next">Sóng tiếp · ${m.streak + 1}</button>`;
  return `<h2>${title}</h2>
    <p class="sub">${m.p1.def.name} ${Math.ceil(m.p1.hp)} · ${m.p2.def.name} ${Math.ceil(m.p2.hp)}</p>
    <p class="sub">Combo cao nhất trận này: ${m.bestCombo}</p>
    ${extra}
    ${m.mode === "story" && m.over === "p1" ? "" : `<button class="go" data-go="retry">Đấu lại</button>`}
    <button data-go="menu">Về trại</button>`;
}

function playable() {
  const party = new Set(["bull", ...(save.party || [])]);
  return ORDER.filter((id) => !ROSTER[id].story || party.has(id));
}

let pending = "vs";

overlay.addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  unlock();
  if (!qa && screen !== "fight") playMusic("menu", save.mute);
  if (b.dataset.who) {
    pickWho = b.dataset.who;
    const label = document.getElementById("pick");
    if (label) label.textContent = `Đối thủ: ${ROSTER[pickWho].name} · ${levelName(pickLevel)}`;
  }
  if (b.dataset.level) {
    pickLevel = b.dataset.level;
    const label = document.getElementById("pick");
    if (label) label.textContent = `Đối thủ: ${ROSTER[pickWho].name} · ${levelName(pickLevel)}`;
  }
  if (b.dataset.self) {
    save.fighter = b.dataset.self;
    persist(save);
    const next = pending;
    if (next === "vs") show("vs");
    else if (next === "versus") show("versus");
    else begin({ mode: next, who: pickWho, level: pickLevel, round: 0, streak: 0 });
    return;
  }
  const go = b.dataset.go;
  if (go === "continue") openBeat();
  else if (go === "beat-next") {
    const step = QUEST[save.storyAt];
    if (step && step.kind === "gift") {
      save.party = [...new Set([...(save.party || []), step.who])];
      save.seals = [...new Set([...(save.seals || []), step.seal])];
    }
    save.storyAt = (save.storyAt || 0) + 1;
    persist(save);
    openBeat();
  } else if (go === "hall") show("hall");
  else if (go === "menu") show("home");
  else if (go === "cast") {
    pending = b.dataset.next || "vs";
    show("cast");
  } else if (go === "start-vs") begin({ mode: "vs", who: pickWho, level: pickLevel });
  else if (go === "start-versus") begin({ mode: "versus", who: pickWho });
  else if (go === "mute") {
    save.mute = !save.mute;
    persist(save);
    setMusicMute(save.mute);
    show("menu");
  } else if (go === "retry" && match) begin(retryOpts());
  else if (go === "next" && match) {
    if (match.mode === "arcade") begin({ mode: "arcade", round: match.round + 1, level: match.level });
    if (match.mode === "survival") begin({ mode: "survival", streak: match.streak + 1 });
  }
});

function openBeat() {
  const step = QUEST[save.storyAt];
  if (!step) {
    show("home");
    return;
  }
  if (step.kind === "fight") {
    begin({ mode: "story", who: step.foe, level: step.level, arena: step.arena, seconds: step.seconds, hint: step.hint, boss: step.boss });
  } else show("beat");
}

function retryOpts() {
  if (match.mode === "story") {
    const step = QUEST[save.storyAt] || {};
    return { mode: "story", who: step.foe, level: step.level, arena: step.arena, seconds: step.seconds, hint: step.hint, boss: step.boss };
  }
  return { mode: match.mode, who: pickWho, level: match.level, round: match.round, streak: match.streak, self: save.fighter || "bull" };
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
    if (match.mode === "arcade" && match.round >= 5) save.arcade += 1;
    if (match.mode === "survival") save.bestSurvival = Math.max(save.bestSurvival, match.streak + 1);
  } else if (match.over === "p2") save.losses += 1;
  if (match.mode === "story" && match.over === "p1") save.storyAt = (save.storyAt || 0) + 1;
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
  const sh = match ? match.shake || 0 : 0;
  ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
  drawWorld(ctx, stage, match ? match.arena : "forest", time);
  if (match) {
    drawZones(ctx, match, stage);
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
else show("home");
requestAnimationFrame(frame);
