# V2.0 验收记录

## 方法

使用 Playwright 启动独立 Chromium，设置离线模式，以 file:// 打开入口。测试依赖仅用于开发验收。正式游戏运行不需要 Python 和 Playwright。

在具备 Python、Playwright 和 Chromium 的开发环境中执行以下命令。若使用 Playwright 自带的 Chromium，可以省略 HANWICK_BROWSER。

```sh
export HANWICK_BROWSER=/path/to/chromium
python tests/game.py
python tests/resume.py

python tools/portable.py Hanwick-V2.html
export HANWICK_GAME=Hanwick-V2.html
python tests/game.py
python tests/resume.py
```

## 通过的检查

| 检查 | 覆盖内容 |
|---|---|
| 离线入口 | 模块版与便携版。便携版另行验证 54 个 WebP 资源解码成功 |
| 存档 | V1 测试存档迁移，三个手动槽写入，读档与重启保留收藏 |
| 旧版 V2 卷宗 | 礼拜堂证物与观察卡、紫杉木圣火、信札摘录和高亮同步更新，保留位置、配对、批注、随笔和结局 |
| 主线 | 第一封信开始，进入第二幕，取七件实物，完成三组推断，月圆选择、焚骨与净化，抵达「秋尽风平」 |
| 结局 | 共 12 个触发条件。其余路线使用分支前置状态逐一触发，未把同一段开场重复游玩十二次 |
| 查访 | 十一处主证据与辅助物件，角色对话，路线连通性，正常速度步行与乘船 |
| 心理和灯火 | 理智恢复上限、三次崩溃、见闻优先级、灯灭划火柴、超时重返第二幕、月圆倒计时及崩溃后的剧情恢复 |
| 持久化 | 重载后地图位置、灯油、场景、证言、证物、推断批注、手记、结局收藏与倒计时截止时间 |
| 操作 | 1024×700、1366×768、1440×900、1920×1080、390×844、844×390 下的页面宽度及地图、举灯、触控取证、返回信桌 |
| 音效 | 默认不创建 AudioContext，点击开关后启动、关闭 |
| 错误监测 | 通过的自动化流程中未检测到外部 HTTP 请求、资源加载失败、控制台错误或未处理脚本异常 |

手机测试采用 Chromium 触控与视口模拟，未覆盖实体手机、Safari、Firefox、系统文件预览器及跨设备存档。脚本验证声音开关和运行状态，不评判不同扬声器的听感。
