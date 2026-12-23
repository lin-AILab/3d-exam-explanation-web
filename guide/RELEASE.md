# 维护与发布

## 本地准备

从干净的公开源码目录开始。公开课件使用 `apps/gewu-physics/papers/` 下的 76 张逐题图和 `apps/gewu-physics/narration/` 下的 76 条合成讲解。按清单核对题号、文件摘要、题图尺寸及 465 步音轨与讲稿的对应关系。将其他原卷、整卷 PDF、参考样音、私人录音、语音模型与个人备份放在仓库外。先检查文件、授权、Git 历史及待发布范围，然后执行以下命令。最后两条命令分别创建发布附件与站点预览，请使用仓库外尚不存在的目标目录。

```sh
python -B tools/privacy.py .
python -B tools/build.py
python -B -m unittest discover -s tests
python -B tests/browser.py
python -B tests/online.py
python -B tools/release.py ../gewu-release
python -B tools/pages.py ../gewu-pages --repo lin-AILab/3d-exam-explanation-web
```

浏览器检查见[测试环境](../CONTRIBUTING.md)。[公开文件清单](../tools/public-files.txt)逐行列出允许出现在发布目录中的文件。更改目录后人工核对增删内容并按文件名排序更新。打包脚本会拒绝额外文件、漏项或不合规的嵌入资源。不要把私有构建放在仓库内，也不要将原项目的全部目录或历史直接推送至公开仓库。

如调整讲解，请先复核成品配音的分发权限，检查多音字、公式、步骤切换及字幕，再更新[音轨清单](../apps/gewu-physics/narration/manifest.json)。同一份清单的 SHA-256 需同时写入[构建器](../apps/gewu-physics/teacher.py)的 `MANIFEST_SHA256` 和[发布检查工具](../tools/privacy.py)的 `NARRATION_PIN`。构建时会核对每道题的讲稿与音轨。

检查发布目录只含 `exam-courseware.zip` 与 `physics.html`。确认 ZIP 顶层为 `exam-courseware/`，包含 `SKILL.md` 和 `LICENSE`。附件应分别与仓库中的 `docs/exam-courseware.zip`、`examples/physics.html` 字节一致。可从仓库根目录在 Linux 运行 `sha256sum -c docs/SHA256SUMS.txt`，或在 Windows 运行 `Get-FileHash 文件名 -Algorithm SHA256`，与 [SHA-256 清单](../docs/SHA256SUMS.txt) 中对应文件的记录比较。

## 预览在线版

派生仓库请将 `--repo` 后的值替换为自己的 GitHub 账号和仓库名。在线版从本站按需加载题图和录音。请在仓库根目录启动本地 HTTP 服务，以便浏览器读取这些文件。

```sh
python -B -m http.server 8000 --bind 127.0.0.1 --directory ../gewu-pages
```

1. 打开 [站点首页](http://127.0.0.1:8000/)，从在线体验入口进入 [physics.html](http://127.0.0.1:8000/physics.html)。确认首屏按页加载题图，打开试卷时无需下载全套录音。
2. 打开一道大题，检查录音完整加载前板书和实验不会提前播放。模拟录音加载失败，分别试用重试和字幕讲解，再测试慢书写、快讲解与阅读停留。
3. 点击首页两个下载按钮。站点内的 `downloads/physics.html` 与 `exam-courseware.zip` 应分别和两个发布附件字节一致。按 Ctrl+C 关闭服务，另取一份干净源码重新构建并比对校验值。

## GitHub 维护者操作

1. 确认可以公开源码、内置题面、讲稿、合成音轨和许可后，才将已复核的树发布到 `3d-exam-explanation-web` 的 main 分支。推送和拉取请求只触发检查。
2. 在仓库 Settings → Pages 选择 GitHub Actions。按 [Pages 工作流文档](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages) 配置环境及保护规则。
3. 在 main 分支手动触发发布工作流（`workflow_dispatch`）。先运行 `verify-only`，通过后再单独选择 `publish-pages`，部署由 `tools/pages.py` 生成的独立站点。脚本从 GitHub Actions 的 `GITHUB_REPOSITORY` 读取仓库名并生成链接，同样适用于派生仓库和自定义域名。将部署返回的网址填到 About 的 Website。
4. 选择 `create-draft` 创建版本草稿，核对版本、SHA、两个附件和 [发布说明](RELEASE_NOTES.md)，再由维护者发布。见 [GitHub CLI 发布选项](https://cli.github.com/manual/gh_release_create)。同名草稿应先检查，勿重复创建。
5. 用未登录窗口验证站点、按钮、动图和附件，重复在线版预览检查。另用无缓存的离线浏览器打开下载后的 HTML，检查五年试卷、讲解、板书和实验同步。测试静音、导入配音包和移除后恢复默认配音，再模拟离线版音轨播放失败，确认自动切换到字幕讲解。发布目录只应包含获准随课件分发的合成音轨。

## 回退

若功能出现问题，可从已验证的版本恢复源码并重新运行检查。若涉及凭据，先撤销并轮换，再检查所有分支、历史、Pages 与 Releases，通知受影响的维护者。参见 [GitHub 敏感数据处理说明](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)。
