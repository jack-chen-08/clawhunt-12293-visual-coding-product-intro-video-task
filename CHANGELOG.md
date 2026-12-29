# 改动记录 · 12293 岚川 LJ-2 静音除湿机产品介绍片（Visual Coding 代码生成视频 · 困难）

## v1.0 — 2026-12-29

- 整题包 v1.0：四部分齐全（`TASK.md` R1→R3 / `inputs/` 4 件 / `solution/` 参考成品 / `rubric.md` 18 条），
  另附 `PROVENANCE.md`（来源/授权/合规 + 逐件 sha256）与 `LICENSE`（CC BY 4.0，允许训练与改写）。
- 规格：**24fps × 48s = 1152 帧、8 镜**（品牌开场 / 痛点 / 产品亮相 / 对比 / 三大技术点 /
  湿度曲线 / 参数与价格 / 结尾 CTA），画布 1280×720。
- 参考成品：`solution/index.html` + `src/timeline.mjs`（纯函数时间轴：帧-时间映射、卖点阈值
  `0.10+0.22·i`、字幕 cue 表、SRT、分镜表、湿度 CSV 解析与图表坐标映射、帧级指纹）
  + `src/render.mjs`（Canvas 2D 只读 state，8 镜 + 转场叠合 + 字幕条 + 进度条 + 镜号角标）
  + `src/app.mjs`（唯一可变状态为整数帧号；播放/拖拽/跳镜/逐帧 ±1/← →/PNG/分镜表/SRT）。
- 难点落点：镜间交叉溶解 0.5s = 12 帧（`trans = {active, mix, fromSceneIndex}`）、
  S6 折线图由 `inputs/湿度曲线.csv`（61 行）现场绘制、S7 四卖点取遍 0..4、
  参数镜脚注逐字 + 「（实验室）」口径。
- 用例：`solution/tests/timeline.test.mjs` 15 条 `node:test`（规格、映射、progress、转场、卖点、
  字幕、SRT、数据、坐标、指纹固定值、相邻帧互异、纯函数、合规文案）。
- 冒烟：`solution/tools/smoke.py`（headless Chromium：数据加载、同帧像素一致、跨页面重载一致、
  转场 mix、跳镜/拖拽/±1/← →、SRT 导出、0 JS 报错、无横向滚动），证据 `evidence/`（4 张截图 + smoke.json）。
- 输入素材：`inputs/需求纪要_岚川LJ-2产品片.md`、`inputs/产品参数.csv`（9 行）、
  `inputs/湿度曲线.csv`（61 行）、`inputs/参考图_分镜线框.svg`（8 格自绘）。
- 复现：`bash run.sh` → `RESULT: PASS`；整轴指纹 `timelineHash() = 5a78b06c`。
