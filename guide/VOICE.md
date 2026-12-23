# 讲解声音

## 公开网页

[在线课件](https://lin-ailab.github.io/3d-exam-explanation-web/physics.html)和[离线 HTML](../examples/physics.html)使用相同的 AI 教师男声 MP3 录音，覆盖 76 道题、465 步讲解。两版都无需下载模型或配置语音 API。

- 在线版按题加载录音，等当前题的音轨完整载入后再同步播放讲解、板书和实验。如果网络加载失败，可重试或选择字幕讲解。
- 离线版已内置全部录音，断网可播。音轨播放失败时自动切换到字幕讲解，板书和实验继续演示。

在「播放与板书设置」中找到「讲解配音」，即可静音、开启声音或导入配音包。手机上即使播放器收起了扬声器按钮，也能在这里操作。

内置讲解按每一步的实际录音时长对齐板书、字幕和互动实验。讲解倍速、书写速度与阅读停留可分别调节。阅读停留与答题期间，讲解和实验同步暂停。0.1 倍速用于静音观察。

使用键盘时按 Tab 移动焦点，按空格切换复选框，按 Enter 激活按钮。

## 导入本机配音包

1. 进入「讲解配音」。如需下次自动恢复，请在导入前勾选「导入时记住配音」。公用设备请保留为本次使用。
2. 点击「导入本机配音包」，选择有权使用的 `.gewuvoice` 文件。网页在本机核对讲稿和 76 条音轨。若提示讲稿不匹配，请换用对应版本。单独的 MP3 或 WAV 需先整理成与课件匹配的配音包。
3. 状态行会显示「已记住」或「本次使用」。点「完成」返回课堂，从当前步骤开头继续。导入的配音包优先播放。点「移除」恢复内置的 AI 教师男声。

记住的配音存放在浏览器的 IndexedDB 中，按页面路径区分。更换浏览器、移动网页或清理站点数据后可能需要重新导入。移除配音包不会删除你选择的源文件。

已有下文规格的 465 段 WAV 时，可用 Python 和带 libmp3lame 的 FFmpeg 打包。请在仓库外指定新的输出文件，并将配音包留在本机。

```sh
python -B tools/voicepack.py --waves ../my-waves --out ../my-physics.gewuvoice
```

## 固定音色的个人课件

以下命令用于生成个人课件。公开课件已带有讲解，无需执行。个人课件可用 [Tiny Voca Chinese](https://github.com/AllenReder/tiny-voca-chinese) 在本机生成普通话女声，或采用自己的分步录音。请自行确认所用环境与语言模型的许可及来源。

1. 在仓库外单独准备 Python 3.10+ 环境、PyTorch、NumPy 与支持 libmp3lame 的 FFmpeg。按上游说明安装语音组件。下面给出可核对的源码版本。
2. 从[作者的模型页](https://huggingface.co/AllenReder/tiny-voca-chinese/tree/main)下载 CPU 版 `zh5m_female.pt` 到仓库外。脚本会核对该版本的 SHA-256。如版本不匹配会停下，不应绕过校验。
3. 在仓库根目录运行。下载依赖后，讲稿合成和编码在本机完成。

```sh
python -m pip install git+https://github.com/AllenReder/tiny-voca-chinese@e8c408fbb5ab5e1cb352ba3da76d3d1b9ece7524
python -B tools/narrate.py --model ../zh5m_female.pt --out ../my-physics.html
```

已有自行录制或生成的分步 WAV，也可只用 Python 标准库与 FFmpeg 运行第二种方式。文件按 `年份_题号_步号.wav` 命名，全部从 1 起计，例如 `2026_8_1.wav`。每步必须为 24 kHz、单声道、16 位 PCM，共 465 个片段。

```sh
python -B tools/narrate.py --waves ../my-waves --out ../my-physics.html
```

两种方式都会按实际采样长度重建时间轴，按题生成 76 条 MP3，并将播放器和媒体一起写入新的本地文件。保留已有播放设置。检查公式与多音字，例如角速度、绳长、量程。

## 分发范围

公开课件依据项目方提供的 AI 教师样音，在本机用 ZipVoice-Distill INT8 和 Vocos 新合成了 76 条逐题讲解。项目方已确认成品可随课件再分发，限非商业教学和学习。样音、模型权重和旧版私人录音均未随包提供。具体范围见[语音和依赖](../THIRD_PARTY_NOTICES.md#语音和依赖)。

个人版可选的 [Tiny Voca 权重说明](https://huggingface.co/AllenReder/tiny-voca-chinese)注明 Apache-2.0，模型由 Qwen3-TTS 的预设声线生成数据蒸馏。另见[训练来源和第三方声明](https://github.com/AllenReder/tiny-voca-chinese/blob/e8c408fbb5ab5e1cb352ba3da76d3d1b9ece7524/NOTICE)。请把个人录音、模型、配音包和私用网页留在仓库外。
