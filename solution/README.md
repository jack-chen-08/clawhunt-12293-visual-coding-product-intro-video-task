# 参考成品 · 构建与启动说明

零依赖：**不需要 npm install、不需要打包、不需要联网**。Node ≥ 18（跑用例）、
Python 3 + Playwright（跑冒烟，仅验收用）。

## 启动

```bash
cd <仓库根>
python3 -m http.server 8080
# 打开 http://127.0.0.1:8080/solution/index.html
```

必须走本地 HTTP 服务（`file://` 下 ES module 与 `fetch` 都会被同源策略拦）。

## 自检

```bash
bash run.sh                                   # 两条全跑，末行 RESULT: PASS
node --test solution/tests/*.test.mjs         # 15 条纯函数用例（~130ms）
python3 solution/tools/smoke.py               # 浏览器实跑冒烟 → evidence/smoke.json + 截图
```

## 文件职责（数据 / 状态 / 渲染 三层分离）

| 文件 | 职责 | 不许做什么 |
|:--|:--|:--|
| `src/timeline.mjs` | **纯函数核**：规格常量、8 镜文案表 `SCENES`、字幕 `CAPTIONS`、脚注、`beatAt`、`stateAt(t)` / `stateOfFrame(f)` / `sceneState(k, local)`、`checksum(f)`、`timelineHash()`、`shotList()`、`srt()`、`parseHumidityCsv` / `initHumidity` / `humidityAt` / `chartPoint` | 不许碰 DOM、不许读时钟、不许随机 |
| `src/render.mjs` | **渲染**：`draw(ctx, w, h, st)` 只读 state 画 8 镜 + 转场叠合 + 字幕条 + 进度条 + 角标 `S{n} {frame}/1152` | 不许改 state、不许自己算时间 |
| `src/app.mjs` | **交互**：唯一可变状态是整数 `S.frame`；播放只按 `requestAnimationFrame` 推进帧号；拖拽/跳转/±1/←→/PNG/分镜表/SRT 导出 | 不许把画面状态藏在别的变量里 |
| `index.html` | 页面骨架 + 440 行内联样式 | 无外链 |

## 关键实现口径

- 帧-时间：`t = f / 24`；`stateAt(t).frame = round(t×24)` 钳到 `[0,1151]`。
- 镜区间：`[0,95][96,239][240,407][408,599][600,791][792,935][936,1079][1080,1151]`。
- 卖点阈值：镜内进度 `local ≥ 0.10 + 0.22·i` 时第 i 个卖点出现（`local = (t - start)/(end - start)`）。
- 转场：`TRANSITION = 0.5s = 12 帧`；镜起点 `sc.start` 起 12 帧内 `trans.active = true`，
  `mix = round((t - sc.start)/0.5, 4)`；渲染先按满状态画上一镜，再以 `globalAlpha = mix` 叠下一镜。
  首镜（k = 0）无转场。
- 数据驱动：`fetch('../inputs/湿度曲线.csv')` → `parseHumidityCsv` → `initHumidity` → `humiditySeries()`；
  载入前 S6 显示「数据未加载」，载入后画 61 点折线 + 起终点标值。
- 指纹：`checksum(f)` 取 `[frame, t, scene, local(4位), progress(4位), beatsShown, trans.active?1:0, mix(4位)]`
  拼字符串后做 32 位 FNV-1a 取 8 位十六进制；`timelineHash()` = 1152 个 `checksum(f)` 再 FNV-1a 一趟。
  固定值：帧 0 `d3d8de62`、帧 480 `942af6e1`、帧 1151 `4ec97c0d`、整轴 `5a78b06c`。

## 窗口对象（给冒烟/用例用）

```js
window.__vid = { S, stateOfFrame, checksum, timelineHash, paint, srt, setFrame }
// S.dataLoaded 为 true 表示湿度曲线已载入；S.frame 是当前帧
```
