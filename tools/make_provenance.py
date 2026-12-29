#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成 PROVENANCE.md：来源/授权登记 + 逐件 sha256 清单。"""
import hashlib
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {".git", "__pycache__", "evidence"}
SKIP_FILES = {"PROVENANCE.md", "git.log"}

HEAD = """# 来源与授权说明 · 12293（Visual Coding 代码生成视频 · 产品介绍 · 困难）

## 一、来源（逐件）

| 件 | 来源 | 是否含第三方内容 | 授权 |
|:--|:--|:--|:--|
| `inputs/需求纪要_岚川LJ-2产品片.md` | 我方撰写（脱敏委托口吻；品牌名「岚川」、产品「LJ-2」为虚构名） | 否（无真实品牌、无真实用户、无隐私） | CC BY 4.0（本项目 `LICENSE`） |
| `inputs/产品参数.csv` | 我方拟定的示例参数（9 行，数值为脱敏示例，非任何在售商品实测值） | 否 | 同上 |
| `inputs/湿度曲线.csv` | 我方按确定公式生成的示例数据（61 行：分钟 0–60、相对湿度 %，`52 + 26·(1−m/60)^1.6` 取 1 位小数） | 否 | 同上 |
| `inputs/参考图_分镜线框.svg` | **我方自绘 SVG**（8 格 16:9 线框，非截图、非第三方设计稿） | 否 | 同上 |
| `TASK.md` / `rubric.md` | 我方撰写 | 否 | 同上 |
| `solution/*`（`index.html`、`src/{timeline,render,app}.mjs`、`tests/timeline.test.mjs`、`tools/smoke.py`） | 我方原创，零第三方依赖（无 npm 包、无 CDN、无字体文件、无图片资源） | 否 | 同上 |
| `tools/make_provenance.py` | 我方原创 | 否 | 同上 |

## 二、授权（覆盖训练与改写）

本项目全部内容以 **CC BY 4.0** 发布（见 `LICENSE`）：**允许用于 AI 模型训练与评测、允许改写加工、允许商用**，
唯一条件是保留署名与许可声明（即本文件与 `LICENSE`）。

## 三、合规声明

- 无真实生产数据、无有效凭证/密钥、无个人隐私信息；产品与品牌为虚构，参数与曲线为脱敏示例值。
- 无「无权对外交付的第三方内容」：零第三方代码、零第三方图片、零字体文件；线框为我方自绘 SVG，
  成品画面全部由 Canvas 2D 代码现场绘制（`render.mjs`），未引用任何外部素材。
- 画面合规口径由客户法务口径脱敏而来：参数镜头脚注
  「注：除湿量为实验室工况（30℃ / 80%RH）实测口径，实际因环境而异」，
  除湿量与噪音数字旁带「（实验室）」；不含绝对化用语、不含真实用户评价或真实订单数据。
- 场景与题型唯一性：本题为「产品介绍 · 代码生成视频」（视频/时间轴/Canvas 2D，48s/24fps/8 镜，
  含镜间交叉溶解、字幕轨、数据驱动折线图），与本账号同期 12286（产品介绍 · 中等 · 30s/30fps/6 镜，
  无转场合成、无字幕轨、无数据驱动）以及 10714、10824（均为「数据看板」场景、手写 SVG 图表）在
  难度规格、镜头数、转场机制、输入类型（本题含 61 行曲线数据集）上均无重叠，不共用任何素材或指标。

## 四、逐件 sha256

"""


def main():
    rows = []
    for p in sorted(ROOT.rglob("*")):
        if not p.is_file() or p.name in SKIP_FILES or p.name == "PROVENANCE.md":
            continue
        if any(part in SKIP_DIRS for part in p.relative_to(ROOT).parts):
            continue
        h = hashlib.sha256(p.read_bytes()).hexdigest()
        rows.append((p.relative_to(ROOT).as_posix(), p.stat().st_size, h))

    manifest = "\n".join(f"| `{n}` | {s} | `{h}` |" for n, s, h in rows)
    (ROOT / "PROVENANCE.md").write_text(HEAD + "| 文件 | 字节 | sha256 |\n|:--|--:|:--|\n" + manifest + "\n", encoding="utf-8")
    print(f"PROVENANCE.md written, {len(rows)} files")


if __name__ == "__main__":
    main()
