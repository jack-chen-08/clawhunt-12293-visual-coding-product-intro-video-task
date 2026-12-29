# 来源与授权说明 · 12293（Visual Coding 代码生成视频 · 产品介绍 · 困难）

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

| 文件 | 字节 | sha256 |
|:--|--:|:--|
| `CHANGELOG.md` | 2056 | `c0451fa5f8f1980c33a1e8b716f4c6f4b0ad0d777073dcb9534438085e000a1e` |
| `LICENSE` | 733 | `0965f223cb41b02bde1abac33ded07867961c60c40d1181fea9688a7bfd2f6b8` |
| `README.md` | 3496 | `e82cc82663d071c3f3044c4bc31ce3f6430cc5a9f8a76143c79afdeeeda21e9e` |
| `TASK.md` | 4168 | `c14a7704ea025698d40e248724b58c6c973b5d40d0446f40684d46cb65d2efa8` |
| `inputs/产品参数.csv` | 268 | `b14a8348fb2edcec2d68f83e28af743e1d3bed6fba74c5219e5b3b80c8054b56` |
| `inputs/参考图_分镜线框.svg` | 3896 | `288dd327d58a36c69c50cab63fe2773a8538c14c5415d86385c797acbe3c5c75` |
| `inputs/湿度曲线.csv` | 501 | `7d2a6c0b567e77370c6385df00abb9645d057058aab87593345a84814a299109` |
| `inputs/需求纪要_岚川LJ-2产品片.md` | 3196 | `28c79662ebd33070873951be9ca767cf82b1be58f045a91b8ad04f8b766d39fe` |
| `rubric.md` | 4673 | `6fea803594fb1b1646c18b74f494a55a043fd6b91f399729df8b39139c18717c` |
| `run.sh` | 590 | `7601ae2cfa8e3ca4daf627ca286005ce08772950ff4ef4bda234b842800babb1` |
| `solution/README.md` | 3003 | `5101f6df011c26123110bcbbd4097558bfe0590c77250301fd71b1bb1dc527ff` |
| `solution/index.html` | 3746 | `f351aecbe40d2d9dd48a0ac7ffe2caa19e63cdee986308ec29172da0b3e3b8ea` |
| `solution/src/app.mjs` | 4024 | `b8eaa5b2d61d493b2911b8625d1550e166dbc5d5bc7d0836f5ad2957e08a829f` |
| `solution/src/render.mjs` | 8328 | `76a2fd240a793d68298eb3cd27f1d805d3871307e33db72234cfd75a45ae4244` |
| `solution/src/timeline.mjs` | 7953 | `fa851f4c1f8770f394fccacb29c6aa332a89f0dd4534236095d18c8946c2f4f7` |
| `solution/tests/timeline.test.mjs` | 7182 | `41bd065922b2eb8e89cd9e07aa7f1e073f8ea7a68983ba59a620b21c547491fb` |
| `solution/tools/smoke.py` | 6399 | `f900577b335c9a97ec7f780aa22954aab6ef789f2dc2fba00358f1bada4479bf` |
| `tools/make_provenance.py` | 3799 | `c146f1a56f10e8437f87688480cfea2fa8ec36a9c6e3a0d530ff306caa5f5375` |
