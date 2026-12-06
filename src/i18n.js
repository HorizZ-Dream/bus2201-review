/* DOTE2011 复习站 — 双语层
 * 语言：'both'（英文为主 + 中文辅助，默认）、'en'（只英文）、'zh'（只中文）
 * 内容翻译来自 content/en/*.en.json，由 build.cjs 合并进 DATA.i18n（中文原句 → 英文）。
 */
(function () {
  'use strict';
  const App = window.App;
  const S = window.S;
  const D = () => window.DATA || {};

  /* ---------------- 语言状态 ---------------- */
  const LANGS = ['both', 'en', 'zh'];
  App.lang = App.store.get('lang', 'both');
  if (!LANGS.includes(App.lang)) App.lang = 'both';
  App.isZh = () => App.lang === 'zh';
  App.applyLang = function () {
    document.documentElement.setAttribute('data-lang', App.lang);
    const b = document.getElementById('btn-lang');
    if (b) {
      b.textContent = App.lang === 'both' ? 'EN+中' : App.lang === 'en' ? 'EN' : '中';
      b.title = App.lang === 'both' ? 'English with Chinese support（点击切换）' : App.lang === 'en' ? 'English only（点击切换）' : '仅中文（点击切换）';
    }
  };
  App.setLang = function (l) { App.lang = l; App.store.set('lang', l); App.applyLang(); App.render(); };
  App.cycleLang = function () { App.setLang(LANGS[(LANGS.indexOf(App.lang) + 1) % LANGS.length]); };

  /** 二元字符串：中文时返回 zh，否则返回 en */
  App.L = (zh, en) => (App.lang === 'zh' ? zh : en);

  /* ---------------- 内容翻译 ---------------- */
  App.tr = function (s) {
    const dict = D().i18n;
    if (!dict || s == null) return null;
    const k = String(s);
    return Object.prototype.hasOwnProperty.call(dict, k) ? dict[k] : null;
  };

  /** 把中文全角标点换成英文标点（公式段 $...$ 内不动） */
  App.enPunct = function (s) {
    const parts = String(s == null ? '' : s).split(/(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g);
    const map = { '，': ', ', '、': ', ', '；': '; ', '：': ': ', '（': ' (', '）': ') ', '。': '. ', '！': '! ', '？': '? ', '“': '"', '”': '"', '‘': "'", '’': "'", '《': '"', '》': '"' };
    return parts.map((p, k) => (k % 2 ? p : p.replace(/[，、；：（）。“”‘’《》！？]/g, ch => map[ch] || ch))).join('');
  };

  /** 取当前语言的一句话（不生成双语块，适合卡片摘要/搜索） */
  App.pick = function (s) {
    if (s == null) return '';
    s = String(s);
    if (App.lang === 'zh') return s;
    return App.tr(s) || App.enPunct(s);
  };

  /** 正文：英文优先，中文辅助（both 模式下英文在上、中文小字在下） */
  App.bmd = function (s) {
    if (s == null) return '';
    s = String(s);
    if (App.lang === 'zh') return App.md(s);
    const en = App.tr(s);
    if (!en) return App.md(App.lang === 'zh' ? s : App.enPunct(s));
    if (App.lang === 'en') return App.md(en);
    return `<div class="bi"><div class="bi-en">${App.md(en)}</div><div class="bi-zh">${App.md(s)}</div></div>`;
  };
  /** 标题/行内标签：英文 + 小号中文 */
  App.bt = function (s) {
    if (s == null) return '';
    s = String(s);
    if (App.lang === 'zh') return App.md(s);
    const en = App.tr(s);
    if (!en) return App.md(App.lang === 'zh' ? s : App.enPunct(s));
    if (App.lang === 'en') return App.md(en);
    return `${App.md(en)} <span class="zh-alt">${App.md(s)}</span>`;
  };

  /* ---------------- UI 文案 ---------------- */
  const UI_EN = {
    // 导航 / 外壳
    '首页': 'Home', '知识点': 'Topics', '公式': 'Formulas', '闪卡': 'Flashcards', '刷题': 'Practice',
    '试卷': 'Papers', '工具': 'Tools', '进度': 'Progress', '计划': 'Plan',
    '商业决策统计分析 · 复习站': 'Statistical Analysis for Business Decisions · Review',
    '跳到正文': 'Skip to content',
    '搜索（Ctrl+K 或 /）': 'Search (Ctrl+K or /)',
    '切换深色/浅色': 'Toggle theme',
    '菜单': 'Menu',
    '回到首页': 'Home',
    '主导航': 'Main navigation',
    '快捷键：/ 或 Ctrl+K 搜索 · Esc 关闭弹窗 · 关于与数据说明': 'Shortcuts: / or Ctrl+K to search · Esc closes dialogs',
    '关于与数据说明': 'About this site',
    // 通用
    '全部': 'All', '全部主题': 'All topics', '开始': 'Start', '保存': 'Save', '关闭': 'Close', '取消': 'Cancel',
    '确定': 'OK', '请确认': 'Please confirm', '打印': 'Print', '复制 TeX': 'Copy TeX', '已复制': 'Copied',
    '看解析': 'Show solution', '对答案': 'Check', '跳过': 'Skip', '下一题 →': 'Next →', '看结果': 'See results',
    '再来一组': 'Another set', '重做': 'Redo', '移除': 'Remove', '清空': 'Clear', '导入进度': 'Import', '导出进度': 'Export',
    '清空记录': 'Reset', '标记已掌握': 'Mark as mastered', '✓ 已掌握': '✓ Mastered', '展开步骤与答案': 'Show steps & answer',
    '收起': 'Collapse', '显示答案与过程': 'Show answer & steps', '收起答案': 'Hide answer', '全部展开': 'Expand all',
    '全部收起': 'Collapse all', '刷本主题题': 'Practice this topic', '做 10 题': 'Do 10 questions',
    '先过闪卡': 'Flashcards first', '从第一节开始': 'Start from section 1', '开始刷题': 'Start practice',
    '今日计划': "Today's plan", '公式速查': 'Formula sheet', '计算器': 'Calculators', '错题本': 'Mistakes',
    '每日 10 题': 'Daily 10', '5 道计算': '5 calculations', '完整计划 →': 'Full plan →',
    // 首页
    'DOTE2011 期末复习': 'DOTE2011 Final Review',
    '距期末考试': 'Until final exam', '知识点掌握': 'Sections mastered', '可练题目': 'Questions available',
    '累计正确率': 'Overall accuracy', '今天做什么': 'What to do today', '继续复习': 'Keep going',
    "今天 的题": "Today's questions", '今天的题': "Today's questions", '八大主题': 'Eight topics',
    '练习卷与作业': 'Practice papers & assignments', '原创题 + 练习卷': 'Original questions + papers',
    '还没开始做题': 'No attempts yet', '节（点开主题标记）': 'sections (mark them inside)',
    '每天 10 题，考前一天只过错题与公式。': '10 questions a day; on the last day, review mistakes and formulas only.',
    '建议今天': 'Suggested today', '所有知识点都标记掌握了，去刷题巩固吧。': 'All sections are marked mastered — go practise.',
    // 主题
    '按讲义顺序整理：每个主题包含要点、公式、课堂例题、易错点与原创练习。':
      'Organised by lecture: each topic has key points, formulas, worked examples, pitfalls and original practice.',
    '本主题目录': 'On this page', '术语表': 'Glossary', '易错点': 'Pitfalls', '方法选择表': 'Which method to use',
    '主题易错点': 'Topic pitfalls', '公式': 'Formulas', '例题': 'Examples', '答案': 'Answer', '解析': 'Explanation',
    '解题步骤': 'Steps', '考点': 'Key ideas', '易错': 'Common mistake', '这一主题看完了？': 'Finished this topic?',
    '用 10 道题检验一下，错的会自动进错题本。': 'Test yourself with 10 questions; wrong ones go to the mistake book.',
    '闪卡': 'Flashcards',
    // 公式页
    '按主题汇总讲义里出现的公式。开卷考试时用浏览器 Ctrl+F 或上面的搜索框定位最快；点「复制 TeX」可以贴到笔记里。':
      'All formulas from the lectures, grouped by topic. In an open-book exam, use Ctrl+F or the filter box; “Copy TeX” copies the LaTeX.',
    '筛选公式（名称 / 符号 / 说明）…': 'Filter formulas (name / symbol / note)…',
    '没有匹配的公式': 'No formula matches', '换个关键词，或点「全部」。': 'Try another keyword, or click “All”.',
    // 闪卡
    '主动回忆比反复看讲义有效。共': 'Active recall beats re-reading. Total',
    '张卡，随机顺序；「不会」的卡会立刻再出现一次。': 'cards in random order; “Don’t know” cards come back immediately.',
    '问题 · 点击翻面': 'Question · click to flip', '答案': 'Answer',
    '空格/Y 翻面 · 1 不会 · 2 模糊 · 3 会 · ← → 切卡': 'Space/Y flip · 1 no · 2 unsure · 3 yes · ← → switch',
    '✗ 不会': '✗ No', '~ 模糊': '~ Unsure', '✓ 会': '✓ Yes', '跳过 →': 'Skip →', '上次': 'last',
    // 刷题
    '题库是原创的，按考试题型出：判断题（T/F）、单选、计算。计算题保留 4 位小数即可，容差内算对。做错的题自动进错题本。':
      'Original question bank in exam formats: true/false, multiple choice and calculation. Round to 4 decimals; answers within tolerance count. Wrong answers go to the mistake book.',
    '题型': 'Type', '难度': 'Level', '题数': 'Questions', '混合': 'Mixed', '判断题': 'True/False', '单选': 'Multiple choice',
    '计算': 'Calculation', '不限': 'Any', '基础': 'Basic', '中等': 'Medium', '考试难度': 'Exam level',
    '本组结果': 'Set results', '正确率': 'Accuracy', '对 / 总': 'Correct / total', '错题': 'Wrong answers',
    '很稳。可以加点难度（考试难度 L3）或去刷模拟卷。': 'Solid. Increase the level or try a practice paper.',
    '基本掌握，错的地方回到对应知识点看一遍公式条件。': 'Mostly there — revisit the formulas and conditions for what you missed.',
    '这组错得比较多，先回知识点页把要点和例题过一遍再来。': 'Quite a few misses: review the key points and examples before the next set.',
    '这个筛选下没有题': 'No questions with these filters', '换主题或题型试试。': 'Try another topic or type.',
    '先填完所有数值（可用小数或百分数）': 'Fill in every value first (decimals or percentages)',
    '答案：': 'Answer: ', '（容差 ±': ' (tolerance ±',
    // 试卷
    '官方': 'Official', 'AI 解': 'AI solved', '开卷考试': 'Open book', '官方卷/解答': 'Official paper & solutions',
    '整理卷': 'Compiled', '原始题面 PDF': 'Question PDF', '官方解答 PDF': 'Solution PDF',
    '打开 →': 'Open →', '试卷': 'Papers',
    '用法建议：先不看答案自己做一遍（纸张上写步骤），再逐题对步骤；错的题把考点抄到公式卡背面。':
      'Suggested use: attempt the paper on paper first, then compare your steps; copy missed key ideas onto your formula card.',
    '练习卷与作业解答拆成了逐小题，可以直接看思路；开卷考试最值得研究的是「题目怎么问、步骤怎么写」。':
      'Papers and assignment solutions are broken down question by question. For an open-book exam, study how questions are phrased and how steps are written.',
    // 错题本
    '做错的题自动收集，共': 'Wrong answers collected automatically:',
    '道。点「重做」可以单独再练；连对两次后可以手动移除。': '. Use “Redo” to retry; remove it once you are confident.',
    '还没有错题': 'No mistakes yet', '去刷几组题，做错的会自动出现在这里。': 'Practise a few sets; wrong answers will appear here.',
    '开始刷题': 'Start practice', '练全部错题': 'Practise all mistakes', '错': 'wrong',
    // 工具
    '计算工具': 'Calculators',
    '和考试一样：能算的交给它，重点练「选对公式、写对步骤」。所有计算都在本机浏览器完成，不联网。':
      'Same as the exam: let it do the arithmetic, focus on choosing the right formula and writing steps. Everything runs locally.',
    '描述统计': 'Descriptive statistics', '概率分布': 'Distributions', '计数与排列': 'Counting', '区间估计': 'Confidence intervals',
    '假设检验': 'Hypothesis tests', '线性回归': 'Linear regression', '临界值': 'Critical values',
    '粘贴一列数据 → 均值/中位数/标准差/四分位': 'Paste a column of data → mean / median / SD / quartiles',
    '正态 / 二项 / 泊松 / 超几何 / 指数 / 均匀': 'Normal / binomial / Poisson / hypergeometric / exponential / uniform',
    'nCr、nPr、阶乘': 'nCr, nPr, factorials', '均值/比例的置信区间与样本量': 'CIs and sample sizes for means and proportions',
    'z/t 检验、比例检验、p 值': 'z/t tests, proportion tests, p-values',
    '最小二乘、R²、预测区间': 'Least squares, R², prediction intervals',
    'z、t、χ²、F 查表值': 'z, t, χ², F critical values',
    '数据': 'Data', '分母：': 'Denominator:', '样本（n−1）': 'Sample (n−1)', '总体（n）': 'Population (n)',
    '至少输入 2 个数。': 'Enter at least 2 numbers.',
    '分布': 'Distribution', '均值 μ': 'Mean μ', '标准差 σ': 'SD σ', '区间下限 a（可空）': 'Lower bound a (optional)',
    '区间上限 b（可空）': 'Upper bound b (optional)', '试验次数 n': 'Trials n', '成功概率 p': 'Success probability p',
    'λ（均值）': 'λ (mean)', '总体 N': 'Population N', '总体中成功数 K': 'Successes K', '抽取 n': 'Draw n',
    '率 λ（=1/均值）': 'Rate λ (=1/mean)', '下限 a': 'Lower a', '上限 b': 'Upper b',
    '均值 CI': 'Mean CI', '比例 CI': 'Proportion CI', '样本量（均值）': 'Sample size (mean)', '样本量（比例）': 'Sample size (proportion)',
    '样本均值 x̄': 'Sample mean x̄', '样本标准差 s': 'Sample SD s', '样本量 n': 'Sample size n', '置信水平（0.95）': 'Confidence level (0.95)',
    'σ 已知（用 z）': 'σ known (z)', '样本比例 p̂（0.35）': 'Sample proportion p̂ (0.35)',
    '总体标准差 σ': 'Population SD σ', '允许误差 E': 'Margin E', '估计比例 p（保守用 0.5）': 'Estimated p (use 0.5)',
    '允许误差 E（0.03）': 'Margin E (0.03)', '备择假设': 'Alternative', '显著性水平 α': 'Significance α',
    'H₀ 的 μ₀': 'μ₀ in H₀', 'σ 已知（z 检验）': 'σ known (z test)', '样本比例 p̂（0.42）': 'Sample proportion p̂ (0.42)',
    'H₀ 的 p₀（0.35）': 'p₀ in H₀ (0.35)', '双侧 H₁: ≠': 'Two-sided H₁: ≠', '右尾 H₁: >': 'Right tail H₁: >', '左尾 H₁: <': 'Left tail H₁: <',
    'x 数据（逗号或空格分隔）': 'x data (comma or space separated)', 'y 数据（数量与 x 相同）': 'y data (same count as x)',
    '预测点 x₀': 'Prediction point x₀', '平均': 'mean', '预测': 'prediction',
    'x 与 y 数量要相同且至少 3 对。': 'x and y must have the same length (at least 3 pairs).',
    '上侧概率 p（0.05）': 'Upper-tail probability p (0.05)', '自由度 df': 'Degrees of freedom', '分子 df₁': 'Numerator df₁', '分母 df₂': 'Denominator df₂',
    '尾数 1 或 2': 'Tails (1 or 2)', 'α（0.05）': 'α (0.05)', '临界值 z': 'Critical z', '临界值 t': 'Critical t',
    'χ² 临界值': 'Critical χ²', 'F 临界值': 'Critical F', '标准误': 'Standard error', '误差限 ME': 'Margin of error', '下限': 'Lower', '上限': 'Upper',
    '检验统计量': 'Test statistic', '自由度': 'df', '临界值': 'Critical value', 'p 值': 'p-value', '结论': 'Conclusion',
    '拒绝 H₀': 'Reject H₀', '不拒绝 H₀': 'Do not reject H₀',
    '提示：这里的临界值/概率用高精度算法算，和纸质表的第 3–4 位小数可能有差别；考试按试卷给的表或用插值，答案容差一般够。':
      'Note: values are computed at high precision and may differ from printed tables in the 3rd–4th decimal; exam tolerances usually cover it.',
    '描述统计': 'Descriptive statistics', '总和 Σx': 'Sum Σx', '均值 x̄': 'Mean x̄', '中位数': 'Median', '众数': 'Mode', '极差': 'Range',
    '样本方差 s²': 'Sample variance s²', '总体方差 σ²': 'Population variance σ²', '样本标准差 s': 'Sample SD s', '总体标准差 σ': 'Population SD σ',
    '变异系数 CV': 'Coefficient of variation', '样本量 n': 'n', 'IQR = Q3 − Q1': 'IQR = Q3 − Q1', '最小值 / 最大值': 'Min / max',
    // 计划
    '复习计划': 'Study plan', '计划按「剩余节数 ÷ 剩余天数」自动算，标记为掌握的节会自动从清单里消失。':
      'The plan spreads remaining sections over remaining days; mastered sections drop out automatically.',
    '考试时间': 'Exam time', '默认按 Syllabus：2026-12-03 16:30，105 分钟': 'Default from the syllabus: 3 Dec 2026, 16:30 (105 min)',
    '距考试': 'Days to exam', '剩余知识点': 'Sections left', '建议每天': 'Per day', '全部节数': 'Total sections',
    '接下来 7 天': 'Next 7 days', '待掌握清单': 'To-master list', '全部标记完成了。': 'Everything is marked mastered.',
    '机动 / 补漏': 'Buffer / catch-up', '（没有剩余节，刷题即可）': '(No sections left — just practise)',
    '今天': 'Today', '明天': 'Tomorrow',
    '考前 3 天怎么用这个站：': 'How to use this site in the last 3 days:',
    // 进度
    '数据只存在这台电脑的浏览器里（localStorage）。换浏览器或清缓存会丢，重要的话在下面导出备份。':
      'Data lives only in this browser (localStorage). Switching browsers or clearing cache loses it — export a backup below.',
    '连续学习': 'Streak', '今日': 'Today', '题': 'questions', '分主题': 'By topic', '掌握': 'Mastered',
    '最近做题': 'Recent activity', '数据': 'Data', '导出的 JSON 可以复制到另一台电脑，用「导入进度」恢复。':
      'The exported JSON can be imported on another computer.',
    '导出进度': 'Export', '导入进度': 'Import', '清空记录': 'Reset',
    // 关于
    '关于本站': 'About', '课程': 'Course', '中文名': 'Chinese title', '学期': 'Term', '教师': 'Instructor',
    '期末考试': 'Final exam', '内容怎么来的': 'Where the content comes from', '使用说明': 'How to use', '数据': 'Data',
    '主题': 'Topics', '小节': 'Sections', '原创题': 'Original questions', '试卷小题': 'Paper items', '构建时间': 'Build time',
    '开卷不等于简单：题目会给情境，要求选对方法、写清步骤。步骤分往往比最后那个数字值钱。':
      'Open book is not easy: scenarios require choosing the right method and showing steps — steps are worth more than the final number.',
    '版权：讲义、试卷、作业的版权归 CUHK 所有。本站是个人复习用的改写与索引，不复制原文；请不要把原始 PDF 转发给第三方。':
      'Copyright: lecture notes, papers and assignments belong to CUHK. This site is a personal study rewrite and index, not a copy of the originals; do not redistribute the PDFs.',
    '整个网站是离线单页应用，双击 index.html 就能用；不需要联网、不需要安装。':
      'This is an offline single-page app: double-click index.html. No network or installation needed.',
    '学习记录存在浏览器 localStorage（键名 dote2011-review-v1），换设备用「进度 → 导出/导入」。':
      'Study data is stored in localStorage (key dote2011-review-v1); move it with Progress → Export/Import.',
    '快捷键：/ 或 Ctrl+K 搜索；闪卡页 空格翻面、1/2/3 评分；Esc 关闭弹窗。':
      'Shortcuts: / or Ctrl+K to search; on flashcards Space flips, 1/2/3 rate; Esc closes dialogs.',
    // 语言
    'English with Chinese support（点击切换）': 'English with Chinese support (click to switch)',
  };

  /** 动态文案：数字/百分比拼出来的句子 */
  const PATTERNS = [
    [/^掌握 (\d+)\/(\d+) 节 · 正确率 (—|\d+%)$/, m => `${m[1]}/${m[2]} sections · accuracy ${m[3]}`],
    [/^掌握 (\d+)\/(\d+) 节$/, m => `${m[1]}/${m[2]} sections`],
    [/^建议今天 (\d+) 节$/, m => `${m[1]} sections today`],
    [/^(\d+) 天$/, m => `${m[1]} days`],
    [/^距考试 (\d+) 天$/, m => `${m[1]} days to exam`],
    [/^(\d+) 节$/, m => `${m[1]} sections`],
    [/^(\d+) 个公式$/, m => `${m[1]} formulas`],
    [/^(\d+) 小题$/, m => `${m[1]} items`],
    [/^已做 (\d+) 题$/, m => `${m[1]} attempted`],
    [/^已掌握 (\d+) 节，还剩 (\d+) 节.*每天约 (\d+) 节。.*$/, m => `${m[1]} mastered, ${m[2]} left; about ${m[3]} sections a day.`],
    [/^本组对 (\d+)$/, m => `correct ${m[1]}`],
    [/^(\d+) \/ (\d+)$/, m => `${m[1]} / ${m[2]}`],
    [/^错 (\d+) 次$/, m => `wrong ${m[1]}×`],
    [/^今日 (\d+) 题$/, m => `${m[1]} today`],
    [/^全部主题（(\d+) 题）$/, m => `All topics (${m[1]})`],
    [/^全部 (\d+)$/, m => `All ${m[1]}`],
    [/^(\d+)\/(\d+) 节$/, m => `${m[1]}/${m[2]} sections`],
    [/^L(\d+) · (.+) (\d+) 页$/, (m, s) => `${s} · ${m[3]} pp.`],
    [/^题 p\.(\d+)$/, m => `Q p.${m[1]}`],
    [/^解 p\.(\d+)$/, m => `Sol. p.${m[1]}`],
    [/^(\d+) 分$/, m => `${m[1]} pts`],
  ];

  /** UI 文本：中文原文 → 英文（both / en 模式） */
  App.trText = function (s) { return s; }; // 界面文案保持中文；英文只用于讲义内容

  /** 由外部（i18n-ui.js）补充词条 */
  App.addUI = function (dict) { Object.assign(UI_EN, dict); };

  App.applyLang();
})();