#!/usr/bin/env bash
# 一键自检：纯函数用例 + 浏览器实跑冒烟。末行固定 RESULT: PASS|FAIL。
set -uo pipefail
cd "$(dirname "$0")"
rc=0
echo "== 1/2 node:test（时间轴纯函数 / 帧-时间映射 / 转场 / 字幕 / 数据 / 指纹）=="
node --test solution/tests/*.test.mjs 2>&1 | tail -8 || rc=1
echo "== 2/2 浏览器冒烟（起本地服务 + headless Chromium 断言 + 截图）=="
python3 solution/tools/smoke.py > /tmp/smoke_12293.txt 2>&1 || rc=1
tail -4 /tmp/smoke_12293.txt
if [ $rc -eq 0 ]; then echo "RESULT: PASS"; else echo "RESULT: FAIL"; fi
exit $rc
