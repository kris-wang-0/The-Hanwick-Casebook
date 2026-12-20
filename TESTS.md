# V6.1.0 复测

游戏无需测试工具。规则测试使用 Node.js，界面测试使用 Python 3、Playwright 和 Chromium。设置 HANWICK_BROWSER 指向可执行文件，或使用 Playwright 管理的 Chromium。可设置 SHOTS 导出测试截图。

```sh
python tools/portable.py
node tests/case.js
python tests/six.py index.html dist/Hanwick-V6.html
python tests/routes.py index.html dist/Hanwick-V6.html
python tests/cinema.py index.html dist/Hanwick-V6.html
python tools/source.py
```

- `case.js` 对六处改写的 64 种开关组合核对定稿事实，其中含正常游戏不会出现的组合。另测笔的权限、计时、墨尽、奖励去重、真假调令、普通出示路线和十二种结算。
- `six.py` 从新档经可见控件通关。开场按正常节奏演出，首轮质询试错、等候停顿、键盘出示，随后以减少动态模式继续。覆盖笔迹误选、铜版笔回写、骨笔、设套、纸角、结算、回看、刷新、二次确认重开、手机触控、逾时普通出示和声音开关。
- `routes.py` 用受控进度进入最后两项选择，在界面上分别选出 12 个结局。指定一次反改，核验回令前后第十五封分别失败和成功，刷新复核。另测连续错证导致墨尽并刷新。
- `cinema.py` 载入旧版结构存档，从放映室逐一打开 12 个尾声，通过推进放映时钟核对三镜字幕、画面变化、自动退出与存档不变。另以正常时钟测试退出丢失追回机会、封卷、声音、暂停、继续、Esc、书签恢复、治安官副签、减少动态和五个视口的字幕。设置 SHOTS 可导出截图。
- 两个入口均使用断网 Chromium 直接读取本地文件，检查 HTTP(S) 请求、控制台错误与未处理异常。视口包括 1920×1080、1366×768、1024×700、390×844、320×640、844×390。检查过首屏、质询、笔迹、手绘图和结算的截图。触屏为模拟输入。没有真人盲测和实体手机测试，也没有在 Safari 或 Firefox 上作兼容性承诺。

剧情推导见 [V6 复核](docs/V6复核.md)。
