# 参与格物课堂

欢迎提交能独立验证的互动模型、有出处的真题导读、排版改进或测试用例。中文和英文均可。先阅读 [许可与素材说明](THIRD_PARTY_NOTICES.md) 及 [安全说明](SECURITY.md)。

1. 修改 [物理应用](apps/gewu-physics/) 或 [通用 Skill](skills/exam-courseware/) 源文件。涉及课程内容时同时说明教学目标、步骤、答案依据和授权。请勿用自编练习代替真题。
2. 用 Python 3.9+ 在项目根目录运行以下命令。把测试用的临时目录留在仓库外。

```sh
python -B tools/build.py
python -B -m unittest discover -s tests
python -B tools/privacy.py .
```

3. 测试界面时，在外部虚拟环境安装 Playwright 和 Chromium。分别运行 `python -B tests/browser.py` 检查离线版、`python -B tests/online.py` 检查在线版。本机已装 Edge 可给脚本加 `--channel msedge`。
4. 用小屏、桌面、慢书写与快讲解分别试用。检查第一面、设置恢复、每步讲稿、板书、模型参数和答案。描述所测设备与预期结果。实验说明量纲、适用条件和边界，模型的示意比例也要标明。
5. 提交最小改动和复现步骤。不要上传下载的原卷、付费素材、未授权录音、笔记备份或带个人信息的调试日志。请确认你能按本项目相应许可贡献这些内容。

演示站点使用相对路径。首页源码在 `docs/index.html`、`docs/site.css`、`docs/site.js`。请修改源文件后用 `tools/pages.py` 构建站点，按[发布指南](guide/RELEASE.md)通过本地 HTTP 服务预览和测试。
