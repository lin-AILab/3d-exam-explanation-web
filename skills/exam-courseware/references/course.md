# 课程数据与构建

在技能目录找到 `scripts/course.py` 的实际路径。下面用 `SKILL` 表示它的父级的父级，用 `Y` 代表已核实的末年数字。脚本只使用 Python 标准库，在本地编译，不发起网络请求。

```text
python "SKILL/scripts/course.py" plan "数学" --exam "高考" --region "广东" --latest Y --directory math-class
python "SKILL/scripts/course.py" build math-class/course.json --check
python "SKILL/scripts/course.py" build math-class/course.json -o math-class/数学互动精讲.html
```

- plan 只生成课件清单和空的 papers、media 目录。把每一卷写入清单指定的 UTF-8 JSON 文件。可并行写不同年份，同一页面载入时按年份降序排列。
- `--partial` 允许缺少某些年度文件或预期题号，自动在首页标注缺失。把缺卷原因写入清单 notice。不能把未核验试题标为 reviewed。核对无误但题量不全的卷，在 expectedIds 中仍保留原卷的全部编号。
- `--demo` 专用于自编样题的功能验证，页面自动标记。切勿拿它绕过正式卷的核验。现有输出默认不覆盖，确需替换已获授权的文件时才用 `--replace`。
- 页面为一个自带题文、图片、分步音频、样式和脚本的 HTML。来源链接可在联网时打开。长课件注意文件大小，图片用可读清标注的 WebP，录音优先压缩 MP3。缺少编译素材要核实，不能用空白图或静音文件占位。
- 若有选做或多选部分给分，务必写明规则。模板按完全匹配核对客观题，主观题自评。分值缺失或各题之和与原卷不同时只报告练习情况。精确模拟特殊阅卷规则时，须在项目副本内实现并验证。

## 数据结构

`course.json` 含 title（科目名）、exam（考试）、region（地区或卷系）、years（连续五个整数）、papers（各年卷对象或相对文件路径数组）。可加 notice、id。id 仅英文、数字、下划线或短横线，建议明确指定，例如 gd-gaokao-math。若缺省则由地区、考试、标题生成。更新时沿用原 id，避免不同课程共享进度。

| 层级 | 字段 |
|---|---|
| 试卷 | year 整数、title 实际卷名、sources 非空来源数组、expectedIds 依原卷顺序的字符串题号数组、reviewed 布尔、questions 题目对象或文件路径数组。可选 minutes、score 数值、notice 选做或版本说明 |
| 来源 | title 写明机构、卷名和材料角色，url 用公开原始链接。用户提供的本地卷仅写文件名与页码，url 为空字符串。保留答案的独立来源，不携带本机绝对路径或带令牌的下载地址 |
| 题目 | id 字符串、title 简短题名、kind 原题型、stem 原题正文、summary 题意要点、answer 明确结果和依据、steps 步骤数组、activity 互动对象。可选 score 分值、topic 考点、image 一张 PNG/JPEG/WebP 图片的相对路径。多图按原卷位置标明图号，可合成一张清晰题图 |
| 客观题 | options 为纯选项文本数组，correct 是正确项的零基下标数组，单选也用数组。选择题模考按集合匹配。主观题不填 correct，保留参考答案与自评依据 |
| 步骤 | title、say 讲稿、board 板书均为非空文字。可加 part（如第 2 问）、formula、seconds 正数、audio 单步 MP3/WAV/OGG/M4A 相对路径、focus 和 span。详见 [互动规范](widgets.md) |

文件路径一律相对 course.json 所在目录，允许嵌套文件夹。题干、选项、板书和答案可用换行、Unicode、`x^{2}`、`v_{0}`，文字按纯文本安全渲染。复杂结构优先保留清晰题图，避免直接塞入 LaTeX 命令、脚本或 HTML。不要存放未用的元数据字段，课件会嵌入清单内容。

## 同步与复核

若本机已有 Python Playwright 和可用 Chromium，运行 `python "SKILL/scripts/verify.py" "课程.html"` 做逐题逐步离线导航检查。使用已安装的 Edge 或 Chrome 时追加 `--channel msedge` 或 `--channel chrome`。此脚本使用临时浏览器环境，检查首屏、跳步、字幕与板书选中状态、返回、续学和小屏布局。仍需检查实际播放、演示状态和学科内容。没有这套工具时可直接在可用浏览器中进行下面的检查。

- 分步录音的实际时长控制该步进度，静音不改变播放进度。无录音时按 seconds 估时，缺省由讲稿长度估计。录音缺失或无法播放时自动显示本步字幕，之后有录音的步骤照常播放。若只有整段录音，依据音频中真实的停顿和台词对齐后切段，不要按字数机械平均切割。
- 图像或模型用 span 描述该步走到哪里。例如果实从静止自由下落，等时刻位置与时间平方成正比。用准确函数或足够密的等时采样，检查起点、关键时刻和终点，核对取值范围与单位。若简化为折线，须标注示意及局限。不能用线性进度代替真实运动定律。
- 题目可以用 `"questions":["questions/y-q1.json","questions/y-q2.json"]` 的形式拆分。若同一阅读材料对应数道题，确保每题单独进入也能看到所需的原文。
- 用 `window.App.course` 查实际载入的试卷，`window.Lesson.open(pi, qi, si)` 定位指定题和步骤，均为零基。`window.Lesson.state()` 可读当前进度。抽测暂停、阅读倒计时期间进度不变、书写结束再转段，点击 `#lBack` 后原录音须停止。测试使用隔离的浏览器配置，不改动真实学习记录。

## 可直接运行的最小样例

将下列内容保存为独立的 demo.json，执行 `python "SKILL/scripts/course.py" build demo.json --demo`。示例仅演示数据格式，没有使用真实试卷。

```json
{
  "title":"数学","region":"自编","exam":"功能测试","years":[2024],
  "papers":[{
    "year":2024,"title":"函数练习","expectedIds":["1"],
    "sources":[{"title":"自编示例","url":""}],
    "questions":[{
      "id":"1","title":"找到抛物线最低点","kind":"解答题","topic":"二次函数",
      "stem":"求 f(x)=x^{2}−4x+3 的最小值，并写出相应的 x。",
      "summary":"先看开口方向，再配方求顶点。","answer":"x=2 时最小值为 −1。",
      "steps":[
        {"title":"判断开口","say":"先看二次项系数。它是正数，所以图像开口向上。","board":"开口向上，最低点在顶点。","span":[0,0.25]},
        {"title":"配方","say":"一次项系数的一半是负二。补上四，再减去四，就凑出了完全平方。","board":"加四再减四，函数值不变。","formula":"f(x)=(x−2)^{2}−1","span":[0.25,0.5]},
        {"title":"核对最小值","say":"当横坐标等于二，平方项为零。看图，纵坐标正好是负一。","board":"平方项非负，等号在 x=2 时成立。","formula":"f(2)=−1","span":[0.5,0.5]}
      ],
      "activity":{"type":"graph","title":"观察函数图像","prompt":"拖动横坐标，找出函数的最低点。","x":[-1,5],"xLabel":"x","yLabel":"f(x)","coeff":[3,-4,1]}
    }]
  }]
}
```
