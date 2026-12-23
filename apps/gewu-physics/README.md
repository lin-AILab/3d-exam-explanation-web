# 格物课堂 · 广东物理真题互动讲解

两版课件使用 2022–2026 年五套广东物理卷的 76 张逐题图片、76 条 AI 教师男声讲解和同一套板书与互动实验。项目方已确认这些题面与成品音轨可随课件再分发，详见[资料与许可](../../THIRD_PARTY_NOTICES.md)。

## 在线体验

[在线版](https://lin-ailab.github.io/3d-exam-explanation-web/physics.html)按页加载题图，等当前题的 MP3 完整载入后同步播放讲解、板书和实验。录音加载失败时可重试或选择字幕讲解。构建在线站点请用 [tools/pages.py](../../tools/pages.py)，通过本地 HTTP 服务预览，详见[发布指南](../../guide/RELEASE.md)。

## 离线版构建

已下载 [physics.html](../../examples/physics.html) 可直接双击使用。若从源码构建，在仓库根目录运行下列命令。使用 Python 3.9+，无需联网、原始课件、整卷 PDF 或额外依赖。

```sh
python -B tools/build.py
```

双击 `examples/physics.html`。默认从 2026 年卷首打开。带有 `#q=2026-8` 的链接才会直接进入指定课堂。逐年资料见[试卷查询](../../THIRD_PARTY_NOTICES.md#试卷查询)。

## 读卷与校验

1. 默认构建按年份和题号从 [papers](papers/) 读取 WebP 题图，依照[题图清单](papers/manifest.json)核对每张图的尺寸与 SHA-256，再嵌入 HTML。书页、课堂、放大查看和模考均直接读取内置图片。切换年份无需联网或浏览器缓存。
2. 题图来自 [deekur/gaokaophysics](https://github.com/deekur/gaokaophysics/tree/5f5a32aeac0ab3fc61fb762e8be8d2b2f8b09219) 固定提交 `5f5a32aeac0ab3fc61fb762e8be8d2b2f8b09219`。项目按题裁切，接续跨页内容并调整部分排版，保留题干、选项和配图。公开包不含整卷 PDF 或归档解析。模考隐藏解题提示。
3. 2023 年第 10 题 C 项冲量单位 N·s、2024 年第 11 题“圆柱体”和第 13 题 Vₐ₁ = 4.0 × 10⁻² m³ 均以题图附注勘误。变更上游版本时须同步复核指纹、题号、配图、答案边界和勘误。
4. [裁切记录](paper_layouts.json)保留各年份原始 PDF 的字节数、SHA-256 与逐题裁切坐标。需要处理其他试卷时，可以使用独立的[离线切图工具](../../guide/PAPER_IMAGES.md)。

项目代码适用 MIT，原创讲稿与演示媒体适用 CC BY 4.0。这两项许可均不覆盖试题与讲解音轨。原题权利归原权利人。外部汇编的整理成果由 deekur 按 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.zh-hans) 提供，仅供非商业使用。

## 源码与讲解同步

| 位置 | 内容 |
| --- | --- |
| [lessons](lessons/) | 按年份存放题号、独立讲解、式子、板书、参考答案与步骤 |
| [papers](papers/) | 五套卷共 76 张 WebP 题图，以年份和题号命名，如 `2026_1.webp` |
| [narration](narration/) | 76 条逐题 MP3 和[音轨清单](narration/manifest.json)，覆盖 465 步讲解 |
| [reading.json](reading.json) | 76 个题号各自的读图和审题提示 |
| [scenes](scenes/) | 从项目互动实验画布截取的讲解示意图，参数用于解释现象，不可用作原题测量图 |
| [companion.py](companion.py) | 组装试卷与课堂数据 |
| [teacher.py](teacher.py) | 核对清单、讲稿和 MP3 的 SHA-256，按各步采样数与字幕位置生成内置配音时间轴 |
| [js/immersive.js](js/immersive.js) | 在课堂显示当前题图，切换原题与要点 |
| [voicepack.js](voicepack.js) | 核对讲稿、导入本机配音包、记住或移除配音。打包工具见 [voicepack.py](../../tools/voicepack.py) |
| [shell.html](shell.html)、[css](css/)、[js](js/)、[experiments](experiments/) | 学习中心、视图、播放器和物理实验引擎 |
| [build.py](build.py) | 编译课堂，区分公开构建与个人文件 |

修改时先核实对应年份和题号。每条 `lines` 数据含原实验阶段下标、步骤标题、板书文字、公式和口述讲稿。修改口述讲稿时，需同步更新对应音轨和清单，复核 `course.parts` 分问、图示和场景状态。内置讲解按各步实际音频时长对齐板书、字幕和实验。0.1 倍用于静音观察。模考仅估分，2022 年两道选考题取一题计算。

两个版本都无需参考样音、语音模型或在线语音服务。离线版直接嵌入全部音轨，播放失败时自动切换到字幕讲解。在「播放与板书设置」中可静音，或点击「导入本机配音包」选择有权使用的 `.gewuvoice` 文件。移除配音包后恢复默认讲解。详见[声音指南](../../guide/VOICE.md)。

## 制作其他课程

请参照 [README 的安装步骤](../../README.md#安装-skill)，将同一个 `exam-courseware` 文件夹安装到所用编程助手的项目目录中。已有按[课程数据格式](../../skills/exam-courseware/references/course.md)整理的资料时，也可直接用 Python 独立编译。专用物理项目的 `lessons/` 绑定了逐题模型，和通用编译器的 `course.json` 格式不同。

## 私人录音与历史课件

只有运行这些私用构建命令才会读取旧课件录音。持有已校验原版并有权使用其材料的维护者，可将录音与时间标记搭配新版导读。以下操作仅写入仓库外的个人目录。

```sh
python -B apps/gewu-physics/build.py --original ../original.html --full-paper --keep-voice --out ../private/full.html
python -B apps/gewu-physics/build.py --original ../original.html --full-paper --keep-voice --online --out ../private/web/index.html
python -B apps/gewu-physics/build.py --original ../original.html --full-paper --out ../private/local-reader.html
```

`--full-paper` 用于恢复旧课件的历史版题面，公开版自带完整题图，无需此选项。配合 `--keep-voice` 可在核实讲稿一致后沿用原音轨与时间标记。启用 `--online` 时按题加载同目录下 audio 文件夹中的录音。同名录音仅比对，不覆盖。单独指定 `--original` 仍可还原历史版。构建器只接受原件 SHA-256 为 `095b55868d4698261bdc27b180720f555755b12638cc9394bf6e09baeac770cd` 的已知版本。不读取账户或云服务配置。

没有旧课件也可以利用[本地声音工具](../../guide/VOICE.md)自行生成配音。请将个人配音和私用网页留在仓库外。
