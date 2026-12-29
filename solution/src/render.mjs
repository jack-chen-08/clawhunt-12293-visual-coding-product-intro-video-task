// Canvas 2D 渲染：只读 state（timeline.stateAt / sceneState 的输出），不读时钟、不随机 → 同帧必同画面。
import { SCENES, FOOTNOTE, CHART_BOX, humiditySeries, chartPoint } from "./timeline.mjs";

const PAL = {
  s1: ["#101c2c", "#1c3a5c"], s2: ["#241d18", "#453225"], s3: ["#0e2a33", "#14586b"],
  s4: ["#141d33", "#23386b"], s5: ["#122a26", "#1d5a4c"], s6: ["#101f2b", "#1d4a63"],
  s7: ["#1a1a24", "#2e2e45"], s8: ["#2b1f12", "#5c3f1c"],
};
const ACCENT = "#4fd1c5";
const FONT = "\"PingFang SC\",\"Microsoft YaHei\",system-ui,sans-serif";

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function bg(ctx, w, h, id, p) {
  const [a, b] = PAL[id] || PAL.s1;
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, a); g.addColorStop(Math.min(1, 0.25 + p * 0.75), b);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = "rgba(255,255,255,.05)";
  for (let i = 0; i < 9; i++) ctx.fillRect((i * 173) % w, 0, 1, h);
}
function text(ctx, s, x, y, size, color = "#fff", weight = 700, alpha = 1, align = "center") {
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillText(String(s ?? ""), x, y); ctx.restore();
}
function card(ctx, x, y, w, h, r = 18, fill = "rgba(255,255,255,.09)") {
  ctx.save(); ctx.fillStyle = fill; rr(ctx, x, y, w, h, r); ctx.fill(); ctx.restore();
}
function machine(ctx, cx, cy, s, alpha = 1) {
  ctx.save(); ctx.globalAlpha = alpha;
  ctx.fillStyle = "#e9f4f5"; rr(ctx, cx - 92 * s, cy - 140 * s, 184 * s, 280 * s, 22 * s); ctx.fill();
  ctx.fillStyle = "#0e2a33"; rr(ctx, cx - 70 * s, cy - 110 * s, 140 * s, 96 * s, 12 * s); ctx.fill();
  ctx.fillStyle = ACCENT; ctx.beginPath(); ctx.arc(cx, cy - 62 * s, 24 * s, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(14,42,51,.35)";
  for (let i = 0; i < 5; i++) { rr(ctx, cx - 64 * s, cy + (14 + i * 22) * s, 128 * s, 10 * s, 5 * s); ctx.fill(); }
  ctx.restore();
}
function sceneLike(index) {
  const sc = SCENES[index];
  return { scene: sc.id, sceneIndex: index, sceneName: sc.name, title: sc.title, beatsTotal: sc.beats.length };
}

function drawScene(ctx, w, h, ss, st) {
  const cx = w / 2, cy = h / 2;
  const a = ss.fade, slide = (1 - ss.slide) * 36;
  const sc = SCENES[ss.sceneIndex];

  bg(ctx, w, h, ss.scene, st.progress);
  text(ctx, sc.title, cx, 82, 36, "#fff", 800, a);

  if (ss.scene === "s1") {
    text(ctx, "岚川", cx, cy - 58 + slide, 96, "#fff", 800, a);
    if (ss.beatsShown >= 1) text(ctx, sc.beats[0], cx, cy + 34, 34, ACCENT, 700, a);
    if (ss.beatsShown >= 2) text(ctx, sc.beats[1], cx, cy + 96, 26, "rgba(255,255,255,.78)", 500, a);
  } else if (ss.scene === "s2") {
    sc.beats.forEach((b, i) => {
      if (i >= ss.beatsShown) return;
      const y = 200 + i * 108;
      card(ctx, cx - 250 + slide, y - 38, 500, 76);
      ctx.save(); ctx.fillStyle = "#e8b47a"; ctx.globalAlpha = 0.95;
      ctx.beginPath(); ctx.arc(cx - 198 + slide, y, 18, 0, 7); ctx.fill(); ctx.restore();
      text(ctx, b, cx + 24 + slide, y, 28, "#ffe6c7", 600);
    });
  } else if (ss.scene === "s3") {
    machine(ctx, cx - 120, cy + 20, 0.95, a);
    sc.beats.forEach((b, i) => {
      if (i >= ss.beatsShown) return;
      text(ctx, b, cx + 170, cy - 40 + i * 70, i === 0 ? 40 : 28, i === 0 ? "#fff" : ACCENT, 700, a);
    });
  } else if (ss.scene === "s4") {
    const bx = 180, bw = 620, y1 = 240, y2 = 380;
    if (ss.beatsShown >= 1) {
      text(ctx, sc.beats[0], bx, y1 - 36, 26, "#ffd9b3", 600, a, "left");
      ctx.save(); ctx.globalAlpha = 0.85; ctx.fillStyle = "#c98a4b";
      rr(ctx, bx, y1 - 10, bw * 0.5, 52, 12); ctx.fill(); ctx.restore();
    }
    if (ss.beatsShown >= 2) {
      text(ctx, sc.beats[1], bx, y2 - 36, 26, ACCENT, 700, a, "left");
      ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = ACCENT;
      rr(ctx, bx, y2 - 10, bw * ss.slide, 52, 12); ctx.fill(); ctx.restore();
    }
    if (ss.beatsShown >= 3) text(ctx, sc.beats[2], cx, 520, 26, "#dbe9ff", 600, a);
  } else if (ss.scene === "s5") {
    const cw = (w - 200) / 3 - 24;
    sc.beats.forEach((b, i) => {
      if (i >= ss.beatsShown) return;
      const x = 100 + i * ((w - 200) / 3);
      card(ctx, x, 200 + (1 - ss.slide) * 30, cw, 280);
      text(ctx, ["①", "②", "③"][i], x + cw / 2, 268, 40, ACCENT, 800);
      text(ctx, b, x + cw / 2, 360, 28, "#eaf6ff", 700);
    });
  } else if (ss.scene === "s6") {
    const b = CHART_BOX, pts = humiditySeries();
    ctx.save(); ctx.globalAlpha = 0.65 * a; ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(b.x0, b.y1); ctx.lineTo(b.x0, b.y0); ctx.lineTo(b.x1, b.y0); ctx.stroke(); ctx.restore();
    text(ctx, "相对湿度 %", b.x0, b.y1 - 26, 16, "rgba(255,255,255,.7)", 500, a, "left");
    text(ctx, "0 分钟", b.x0, b.y0 + 24, 15, "rgba(255,255,255,.65)", 500, a, "left");
    text(ctx, "60 分钟", b.x1, b.y0 + 24, 15, "rgba(255,255,255,.65)", 500, a, "right");
    if (pts.length) {
      ctx.save(); ctx.strokeStyle = ACCENT; ctx.lineWidth = 3; ctx.globalAlpha = a; ctx.beginPath();
      pts.forEach((p, i) => {
        const q = chartPoint(p.minute, p.rh);
        if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
      });
      ctx.stroke(); ctx.restore();
      const first = pts[0], last = pts[pts.length - 1];
      const p0 = chartPoint(first.minute, first.rh), p1 = chartPoint(last.minute, last.rh);
      ctx.save(); ctx.fillStyle = "#ffd166"; ctx.globalAlpha = a;
      ctx.beginPath(); ctx.arc(p0.x, p0.y, 6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(p1.x, p1.y, 6, 0, 7); ctx.fill(); ctx.restore();
      text(ctx, `${first.rh.toFixed(1)}%`, p0.x + 10, p0.y - 22, 20, "#ffd166", 700, a, "left");
      text(ctx, `${last.rh.toFixed(1)}%`, p1.x - 10, p1.y + 26, 20, "#ffd166", 700, a, "right");
    } else {
      text(ctx, "数据未加载", cx, cy, 26, "#ff8a8a", 700, a);
    }
    if (ss.beatsShown >= 1) text(ctx, sc.beats[0], 780, 320, 30, "#fff", 800, a, "left");
  } else if (ss.scene === "s7") {
    sc.beats.forEach((b, i) => {
      if (i >= ss.beatsShown) return;
      const y = 170 + i * 78;
      card(ctx, 140, y - 30, w - 280, 60, 12);
      text(ctx, b, cx, y, 28, "#fff", 700);
    });
    text(ctx, FOOTNOTE, cx, h - 56, 14, "rgba(255,255,255,.55)", 500, a);
  } else {
    text(ctx, sc.beats[0], cx, cy - 24 + slide, 52, "#fff", 800, a);
    text(ctx, "岚川 LJ-2 · 首发 ¥1499", cx, cy + 52, 30, ACCENT, 700, a);
    ctx.save(); ctx.globalAlpha = 0.92 * a; ctx.fillStyle = "#ffd166";
    rr(ctx, cx - 120, cy + 100, 240, 56, 28); ctx.fill(); ctx.restore();
    text(ctx, "立即了解", cx, cy + 129, 24, "#2b1f12", 800, a);
  }
}

export function draw(ctx, w, h, st) {
  const cx = w / 2, h0 = h;
  if (st.trans.active && st.trans.fromSceneIndex >= 0 && st.trans.mix < 1) {
    // 交叉溶解：上一镜按满状态先画，下一镜按 mix 叠上去
    const from = st.trans.fromSceneIndex;
    ctx.save(); ctx.globalAlpha = 1;
    drawScene(ctx, w, h, { ...sceneLike(from), local: 1, beatsShown: SCENES[from].beats.length, slide: 1, fade: 1 }, { progress: st.progress });
    ctx.restore();
    ctx.save(); ctx.globalAlpha = st.trans.mix;
    drawScene(ctx, w, h, { ...sceneLike(st.sceneIndex), local: st.local, beatsShown: st.beatsShown, slide: st.slide, fade: st.fade }, { progress: st.progress });
    ctx.restore();
  } else {
    drawScene(ctx, w, h, { ...sceneLike(st.sceneIndex), local: st.local, beatsShown: st.beatsShown, slide: st.slide, fade: st.fade }, { progress: st.progress });
  }
  if (st.caption) {
    ctx.save(); ctx.globalAlpha = 0.55; ctx.fillStyle = "#000";
    rr(ctx, cx - 320, h0 - 118, 640, 44, 10); ctx.fill(); ctx.restore();
    text(ctx, st.caption, cx, h0 - 96, 22, "#fff", 600);
  }
  ctx.fillStyle = "rgba(255,255,255,.18)"; ctx.fillRect(40, h0 - 30, w - 80, 6);
  ctx.fillStyle = ACCENT; ctx.fillRect(40, h0 - 30, (w - 80) * st.progress, 6);
  text(ctx, `${st.scene.toUpperCase()} ${String(st.frame).padStart(4, "0")}/1152`, w - 118, 34, 15, "rgba(255,255,255,.78)", 600);
  return st;
}
