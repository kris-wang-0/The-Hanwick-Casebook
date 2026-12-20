# V6.2.0 复测

游戏直接打开即可。规则测试使用 Node.js，界面测试使用 Python 3、Playwright 和 Chromium。设环境变量 `HANWICK_BROWSER` 指向已有的浏览器可执行文件，或使用 Playwright 管理的 Chromium。可选设 `SHOTS` 目录收集截图。

```sh
python tools/portable.py
node tests/case.js
python tests/six.py index.html dist/Hanwick-V6.html
python tests/reading.py index.html dist/Hanwick-V6.html
python tests/routes.py index.html dist/Hanwick-V6.html
python tests/cinema.py index.html dist/Hanwick-V6.html
python tools/source.py
```

## 核验范围

- `case.js` 组合六处改写的 64 种开关，检查命案事实不随改信漂移，含正常游戏到不了的组合。另跑寄信、地图、引路人和三种信件防护的 24 种组合，检查修复步数、烛火记忆、石棺、耗墨与重复奖励。另测十二种结算、笔的权限、对读追回、墨尽和误认笔迹。
- `six.py` 用可见控件从新档通关。先答错，以键盘继续对读。随后换成减少动态模式，走三支笔的路线，核对笔迹、改信、复验、设套、纸角、笔录、放映、刷新和重开。检查触控、慢读、提示和声音开关。
- `reading.py` 从新档经可见控件跳过沿途准备，在第十五封经历失败。往返翻页和刷新，检查十二根灯芯的实际透明度与动画状态。分三步改命，重查灯芯。取得渡票，在不用骨笔、灵视未满时引出回话。由末封补齐命案证据，核对笔录，播放带有这条路线记忆的尾声，再从书签重来。另注入旧版存档和 5 点墨的临界状态，测试兼容性与补救。
- `routes.py` 用预设进度进入末封，经界面选出 12 个结局。核对冒令被识破前后的变化、墨尽封卷和回放。
- `cinema.py` 载入旧结构存档，从放映室逐一打开 12 部尾声。推进放映时钟检验三镜字幕、画面变化、自动退出和存档不变。另用正常时钟核对关闭对话放弃追回、治安官副签、封卷、暂停、继续、声音、Esc、书签、减少动态和字幕位置。

界面用例在断网 Chromium 中从本地文件运行，监测 HTTP(S) 请求、控制台错误和未处理异常。视口包括 1920×1080、1366×768、1280×720、1024×700、390×844、320×640 和 844×390。触屏为模拟输入。未做实体手机、Safari、Firefox 或真人盲测。

[本版设计与真人试测方案](docs/V6.2设计与复测.md) · [剧情推导](docs/V6复核.md)
