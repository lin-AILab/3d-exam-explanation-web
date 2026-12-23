<h1 align="center">格物课堂 · 五年真题互动精讲</h1>

<p align="center">
  <a href="https://github.com/lin-AILab/3d-exam-explanation-web/releases/latest/download/exam-courseware.zip"><img src="guide/buttons/skill.svg" width="228" alt="下载 Skill 技能包（ZIP）"></a>
  <a href="https://github.com/lin-AILab/3d-exam-explanation-web/releases/latest/download/physics.html"><img src="guide/buttons/offline.svg" width="228" alt="下载完全离线版 HTML"></a>
  <a href="https://lin-ailab.github.io/3d-exam-explanation-web/physics.html"><img src="guide/buttons/online.svg" width="228" alt="在线体验广东高考物理课件"></a>
</p>

<p align="center">
  制作新课件请下载 <a href="https://github.com/lin-AILab/3d-exam-explanation-web/releases/latest/download/exam-courseware.zip"><strong>Skill 技能包</strong></a>。学习广东物理真题可下载 <a href="https://github.com/lin-AILab/3d-exam-explanation-web/releases/latest/download/physics.html"><strong>离线 HTML</strong></a>，也可<a href="https://lin-ailab.github.io/3d-exam-explanation-web/physics.html"><strong>直接在线听课</strong></a>。
</p>

![格物课堂 · 真题互动精讲](docs/media/banner.jpg)

[English](README_EN.md) · [官网与操作演示](https://lin-ailab.github.io/3d-exam-explanation-web/) · [使用指南](guide/QUICKSTART.md) · [资料与许可](THIRD_PARTY_NOTICES.md) · [讲解声音](guide/VOICE.md) · [参与贡献](CONTRIBUTING.md)

双击下载的 `physics.html` 就能离线读题、听讲解、做实验。在线版按需加载题图和录音，直接另存网页无法获得完整课件。

## 安装 Skill

同一个 `exam-courseware` 文件夹可用于不同助手。请使用支持本地技能的客户端，确认它能读取试卷、写入课程项目并运行 Python 3.9+。普通聊天网页版未必能安装 Skill 或运行随包脚本。

1. 解压一次，找到直接包含 `SKILL.md` 的 `exam-courseware` 文件夹。
2. 在课程项目根目录按下表选择一个技能目录，缺少时新建。将整个 `exam-courseware` 文件夹放进去，保留脚本、模板和许可证。
3. 从课程项目重新打开助手会话，确认已识别该技能，然后输入课程名。

| 编程助手 | 项目内的技能目录 |
| --- | --- |
| Qwen Code | `.qwen/skills/` |
| TRAE CLI 中国版 | `.trae/skills/` |
| 腾讯云 CodeBuddy Code | `.codebuddy/skills/` |
| Kimi Code CLI | `.kimi-code/skills/` |
| Codex | `.agents/skills/` |
| Claude Code | `.claude/skills/` |
| Gemini CLI | `.gemini/skills/` |
| GitHub Copilot、VS Code 的 Copilot 代理 | `.github/skills/` |

例如，Qwen Code 项目中的入口应为 `.qwen/skills/exam-courseware/SKILL.md`。其他支持 Agent Skills 的客户端可使用其指定目录。各版本的发现方式和权限可能不同，详见[安装脚本、客户端资料与排错](guide/SKILL_INSTALL.md)。

```text
请用 exam-courseware 制作广东高考数学近五个考试年度的互动讲解网页。
逐卷列出真题来源，按小问讲清审题、推导和检验。
缺题时明确标注节选，不用模拟题代替。
```

[Skill](skills/exam-courseware/SKILL.md) 会指导助手核对原卷、编写讲解和设计互动。若助手无法查阅可靠来源，请提供有权提交的试卷和答案。生成后请复核题号、图示、推导和答案，公开前核实材料许可。

已有 `course.json` 和素材时，可用 Python [直接编译](guide/SKILL_INSTALL.md#用-python-直接编译已有课程)。编译器离线处理整理好的数据。通用课件可配分步录音，缺少录音时显示字幕。物理成品使用单独维护的实验模型和数据格式。

## 体验广东高考物理课件

五套 2022–2026 年广东高考物理卷共 **76 道真题、465 步 AI 教师男声讲解和 76 个互动实验**，包括 2022 年第 15、16 题两道选考题。

电脑上先看到 2026 年卷的第 1、2 题，手机从第 1 题开始。点「放大原题」看图线和刻度。两个版本使用相同的原题图片和逐题录音，无需配置语音 API。

题面取自 [deekur/gaokaophysics](https://github.com/deekur/gaokaophysics)，已按题裁切、拼接跨页内容并标注已知勘误。项目方已确认这五套题面可随本课件再分发。汇编整理成果采用 CC BY-NC 4.0，请用于非商业学习。课件不附整卷 PDF 或归档中的解析。题面与配音的使用范围详见[资料与许可](THIRD_PARTY_NOTICES.md)。

### 从第 8 题试起

![2026 年第 8 题 · 同轴转动](docs/media/physics.gif)

[进入 2026 年第 8 题](https://lin-ailab.github.io/3d-exam-explanation-web/physics.html#q=2026-8)。两组小球的转动半径不同，观察同样长的时间内它们各转过多少角度。拖动滑杆调节角速度，再沿着板书核对半径、线速度和向心加速度的关系。

| 按年份翻阅 | 观察实验 |
| --- | --- |
| ![切换广东卷年份并翻页选题](docs/media/flip.gif) | ![第 10 题电子磁谱仪实验，调参后恢复跟随讲解](docs/media/experiment.gif) |
| **分步板书** | **收藏与疑难标记** |
| ![第 15 题带电摆球碰板换向，用动能定理分析回摆](docs/media/board.gif) | ![收藏第 8 题并在学习中心查看疑难标记](docs/media/study.gif) |

- 逐字书写默认开启。讲解倍速、书写速度和阅读停留独立调节。可为难点单独设置停留时间。
- 在实验中暂停、调参、比较，或切回跟随讲解。支持教师模式、课堂笔记、错题复习、组卷和模考。模考隐藏解题提示。
- 在线版等当前题录音完整载入后再同步播放讲解、板书与实验。网络加载失败时可重试或选择字幕讲解。离线版已内置全部录音，音轨播放失败时自动切换到字幕。
- 在「播放与板书设置」中可静音或导入与讲稿匹配的个人[配音包](guide/VOICE.md)。移除配音包后恢复默认 AI 教师男声。
- 浏览器在本机自动保存学习进度、笔记和设置。请用同一浏览器打开原路径下的课件。重要笔记可在「课堂笔记」中打印或存为 PDF。

## 本地重建

仓库中的 [Skill 压缩包](docs/exam-courseware.zip) 和 [离线 HTML](examples/physics.html) 可用于比对构建结果。

在仓库根目录使用 Python 3.9+ 即可重建。脚本更新 `examples/physics.html`、`docs/exam-courseware.zip` 和校验文件，使用仓库内的题图和成品音轨。

```sh
python -B tools/build.py
python -B -m unittest discover -s tests
python -B tools/privacy.py .
```

[物理项目](apps/gewu-physics/README.md) · [课件数据](skills/exam-courseware/references/course.md) · [交互规范](skills/exam-courseware/references/widgets.md) · [安全说明](SECURITY.md) · [发布流程](guide/RELEASE.md)

软件采用 [MIT](LICENSE)，原创讲稿和演示媒体采用 [CC BY 4.0](THIRD_PARTY_NOTICES.md)。这两项许可均不覆盖试卷与讲解音轨。内置配音供本课件非商业教学使用。
