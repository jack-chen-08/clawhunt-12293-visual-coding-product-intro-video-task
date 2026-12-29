#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""参考成品实跑冒烟：静态服务 → headless Chromium → 画面/交互/转场/数据断言 → 截图。"""
import functools, http.server, json, socketserver, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
EVID = ROOT / "evidence"
CHROME = Path.home() / ".cache/ms-playwright/chromium-1260/chrome-linux64/chrome"


def serve():
    h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    s = socketserver.TCPServer(("127.0.0.1", 0), h)
    threading.Thread(target=s.serve_forever, daemon=True).start()
    return s, s.server_address[1]


def main():
    EVID.mkdir(exist_ok=True)
    srv, port = serve()
    out, fails = {}, []
    with sync_playwright() as pw:
        b = pw.chromium.launch(executable_path=str(CHROME), args=["--no-sandbox", "--disable-dev-shm-usage"])
        errs = []
        pg = b.new_page(viewport={"width": 1400, "height": 900})
        pg.on("pageerror", lambda e: errs.append(str(e)[:160]))
        pg.goto(f"http://127.0.0.1:{port}/solution/index.html", wait_until="load")
        pg.wait_for_function("() => !!window.__vid && window.__vid.S.dataLoaded === true", timeout=20000)
        out["meta0"] = pg.inner_text("#meta")
        out["data_loaded"] = pg.evaluate("() => window.__vid.S.dataLoaded")

        pg.evaluate("() => window.__vid.setFrame(480)")
        out["meta_480"] = pg.inner_text("#meta")
        out["cap_480"] = pg.inner_text("#cap")
        d480 = pg.evaluate("() => document.getElementById('stage').toDataURL('image/png')")
        out["d480_len"] = len(d480)
        pg.evaluate("() => window.__vid.setFrame(0)")
        d0 = pg.evaluate("() => document.getElementById('stage').toDataURL('image/png')")
        pg.evaluate("() => window.__vid.setFrame(480)")
        d480b = pg.evaluate("() => document.getElementById('stage').toDataURL('image/png')")
        out["same_frame_same_pixels"] = (d480 == d480b)
        out["frame0_differs_from_480"] = (d0 != d480)

        # 转场：帧 95 稳态、帧 96 进入转场（mix=0）、帧 102 mix=0.5、帧 108 稳态
        out["trans"] = {
            "f95": pg.evaluate("() => window.__vid.stateOfFrame(95).trans"),
            "f96": pg.evaluate("() => window.__vid.stateOfFrame(96).trans"),
            "f102": pg.evaluate("() => window.__vid.stateOfFrame(102).trans"),
            "f108": pg.evaluate("() => window.__vid.stateOfFrame(108).trans"),
        }
        pg.evaluate("() => window.__vid.setFrame(102)")
        out["d102_len"] = len(pg.evaluate("() => document.getElementById('stage').toDataURL('image/png')"))

        pg.click("#play"); pg.wait_for_timeout(900); pg.click("#play")
        out["after_play_meta"] = pg.inner_text("#meta")
        pg.click('[data-jump="3"]')
        out["after_jump_meta"] = pg.inner_text("#meta")
        pg.fill("#scrub", "450"); pg.dispatch_event("#scrub", "input")
        out["after_scrub_meta"] = pg.inner_text("#meta")
        pg.click("#next")
        out["after_next_meta"] = pg.inner_text("#meta")
        pg.keyboard.press("ArrowLeft")
        out["after_arrow_meta"] = pg.inner_text("#meta")
        out["hash"] = pg.evaluate("() => window.__vid.timelineHash()")
        out["srt_head"] = pg.evaluate("() => window.__vid.srt().split('\\n').slice(0, 3).join(' / ')")

        pg.evaluate("() => window.__vid.setFrame(102)")
        pg.screenshot(path=str(EVID / "render_102_transition.png"))
        pg.evaluate("() => window.__vid.setFrame(480)")
        pg.screenshot(path=str(EVID / "render_480.png"))
        pg.evaluate("() => window.__vid.setFrame(864)")
        pg.screenshot(path=str(EVID / "render_864_chart.png"))
        pg.evaluate("() => window.__vid.setFrame(1020)")
        pg.screenshot(path=str(EVID / "render.png"), full_page=True)

        pg2 = b.new_page(viewport={"width": 1400, "height": 900})
        pg2.goto(f"http://127.0.0.1:{port}/solution/index.html", wait_until="load")
        pg2.wait_for_function("() => !!window.__vid && window.__vid.S.dataLoaded === true", timeout=20000)
        pg2.evaluate("() => window.__vid.setFrame(480)")
        d480_2 = pg2.evaluate("() => document.getElementById('stage').toDataURL('image/png')")
        out["reload_same_pixels"] = (d480_2 == d480)
        out["scroll_w"] = pg2.evaluate("() => document.documentElement.scrollWidth")
        pg2.close()
        out["js_errors"] = errs
        b.close()
    srv.shutdown()

    if "帧 0 / 1151" not in out["meta0"]: fails.append("初始帧标签不对")
    if not out["data_loaded"]: fails.append("湿度曲线未加载")
    if not out["same_frame_same_pixels"]: fails.append("同帧两次渲染像素不一致")
    if not out["frame0_differs_from_480"]: fails.append("帧 0 与帧 480 画面相同")
    if not out["reload_same_pixels"]: fails.append("两次加载同帧像素不一致")
    if "对比" not in out["after_jump_meta"] or "帧 408" not in out["after_jump_meta"]: fails.append("分镜跳转未到 对比/帧408")
    if "18.75s" not in out["after_scrub_meta"]: fails.append("拖拽到帧 450 未显示 18.75s")
    if "帧 451" not in out["after_next_meta"]: fails.append("下一帧按钮无效")
    if "帧 450" not in out["after_arrow_meta"]: fails.append("← 键未回退一帧")
    if out["trans"]["f96"]["active"] is not True: fails.append("帧 96 未进入转场")
    if out["trans"]["f102"]["mix"] != 0.5: fails.append("帧 102 转场 mix 不为 0.5")
    if out["trans"]["f108"]["active"] is not False: fails.append("帧 108 转场未结束")
    if "00:00:00,000 --> 00:00:04,000" not in out["srt_head"]: fails.append("SRT 导出时间码不对")
    if out["hash"] != "5a78b06c": fails.append("timelineHash 与用例不符")
    if out["scroll_w"] > 1400: fails.append("出现横向滚动条")
    if errs: fails.append("JS 报错")
    out["fails"] = fails
    out["result"] = "PASS" if not fails else "FAIL"
    (EVID / "smoke.json").write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    keys = ("same_frame_same_pixels", "reload_same_pixels", "data_loaded", "hash", "fails", "result")
    print(json.dumps({k: out[k] for k in keys}, ensure_ascii=False))
    print("RESULT:", out["result"])
    return 0 if out["result"] == "PASS" else 1


if __name__ == "__main__":
    raise SystemExit(main())
