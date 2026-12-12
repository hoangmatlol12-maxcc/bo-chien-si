const P1 = {
  KeyA: "left", KeyD: "right", KeyW: "up", KeyS: "down",
  KeyJ: "light", KeyK: "heavy", KeyL: "dodge", KeyU: "special", KeyI: "super", ShiftLeft: "block",
};
const P2 = {
  ArrowLeft: "left", ArrowRight: "right", ArrowUp: "up", ArrowDown: "down",
  Digit1: "light", Digit2: "heavy", Digit3: "dodge", Digit4: "special", Digit5: "super", Digit0: "block",
};
const PRESSES = ["light", "heavy", "dodge", "special", "super", "up"];

function empty() {
  return { left: false, right: false, up: false, down: false, light: false, heavy: false, dodge: false, block: false, special: false, super: false };
}

export function createInput() {
  const key = [empty(), empty()];
  const touch = [empty(), empty()];
  const queue = [empty(), empty()];
  const prev = [empty(), empty()];
  const codes = new Set();

  function applyCode(down) {
    key[0] = empty();
    key[1] = empty();
    for (const code of codes) {
      if (P1[code]) key[0][P1[code]] = true;
      if (P2[code]) key[1][P2[code]] = true;
    }
    if (!down) return;
  }

  addEventListener("keydown", (e) => {
    codes.add(e.code);
    applyCode(true);
    if (P1[e.code] || P2[e.code]) e.preventDefault();
  });
  addEventListener("keyup", (e) => {
    codes.delete(e.code);
    applyCode(false);
  });
  addEventListener("blur", () => {
    codes.clear();
    key[0] = empty();
    key[1] = empty();
    touch[0] = empty();
    touch[1] = empty();
  });

  function bind(root) {
    root.querySelectorAll("button[data-act]").forEach((btn) => {
      const act = btn.dataset.act;
      const player = Number(btn.dataset.p || 0);
      const press = btn.dataset.kind === "press";
      const set = (on) => {
        touch[player][act] = on;
        if (on && press) queue[player][act] = true;
      };
      btn.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        btn.setPointerCapture(e.pointerId);
        set(true);
      });
      const off = (e) => {
        if (btn.hasPointerCapture?.(e.pointerId)) btn.releasePointerCapture(e.pointerId);
        set(false);
      };
      btn.addEventListener("pointerup", off);
      btn.addEventListener("pointercancel", off);
    });
  }

  function sample() {
    const out = [];
    for (let p = 0; p < 2; p++) {
      const held = empty();
      const edge = empty();
      for (const k of Object.keys(held)) {
        held[k] = key[p][k] || touch[p][k];
        if (PRESSES.includes(k)) edge[k] = (!prev[p][k] && held[k]) || queue[p][k];
      }
      queue[p] = empty();
      prev[p] = { ...held };
      out.push({ held, edge });
    }
    return out;
  }

  return {
    bind,
    sample,
    setKeys(list) {
      codes.clear();
      for (const c of list) codes.add(c);
      applyCode(true);
    },
  };
}
