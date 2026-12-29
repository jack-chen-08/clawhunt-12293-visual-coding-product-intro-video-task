// node --test solution/tests/timeline.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  FPS, DURATION, FRAMES, TRANSITION, SCENES, CAPTIONS, FOOTNOTE, CHART_BOX,
  beatAt, stateAt, stateOfFrame, sceneState, checksum, timelineHash, shotList,
  captionAt, srt, parseHumidityCsv, initHumidity, humidityAt, humiditySeries, chartPoint,
} from "../src/timeline.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "../..");
const humCsv = fs.readFileSync(path.join(ROOT, "inputs/湿度曲线.csv"), "utf8");
initHumidity(parseHumidityCsv(humCsv));

test("T01 规格 = 24fps × 48s = 1152 帧，8 镜首尾相接、帧区间无缝", () => {
  assert.equal(FPS, 24); assert.equal(DURATION, 48); assert.equal(FRAMES, 1152);
  assert.equal(SCENES.length, 8);
  for (let i = 0; i < SCENES.length; i++) {
    const s = SCENES[i];
    if (i > 0) assert.equal(s.start, SCENES[i - 1].end);
    assert.equal(s.start * FPS, shotList()[i].frames[0]);
    assert.equal(s.end * FPS - 1, shotList()[i].frames[1]);
  }
  assert.equal(SCENES[7].end, DURATION);
  assert.deepEqual(shotList().map((s) => s.frames),
    [[0, 95], [96, 239], [240, 407], [408, 599], [600, 791], [792, 935], [936, 1079], [1080, 1151]]);
});

test("T02 帧-时间一一映射：frame = round(t×24)，帧 1151 → t=47.958，不存在第 1152 帧", () => {
  assert.equal(stateOfFrame(0).t, 0);
  assert.equal(stateOfFrame(1151).t, 47.958);
  for (const f of [0, 1, 95, 96, 480, 939, 1150, 1151]) {
    assert.equal(Math.round(stateOfFrame(f).t * FPS), f);
    assert.equal(stateOfFrame(f).frame, f);
  }
  assert.equal(stateAt(60).frame, 1151);        // 越界钳制
  assert.equal(stateAt(-3).frame, 0);
});

test("T03 progress 线性：帧 0 → 0、帧 576 → 0.5、帧 1151 → 0.9991", () => {
  assert.equal(stateOfFrame(0).progress, 0);
  assert.equal(stateOfFrame(576).progress, 0.5);
  assert.equal(stateOfFrame(1151).progress, 0.9991);
});

test("T04 镜间交叉溶解 0.5s = 12 帧：帧 96–107 处于转场（mix 递增），帧 108 起回到稳态", () => {
  assert.equal(Math.round(TRANSITION * FPS), 12);
  assert.equal(stateOfFrame(95).trans.active, false);
  for (let f = 96; f <= 107; f++) {
    const s = stateOfFrame(f);
    assert.equal(s.trans.active, true);
    assert.equal(s.trans.fromSceneIndex, 0);
    assert.equal(s.trans.mix, Math.round(((f - 96) / 12) * 10000) / 10000);
  }
  assert.equal(stateOfFrame(108).trans.active, false);
  assert.equal(stateOfFrame(108).trans.mix, 0);
  assert.equal(stateOfFrame(0).trans.active, false);   // 首镜无转场
});

test("T05 卖点阈值 = 0.10 + 0.22·i", () => {
  assert.deepEqual([0, 1, 2, 3].map(beatAt), [0.1, 0.32, 0.54, 0.76]);
});

test("T06 S2 三卖点逐个出现：帧 96→0、帧 111→1、帧 143→2、帧 174→3", () => {
  assert.equal(stateOfFrame(96).beatsShown, 0);
  assert.equal(stateOfFrame(111).beatsShown, 1);
  assert.equal(stateOfFrame(143).beatsShown, 2);
  assert.equal(stateOfFrame(174).beatsShown, 3);
});

test("T07 四卖点的 S7 取遍 0/1/2/3/4 且单调：帧 1045 → 3、帧 1046 → 4", () => {
  const vals = [];
  for (let f = 936; f <= 1079; f++) {
    const n = stateOfFrame(f).beatsShown;
    if (vals[vals.length - 1] !== n) vals.push(n);
  }
  assert.deepEqual(vals, [0, 1, 2, 3, 4]);
  assert.equal(stateOfFrame(1045).beatsShown, 3);
  assert.equal(stateOfFrame(1046).beatsShown, 4);
  assert.equal(sceneState(6, 1).beatsShown, 4);
});

test("T08 字幕轨：8 条首尾相接覆盖 0–48s，任一时刻至多一条、无空档", () => {
  assert.equal(CAPTIONS.length, 8);
  for (let i = 1; i < CAPTIONS.length; i++) assert.equal(CAPTIONS[i].start, CAPTIONS[i - 1].end);
  assert.equal(CAPTIONS[0].start, 0); assert.equal(CAPTIONS[7].end, DURATION);
  for (let t = 0; t < DURATION; t += 0.05) {
    const hits = CAPTIONS.filter((c) => t >= c.start && t < c.end).length;
    assert.equal(hits, 1, `t=${t} 命中 ${hits} 条`);
  }
  assert.equal(captionAt(0), "岚川 LJ-2 静音除湿机");
  assert.equal(captionAt(4), "回南天，三个麻烦");
  assert.equal(captionAt(47.958), "把潮气留在外面");
  assert.equal(captionAt(48), "");
});

test("T09 SRT 导出：8 条、时间码格式 00:00:00,000 --> 00:00:04,000、含逐字文本", () => {
  const s = srt();
  assert.equal(s.split("-->").length - 1, 8);
  assert.ok(s.startsWith("1\n00:00:00,000 --> 00:00:04,000\n岚川 LJ-2 静音除湿机\n"));
  assert.ok(s.includes("8\n00:00:45,000 --> 00:00:48,000\n把潮气留在外面"));
});

test("T10 湿度曲线数据：61 行、0 分钟 78%、60 分钟 52%、单调不增", () => {
  const rows = humiditySeries();
  assert.equal(rows.length, 61);
  assert.equal(humidityAt(0), 78);
  assert.equal(humidityAt(60), 52);
  assert.equal(rows[0].minute, 0); assert.equal(rows[60].minute, 60);
  for (let i = 1; i < rows.length; i++) assert.ok(rows[i].rh <= rows[i - 1].rh);
});

test("T11 图表坐标纯映射：chartPoint(0,78)={120,216}，chartPoint(60,52)={640,424}", () => {
  assert.deepEqual(chartPoint(0, 78), { x: 120, y: 216 });
  assert.deepEqual(chartPoint(60, 52), { x: 640, y: 424 });
  assert.deepEqual(CHART_BOX, { x0: 120, x1: 640, y0: 480, y1: 200, vMin: 45, vMax: 80 });
  for (let m = 1; m <= 60; m++) assert.ok(chartPoint(m, 60).x > chartPoint(m - 1, 60).x);
});

test("T12 确定性指纹固定：帧 0=d3d8de62、帧 480=942af6e1、帧 1151=4ec97c0d，整条时间轴=5a78b06c", () => {
  assert.equal(checksum(0), "d3d8de62");
  assert.equal(checksum(480), "942af6e1");
  assert.equal(checksum(1151), "4ec97c0d");
  assert.equal(timelineHash(), "5a78b06c");
});

test("T13 相邻帧指纹互不相同（防「整片静止」假通过）", () => {
  for (let f = 1; f < FRAMES; f++) assert.notEqual(checksum(f), checksum(f - 1), `帧 ${f} 与前帧同指纹`);
});

test("T14 纯函数：同 t 两次 stateAt 深等；stateOfFrame 是 stateAt(f/FPS) 的别名", () => {
  for (const t of [0, 3.999, 4, 4.2, 20.5, 47.958]) {
    assert.deepEqual(stateAt(t), stateAt(t));
    assert.deepEqual(stateOfFrame(t * FPS), stateAt(t));
  }
});

test("T15 合规口径逐字：除湿量/噪音带「（实验室）」，脚注逐字，S7 参数与 CSV 一致", () => {
  assert.equal(FOOTNOTE, "注：除湿量为实验室工况（30℃ / 80%RH）实测口径，实际因环境而异");
  assert.equal(SCENES[3].beats[1], "LJ-2 24h 抽湿 12L（实验室）");
  assert.equal(SCENES[2].beats[1], "静音 32dB(A)");
  assert.ok(CAPTIONS[2].text.includes("32dB(A)（实验室）"));
  assert.deepEqual(SCENES[6].beats, ["水箱 4.5L", "功率 185W", "整机 11.8kg", "首发 ¥1499"]);
  const csv = fs.readFileSync(path.join(ROOT, "inputs/产品参数.csv"), "utf8");
  for (const s of ["4.5L", "185W", "11.8kg", "¥1499", "12L/天", "32dB(A)"]) assert.ok(csv.includes(s), s);
  const all = JSON.stringify(SCENES) + JSON.stringify(CAPTIONS) + FOOTNOTE;
  for (const w of ["最好", "第一", "国家级", "永不", "100%"]) assert.ok(!all.includes(w), `出现绝对化用语 ${w}`);
});
