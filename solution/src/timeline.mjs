// 纯函数时间轴核（无 DOM / 无时钟 / 无随机）：浏览器与 node:test 共用同一份。
// 视频规格：24 fps × 48 s = 1152 帧；镜间 0.5 s 交叉溶解；所有画面状态都是 t 的函数，同 t 必得同画面。

export const FPS = 24;
export const DURATION = 48;                    // 秒
export const FRAMES = FPS * DURATION;          // 1152
export const TRANSITION = 0.5;                 // 秒（= 12 帧）镜间交叉溶解时长

// 镜内卖点出现阈值：第 i 个（从 0 起）在镜内进度 ≥ 0.10 + 0.22·i 时出现
export const BEAT_START = 0.10;
export const BEAT_STEP = 0.22;
export const beatAt = (i) => Math.round((BEAT_START + i * BEAT_STEP) * 1000) / 1000;

export const SCENES = [
  { id: "s1", name: "品牌开场", start: 0, end: 4, title: "岚川", beats: ["岚川 LJ-2", "回南天，有解"] },
  { id: "s2", name: "痛点", start: 4, end: 10, title: "回南天的三个麻烦", beats: ["墙在冒水珠", "衣柜有霉味", "被子总是潮"] },
  { id: "s3", name: "产品亮相", start: 10, end: 17, title: "一键除湿", beats: ["一键除湿", "静音 32dB(A)"] },
  { id: "s4", name: "对比", start: 17, end: 25, title: "看看差多少", beats: ["旧机 24h 抽湿 6L", "LJ-2 24h 抽湿 12L（实验室）", "适用 25–40㎡"] },
  { id: "s5", name: "三大技术点", start: 25, end: 33, title: "三个看不见的功夫", beats: ["双转子压缩机", "四层滤网", "满水自动停机"] },
  { id: "s6", name: "湿度曲线", start: 33, end: 39, title: "60 分钟，78% → 52%", beats: ["60 分钟 78% → 52%"] },
  { id: "s7", name: "参数与价格", start: 39, end: 45, title: "关键参数", beats: ["水箱 4.5L", "功率 185W", "整机 11.8kg", "首发 ¥1499"] },
  { id: "s8", name: "结尾 CTA", start: 45, end: 48, title: "把潮气留在外面", beats: ["把潮气留在外面"] },
];

export const FOOTNOTE = "注：除湿量为实验室工况（30℃ / 80%RH）实测口径，实际因环境而异";

// 字幕轨：独立一轨，同一时刻只许一条（相邻 cue 首尾相接不重叠）
export const CAPTIONS = [
  { start: 0, end: 4, text: "岚川 LJ-2 静音除湿机" },
  { start: 4, end: 10, text: "回南天，三个麻烦" },
  { start: 10, end: 17, text: "一键除湿，静音 32dB(A)（实验室）" },
  { start: 17, end: 25, text: "对比看看差多少" },
  { start: 25, end: 33, text: "三个看不见的功夫" },
  { start: 33, end: 39, text: "60 分钟，湿度 78% → 52%" },
  { start: 39, end: 45, text: "关键参数与首发价" },
  { start: 45, end: 48, text: "把潮气留在外面" },
];

export const clamp01 = (x) => (x < 0 ? 0 : x > 1 ? 1 : x);
export const easeInOut = (x) => { const v = clamp01(x); return v < 0.5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v); };
export const easeOut = (x) => { const v = clamp01(x); return 1 - (1 - v) ** 3; };
const r3 = (x) => Math.round(x * 1000) / 1000;
const r4 = (x) => Math.round(x * 10000) / 10000;

export function sceneIndexAt(t) {
  const c = Math.max(0, Math.min(DURATION - 1e-9, t));
  for (let i = 0; i < SCENES.length; i++) if (c < SCENES[i].end) return i;
  return SCENES.length - 1;
}

/** 任意镜在给定镜内进度 local 下的状态片（渲染与断言共用）。 */
export function sceneState(index, local) {
  const sc = SCENES[index];
  const l = clamp01(local);
  const beatsShown = sc.beats.filter((_, i) => l >= beatAt(i) - 1e-12).length;
  return {
    scene: sc.id, sceneIndex: index, sceneName: sc.name, title: sc.title,
    local: r4(l),
    beatsShown, beatsTotal: sc.beats.length,
    slide: r4(easeInOut(clamp01((l - 0.05) * 1.6))),
    fade: r4(easeOut(Math.min(1, l * 5))),
  };
}

/** 一帧的完整状态：纯对象，可序列化、可检查（render 只读它，不改它）。 */
export function stateAt(t) {
  const time = Math.max(0, Math.min(DURATION, t));
  const k = sceneIndexAt(time);
  const sc = SCENES[k];
  const local = clamp01((time - sc.start) / (sc.end - sc.start));
  const since = time - sc.start;
  const active = k > 0 && since < TRANSITION - 1e-9;
  const mix = active ? r4(clamp01(since / TRANSITION)) : 0;
  const cur = sceneState(k, local);
  return {
    t: r3(time),
    frame: Math.min(FRAMES - 1, Math.round(time * FPS)),
    scene: cur.scene, sceneIndex: k, sceneName: cur.sceneName, title: cur.title,
    local: cur.local, slide: cur.slide, fade: cur.fade,
    beatsShown: cur.beatsShown, beatsTotal: cur.beatsTotal,
    progress: r4(time / DURATION),
    caption: captionAt(time),
    trans: { active, mix, fromSceneIndex: active ? k - 1 : -1 },
  };
}

export const stateOfFrame = (f) => stateAt(f / FPS);

/** 字幕：t 时刻唯一在屏的 cue（无则空串）。 */
export function captionAt(t) {
  for (const c of CAPTIONS) if (t >= c.start - 1e-9 && t < c.end - 1e-9) return c.text;
  return "";
}

const tc = (sec) => {
  const ms = Math.round(sec * 1000);
  const h = Math.floor(ms / 3600000), m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000), r = ms % 1000;
  const p = (n, w = 2) => String(n).padStart(w, "0");
  return `${p(h)}:${p(m)}:${p(s)},${p(r, 3)}`;
};

/** 导出 SRT 字幕文件内容（确定性：同表必得同文本）。 */
export function srt() {
  return CAPTIONS.map((c, i) => `${i + 1}\n${tc(c.start)} --> ${tc(c.end)}\n${c.text}\n`).join("\n");
}

/** 确定性指纹：同 state 必得同数（测试与「两次加载画面一致」用）。 */
export function checksum(frame) {
  const s = stateOfFrame(frame);
  const str = [s.t, s.scene, s.local, s.progress, s.beatsShown, s.slide, s.fade,
    s.trans.active ? 1 : 0, s.trans.mix, s.caption].join("|");
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** 整条时间轴的指纹（跨运行时对拍用）。 */
export function timelineHash(frames = FRAMES) {
  let acc = 2166136261;
  for (let f = 0; f < frames; f++) {
    const c = checksum(f);
    for (let i = 0; i < c.length; i++) { acc ^= c.charCodeAt(i); acc = Math.imul(acc, 16777619); }
  }
  return (acc >>> 0).toString(16).padStart(8, "0");
}

/** 分镜表（导出用）：每镜起止秒 + 帧区间 + 卖点。 */
export function shotList() {
  return SCENES.map((s) => ({
    id: s.id, name: s.name, title: s.title,
    start: s.start, end: s.end, seconds: r3(s.end - s.start),
    frames: [s.start * FPS, s.end * FPS - 1],
    beats: s.beats.slice(),
    transitionFrames: s.start > 0 ? Math.round(TRANSITION * FPS) : 0,
  }));
}

// ── 数据驱动：湿度曲线（唯一真源 inputs/湿度曲线.csv，由调用方读入后 init） ──
let HUM = null;

export function parseHumidityCsv(text) {
  const rows = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("分钟")) continue;
    const [m, v] = line.split(",");
    const minute = Number(m), rh = Number(v);
    if (!Number.isFinite(minute) || !Number.isFinite(rh)) continue;
    rows.push({ minute, rh });
  }
  return rows;
}

export function initHumidity(rows) {
  HUM = rows.map((r) => ({ minute: Number(r.minute), rh: Number(r.rh) }));
  return HUM.length;
}

export const humidityLoaded = () => Array.isArray(HUM) && HUM.length > 0;
export const humiditySeries = () => (HUM ? HUM.map((r) => ({ ...r })) : []);
export function humidityAt(minute) {
  if (!HUM) return null;
  const r = HUM.find((x) => x.minute === minute);
  return r ? r.rh : null;
}

// 折线图绘图区（画布坐标）与数值 → 像素的纯映射
export const CHART_BOX = { x0: 120, x1: 640, y0: 480, y1: 200, vMin: 45, vMax: 80 };
const r2 = (x) => Math.round(x * 100) / 100;
export function chartPoint(minute, rh) {
  const b = CHART_BOX;
  return {
    x: r2(b.x0 + (minute / 60) * (b.x1 - b.x0)),
    y: r2(b.y0 + ((rh - b.vMin) / (b.vMax - b.vMin)) * (b.y1 - b.y0)),
  };
}
