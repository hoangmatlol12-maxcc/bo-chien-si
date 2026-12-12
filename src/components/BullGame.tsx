import { useEffect, useRef, useState, type ReactNode } from "react";
import { drawActor, drawForest } from "@/game/bull/art";
import { setMuted, sfx, unlockAudio } from "@/game/bull/audio";
import { loadSave, petDamage, playerAtk, playerMaxHp, writeSave, xpNeed } from "@/game/bull/save";
import { createWorld, energyOf, playerOf, shakeOffset, step, VIEW_W } from "@/game/bull/sim";
import type { Ent, Save, World } from "@/game/bull/types";

declare global {
  interface Window {
    __controlsTest?: {
      getX: () => number;
      getSpeed: () => number;
      getYaw: () => number;
      setKeys: (codes: string[]) => void;
    };
  }
}

type Screen = "home" | "pet" | "gear" | "quests" | "shop" | "battle";

const QUESTS = [
  { id: "kills", name: "Tiêu diệt 8 quái", goal: 8, reward: 40, key: "kills" as const },
  { id: "skills", name: "Dùng kỹ năng 3 lần", goal: 3, reward: 30, key: "skills" as const },
  { id: "rides", name: "Cưỡi bò 2 lần", goal: 2, reward: 30, key: "rides" as const },
  { id: "boss", name: "Hạ Nấm Chúa", goal: 1, reward: 80, key: "boss" as const },
  { id: "gold", name: "Kiếm 50 vàng", goal: 50, reward: 25, key: "gold" as const },
];

const PETS = [
  { name: "Bò Nâu", note: "Cân bằng, đi theo và húc.", open: true },
  { name: "Bò Lửa", note: "Sát thương cao, sắp mở ở Hang Đá.", open: false },
  { name: "Bò Băng", note: "Làm chậm quái, sắp mở ở Núi Băng.", open: false },
  { name: "Bò Sấm", note: "Tốc độ rất cao.", open: false },
  { name: "Bò Đá", note: "Phòng thủ dày.", open: false },
  { name: "Bò Huyền Thoại", note: "Hiếm, kỹ năng riêng.", open: false },
];

const ZONES = ["Rừng Xanh", "Hang Động Đá", "Sa Mạc Hoang", "Núi Băng", "Rừng Bóng Đêm", "Vùng Đất Huyền Thoại"];

function dummy(partial: Partial<Ent> & Pick<Ent, "kind" | "x" | "facing">): Ent {
  return {
    id: 0,
    y: 430,
    vx: 0,
    hp: 10,
    maxHp: 10,
    atk: 1,
    r: 16,
    pose: "idle",
    st: 0,
    iframes: 0,
    flash: 0,
    cd: 0,
    skillCd: 0,
    energy: 0,
    combo: 0,
    hit: [],
    elite: false,
    alive: true,
    ...partial,
  };
}

export function BullGame() {
  const [save, setSave] = useState<Save>(() => loadSave());
  const [screen, setScreen] = useState<Screen>("home");
  const [note, setNote] = useState("");
  const [result, setResult] = useState<{ title: string; body: string } | null>(null);
  const saveRef = useRef(save);
  saveRef.current = save;

  function commit(next: Save, message = "") {
    writeSave(next);
    setSave(next);
    setMuted(next.mute);
    if (message) setNote(message);
  }

  useEffect(() => {
    setMuted(save.mute);
  }, [save.mute]);

  return (
    <div className="min-h-dvh bg-[#143024] text-[#fff4dc]" style={{ fontFamily: '"Be Vietnam Pro", sans-serif' }}>
      {screen === "battle" ? (
        <Battle
          save={save}
          onExit={(world) => {
            const next = applyRun(saveRef.current, world);
            commit(next.save);
            setResult({ title: world.over === "win" ? "Rừng Xanh đã yên" : "Ngất giữa rừng", body: next.body });
            setScreen("home");
          }}
        />
      ) : (
        <Hub
          save={save}
          screen={screen}
          note={note}
          result={result}
          onScreen={setScreen}
          onCommit={commit}
          onStart={() => {
            unlockAudio();
            setResult(null);
            setScreen("battle");
          }}
          onClearResult={() => setResult(null)}
        />
      )}
    </div>
  );
}

function applyRun(save: Save, world: World) {
  const victory = world.over === "win";
  const gold = victory ? world.gold : Math.floor(world.gold * 0.5);
  const next = { ...save, q: { ...save.q, claimed: [...save.q.claimed] }, achievements: [...save.achievements] };
  next.gold += gold;
  next.xp += world.xp;
  next.potions = world.potions;
  next.totalKills += world.kills;
  if (victory) next.bosses += 1;
  next.q.kills += world.kills;
  next.q.skills += world.skills;
  next.q.rides += world.rides;
  next.q.gold += gold;
  if (world.bossDown) next.q.boss += 1;
  let ups = 0;
  while (next.xp >= xpNeed(next.level)) {
    next.xp -= xpNeed(next.level);
    next.level += 1;
    ups += 1;
  }
  const unlock = (id: string) => {
    if (!next.achievements.includes(id)) next.achievements.push(id);
  };
  if (next.totalKills >= 1) unlock("first");
  if (next.totalKills >= 30) unlock("hunt30");
  if (next.bosses >= 1) unlock("boss");
  if (next.level >= 3) unlock("lv3");
  if (next.petRank >= 2) unlock("pet");
  const body = `${victory ? "Nhận đủ" : "Giữ một nửa"} ${gold} vàng, ${world.xp} kinh nghiệm.${ups ? ` Lên cấp ${next.level}! Máu và sức đánh tăng.` : ""}`;
  return { save: next, body };
}

function Hub({
  save,
  screen,
  note,
  result,
  onScreen,
  onCommit,
  onStart,
  onClearResult,
}: {
  save: Save;
  screen: Screen;
  note: string;
  result: { title: string; body: string } | null;
  onScreen: (screen: Screen) => void;
  onCommit: (save: Save, message?: string) => void;
  onStart: () => void;
  onClearResult: () => void;
}) {
  const preview = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = preview.current;
    if (!canvas || screen !== "home") return;
    let id = 0;
    const loop = (now: number) => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.setTransform(canvas.width / 480, 0, 0, canvas.height / 270, 0, 0);
      drawForest(ctx, 80, now / 1000);
      drawActor(ctx, dummy({ kind: "bull", x: 250, facing: 1, pose: "idle" }), now / 1000, false, save.petRank);
      drawActor(ctx, dummy({ kind: "player", x: 320, facing: 1, pose: Math.sin(now / 400) > 0 ? "idle" : "idle" }), now / 1000, false, 0);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, [screen, save.petRank]);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-lg flex-col gap-3 px-4 py-4">
      <header className="flex items-end justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#f4c542]">Bull Warrior</p>
          <h1 className="text-3xl font-bold leading-none">Bò Chiến Sĩ</h1>
        </div>
        <div className="text-right text-sm">
          <p>Cấp {save.level}</p>
          <p className="text-[#f4c542]">{save.gold} vàng</p>
        </div>
      </header>
      {screen === "home" ? (
        <>
          <canvas ref={preview} width={480} height={270} className="w-full rounded-3xl border-2 border-[#f4c542]/70" />
          <p className="text-sm text-[#d7eccf]">
            {save.petName} đang chờ. Máu {playerMaxHp(save)} · Đòn {playerAtk(save)} · Bò {petDamage(save)}
          </p>
          <div className="h-2 overflow-hidden rounded-full bg-[#0d2418]">
            <div className="h-full bg-[#3dbe6e]" style={{ width: `${Math.min(100, (save.xp / xpNeed(save.level)) * 100)}%` }} />
          </div>
          {result ? (
            <button className="rounded-2xl bg-[#fff4dc] p-4 text-left text-[#143024]" onClick={onClearResult}>
              <p className="font-bold">{result.title}</p>
              <p className="text-sm">{result.body}</p>
            </button>
          ) : null}
          <button className="min-h-14 rounded-2xl bg-[#f4c542] text-lg font-bold text-[#143024]" onClick={onStart}>
            Bắt đầu săn quái
          </button>
          <div className="grid grid-cols-2 gap-2">
            <MenuButton label="Pet" onClick={() => onScreen("pet")} />
            <MenuButton label="Trang bị" onClick={() => onScreen("gear")} />
            <MenuButton label="Nhiệm vụ" onClick={() => onScreen("quests")} />
            <MenuButton label="Cửa hàng" onClick={() => onScreen("shop")} />
          </div>
          <div className="flex gap-2 text-sm">
            <button className="min-h-11 flex-1 rounded-xl border border-[#fff4dc]/30" onClick={() => onCommit({ ...save, mute: !save.mute }, save.mute ? "Đã bật tiếng" : "Đã tắt tiếng")}>
              {save.mute ? "Bật tiếng" : "Tắt tiếng"}
            </button>
            <button className="min-h-11 flex-1 rounded-xl border border-[#fff4dc]/30" onClick={() => onCommit({ ...save, shake: !save.shake })}>
              Rung màn hình: {save.shake ? "bật" : "tắt"}
            </button>
          </div>
          {note ? <p className="text-sm text-[#f4c542]">{note}</p> : null}
          <p className="text-xs text-[#d7eccf]/80">A/D hoặc mũi tên để chạy. J đánh, K né, L kỹ năng, U tuyệt kỹ, R đổi bò.</p>
        </>
      ) : null}
      {screen === "pet" ? (
        <Panel title="Pet bò" onBack={() => onScreen("home")}>
          <label className="grid gap-1 text-sm">
            Tên riêng
            <input
              className="min-h-11 rounded-xl bg-[#0d2418] px-3"
              value={save.petName}
              maxLength={16}
              onChange={(event) => onCommit({ ...save, petName: event.target.value || "Bò Nâu" })}
            />
          </label>
          <p>Cấp bò {save.petRank} · Sát thương hỗ trợ {petDamage(save)}. Cấp 2 trở lên có thêm đai vàng.</p>
          <button className="min-h-12 rounded-xl bg-[#f4c542] font-bold text-[#143024]" onClick={() => buyPet(save, onCommit)}>
            Nâng cấp · {30 + save.petRank * 25} vàng
          </button>
          <div className="grid gap-2">
            {PETS.map((pet) => (
              <div key={pet.name} className="rounded-xl border border-[#fff4dc]/20 p-3">
                <p className="font-semibold">{pet.name}{pet.open ? "" : " · khóa"}</p>
                <p className="text-sm text-[#d7eccf]">{pet.note}</p>
              </div>
            ))}
          </div>
        </Panel>
      ) : null}
      {screen === "gear" ? (
        <Panel title="Trang bị" onBack={() => onScreen("home")}>
          <p>Kiếm Lá +{save.weapon}. Sức đánh hiện tại {playerAtk(save)}.</p>
          <p className="text-sm">Lần nâng tiếp theo thành {playerAtk({ ...save, weapon: save.weapon + 1 })}.</p>
          <button className="min-h-12 rounded-xl bg-[#f4c542] font-bold text-[#143024]" onClick={() => buyWeapon(save, onCommit)}>
            Mài kiếm · {25 + save.weapon * 20} vàng
          </button>
          <p className="text-sm">Giáp lá đang mặc sẵn, máu tối đa {playerMaxHp(save)} theo cấp nhân vật.</p>
          <div className="grid gap-1 text-sm">
            {ZONES.map((zone, index) => (
              <p key={zone}>{index === 0 ? "Đang mở" : "Khóa"} · {zone}</p>
            ))}
          </div>
        </Panel>
      ) : null}
      {screen === "quests" ? (
        <Panel title="Nhiệm vụ hôm nay" onBack={() => onScreen("home")}>
          {QUESTS.map((quest) => {
            const value = save.q[quest.key];
            const claimed = save.q.claimed.includes(quest.id);
            return (
              <div key={quest.id} className="flex items-center justify-between gap-2 rounded-xl border border-[#fff4dc]/20 p-3">
                <div>
                  <p className="font-semibold">{quest.name}</p>
                  <p className="text-sm">{Math.min(value, quest.goal)}/{quest.goal} · {quest.reward} vàng</p>
                </div>
                <button
                  className="min-h-11 rounded-xl bg-[#3dbe6e] px-3 font-bold text-[#143024] disabled:opacity-40"
                  disabled={claimed || value < quest.goal}
                  onClick={() => onCommit({ ...save, gold: save.gold + quest.reward, q: { ...save.q, claimed: [...save.q.claimed, quest.id] } }, `Nhận ${quest.reward} vàng`)}
                >
                  {claimed ? "Xong" : "Nhận"}
                </button>
              </div>
            );
          })}
          <p className="text-sm">Thành tựu: {save.achievements.length ? save.achievements.join(", ") : "chưa có"}.</p>
        </Panel>
      ) : null}
      {screen === "shop" ? (
        <Panel title="Cửa hàng rừng" onBack={() => onScreen("home")}>
          <p>Bình lá: hồi 40% máu trong trận. Đang có {save.potions}.</p>
          <button className="min-h-12 rounded-xl bg-[#f4c542] font-bold text-[#143024]" onClick={() => buyPotion(save, onCommit)}>
            Mua bình · 25 vàng
          </button>
          <p className="text-sm">Không có gói trả phí. Vàng chỉ rơi từ quái và nhiệm vụ.</p>
        </Panel>
      ) : null}
    </div>
  );
}

function buyWeapon(save: Save, commit: (save: Save, message?: string) => void) {
  const cost = 25 + save.weapon * 20;
  if (save.gold < cost) commit(save, "Chưa đủ vàng");
  else commit({ ...save, gold: save.gold - cost, weapon: save.weapon + 1 }, "Kiếm sắc hơn");
}

function buyPet(save: Save, commit: (save: Save, message?: string) => void) {
  const cost = 30 + save.petRank * 25;
  if (save.petRank >= 8) commit(save, "Bò đã đạt cấp tối đa của khu này");
  else if (save.gold < cost) commit(save, "Chưa đủ vàng");
  else commit({ ...save, gold: save.gold - cost, petRank: save.petRank + 1 }, "Bò khỏe hơn");
}

function buyPotion(save: Save, commit: (save: Save, message?: string) => void) {
  if (save.gold < 25) commit(save, "Chưa đủ vàng");
  else commit({ ...save, gold: save.gold - 25, potions: save.potions + 1 }, "Đã mua bình lá");
}

function MenuButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button className="min-h-12 rounded-2xl border border-[#fff4dc]/25 bg-[#1d4632] font-semibold" onClick={onClick}>
      {label}
    </button>
  );
}

function Panel({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <section className="grid gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <button className="min-h-11 rounded-xl border border-[#fff4dc]/30 px-3" onClick={onBack}>
          Về làng
        </button>
      </div>
      {children}
    </section>
  );
}

function Battle({ save, onExit }: { save: Save; onExit: (world: World) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const worldRef = useRef<World | null>(null);
  const [hud, setHud] = useState({ hp: 1, max: 1, energy: 0, gold: 0, wave: "Đợt 1/5", cd: 0, skill: 0, mode: "Đi theo", banner: "" });
  const [paused, setPaused] = useState(false);
  const [help, setHelp] = useState(!save.tutorial);
  const pausedRef = useRef(false);
  pausedRef.current = paused;

  useEffect(() => {
    const world = createWorld(playerAtk(save), playerMaxHp(save), petDamage(save), save.petRank, save.potions, save.shake);
    worldRef.current = world;
    window.__controlsTest = {
      getX: () => playerOf(world).x,
      getSpeed: () => playerOf(world).vx,
      getYaw: () => playerOf(world).facing,
      setKeys: (codes) => {
        world.keys.clear();
        for (const code of codes) world.keys.add(code);
      },
    };
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    let last = performance.now();
    let acc = 0;
    let raf = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (!pausedRef.current && world.over === "play") step(world, dt);
      acc += dt;
      if (acc > 0.15) {
        acc = 0;
        const hero = playerOf(world);
        setHud({
          hp: hero?.hp ?? 0,
          max: hero?.maxHp ?? 1,
          energy: hero ? energyOf(hero) : 0,
          gold: world.gold,
          wave: world.banner,
          cd: hero?.cd ?? 0,
          skill: hero?.skillCd ?? 0,
          mode: world.mode === "ride" ? "Đang cưỡi" : world.mode === "fight" ? "Bò chiến đấu" : "Bò đi theo",
          banner: world.bannerT > 0 ? world.banner : "",
        });
      }
      paint(ctx, canvas, world);
      raf = requestAnimationFrame(frame);
    };
    const onKey = (event: KeyboardEvent) => {
      if (["ArrowLeft", "ArrowRight", "Space", "KeyA", "KeyD", "KeyJ", "KeyK", "KeyL", "KeyU"].includes(event.code)) event.preventDefault();
      if (event.type === "keydown" && !event.repeat) {
        const edge = edgeOf(event.code);
        if (edge) world.edges.push(edge);
        if (event.code === "Escape") setPaused((value) => !value);
      }
      if (event.type === "keydown") world.keys.add(event.code);
      else world.keys.delete(event.code);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("keyup", onKey);
    raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("keyup", onKey);
      delete window.__controlsTest;
    };
    // Battle is one run; stats are snapshotted when it starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function press(name: string) {
    unlockAudio();
    worldRef.current?.edges.push(name);
  }
  function hold(key: "left" | "right", down: boolean) {
    if (worldRef.current) worldRef.current.hold[key] = down;
  }
  const world = worldRef.current;

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#07140e]" style={{ touchAction: "none" }}>
      <canvas ref={canvasRef} className="h-full w-full" />
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
        <div className="pointer-events-auto min-w-36">
          <div className="h-3 overflow-hidden rounded-full bg-black/40">
            <div className="h-full bg-[#e25b3a]" style={{ width: `${Math.max(0, (hud.hp / hud.max) * 100)}%` }} />
          </div>
          <p className="mt-1 text-xs">Máu {Math.ceil(hud.hp)} · {hud.gold} vàng</p>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-black/40">
            <div className="h-full bg-[#f4c542]" style={{ width: `${hud.energy}%` }} />
          </div>
        </div>
        <div className="rounded-full bg-black/35 px-3 py-1 text-sm">{hud.wave}</div>
        <button className="pointer-events-auto min-h-11 rounded-xl bg-black/45 px-3" onClick={() => setPaused(true)}>
          Tạm dừng
        </button>
      </div>
      {hud.banner ? <p className="pointer-events-none absolute left-1/2 top-16 -translate-x-1/2 rounded-full bg-[#fff4dc] px-4 py-1 font-bold text-[#143024]">{hud.banner}</p> : null}
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="flex gap-2">
          <HoldButton label="◀" onDown={() => hold("left", true)} onUp={() => hold("left", false)} />
          <HoldButton label="▶" onDown={() => hold("right", true)} onUp={() => hold("right", false)} />
        </div>
        <div className="grid grid-cols-2 gap-2">
          <FightButton label="Né" hint="K" onClick={() => press("dodge")} />
          <FightButton label="Đánh" hint="J" onClick={() => press("attack")} big />
          <FightButton label={hud.skill > 0.05 ? `Chiêu ${Math.ceil(hud.skill)}` : "Chiêu"} hint="L" onClick={() => press("skill")} />
          <FightButton label={hud.energy >= 100 ? "Tuyệt kỹ" : "Nộ"} hint="U" onClick={() => press("ult")} hot={hud.energy >= 100} />
          <FightButton label={hud.mode} hint="R" onClick={() => press("ride")} />
          <FightButton label="Bình" hint="P" onClick={() => press("potion")} />
        </div>
      </div>
      {help ? (
        <div className="absolute inset-x-3 top-24 rounded-2xl bg-[#fff4dc] p-4 text-[#143024]">
          <p className="font-bold">Ba giây để vào trận</p>
          <p className="mt-1 text-sm">Chạy lại gần quái, chạm Đánh nhiều lần để combo. Né có vài khoảnh khắc bất tử. Chiêu đánh rộng. Tuyệt kỹ sáng vàng là bấm được. Nút bò đổi đi theo, chiến đấu, rồi cưỡi húc.</p>
          <button
            className="mt-3 min-h-11 rounded-xl bg-[#143024] px-4 text-[#fff4dc]"
            onClick={() => {
              setHelp(false);
              const next = { ...save, tutorial: true };
              writeSave(next);
            }}
          >
            Chiến thôi
          </button>
        </div>
      ) : null}
      {paused ? (
        <div className="absolute inset-0 grid place-items-center bg-[#07140e]/70 p-4">
          <div className="grid w-full max-w-sm gap-2 rounded-3xl bg-[#143024] p-4">
            <h2 className="text-xl font-bold">Tạm dừng</h2>
            <button className="min-h-12 rounded-xl bg-[#f4c542] font-bold text-[#143024]" onClick={() => setPaused(false)}>
              Tiếp tục
            </button>
            <button className="min-h-12 rounded-xl border border-[#fff4dc]/30" onClick={() => worldRef.current && onExit(worldRef.current)}>
              Rút về làng
            </button>
          </div>
        </div>
      ) : null}
      {world?.over !== "play" && world ? (
        <div className="absolute inset-0 grid place-items-center bg-[#07140e]/75 p-4">
          <div className="grid w-full max-w-sm gap-2 rounded-3xl bg-[#fff4dc] p-4 text-[#143024]">
            <h2 className="text-2xl font-bold">{world.over === "win" ? "Hạ được Nấm Chúa" : "Bò đã kéo bạn về"}</h2>
            <p>{world.kills} quái · {world.gold} vàng nhặt được</p>
            <button className="min-h-12 rounded-xl bg-[#143024] font-bold text-[#fff4dc]" onClick={() => worldRef.current && onExit(worldRef.current)}>
              Nhận thưởng
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function edgeOf(code: string) {
  if (code === "KeyJ" || code === "Space") return "attack";
  if (code === "KeyK") return "dodge";
  if (code === "KeyL") return "skill";
  if (code === "KeyU") return "ult";
  if (code === "KeyR") return "ride";
  if (code === "KeyP") return "potion";
  return "";
}

function HoldButton({ label, onDown, onUp }: { label: string; onDown: () => void; onUp: () => void }) {
  return (
    <button
      className="grid h-16 w-16 place-items-center rounded-2xl bg-[#fff4dc] text-2xl font-bold text-[#143024]"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        onDown();
      }}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {label}
    </button>
  );
}

function FightButton({ label, hint, onClick, hot = false, big = false }: { label: string; hint: string; onClick: () => void; hot?: boolean; big?: boolean }) {
  return (
    <button
      className={`min-h-12 rounded-2xl px-2 text-sm font-bold ${hot ? "bg-[#f4c542] text-[#143024]" : "bg-[#1d4632] text-[#fff4dc]"} ${big ? "col-span-2 min-h-14 text-base" : ""}`}
      onPointerDown={(event) => {
        event.preventDefault();
        onClick();
      }}
    >
      {label}
      <span className="ml-1 text-[10px] opacity-70">{hint}</span>
    </button>
  );
}

function paint(ctx: CanvasRenderingContext2D, canvas: HTMLCanvasElement, world: World) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  const width = Math.max(1, Math.floor(rect.width * dpr));
  const height = Math.max(1, Math.floor(rect.height * dpr));
  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  const scale = Math.min(rect.width / VIEW_W, rect.height / 540);
  const ox = (rect.width - VIEW_W * scale) / 2;
  const oy = (rect.height - 540 * scale) / 2;
  ctx.setTransform(dpr * scale, 0, 0, dpr * scale, ox * dpr, oy * dpr);
  ctx.clearRect(-20, -20, VIEW_W + 40, 580);
  const shake = shakeOffset(world);
  ctx.save();
  ctx.translate(shake.x, shake.y);
  drawForest(ctx, world.cam, world.t);
  ctx.save();
  ctx.translate(-world.cam, 0);
  const hero = world.ents.find((item) => item.kind === "player");
  const riding = world.mode === "ride";
  for (const ent of world.ents) {
    if (ent.kind === "player") continue;
    drawActor(ctx, ent, world.t, riding && ent.kind === "bull", world.petRank);
  }
  if (hero) drawActor(ctx, riding ? { ...hero, y: hero.y - 34 } : hero, world.t, riding, world.petRank);
  for (const bit of world.bits) {
    ctx.globalAlpha = Math.max(0, bit.life / bit.max);
    ctx.fillStyle = bit.color;
    ctx.beginPath();
    ctx.arc(bit.x, bit.y, bit.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.font = "700 16px 'Be Vietnam Pro', sans-serif";
  ctx.textAlign = "center";
  for (const text of world.texts) {
    ctx.globalAlpha = Math.max(0, text.life);
    ctx.fillStyle = text.color;
    ctx.fillText(text.text, text.x, text.y);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.restore();
}
