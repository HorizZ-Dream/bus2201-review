/* BUS2201 复习站 — 双语层
 * 语言：'both'（英文正文 + 中文小字 + 中文界面，默认）、'en'（全英文）、'zh'（全中文）
 * 内容翻译来自 content/zh/*.zh.json，由 build.cjs 合并进 DATA.zh（英文原句 → 中文）。
 */
(function () {
  'use strict';
  const App = window.App;
  const D = () => window.DATA || {};

  /* ---------------- 语言状态 ---------------- */
  const LANGS = ['both', 'en', 'zh'];
  App.lang = App.store.get('lang', 'both');
  if (!LANGS.includes(App.lang)) App.lang = 'both';
  App.isZh = () => App.lang === 'zh';

  /** 静态壳文案（顶部导航与页脚）随语言切换 */
  function syncShellLang() {
    const isEn = App.lang === 'en';
    const navMap = {
      home: 'Home', types: 'Types', formulas: 'Formulas', flashcards: 'Cards',
      practice: 'Practice', papers: 'Papers', tools: 'Tools', progress: 'Progress', plan: 'Plan',
    };
    document.querySelectorAll('.nav a[data-view]').forEach(a => {
      if (!a.dataset.zh) a.dataset.zh = a.textContent;
      a.textContent = isEn ? (navMap[a.dataset.view] || a.dataset.zh) : a.dataset.zh;
    });
    const brandB = document.querySelector('.brand-text b');
    if (brandB) {
      if (!brandB.dataset.zh) brandB.dataset.zh = brandB.textContent;
      brandB.textContent = isEn ? 'BUS2201 Exam Sprint' : brandB.dataset.zh;
    }
    const skip = document.querySelector('a.skip');
    if (skip) {
      if (!skip.dataset.zh) skip.dataset.zh = skip.textContent;
      skip.textContent = isEn ? 'Skip to content' : skip.dataset.zh;
    }
    const footIn = document.querySelector('.foot-in');
    if (footIn) {
      if (!footIn.dataset.zhHtml) footIn.dataset.zhHtml = footIn.innerHTML;
      footIn.innerHTML = isEn
        ? '<div><b>BUS2201 Financial Management</b> · Runs locally in your browser; progress never leaves this device. '
          + '<span class="muted">Past papers and course materials belong to Lingnan University and course instructors; this site is for personal revision only and does not host original PDFs.</span></div>'
          + '<div class="muted small">Shortcuts: <kbd>/</kbd> or <kbd>Ctrl</kbd>+<kbd>K</kbd> search · <kbd>Esc</kbd> close dialog · <a href="#/about">About &amp; usage</a></div>'
        : footIn.dataset.zhHtml;
    }
  }

  App.applyLang = function () {
    document.documentElement.setAttribute('data-lang', App.lang);
    document.documentElement.lang = App.lang === 'en' ? 'en' : 'zh-CN';
    const b = document.getElementById('btn-lang');
    if (b) {
      b.textContent = App.lang === 'both' ? 'EN+中' : App.lang === 'en' ? 'EN' : '中';
      b.title = App.lang === 'both'
        ? '中英对照：英文正文 + 中文小字（点击切换）'
        : App.lang === 'en'
          ? 'English only (click to switch)'
          : '仅中文（点击切换）';
    }
    syncShellLang();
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

  /** 中文字典：英文原句 → 中文（本课程内容为英文） */
  App.zhTr = function (s) {
    const dict = (window.DATA && window.DATA.zh) || null;
    if (!dict || s == null) return null;
    const k = String(s);
    return Object.prototype.hasOwnProperty.call(dict, k) ? dict[k] : null;
  };

  /** 取当前语言的一句话（不生成双语块，适合卡片摘要/搜索） */
  App.pick = function (s) {
    if (s == null) return '';
    s = String(s);
    if (App.lang === 'zh') return App.zhTr(s) || App.tr(s) || s;
    return App.tr(s) || s;
  };

  /** 正文：英文优先，中文辅助（both 模式下英文在上、中文小字在下） */
  App.bmd = function (s) {
    if (s == null) return '';
    s = String(s);
    const en = App.tr(s), zh = App.zhTr(s);
    if (App.lang === 'zh') return App.md(zh || s);
    if (App.lang === 'en') return App.md(en || s);
    const primary = en || s, secondary = en ? s : zh;
    if (!secondary) return App.md(primary);
    return `<div class="bi"><div class="bi-en">${App.md(primary)}</div><div class="bi-zh">${App.md(secondary)}</div></div>`;
  };

  /** 标题/行内标签：英文 + 小号中文 */
  App.bt = function (s) {
    if (s == null) return '';
    s = String(s);
    const en = App.tr(s), zh = App.zhTr(s);
    if (App.lang === 'zh') return App.md(zh || s);
    if (App.lang === 'en') return App.md(en || s);
    const primary = en || s, secondary = en ? s : zh;
    if (!secondary) return App.md(primary);
    return `${App.md(primary)} <span class="zh-alt">${App.md(secondary)}</span>`;
  };

  /* ---------------- UI 文案（中文界面 → 英文模式） ---------------- */
  const UI_EN = {
    // 导航 / 外壳
    '首页': 'Home', '题型': 'Types', '知识点': 'Topics', '公式': 'Formulas', '闪卡': 'Flashcards',
    '刷题': 'Practice', '试卷': 'Papers', '工具': 'Tools', '进度': 'Progress', '计划': 'Plan',
    'BUS2201 考前复习': 'BUS2201 Exam Sprint',
    '跳到正文': 'Skip to content',
    '搜索（Ctrl+K 或 /）': 'Search (Ctrl+K or /)',
    '切换深色/浅色': 'Toggle theme',
    '菜单': 'Menu', '回到首页': 'Home', '主导航': 'Main navigation',
    '关于与使用说明': 'About & usage',
    '快捷键：按 / 或 Ctrl+K 可随时搜公式和真题': 'Tip: press / or Ctrl+K anytime to search formulas and past questions.',
    // 搜索
    '搜索知识点、公式、术语、题目、工具…（例如：NPV、WACC、CAPM、MACRS）': 'Search topics, formulas, terms, questions… (e.g. NPV, WACC, CAPM, MACRS)',
    '输入关键词搜索全站（↑↓ 选择，Enter 直达，Esc 关闭）。': 'Type to search across the site (↑↓ pick, Enter open, Esc close).',
    '没有匹配结果，换个英文缩写或更短的关键词试试。': 'No matches — try an abbreviation or a shorter keyword.',
    // 通用按钮与标签
    '全部': 'All', '全部主题': 'All topics', '全部 →': 'All →', '开始': 'Start', '保存': 'Save',
    '关闭': 'Close', '取消': 'Cancel', '确定': 'OK', '请确认': 'Please confirm', '打印': 'Print',
    '复制 TeX': 'Copy TeX', '复制按键': 'Copy keys', '按键流水': 'Keystrokes', '防错：': 'Tip: ', '已复制': 'Copied', '看解析': 'Show solution', '对答案': 'Check',
    '跳过': 'Skip', '下一题 →': 'Next →', '看结果': 'See results', '再来一组': 'Another set',
    '重做': 'Redo', '移除': 'Remove', '清空': 'Clear', '导入进度': 'Import', '导出进度': 'Export',
    '清空记录': 'Reset data', '标记已掌握': 'Mark mastered', '✓ 已掌握': '✓ Mastered',
    '已取消标记': 'Unmarked', '已标记掌握': 'Marked as mastered',
    '展开步骤与答案': 'Show steps & answer', '收起': 'Collapse',
    '显示答案与过程': 'Show answer & steps', '收起答案': 'Hide answer',
    '全部展开': 'Expand all', '全部收起': 'Collapse all',
    '刷本主题题': 'Drill this topic', '做 10 题': 'Take 10-Q check', '测 10 道题': 'Take 10-Q check',
    '刷本主题闪卡': 'Topic flashcards', '速过闪卡': 'Quick flashcards', '去学下一节': 'Next section',
    '开始刷题': 'Start practice', '复习计划': 'Study plan', '公式速查': 'Formula sheet',
    '计算器': 'Calculators', '错题本': 'Mistake log', '随机 10 题': '10 random Qs',
    '5 道计算': '5 calculations', '调整计划 →': 'Edit plan →',
    '判断': 'T/F', '单选': 'MCQ', '计算': 'Calc', '难': 'Exam',
    '正确 True': 'True', '错误 False': 'False', '输入数值': 'Enter value',
    '精解': 'Worked', '官方': 'Official',
    // 首页
    'BUS2201 财务管理 · 考前冲刺': 'BUS2201 Financial Management · Exam Sprint',
    '3 小时闭卷、禁用财务计算器、必须写步骤。直接从 28 个高频题型切入，边看真题拆解边练手。':
      '3-hour closed-book final, no financial calculator, full workings required. Drill the 28 recurring question types directly with worked past papers.',
    '已到考试时间': 'Exam time passed',
    '（可在「计划」页修改考期）': ' (update your exam date in Plan)',
    '闭卷 180 分钟 · 禁用财务计算器 · 答案保留 4 位小数 / 百分比 2 位小数':
      'Closed-book 180 min · no financial calculator · round to 4 d.p. (2 d.p. for %)',
    '天': 'd', '小时': 'h', '分': 'm',
    '距期末考试': 'Until final', '知识点进度': 'Sections mastered', '节（在主题页勾选）': 'sections (tick inside topics)',
    '可练题量': 'Practice pool', '自测题 + 历年真题': 'drills + past paper items',
    '累计正确率': 'Overall accuracy', '尚未开始作答': 'No attempts yet',
    '考前捷径': 'Fast track', '题型通关': 'Question Types', '立即通关 →': 'Start now →',
    '今天做什么': "Today's focus", '待过小节': 'Up next',
    '全部小节已勾选掌握，现在把时间留给题型通关、历年卷和错题。':
      'All sections are ticked off — put your remaining time into Question Types, past papers, and mistakes.',
    '今日刷题': 'Daily drill',
    '保持手感：每天至少刷 10 道混合题外加 5 道手算题，用普通科学计算器写满 4 位小数。':
      'Stay sharp: aim for 10 mixed questions plus 5 hand-calculated drills a day using a standard scientific calculator to 4 decimal places.',
    '暂未加载主题内容': 'No topics loaded', '请检查数据文件后刷新页面。': 'Check the data bundle and refresh the page.',
    '历年期末真题': 'Past Final Papers',
    // 知识点与主题页
    '知识点总览': 'Topics',
    '怎么看最省时间：先扫完「要点 + 公式」勾选掌握，再用闪卡默背关键定义，最后不看公式手算 10 道题。全程用普通科学计算器，步步写式子。':
      'Fastest workflow: skim key points and formulas, tick off mastered sections, lock in definitions with flashcards, then solve 10 questions by hand with a standard scientific calculator showing full steps.',
    '未找到该主题': 'Topic not found', '返回知识点': 'Back to topics',
    '本主题目录': 'On this page', '术语表': 'Glossary', '易错点': 'Watch out', '方法选择表': 'Method picker',
    '主题易错点': 'Topic pitfalls', '例题': 'Worked examples', '解题步骤': 'Steps',
    'English': 'English', '中文': 'Chinese', '说明': 'Definition', '讲次': 'Paper',
    '看到题干出现这些关键词，直接套对应方法：': 'Match these cues in the question directly to the method:',
    '题目情境 / 关键词': 'Cue / scenario', '用什么': 'Method to use',
    '这一章过完了？趁热检验一下': 'Done with this topic? Lock it in now',
    '立刻做 10 道本主题自测题，做错的会自动收进错题本，考前集中扫雷。':
      'Run a 10-question check on this topic — any misses go straight to your mistake log for last-day cleanup.',
    // 公式页
    '集中收录 8 大主题全部高频公式。考场虽附基础公式表，但哪些不给、每个符号指什么必须提前熟记；支持关键词筛选和一键复制 LaTeX。':
      'All high-frequency formulas across the 8 topics in one place. The exam includes a basic sheet, so know which formulas are omitted and what every symbol stands for. Filter by keyword or copy LaTeX.',
    '搜公式名、符号或用途（如 NPV、WACC、EAR）…': 'Filter by name, symbol, or use (e.g. NPV, WACC, EAR)…',
    '没有找到相关公式': 'No matching formulas',
    '换个关键词（比如输入符号或英文缩写），或点「全部」重置筛选。': 'Try another keyword (like a symbol or abbreviation), or click "All" to reset.',
    // 闪卡页
    '闪卡速背': 'Flashcards',
    '正面 · 点击或按空格翻面': 'Prompt · click or press Space',
    '背面 · 参考答案': 'Answer',
    '空格 / Y 翻面 · 1 不会 · 2 模糊 · 3 会 · ← → 切卡': 'Space / Y flip · 1 No · 2 Unsure · 3 Yes · ← → navigate',
    '当前筛选下没有闪卡': 'No flashcards in this filter',
    '点「全部主题」或切换别的主题继续刷卡。': 'Select "All topics" or pick another topic to keep going.',
    '✗ 不会': '✗ No', '~ 模糊': '~ Unsure', '✓ 会': '✓ Yes', '跳过 →': 'Skip →',
    // 题型通关
    '继续通关': 'Continue', '从第 1 型开始': 'Start with Type 1',
    'Section A · 概念选择': 'Section A · Concept MCQs',
    'Section B · 计算与论述': 'Section B · Calculations & Essays',
    '每型约 5–8 分钟': '~5–8 min per type',
    '题型清单暂未加载': 'No question types loaded',
    '请确认已生成题型数据后刷新页面。': 'Make sure the question-type data is built, then refresh.',
    '按考试顺序逐型突破': 'Walkthrough order',
    '✓ 已通关': '✓ Cleared',
    '← 全部题型': '← All types', '← 上一型': '← Prev type', '下一型 →': 'Next type →',
    '一眼识别：': 'How to spot it:',
    '变式题步骤': 'Worked steps',
    '✓ 答对了，这型稳了': "✓ Spot on — you've got this type.",
    '✗ 选错了，正确答案是 ': '✗ Not quite — correct answer: ',
    '答案': 'Answer', '输入数字（保留 4 位小数）': 'Enter value (4 d.p.)',
    '请先把所有空填完再交卷': 'Fill in every blank before checking.',
    '✓ 算对了（在容差范围内）': '✓ Correct (within tolerance).',
    '✗ 没对上，参考值：': '✗ Off target — expected: ',
    '提交判分': 'Check answer',
    '轮到你做': 'Your turn',
    '同型变式 · 单选': 'Twin MCQ',
    '同型变式 · 换数手算': 'Twin calculation · fresh numbers',
    '直接看步骤': 'Show steps',
    '全部题型都过完了': 'All question types cleared',
    '回列表复查薄弱题型，或去历年卷限时演练。': 'Review weaker types from the list, or sit a timed past paper.',
    '重标未过': 'Mark not cleared', '通关并进下一型 →': 'Clear & next →', '返回题型列表': 'Back to list',
    // 刷题 / 试卷 / 错题本
    '专项刷题': 'Practice Drills',
    '按期末题型组织的 192 道原创题：判断（T/F）、单选、手算计算。数值题默认按 4 位小数核对，容差内即算正确，错题自动收进错题本。':
      '192 original drills matching the final format: true/false, multiple choice, and hand calculations. Numerical answers are checked to 4 decimal places within tolerance, and misses auto-save to your mistake log.',
    '主题': 'Topic', '题型': 'Type', '难度': 'Level', '题数': 'Count',
    '混合': 'Mixed', '判断题': 'True/False', '不限': 'Any', '基础': 'Basic', '中等': 'Medium', '考试难度': 'Exam level',
    '当前为「专刷错题」模式，将只从错题本抽题，做对后可在错题本手动移除。':
      'Mistakes-only mode: drawing strictly from your mistake log. Remove items there once you solve them cleanly.',
    '本组结果': 'Set results', '正确率': 'Accuracy', '对 / 总': 'Correct / total', '错题': 'Missed questions',
    '稳拿高分。直接切「考试难度」加压，或者挑一份历年期末卷掐表 3 小时实战。':
      'Sharp work. Step up to Exam level or sit a timed 3-hour past paper next.',
    '基础已经站稳，但还有丢分点。点开下面错题，把没记牢的公式条件和正负号再过一遍。':
      'Solid footing, with a few leaks. Review the misses below — double-check formula conditions and cash-flow signs.',
    '这组漏洞偏多，先别硬刷。回对应主题把核心例题重算一遍，或去「题型通关」顺着步骤找感觉。':
      "Too many misses to push through blindly. Re-work the topic's examples or walk through Question Types first.",
    '这个筛选组合下暂时没有题': 'No questions match these filters',
    '放宽主题、题型或难度筛选再试一次。': 'Broaden the topic, type, or difficulty filter and try again.',
    '没有找到这道题': 'Question not found',
    '历年期末试卷': 'Past Final Papers',
    '6 份期末真题逐小题拆解，标有原卷页码与分值。先盖住答案自己动手写步骤，再展开核对思路与易错点。':
      '6 past final exams broken down subquestion by subquestion with original page numbers and marks. Write out your workings first, then reveal the solution to check steps and traps.',
    '暂未加载试卷数据': 'No past papers loaded', '数据打包完成后会显示在这里。': 'They will appear here once the data bundle is built.',
    '含官方解答': 'Official solutions', '逐题精解': 'Worked solutions', '打开 →': 'Open →',
    '考前实战建议：挑最近两年的卷子，只带普通科学计算器限时 3 小时整卷做完并写满过程，再逐题对步骤；丢分的题型直接回「题型通关」补漏。':
      'Exam drill tip: take the two most recent papers under a 3-hour timer with a basic scientific calculator, write every step out, then check your workings and patch weak spots in Question Types.',
    '未找到该份试卷': 'Paper not found', '返回试卷列表': 'Back to papers',
    '原始题面 PDF': 'Question PDF', '官方解答 PDF': 'Solution PDF',
    '专刷错题': 'Drill all mistakes',
    '确认清空全部错题记录？清空后无法恢复。': 'Clear your entire mistake log? This cannot be undone.',
    '错题本还是空的': 'Your mistake log is empty',
    '先去刷一组题，做错的题目会自动收进来方便考前扫雷。': 'Run a practice set first — any missed items land here automatically for pre-exam review.',
    '去刷第一组题': 'Start your first set',
    // 工具页
    '计算工具': 'Calculators',
    '日常复算用：把繁琐算术交给它，自己专心练公式选择和手写步骤；考场禁用财务计算器，最终还是得用普通科学计算器手算一遍。':
      'For checking homework and drills: let it handle tedious arithmetic while you focus on picking the right formula and writing steps. Remember to verify by hand on a basic scientific calculator for the exam.',
    '说明：此处按高精度算法计算，与纸质数表在第 3–4 位小数可能略有出入，核对步骤与思路即可。':
      'Note: computed at full floating-point precision, so the 3rd–4th decimal may differ slightly from printed tables. Focus on verifying your method.',
    '描述统计': 'Descriptive stats', '概率分布': 'Distributions', '计数与排列': 'Counting',
    '区间估计': 'Confidence intervals', '假设检验': 'Hypothesis tests', '线性回归': 'Linear regression', '临界值': 'Critical values',
    '粘贴一列数据 → 均值/中位数/标准差/四分位': 'Paste a list of numbers → mean / median / SD / quartiles',
    '正态 / 二项 / 泊松 / 超几何 / 指数 / 均匀': 'Normal / binomial / Poisson / hypergeometric / exponential / uniform',
    'nCr、nPr、阶乘': 'nCr, nPr, factorials', '均值/比例的置信区间与样本量': 'CIs and sample sizes for means and proportions',
    'z/t 检验、比例检验、p 值': 'z/t tests, proportion tests, p-values', '最小二乘、R²、预测区间': 'Least squares, R², prediction intervals',
    'z、t、χ²、F 查表值': 'z, t, χ², F critical values',
    '数据': 'Data', '分母：': 'Denominator:', '样本（n−1）': 'Sample (n−1)', '总体（n）': 'Population (n)',
    '至少输入 2 个数。': 'Enter at least 2 numbers.', '分布': 'Distribution',
    '均值 μ': 'Mean μ', '标准差 σ': 'SD σ', '区间下限 a（可空）': 'Lower bound a (optional)', '区间上限 b（可空）': 'Upper bound b (optional)',
    '试验次数 n': 'Trials n', '成功概率 p': 'Success prob p', 'λ（均值）': 'λ (mean)',
    '总体 N': 'Population N', '总体中成功数 K': 'Successes K', '抽取 n': 'Draw n', '率 λ（=1/均值）': 'Rate λ (=1/mean)',
    '下限 a': 'Lower a', '上限 b': 'Upper b', '均值 CI': 'Mean CI', '比例 CI': 'Proportion CI',
    '样本量（均值）': 'Sample size (mean)', '样本量（比例）': 'Sample size (prop)',
    '样本均值 x̄': 'Sample mean x̄', '样本标准差 s': 'Sample SD s', '样本量 n': 'Sample size n', '置信水平（0.95）': 'Confidence (0.95)',
    'σ 已知（用 z）': 'σ known (z)', '样本比例 p̂（0.35）': 'Sample prop p̂ (0.35)', '总体标准差 σ': 'Population SD σ',
    '允许误差 E': 'Margin E', '估计比例 p（保守用 0.5）': 'Est. p (0.5 conservative)', '允许误差 E（0.03）': 'Margin E (0.03)',
    '备择假设': 'Alternative', '显著性水平 α': 'Significance α', 'H₀ 的 μ₀': 'Null μ₀', 'σ 已知（z 检验）': 'σ known (z test)',
    '样本比例 p̂（0.42）': 'Sample prop p̂ (0.42)', 'H₀ 的 p₀（0.35）': 'Null p₀ (0.35)',
    '双侧 H₁: ≠': 'Two-sided H₁: ≠', '右尾 H₁: >': 'Right-tailed H₁: >', '左尾 H₁: <': 'Left-tailed H₁: <',
    'x 数据（逗号或空格分隔）': 'x values (comma or space separated)', 'y 数据（数量与 x 相同）': 'y values (same length as x)',
    '预测点 x₀': 'Predict at x₀', 'x 与 y 数量要相同且至少 3 对。': 'x and y need the same length (at least 3 pairs).',
    '上侧概率 p（0.05）': 'Upper-tail p (0.05)', '自由度 df': 'df', '分子 df₁': 'Numerator df₁', '分母 df₂': 'Denominator df₂',
    '尾数 1 或 2': 'Tails (1 or 2)', 'α（0.05）': 'α (0.05)', '临界值 z': 'Critical z', '临界值 t': 'Critical t',
    'χ² 临界值': 'Critical χ²', 'F 临界值': 'Critical F', '标准误': 'Standard error', '标准误 SE': 'SE', '误差限 ME': 'Margin of error',
    '下限': 'Lower', '上限': 'Upper', '自由度': 'df', '临界值': 'Critical value', 'p 值': 'p-value', '结论': 'Conclusion',
    '拒绝 H₀': 'Reject H₀', '不拒绝 H₀': 'Do not reject H₀',
    '总和 Σx': 'Sum Σx', '中位数': 'Median', '众数': 'Mode', '极差': 'Range',
    '样本方差 s²': 'Sample var s²', '总体方差 σ²': 'Pop var σ²', '总体标准差 σ': 'Pop SD σ',
    '变异系数 CV': 'CV', 'IQR = Q3 − Q1': 'IQR = Q3 − Q1', '最小值 / 最大值': 'Min / max',
    // 进度页
    '复习进度': 'Progress',
    '所有勾选、作答与错题记录都只保存在当前浏览器（localStorage）。换设备或清理缓存前，记得在底部导出备份。':
      "All ticked sections, drill scores, and mistakes stay strictly in this browser's localStorage. Export a backup below before switching devices or clearing site data.",
    '知识点掌握': 'Sections mastered', '累计做题': 'Total attempts', '连续学习': 'Study streak',
    '标记「会」/ 已过': 'Known / reviewed', '去看看 →': 'Open →',
    '分主题': 'By topic', '掌握': 'Mastered', '做题': 'Attempts', '练 10 题': 'Drill 10',
    '最近做题': 'Recent activity',
    '已导入进度': 'Progress imported', '导入失败：不是有效的进度文件': 'Import failed: invalid backup JSON', '已清空': 'Data cleared',
    '确认清空全部学习记录（掌握进度、作答、错题、闪卡）？已导出的备份不受影响。':
      'Reset all study data (mastered sections, scores, mistakes, flashcards)? Exported backup files are unaffected.',
    '导出的 JSON 文件可以传到另一台设备，点「导入进度」原样恢复。':
      'Copy the exported JSON to another device and click "Import" to restore your progress.',
    // 计划页
    '考前计划': 'Study Plan',
    '把你还没掌握的小节均摊到考前每一天；在主题页勾选「已掌握」后，清单会自动缩减并重算节奏。':
      'Spreads your remaining sections across the days left until the exam. Tick sections off inside each topic to auto-update the daily pace.',
    '考试时间': 'Exam date & time',
    '默认日期为占位（3 小时闭卷），请改成你本学期的真实考试时间':
      'Placeholder date (3-hour closed-book final) — update this to your actual exam slot.',
    '已更新考试时间': 'Exam date updated',
    '距考试': 'Days left', '剩余知识点': 'Sections left', '建议每天': 'Daily target', '全部节数': 'Total sections',
    '接下来 7 天': 'Next 7 days', '待掌握清单': 'Remaining sections',
    '全部小节已勾选掌握，去刷历年卷和错题吧。': 'All sections are mastered — focus on past papers and mistakes now.',
    '机动 / 补漏': 'Buffer / catch-up', '（没有剩余节，刷题即可）': '(No sections left — run drills)',
    '今天': 'Today', '明天': 'Tomorrow',
    '考前 3 天冲刺建议：': 'Final 3-day sprint playbook:',
    '先用 1 天走完「题型通关」28 个高频题型，确保 Section B 每类大题都知道起手式和避坑点。':
      'Spend Day 1 clearing all 28 Question Types so you recognize the opening step and traps for every Section B problem.',
    '每天掐表 3 小时整卷做 1 份近期期末真题（只用普通科学计算器，写清公式与 4 位小数步骤），当场核对丢分环节。':
      'Sit one recent past paper per day under a strict 3-hour timer with a basic scientific calculator, writing out formulas and 4-decimal steps, then review every lost mark immediately.',
    '考前最后一晚不再开新内容：集中清零「错题本」、默背公式表里没给的公式（如 CAPM 变式、WACC、MACRS 税盾），睡前速过一遍闪卡。':
      'Skip new material on the final night: clear your Mistake Log, drill formulas omitted from the exam sheet (CAPM rearrangements, WACC, MACRS tax shield), and run a quick flashcard sweep.',
    // 关于页
    '课程': 'Course', '中文名': 'Chinese title', '开课院系': 'Department', '考试形式': 'Exam format',
    '3 小时 · 100 分 · Section A 10 MCQ + Section B 综合题 · 无财务计算器':
      '3 hours · 100 marks · Section A 10 MCQs + Section B problems · no financial calculator',
    '3 小时闭卷 · 100 分 · Section A 10 MCQ + Section B 综合题 · 禁用财务计算器':
      '3-hour closed-book · 100 marks · Section A 10 MCQs + Section B problems · no financial calculator',
    '考场只给基础公式表、禁用财务计算器，且要求写明计算过程。平时练习务必用普通科学计算器把每一步算到 4 位小数（百分比 2 位小数），拿稳步骤分。':
      'Only a basic formula sheet is provided, financial calculators are prohibited, and full workings are graded. Practise with a standard scientific calculator to 4 decimal places (2 for percentages) so you capture method marks.',
    '内容怎么来的': 'How the content is organized',
    '全站考点紧扣 2023-24 至 2025-26 三个学年的 6 份 BUS2201 期末真题整理，按 Section A 概念选择与 Section B 综合计算拆成 28 个高频题型与 8 大核心主题。':
      'Built directly around 6 BUS2201 final papers (2023-24 through 2025-26), distilled into 28 recurring question types and 8 core topics covering both Section A MCQs and Section B calculations/essays.',
    '历年卷题面以精简要点呈现，并保留原卷页码索引（L1–L6 对应 6 份试卷）；未附官方评分标准的题目，所有推导步骤与数值结果均经脚本逐项复算核验。':
      'Past paper items are condensed to their key numbers and requirements with original page references (L1–L6). Where official marking keys are unavailable, every derivation and numerical answer has been independently verified by script.',
    '192 道原创自测题与 201 张闪卡围绕真题考点重新设计情境与数字，数值题内置合理容差，方便反复练手。':
      'The 192 original drills and 201 flashcards test the exact same concepts with fresh scenarios and numbers, graded with practical rounding tolerances.',
    '右上角「EN+中 / EN / 中」可随时切换显示：默认英文为主、中文小字对照，方便熟悉英文考题表述的同时快速抓住思路。':
      'Use the top-right "EN+中 / EN / 中" toggle anytime: English with compact Chinese cues is on by default so you stay comfortable with exam phrasing while reading fast.',
    '版权说明：BUS2201 历年期末试卷及课程资料的版权归 Lingnan University 及相关授课教师所有。本站仅保留个人备考用的考点梳理、题型改写与独立练习，不包含亦不传播原始试卷 PDF。':
      'Copyright notice: past exam papers and course materials belong to Lingnan University and course instructors. This site contains only personal study notes, rewritten walkthroughs, and original practice items, and does not host or distribute original PDFs.',
    '核心主题': 'Topics', '知识小节': 'Sections', '必考公式': 'Formulas', '精讲例题': 'Worked examples',
    '原创自测题': 'Original drills', '速背闪卡': 'Flashcards', '真题小题': 'Past paper items',
    '中文对照词条': 'Chinese support entries', '更新时间': 'Last built',
    '全部内容静态打包，打开网页即可直接使用，无需联网请求后端。':
      'Everything is statically bundled — open the page and study offline with zero backend dependency.',
    '使用说明': 'How to use',
    '零依赖运行：打开网页即可离线使用，做题、查公式和计算器均在浏览器本地执行。':
      'Offline-ready: drills, formula filtering, and calculators all run locally in your browser.',
    '本地存储：掌握进度、作答记录、错题本与自定义考期保存在浏览器 localStorage（键名 bus2201-review-v1），换设备请前往「进度」页导出或导入。':
      'Local storage: mastery ticks, drill history, mistake log, and your custom exam date live in localStorage (key bus2201-review-v1). Transfer across devices via Progress → Export / Import.',
    '语言与主题：右上角可切换「EN+中 / EN / 中」三种对照模式以及浅色／深色主题，适配不同复习环境。':
      'Display modes: switch between EN+中, EN, and 中 or toggle light/dark mode from the top bar.',
    '常用快捷键：按 / 或 Ctrl+K 随时站内搜索；闪卡页按空格翻面、1/2/3 标记熟练度、左右方向键切卡；Esc 关闭弹窗。':
      'Shortcuts: / or Ctrl+K to search; on flashcards, Space flips, 1/2/3 rate confidence, ←/→ switch cards; Esc closes dialogs.',
  };

  /** 动态文案：数字/变量拼出来的句子 */
  const PATTERNS = [
    [/^按 6 份历年期末卷高频顺序排好 (\d+) 类题：.*$/, m => `${m[1]} recurring exam types in paper order: one worked past question, then a fresh twin to test yourself — no textbook detour.`],
    [/^按 6 份历年期末卷出题顺序拆成 (\d+) 个必考题型：.*$/, m => `${m[1]} exam question types ordered like the 6 past papers: study one worked past item, then solve a twin with fresh numbers. Start here if you are short on time.`],
    [/^按考试知识链条整理成 (\d+) 个主题、(\d+) 个小节与 (\d+) 道自测题：.*$/, m => `${m[1]} topics, ${m[2]} sections, and ${m[3]} drills ordered by exam flow — key takeaways, formulas, worked examples, and common traps only.`],
    [/^合上笔记自己想答案，比反复通读管用得多。共 (\d+) 张卡，.*$/, m => `Recalling from memory beats passive re-reading. ${m[1]} cards shuffled each run — mark "No" to see a card again right away until it sticks.`],
    [/^刷题时做错的题会自动归档到这里（当前 (\d+) 道）。.*$/, m => `Every missed drill lands here automatically (${m[1]} currently). Re-work them before exam day and remove an item only once you solve it cleanly.`],
    [/^已通关 (\d+)\/(\d+)$/, m => `Cleared ${m[1]}/${m[2]}`],
    [/^已答 (\d+) 题$/, m => `${m[1]} attempted`],
    [/^今日目标 (\d+) 节$/, m => `Target: ${m[1]} today`],
    [/^其余 (\d+) 节排在「计划」页$/, m => `${m[1]} more scheduled in Plan`],
    [/^已练 (\d+) 题 · 对 (\d+)$/, m => `${m[1]} done · ${m[2]} right`],
    [/^(\d+) 大核心主题$/, m => `${m[1]} Core Topics`],
    [/^真题拆解 · (.+)$/, m => `Worked past question · ${m[1]}`],
    [/^([\d–-]+) 分$/, m => `${m[1]} marks`],
    [/^编号「(.+)」暂无对应内容，.*$/, m => `No content found for topic "${m[1]}". Go back and pick another topic.`],
    [/^题号 (.+) 不存在，.*$/, m => `Question ID ${m[1]} was not found. Start a fresh set from the question bank.`],
    [/^试卷编号 (.+) 不存在。$/, m => `Paper ID ${m[1]} was not found.`],
    [/^部分主题仍在整理中：(.+)。已上线主题均可直接使用。$/, m => `Still being compiled: ${m[1]}. All other topics are ready to use.`],
    [/^掌握 (\d+)\/(\d+) 节 · 正确率 (—|\d+%)$/, m => `${m[1]}/${m[2]} sections · accuracy ${m[3]}`],
    [/^掌握 (\d+)\/(\d+) 节$/, m => `${m[1]}/${m[2]} sections`],
    [/^(\d+) 公式 · (\d+) 题$/, m => `${m[1]} formulas · ${m[2]} Qs`],
    [/^正确率 (—|\d+%)$/, m => `Accuracy ${m[1]}`],
    [/^最近 (\d+) 天刷题记录，颜色越深题量越多$/, m => `Last ${m[1]} days — darker squares mean more drills completed`],
    [/^(\d+) 天$/, m => `${m[1]} days`],
    [/^(\d+) 节$/, m => `${m[1]} sections`],
    [/^(\d+) 个公式$/, m => `${m[1]} formulas`],
    [/^(\d+) 小题$/, m => `${m[1]} items`],
    [/^已掌握 (\d+) 节，还剩 (\d+) 节；按当前考期每天需过 (\d+) 节。.*$/, m => `${m[1]} mastered, ${m[2]} left — ${m[3]} sections/day needed. Tight schedule: prioritize Question Types and worked-example sections.`],
    [/^已掌握 (\d+) 节，还剩 (\d+) 节；每天推进 (\d+) 节即可。.*$/, m => `${m[1]} mastered, ${m[2]} left — ${m[3]} sections/day keeps you on track. Reserve the last 1–2 days for past papers and mistakes.`],
    [/^未来 7 天按每天 (\d+) 节可安排 (\d+) 节，其余 (\d+) 节顺延在后；.*$/, m => `The next 7 days fit ${m[2]} sections at ${m[1]}/day (${m[3]} follow after). Short on time? Prioritize high-mark Section B calculation types.`],
    [/^今天 · (.+)$/, m => `Today · ${m[1]}`],
    [/^明天 · (.+)$/, m => `Tomorrow · ${m[1]}`],
    [/^周([日一二三四五六]) · (.+)$/, m => `${({ 日: 'Sun', 一: 'Mon', 二: 'Tue', 三: 'Wed', 四: 'Thu', 五: 'Fri', 六: 'Sat' })[m[1]]} · ${m[2]}`],
    [/^本组对 (\d+)$/, m => `${m[1]} right`],
    [/^错 (\d+) 次$/, m => `missed ${m[1]}×`],
    [/^今日 (\d+) 题$/, m => `${m[1]} today`],
    [/^全部主题（(\d+) 题）$/, m => `All topics (${m[1]})`],
    [/^(.+)（(\d+)）$/, m => `${m[1]} (${m[2]})`],
    [/^全部 (\d+)$/, m => `All ${m[1]}`],
    [/^判断 (\d+)$/, m => `T/F ${m[1]}`],
    [/^单选 (\d+)$/, m => `MCQ ${m[1]}`],
    [/^计算 (\d+)$/, m => `Calc ${m[1]}`],
    [/^答案 (\d+)$/, m => `Answer ${m[1]}`],
    [/^题 p\.(\d+)$/, m => `Q p.${m[1]}`],
    [/^解 p\.(\d+)$/, m => `Sol. p.${m[1]}`],
    [/^ (\d+) 页$/, m => ` ${m[1]} pp.`],
  ];

  /** UI 文本：默认 both / zh 模式保留中文界面；en 模式切换为英文界面 */
  App.trText = function (s) {
    if (s == null || App.lang !== 'en') return s;
    const str = String(s);
    if (Object.prototype.hasOwnProperty.call(UI_EN, str)) return UI_EN[str];
    for (let i = 0; i < PATTERNS.length; i++) {
      const m = str.match(PATTERNS[i][0]);
      if (m) return PATTERNS[i][1](m, str);
    }
    return str;
  };

  /** 由外部补充词条 */
  App.addUI = function (dict) { Object.assign(UI_EN, dict); };

  App.applyLang();
})();
