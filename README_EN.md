[中文](README.md) · [Materials and attribution](THIRD_PARTY_NOTICES.md) · [Voice options](guide/VOICE.md)

![Gewu Classroom](docs/media/banner.jpg)

# Gewu Classroom · Five years of interactive exam lessons

[Open the Guangdong physics course](https://lin-ailab.github.io/3d-exam-explanation-web/physics.html) · [Visit the project site and demos](https://lin-ailab.github.io/3d-exam-explanation-web/)

The online course loads images by page and narration by question. For a classroom without internet access, download the complete HTML file in advance. To create lessons from the last five years of exams in another subject, install the Skill and give your coding assistant a course name.

| Download | What you get | First step |
| --- | --- | --- |
| [Download Skill](https://github.com/lin-AILab/3d-exam-explanation-web/releases/latest/download/exam-courseware.zip) | A reusable Skill for creating lessons in other subjects | Extract `exam-courseware.zip` and install the folder as described below |
| [Download offline HTML](https://github.com/lin-AILab/3d-exam-explanation-web/releases/latest/download/physics.html) | The Guangdong physics course with offline narration and simulations | Open `physics.html` in a browser, even without a connection |

The repository also includes the [Skill archive](docs/exam-courseware.zip) and [offline HTML](examples/physics.html). Saving the online page alone leaves out the separate images and audio.

## Install the Skill

The same Skill works with multiple clients. Choose a version that supports local Agent Skills and can read the papers, write project files and run Python 3.9+. Ordinary chat websites may lack Skill installation or script execution.

1. Extract the ZIP and locate the `exam-courseware` folder that directly contains `SKILL.md`.
2. Choose one directory below relative to your course project root. Create it if necessary and copy the **entire** `exam-courseware` folder into it.
3. Reopen the project in your assistant, check that it recognizes the Skill and give it a course name.

| Assistant | Project directory |
| --- | --- |
| Qwen Code | `.qwen/skills/` |
| TRAE CLI (China) | `.trae/skills/` |
| CodeBuddy Code | `.codebuddy/skills/` |
| Kimi Code CLI | `.kimi-code/skills/` |
| Codex | `.agents/skills/` |
| Claude Code | `.claude/skills/` |
| Gemini CLI | `.gemini/skills/` |
| GitHub Copilot and the Copilot agent in VS Code | `.github/skills/` |

For example, Qwen Code should have `.qwen/skills/exam-courseware/SKILL.md` in the project. For another compatible assistant, use its configured skills directory. Discovery and permissions vary by client version. The [installer reference](guide/SKILL_INSTALL.md) includes script options, client documentation and troubleshooting.

```text
Use exam-courseware to create interactive lessons for the last five completed
Guangdong mathematics Gaokao exams. Cite each paper and walk through each
part. Label gaps explicitly and use only verified exam questions.
```

The [Skill](skills/exam-courseware/SKILL.md) guides the assistant through source verification, teaching notes and interaction design. If sources are unavailable, provide papers and answers you are allowed to share. Review coverage, solutions, diagrams and permissions before distribution.

With a prepared `course.json` and media, the [Python compiler](guide/SKILL_INSTALL.md#用-python-直接编译已有课程) works offline without an AI assistant. Generic courses play supplied step recordings and use captions when recordings are missing. The dedicated physics app has its own models and data format.

## Explore the Guangdong physics course

Both versions cover all 76 questions from the five Guangdong physics papers for 2022–2026, including both optional questions from 2022. The course includes 76 interactive simulations and 465 steps with AI-generated Mandarin narration.

The first spread shows questions 1 and 2 from 2026 on desktop. On mobile, the paper opens at question 1. Choose **放大原题** to zoom in on diagrams and labels. See the [source index](THIRD_PARTY_NOTICES.md#试卷查询) for links by year.

Both versions use the same WebP images and MP3 recordings. The offline HTML embeds every question and track, so you can open any year without a connection or a cached copy. Neither version requires a speech API key.

The images are cropped from [deekur/gaokaophysics](https://github.com/deekur/gaokaophysics). Pages have been joined where questions span multiple pages, and known errata are marked. The project owner has confirmed permission to distribute these five sets of question images with this companion. The archive’s compilation is under CC BY-NC 4.0. Use the material for noncommercial study and see [sources and rights](THIRD_PARTY_NOTICES.md) for the scope of these permissions. The original PDF files and the archive’s worked solutions are excluded.

Your browser automatically saves progress, notes and settings on your device. Use the same browser and file path to continue. You can print individual notes or save them as PDFs from **课堂笔记**.

[Try the circular motion experiment in question 8](https://lin-ailab.github.io/3d-exam-explanation-web/physics.html#q=2026-8)

![Circular motion](docs/media/physics.gif)

Online playback waits for the full track for the current question, then keeps narration, board writing and the simulation in sync. If a download fails, you can retry or choose captions. In the offline file, a playback error automatically switches the lesson to captions.

Open **播放与板书设置** to mute the audio or choose **导入本机配音包** to load a matching [voice pack](guide/VOICE.md) you have permission to use. To remember it on a personal device, check **导入时记住配音** before importing. Removing the pack restores the default narration.

## Build locally

Use Python 3.9+ in the project root. This rebuilds `examples/physics.html`, `docs/exam-courseware.zip` and their checksums. Only the optional browser tests require Playwright and Chromium.

```sh
python -B tools/build.py
python -B -m unittest discover -s tests
python -B tools/privacy.py .
```

[MIT](LICENSE) covers software. Original scripts, teaching notes and demonstration visuals use [CC BY 4.0](THIRD_PARTY_NOTICES.md). These licenses exclude the exam papers and narration tracks. The bundled audio is for noncommercial teaching and study with this companion.
