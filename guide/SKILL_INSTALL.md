# Skill 安装脚本与客户端参考

[README](../README.md#安装-skill) 介绍了手动安装和首次调用。以下命令面向希望通过脚本安装、检查目录或独立编译课件的用户。解压同一个 `exam-courseware.zip` 即可，安装和编译仅需 Python 3.9+ 标准库。请在支持本地技能的客户端中运行。普通聊天网页版可能无法直接安装或执行 Skill。

## 通过脚本安装

从可信来源下载 `exam-courseware.zip` 并解压。打开包含 `exam-courseware` 文件夹的目录，在终端中运行下列命令之一。先用 `--dry-run` 查看目标。将 `../my-course` 换成已有课程项目根目录，含空格的路径用引号包住。

```sh
python -B exam-courseware/scripts/install.py --target qwen --project "../my-course" --dry-run
python -B exam-courseware/scripts/install.py --target qwen --project "../my-course"
```

从完整源码根目录安装时，脚本路径前加 `skills/`。例如，在项目中启用 Gemini CLI 时运行

```sh
python -B skills/exam-courseware/scripts/install.py --target gemini --project "../my-course"
```

Windows 可将 `python` 改为 `py -3`，macOS 或 Linux 可用 `python3`。项目级安装默认以**运行命令时的当前目录**为项目根。脚本从自身位置读取资源，请在解压后的技能目录之外选定目标。更改 `--target` 即可使用对应目录。

| 客户端与参考资料 | `--target` | 项目级目录 | `--user` 用户级目录 | 在该项目中调用 |
| --- | --- | --- | --- | --- |
| [通义千问 Qwen Code](https://qwenlm.github.io/qwen-code-docs/en/blog/updates/weekly-update-2026-06-11/) | `qwen` | `.qwen/skills/` | `~/.qwen/skills/` | `/exam-courseware 广东高考物理`，用 `/skills` 查看 |
| [TRAE CLI 中国版](https://docs.trae.cn/cli_skill) | `trae` | `.trae/skills/` | `~/.trae/skills/` | 重新打开会话，输入 `/exam-courseware 广东高考物理` |
| [腾讯云 CodeBuddy Code](https://www.codebuddy.cn/docs/cli/skills) | `codebuddy` | `.codebuddy/skills/` | `~/.codebuddy/skills/` | `/exam-courseware 广东高考物理`，或用自然语言请求 |
| [Kimi Code CLI](https://moonshotai.github.io/kimi-code/zh/customization/skills) | `kimi` | `.kimi-code/skills/` | `~/.kimi-code/skills/` | `/skill:exam-courseware 广东高考物理` |
| [Claude Code](https://code.claude.com/docs/en/skills) | `claude` | `.claude/skills/` | `~/.claude/skills/` | `/exam-courseware 广东高考物理` |
| [Gemini CLI](https://geminicli.com/docs/cli/skills/) | `gemini` | `.gemini/skills/` | `~/.gemini/skills/` | `/skills reload` 后用 `/skills list` 确认，再用自然语言请求 |
| [Codex CLI 或 IDE](https://developers.openai.com/codex/skills/) | `codex` | `.agents/skills/` | `~/.agents/skills/` | `$exam-courseware 广东高考物理`，也可用 `/skills` 查看 |
| [GitHub Copilot](https://docs.github.com/en/copilot/concepts/agents/about-agent-skills) | `copilot` | `.github/skills/` | `~/.copilot/skills/` | 在支持技能的本地代理会话中用自然语言请求 |
| [VS Code 的 Copilot 代理](https://code.visualstudio.com/docs/agents/reference/agent-skills-reference) | `vscode` | `.github/skills/` | `~/.copilot/skills/` | 在聊天框输入 `/` 选择技能，再输入课程名。[调用说明](https://code.visualstudio.com/docs/copilot/customization/agent-skills) |

表中目录下均应有 `exam-courseware/SKILL.md`。如使用 VS Code 中的其他代理，请按实际代理选择对应目录。用户级安装将 `--project "../my-course"` 整段换成 `--user`。本地安装不会自动同步到远程或云端工作区。

- 未传 `--target` 时使用 `agents`，即 `.agents/skills/`。Qwen Code、Kimi Code CLI、Codex、Gemini CLI 和支持此目录的 Copilot 会话可共用。同一助手能发现多个目录时避免重复安装。
- Kimi Code CLI 按仓库根目录发现项目技能。若自定义了 `KIMI_CODE_HOME`，用户级安装请将 `--user` 换成 `--skills-dir` 并指定该目录中的 `skills` 子目录。请按实际使用的编程客户端选择目标。
- 其他兼容助手可指定 `--skills-dir "../my-course/custom-skills"`。脚本自动附加 `exam-courseware`，不修改助手配置。也可以手动复制整个解压文件夹，保留脚本、模板、参考资料和许可证。
- 安装时拒绝覆盖现有目录和经过链接的目标路径。更新前先备份旧目录并移出技能搜索范围，卸载时只移出本次安装的技能文件夹。客户端未发现技能时，请检查项目路径、是否多套了一层目录、版本及工作区信任设置，然后重启会话。

### 安装后输入课程名称

需要从科目自动生成网页时，助手应能查阅可靠原卷及答案、在项目中写入文件并运行 Python。如果无法联网，可直接提供试卷和答案。可在支持自动选择技能的助手中发送以下请求。

```text
请使用 exam-courseware 制作广东高考物理近五个考试年度的互动讲解网页。
逐年列出可核验来源。缺题时标明节选，不用模拟题代替。
```

只有普通高中科目名时，默认按广东高考查卷。公开前另行核对题文、图表和录音的使用范围。助手能否完成检索、构建与浏览器测试取决于当前工具和权限。可选的自动浏览器检查需要 Playwright。

## 用 Python 直接编译已有课程

已有按[课程数据格式](../skills/exam-courseware/references/course.md)整理好的 `course.json` 和对应素材时，可以跳过安装与助手，在解压包上级目录运行下面的命令。

```sh
python -B exam-courseware/scripts/course.py build my-course/course.json --check
python -B exam-courseware/scripts/course.py build my-course/course.json -o my-course/lesson.html
```

完整课件要求五个连续年度。材料不全时为两条命令都加 `--partial`，生成明确标出缺口的节选。已有输出文件会保留。只有课程名称时，`plan` 可按已核实的末年创建清单，后续仍需查卷、核对并编写讲解。编译器不会自动联网检索。通用课程数据与物理专用项目的 `lessons/` 数据格式不同。
