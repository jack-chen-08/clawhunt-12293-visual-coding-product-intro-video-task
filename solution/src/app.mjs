// 交互层：frame 是唯一可变状态；播放只推进 frame 序号，画面永远由 stateOfFrame(frame) 决定。
import { FPS, FRAMES, DURATION, SCENES, stateOfFrame, shotList, checksum, timelineHash, srt,
  parseHumidityCsv, initHumidity, captionAt } from "./timeline.mjs";
import { draw } from "./render.mjs";

const S = { frame: 0, playing: false, last: 0, acc: 0, dataLoaded: false };
let ctx, canvas, root;

function paint() {
  const st = stateOfFrame(S.frame);
  draw(ctx, canvas.width, canvas.height, st);
  const tr = st.trans.active ? ` · 转场 ${st.trans.mix.toFixed(3)}` : "";
  root.querySelector("#meta").textContent =
    `帧 ${st.frame} / ${FRAMES - 1} · ${st.t.toFixed(2)}s · 镜头 ${st.sceneName} · beats ${st.beatsShown}/${st.beatsTotal}${tr} · ck=${checksum(S.frame)}`;
  root.querySelector("#scrub").value = String(S.frame);
  root.querySelector("#cap").textContent = captionAt(S.frame / FPS) || "（无字幕）";
  root.querySelectorAll("[data-jump]").forEach((b) =>
    b.setAttribute("aria-pressed", String(Number(b.dataset.jump) === st.sceneIndex)));
}

function stopPlay() {
  S.playing = false;
  root.querySelector("#play").textContent = "播放";
}
function setFrame(f) {
  S.frame = Math.max(0, Math.min(FRAMES - 1, Math.round(f)));
  paint();
}
function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; a.click();
}

function tick(now) {
  if (!S.playing) return;
  if (!S.last) S.last = now;
  S.acc += now - S.last; S.last = now;
  const step = Math.floor((S.acc / 1000) * FPS);
  if (step > 0) { S.acc -= (step / FPS) * 1000; S.frame = Math.min(FRAMES - 1, S.frame + step); paint(); }
  if (S.frame >= FRAMES - 1) { stopPlay(); return; }
  requestAnimationFrame(tick);
}

export async function boot() {
  root = document.getElementById("app");
  if (!root) return null;
  canvas = document.getElementById("stage");
  ctx = canvas.getContext("2d");
  paint();                                  // 先画一次（数据可能还没到）
  try {
    const res = await fetch("../inputs/湿度曲线.csv", { cache: "no-store" });
    initHumidity(parseHumidityCsv(await res.text()));
    S.dataLoaded = true;
  } catch (e) {
    S.dataLoaded = false;
  }
  paint();

  root.querySelector("#play").addEventListener("click", (e) => {
    S.playing = !S.playing; e.target.textContent = S.playing ? "暂停" : "播放";
    if (S.playing) { S.last = 0; S.acc = 0; requestAnimationFrame(tick); }
  });
  root.querySelector("#scrub").addEventListener("input", (e) => { stopPlay(); setFrame(Number(e.target.value)); });
  root.querySelectorAll("[data-jump]").forEach((b) =>
    b.addEventListener("click", () => { stopPlay(); setFrame(SCENES[Number(b.dataset.jump)].start * FPS); }));
  root.querySelector("#prev").addEventListener("click", () => { stopPlay(); setFrame(S.frame - 1); });
  root.querySelector("#next").addEventListener("click", () => { stopPlay(); setFrame(S.frame + 1); });
  root.querySelector("#png").addEventListener("click", () => {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png"); a.download = `frame_${String(S.frame).padStart(4, "0")}.png`; a.click();
  });
  root.querySelector("#shots").addEventListener("click", () => {
    download("分镜表.json", JSON.stringify({ fps: FPS, duration: DURATION, frames: FRAMES,
      timelineHash: timelineHash(), shots: shotList() }, null, 1), "application/json");
  });
  root.querySelector("#srt").addEventListener("click", () => download("字幕.srt", srt(), "text/plain"));
  window.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { stopPlay(); setFrame(S.frame - 1); }
    if (e.key === "ArrowRight") { stopPlay(); setFrame(S.frame + 1); }
  });

  window.__vid = { S, stateOfFrame, checksum, timelineHash, paint, srt, setFrame };
  return window.__vid;
}

if (typeof document !== "undefined" && document.getElementById("app")) boot();
