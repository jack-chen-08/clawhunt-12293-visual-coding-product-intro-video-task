# 12293 · 产品介绍 · Visual Coding 代码生成视频 · 困难（整题包）

一道「产品介绍 · 代码生成视频 · 困难」的可训练题目包：**四部分齐全**（原始需求 / 输入素材 / 参考成品 / rubric），
另附来源与授权说明。成品是一个零依赖静态网页作品：**48 秒 · 24fps · 1152 帧 · 8 镜** 的产品介绍片，
画面全部由代码按时间轴算出来（Canvas 2D）。

## 四部分在哪

| 部分 | 位置 | 内容 |
|:--|:--|:--|
| ① 原始需求 | `TASK.md` | 脱敏委托口吻，三轮演进 R1 能放 → R2 能审片 → R3 转场/数据/合规；每轮附「隐含约束」 |
| ② 输入素材 | `inputs/` | 需求纪要（8 镜逐字文案 + 合规口径 + 字幕轨）、产品参数.csv（9 行）、湿度曲线.csv（61 行）、分镜线框.svg（8 格） |
| ③ 参考成品 | `solution/` | `index.html` + `src/timeline.mjs` + `src/render.mjs` + `src/app.mjs` + 15 条 node:test 用例 + headless 冒烟；`solution/README.md` 为构建/启动说明 |
| ④ 验收 rubric | `rubric.md` | 18 条 是/否（A 视觉 6 / B 功能 7 / C 定量 5），每条带可直接执行的「判定方法」 |

另有 `PROVENANCE.md`（逐件来源/授权/合规 + sha256）、`LICENSE`（CC BY 4.0，明确允许 AI 训练与改写）、
`CHANGELOG.md`、`git.log`、`run.sh` 一键自检、`evidence/`（截图 + smoke.json）。

## 难点在哪（为什么是「困难」）

1. **帧-时间严格映射**：`f = round(t×24)`、`t = f/24`，第 1151 帧是最后一帧，不存在第 1152 帧。
2. **画面是 `t` 的纯函数**：不许 rAF 累加、不许 `Date.now()`/`Math.random()`；播放只推进整数帧号。
3. **镜间交叉溶解 0.5s = 12 帧**：转场窗口内两镜同时可见，`state.trans = {active, mix, fromSceneIndex}`，
   渲染需按 `mix` 叠合；首镜不转场，帧 108 起回到稳态。
4. **字幕轨**：独立 cue 表（8 条首尾相接），任一时刻至多一条、无空档，可导出 SRT；与画面分离但同源时间轴。
5. **数据驱动折线图**：S6 的 61 点曲线必须由 `inputs/湿度曲线.csv` 现场绘制，坐标映射
   `chartPoint(minute, rh)` 是纯函数（`(0,78)→{120,216}`、`(60,52)→{640,424}`），不许手画近似线。
6. **四卖点镜**：S7 有 4 个卖点（阈值 0.10/0.32/0.54/0.76），`beatsShown` 须单调取遍 0..4。
7. **改稿边界**：改文案只动文案表与 CSV，渲染代码一行不动 —— 把「数据/状态/渲染」的边界钉死。
8. **确定性可证**：帧级指纹 `checksum(f)` + 整轴指纹 `timelineHash()=5a78b06c`；同帧连画与跨页面重载像素一致。

## 怎么跑

```bash
git clone <repo> && cd <repo>
bash run.sh          # node --test 15 条 + headless Chromium 冒烟 + 截图；末行 RESULT: PASS
```

只看成品（无需 Node 与 Playwright）：

```bash
python3 -m http.server 8080
# 浏览器开 http://127.0.0.1:8080/solution/index.html
```

重算溯源清单：`python3 tools/make_provenance.py`。

## 目录

```
TASK.md  rubric.md  README.md  PROVENANCE.md  LICENSE  CHANGELOG.md  git.log  run.sh
inputs/    需求纪要_岚川LJ-2产品片.md  产品参数.csv  湿度曲线.csv  参考图_分镜线框.svg
solution/  index.html  README.md  src/{timeline,render,app}.mjs  tests/timeline.test.mjs  tools/smoke.py
evidence/  render.png  render_480.png  render_864_chart.png  render_102_transition.png  smoke.json
tools/     make_provenance.py
```
