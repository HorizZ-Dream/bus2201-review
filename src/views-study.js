/* DOTE2011 复习站 — 学习类页面：首页 / 知识点 / 主题详情 / 公式 / 闪卡 */
(function () {
  'use strict';
  const App = window.App;
  const h = App.h;
  const UI = App.ui;
  const S = window.S;
  const D = () => window.DATA;

  /* =========================================================
   * 首页
   * ======================================================= */
  App.views.home = function () {
    const page = h('div', { class: 'page stack' });
    const meta = D().meta || {};
    const exam = App.examDate();

    // 倒计时
    const cdBox = h('div', { class: 'countdown' });
    const cdNote = h('div', { class: 'muted small' });
    const paintCd = () => {
      const c = App.countdown(exam);
      cdBox.innerHTML = '';
      if (c.past) {
        cdBox.append(h('b', null, '已结束'), h('span', { class: 'muted' }, '（可在「计划」里改考试时间）'));
        cdNote.textContent = meta.examNote || '';
      } else {
        cdBox.append(h('b', null, c.d), h('span', { class: 'muted' }, '天'), h('b', null, c.h), h('span', { class: 'muted' }, '小时'), h('b', null, c.m), h('span', { class: 'muted' }, '分'));
        cdNote.textContent = `${exam.toLocaleString('zh-CN', { month: 'long', day: 'numeric', weekday: 'short', hour: '2-digit', minute: '2-digit' })} · 闭卷 ${meta.examMinutes || 180} 分钟`;
      }
    };
    paintCd();
    const timer = setInterval(paintCd, 30000);
    App.onLeave(() => clearInterval(timer));

    const all = UI.topics();
    const totalSec = all.reduce((a, t) => a + (t.sections || []).length, 0);
    const doneSec = (App.store.get('sections', {}) && Object.values(App.store.get('sections', {})).filter(v => v === 'done').length) || 0;
    const nQ = all.reduce((a, t) => a + (t.questions || []).length, 0) + UI.papers().reduce((a, p) => a + (p.problems || []).length, 0);
    const answers = App.store.get('answers', {});
    let nAns = 0, nOk = 0;
    Object.values(answers).forEach(r => { nAns += r.n; nOk += r.ok; });

    const heroNode = h('section', { class: 'hero' },
      h('div', { class: 'badge gold' }, D().meta.term || ''),
      h('h1', { style: { marginTop: '.4rem' } }, (D().meta && D().meta.siteTitle) || '期末复习'),
      h('div', { class: 'sub' }, (D().meta && D().meta.tagline) || ''),
      h('div', { class: 'hero-stats' },
        h('div', { class: 'hero-stat' }, h('span', null, '距期末考试'), cdBox, cdNote),
        h('div', { class: 'hero-stat' }, h('span', null, '知识点掌握'), h('b', null, `${doneSec}/${totalSec}`), h('div', { class: 'muted tiny' }, '节（点开主题标记）')),
        h('div', { class: 'hero-stat' }, h('span', null, '可练题目'), h('b', null, nQ), h('div', { class: 'muted tiny' }, '原创题 + 练习卷')),
        h('div', { class: 'hero-stat' }, h('span', null, '累计正确率'), h('b', null, nAns ? UI.fmtPct(nOk / nAns) : '—'), h('div', { class: 'muted tiny' }, nAns ? `已做 ${nAns} 题` : '还没开始做题'))),
      h('div', { class: 'btn-row mt2' },
        h('a', { class: 'btn primary', href: '#/types' }, '题型通关'),
        h('a', { class: 'btn', href: '#/practice' }, '刷题'),
        h('a', { class: 'btn', href: '#/plan' }, '今日计划'),
        h('a', { class: 'btn', href: '#/formulas' }, '公式速查'),
        h('a', { class: 'btn ghost', href: '#/tools' }, '计算器')));
    page.append(heroNode);

    if ((D().meta.missing || []).length) {
      page.append(h('div', { class: 'callout warn' }, `内容生成中：以下主题暂时还没有数据 —— ${D().meta.missing.map(id => App.topicName(id)).join('、')}。已有主题可以正常使用。`));
    }

    // 题型通关入口
    if (window.DATA && window.DATA.types && (window.DATA.types.types || []).length) {
      const ts = window.DATA.types.types;
      page.append(h('a', { class: 'card card-hover card-link', href: '#/types', style: { display: 'block', borderColor: 'var(--line-strong)' } },
        h('div', { class: 'row between' },
          h('div', null,
            h('div', { class: 'row', style: { gap: '.5rem', alignItems: 'center' } },
              h('span', { class: 'badge gold' }, '快速复习'),
              h('b', null, '题型通关')),
            h('div', { class: 'muted small', style: { marginTop: '.2rem' } }, `按 past paper 题型顺序走：${ts.length} 个题型，先看真题再做同类题，不用先读理论。`)),
          h('span', { class: 'btn small primary' }, '开始 →'))));
    }

    // 今日建议
    const left = UI.unitsLeft();
    const per = UI.perDay();
    const today = left.slice(0, per);
    const week = App.store.get('daily', {})[App.dayKey(Date.now())] || { n: 0, ok: 0 };
    page.append(h('div', { class: 'section-title' }, h('h2', null, '今天做什么'), h('div', { class: 'line' }), h('a', { class: 'small', href: '#/plan' }, '完整计划 →')));
    page.append(h('div', { class: 'grid wide' },
      h('div', { class: 'card' },
        h('div', { class: 'row between' }, h('h3', { class: 'mb0' }, '继续复习'), h('span', { class: 'badge' }, `建议今天 ${per} 节`)),
        left.length ? h('ol', { class: 'steps', style: { marginTop: '.6rem' } }, today.slice(0, 6).map(u => h('li', null,
          h('a', { href: `#/topic/${u.topic}?at=${u.section}`, html: App.pick(u.title) }),
          h('span', { class: 'muted small' }, ' · ' + App.topicName(u.topic))))) : h('p', { class: 'muted mt1' }, '所有知识点都标记掌握了，去刷题巩固吧。'),
        today.length > 6 ? h('div', { class: 'muted small' }, `…今天计划共 ${today.length} 节，见「计划」页`) : null,
        h('div', { class: 'btn-row mt1' },
          h('a', { class: 'btn small', href: today.length ? `#/topic/${today[0].topic}?at=${today[0].section}` : '#/practice' }, '从第一节开始'),
          h('a', { class: 'btn small ghost', href: '#/flashcards' }, '先过闪卡'))),
      h('div', { class: 'card' },
        h('div', { class: 'row between' }, h('h3', { class: 'mb0' }, '今天的题'), h('span', { class: 'badge ' + (week.n ? 'ok' : '') }, `${week.n} 题 / 对 ${week.ok}`)),
        h('p', { class: 'muted small mt1' }, '每天 10 题，考前一天只过错题与公式。'),
        h('div', { class: 'btn-row' },
          h('a', { class: 'btn primary small', href: '#/practice?n=10' }, '每日 10 题'),
          h('a', { class: 'btn small', href: '#/practice?type=num&n=5' }, '5 道计算'),
          h('a', { class: 'btn small ghost', href: '#/wrong' }, '错题本')),
        h('div', { class: 'divider' }),
        UI.heatmap(28))));

    // 主题
    page.append(h('div', { class: 'section-title' }, h('h2', null, `${all.filter(t => t.id !== 'review').length} 个主题`), h('div', { class: 'line' }), h('a', { class: 'small', href: '#/topics' }, '全部 →')));
    page.append(h('div', { class: 'grid' }, all.filter(t => t.id !== 'review').map(t => UI.topicCard(t))));

    // 试卷
    if (UI.papers().length) {
      page.append(h('div', { class: 'section-title' }, h('h2', null, '练习卷与作业'), h('div', { class: 'line' }), h('a', { class: 'small', href: '#/papers' }, '全部 →')));
      page.append(h('div', { class: 'grid' }, UI.papers().slice(0, 4).map(p => h('a', { class: 'card card-hover card-link', href: '#/paper/' + p.id },
        h('div', { class: 'row between' }, h('h3', { class: 'mb0' }, p.short || p.title), h('span', { class: 'badge' }, (p.problems || []).length + ' 题')),
        h('div', { class: 'muted small mt1' }, p.coverage || p.title)))));
    }

    return page;
  };

  /* =========================================================
   * 知识点总览
   * ======================================================= */
  App.views.topics = function () {
    const page = h('div', { class: 'page stack' });
    const all = UI.topics();
    const nQ = all.reduce((a, t) => a + (t.questions || []).length, 0);
    page.append(h('div', null,
      h('h1', null, '知识点'),
      h('p', { class: 'muted' }, `按讲义顺序整理：每个主题包含要点、公式、课堂例题、易错点与原创练习。共 ${all.length} 个主题、${all.reduce((a, t) => a + (t.sections || []).length, 0)} 节、${nQ} 道原创题。`)));
    const order = ['desc', 'prob', 'rv1', 'rv2', 'samp', 'est', 'test', 'reg', 'review'];
    const sorted = all.slice().sort((a, b) => order.indexOf(a.id) - order.indexOf(b.id));
    page.append(h('div', { class: 'grid' }, sorted.map(t => UI.topicCard(t))));
    page.append(h('div', { class: 'callout tip mt2' }, '建议顺序：先把每个主题的「要点 + 公式」过一遍并标记掌握，再用闪卡做主动回忆，最后刷题。练习时用非财务计算器，并写出每一步。'));
    return page;
  };

  /* =========================================================
   * 主题详情
   * ======================================================= */
  App.views.topic = function (args, query) {
    const id = args[0];
    const t = UI.topic(id);
    if (!t) {
      return h('div', { class: 'page' }, UI.empty('这个主题还没有内容', '数据文件的 id 是 ' + id + '，可能还在整理中。', h('a', { class: 'btn mt1', href: '#/topics' }, '返回知识点')));
    }
    App.store.set('lastTopic', id);
    const page = h('div', { class: 'page' });
    const st = App.topicStats(id);

    // 头部
    page.append(h('div', { class: 'card' },
      h('div', { class: 'topic-head' },
        h('div', { class: 'grow' },
          h('div', { class: 'row', style: { gap: '.4rem' } },
            h('a', { class: 'small muted', href: '#/topics' }, '知识点'),
            h('span', { class: 'muted' }, '/'),
            h('span', { class: 'small' }, App.pick(t.title))),
          h('h1', { style: { margin: '.2rem 0 .1rem' } }, App.lang === 'zh' ? t.title : (t.titleEn || t.title)),
          h('div', { class: 'muted' }, App.lang === 'zh' ? (t.titleEn || '') : (App.lang === 'both' ? t.title : '')),
          h('p', { class: 'mt1', html: App.bmd(t.overview || '') }),
          h('div', { class: 'chips' }, (t.lecs || []).map(n => h('span', { class: 'badge accent' }, 'L' + n)))),
        h('div', { style: { minWidth: '190px' } },
          h('div', { class: 'small muted' }, `掌握 ${st.done}/${st.sections} 节 · 正确率 ${st.acc == null ? '—' : UI.fmtPct(st.acc)}`),
          UI.meter(st.mastery),
          h('div', { class: 'btn-row mt1' },
            h('a', { class: 'btn small primary', href: `#/practice?topic=${id}&n=10` }, '刷本主题题'),
            h('a', { class: 'btn small', href: `#/flashcards?topic=${id}` }, '闪卡'))))));

    // 讲义列表
    if ((t.lectures || []).length) {
      page.append(h('div', { class: 'chips mt2' }, t.lectures.map(l =>
        h('a', { class: 'chip', href: App.fileHref(l.file, 1), target: '_blank', rel: 'noopener', title: '打开讲义 PDF' },
          `L${l.lec} · ${App.lang === 'zh' ? (l.titleZh || l.title) : (l.title || '')}`, h('span', { class: 'muted tiny' }, ` ${l.pages || ''} 页`)))));
    }

    // 目录 + 正文
    const toc = h('nav', { class: 'toc card flat', 'aria-label': '本节目录' },
      h('div', { class: 'toc-title' }, '本主题目录'),
      h('ol', null, (t.sections || []).map((s, i) => h('li', null, h('a', { href: `#/topic/${id}?at=${s.id}&keep=1`, class: App.sectionState(s.id) === 'done' ? 'done' : '', html: `${i + 1}. ${App.pick(s.title)}` })))),
      h('div', { class: 'divider' }),
      h('ol', null,
        h('li', null, h('a', { href: `#/topic/${id}?at=glossary-${id}&keep=1` }, '术语表')),
        h('li', null, h('a', { href: `#/topic/${id}?at=pitfalls-${id}&keep=1` }, '易错点')),
        h('li', null, h('a', { href: `#/topic/${id}?at=decision-${id}&keep=1` }, '方法选择表'))));

    const body = h('div', { class: 'stack' });

    (t.sections || []).forEach((s, idx) => {
      const done = App.sectionState(s.id) === 'done';
      const btn = h('button', {
        class: 'btn small ' + (done ? '' : 'ghost'),
        onclick: () => {
          const now = App.sectionState(s.id) === 'done';
          App.setSectionState(s.id, now ? '' : 'done');
          btn.textContent = now ? '标记已掌握' : '✓ 已掌握';
          btn.className = 'btn small ' + (now ? 'ghost' : 'primary');
          const link = toc.querySelector(`a[href*="${s.id}"]`);
          if (link) link.classList.toggle('done', !now);
          App.toast(now ? '已取消标记' : '标记为已掌握');
        },
      }, done ? '✓ 已掌握' : '标记已掌握');
      if (done) btn.classList.add('primary');

      const card = h('section', { class: 'card section-card', id: s.id },
        h('div', { class: 'row between', style: { alignItems: 'flex-start' } },
          h('div', null,
            h('h2', { style: { marginBottom: '.2rem' }, html: `${idx + 1}. ${App.bt(s.title)}` }),
            UI.refs(s.refs)),
          btn),
        s.points && s.points.length ? h('ul', { class: 'points' }, s.points.map(p => h('li', { html: App.bmd(p) }))) : null,
        (s.formulas || []).length ? h('div', { class: 'mt1' }, h('h3', { class: 'small muted', style: { letterSpacing: '.08em' } }, '公式'), s.formulas.map(f => UI.formulaBlock(f))) : null,
        (s.examples || []).length ? h('div', { class: 'mt2' }, h('h3', { class: 'small muted', style: { letterSpacing: '.08em' } }, '例题'), s.examples.map(e => UI.exampleBlock(e))) : null,
        (s.pitfalls || []).length ? h('div', { class: 'mt2' }, h('div', { class: 'callout warn' }, h('b', null, '易错点'), h('ul', { class: 'pitfall-list', style: { margin: '.3em 0 0' } }, s.pitfalls.map(p => h('li', { html: App.md(p) }))))) : null,
        (s.excel || []).length ? h('div', { class: 'mt1' }, h('div', { class: 'callout' }, h('b', null, 'Excel'), h('ul', { style: { margin: '.3em 0 0' } }, s.excel.map(x => h('li', null, h('code', null, x.fn), ' — ', h('span', { html: App.md(x.use) }), x.ref ? h('span', null, ' ', App.refLinks(x.ref)) : null))))) : null,
        (s.tips || []).length ? h('div', { class: 'mt1' }, s.tips.map(x => h('div', { class: 'callout tip', html: App.md(x) }))) : null);
      body.append(card);
    });

    // 术语表
    if ((t.glossary || []).length) {
      const g = h('section', { class: 'card section-card', id: `glossary-${id}` },
        h('h2', null, '术语表'),
        h('table', { class: 'table' },
          h('thead', null, h('tr', null, h('th', null, 'English'), h('th', null, '中文'), h('th', null, '说明'), h('th', null, '讲次'))),
          h('tbody', null, t.glossary.map(x => h('tr', null,
            h('td', null, x.en), h('td', null, x.zh), h('td', { html: App.bmd(x.def) }),
            h('td', null, x.lec ? App.lecLink(x.lec, null, 'L' + x.lec) : ''))))));
      body.append(g);
    }

    // 易错点
    if ((t.pitfalls || []).length) {
      body.append(h('section', { class: 'card section-card', id: `pitfalls-${id}` },
        h('h2', null, '主题易错点'),
        h('ul', { class: 'pitfall-list' }, t.pitfalls.map(p => h('li', null,
          h('span', { html: App.bmd(p.text || String(p)) }),
          p.lec ? h('span', null, ' ', App.lecLink(p.lec, null, 'L' + p.lec)) : null)))));
    }

    // 决策表
    if ((t.decision || []).length) {
      body.append(h('section', { class: 'card section-card', id: `decision-${id}` },
        h('h2', null, '方法选择表'),
        h('p', { class: 'muted small' }, '看到题干里的这些词，就用对应的方法。'),
        h('table', { class: 'table' },
          h('thead', null, h('tr', null, h('th', null, '题目情境 / 关键词'), h('th', null, '用什么'))),
          h('tbody', null, t.decision.map(d => h('tr', null, h('td', { html: App.bmd(d.when) }), h('td', { html: App.bmd(d.use) })))))));
    }

    page.append(h('div', { class: 'with-toc mt2' }, toc, body));

    // 底部行动
    page.append(h('div', { class: 'card mt2 row between' },
      h('div', null, h('b', null, '这一主题看完了？'), h('div', { class: 'muted small' }, '用 10 道题检验一下，错的会自动进错题本。')),
      h('div', { class: 'btn-row' },
        h('a', { class: 'btn primary', href: `#/practice?topic=${id}&n=10` }, '做 10 题'),
        h('a', { class: 'btn', href: `#/flashcards?topic=${id}` }, '过闪卡'))));
    return page;
  };

  /* =========================================================
   * 公式速查
   * ======================================================= */
  App.views.formulas = function (args, query) {
    const page = h('div', { class: 'page' });
    const topicsWithF = UI.topics().filter(t => (t.sections || []).some(s => (s.formulas || []).length));
    let curTopic = query.topic || '';
    let q = query.q || '';
    const listBox = h('div', { class: 'stack' });

    page.append(h('h1', null, '公式速查'),
      h('p', { class: 'muted' }, '按主题汇总讲义里出现的公式。复习时用浏览器 Ctrl+F 或上面的搜索框定位最快；点「复制 TeX」可以贴到笔记里。'));

    const search = h('input', { class: 'input', placeholder: '筛选公式（名称 / 符号 / 说明）…', value: q, style: { maxWidth: '360px' } });
    search.addEventListener('input', () => { q = search.value.trim(); draw(); });

    const chips = h('div', { class: 'chips' },
      h('button', { class: 'chip' + (curTopic ? '' : ' on'), onclick: () => { curTopic = ''; paintChips(); draw(); } }, '全部'),
      topicsWithF.map(t => h('button', {
        class: 'chip' + (curTopic === t.id ? ' on' : ''), 'data-t': t.id,
        onclick: () => { curTopic = curTopic === t.id ? '' : t.id; paintChips(); draw(); },
      }, t.title)));
    function paintChips() { Array.from(chips.children).forEach((b, i) => b.classList.toggle('on', i === 0 ? !curTopic : b.dataset.t === curTopic)); }

    page.append(h('div', { class: 'row mt2' }, search, h('button', { class: 'btn small ghost', onclick: () => window.print() }, '打印')),
      h('div', { class: 'mt1' }, chips), listBox);

    function draw() {
      listBox.innerHTML = '';
      let shown = 0;
      topicsWithF.filter(t => !curTopic || t.id === curTopic).forEach(t => {
        const groups = [];
        t.sections.forEach(s => {
          const fs = (s.formulas || []).filter(f => {
            if (!q) return true;
            const hay = (f.name + ' ' + f.tex + ' ' + (f.note || '') + ' ' + s.title).toLowerCase();
            return hay.includes(q.toLowerCase());
          });
          if (fs.length) groups.push({ s, fs });
        });
        if (!groups.length) return;
        const count = groups.reduce((a, g) => a + g.fs.length, 0);
        shown += count;
        listBox.append(h('section', { class: 'card' },
          h('div', { class: 'row between' }, h('h2', { class: 'mb0' }, t.title), h('span', { class: 'badge' }, count + ' 个公式')),
          h('div', { class: 'mt1' }, groups.map(g => h('div', { class: 'formula-group' },
            h('div', { class: 'group-title', html: App.bt(g.s.title) }),
            g.fs.map(f => UI.formulaBlock(f)))))));
      });
      if (!shown) listBox.append(UI.empty('没有匹配的公式', '换个关键词，或点「全部」。'));
    }
    draw();
    return page;
  };

  /* =========================================================
   * 闪卡
   * ======================================================= */
  App.views.flashcards = function (args, query) {
    const page = h('div', { class: 'page' });
    const topicsWithC = UI.topics().filter(t => (t.flashcards || []).length);
    let topicId = query.topic || App.store.get('fcTopic', '') || '';
    let deck = [], idx = 0, flipped = false;
    const stats = App.store.get('fcstats', {});

    const stage = h('div', { class: 'fc-stage' });
    const card = h('div', { class: 'fc-card', tabindex: '0', role: 'button', 'aria-label': '闪卡，点击翻转' },
      h('div', { class: 'fc-inner' },
        h('div', { class: 'fc-face' }, h('span', { class: 'fc-label' }, '问题 · 点击翻面'), h('div', { class: 'fc-text' })),
        h('div', { class: 'fc-face back' }, h('span', { class: 'fc-label' }, '答案'), h('div', { class: 'fc-text' }))));
    const front = card.querySelector('.fc-face .fc-text');
    const back = card.querySelector('.fc-face.back .fc-text');
    const counter = h('div', { class: 'fc-progress' });
    const meterLine = h('div', { style: { width: 'min(680px,100%)' } });
    const actions = h('div', { class: 'fc-actions' });
    const hint = h('div', { class: 'muted tiny center' }, '空格/Y 翻面 · 1 不会 · 2 模糊 · 3 会 · ← → 切卡');

    function buildDeck() {
      const arr = [];
      UI.topics().forEach(t => {
        if (topicId && t.id !== topicId) return;
        (t.flashcards || []).forEach(c => arr.push(Object.assign({ _topic: t.id }, c)));
      });
      for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; }
      deck = arr; idx = 0; flipped = false;
    }
    function paint() {
      const c = deck[idx];
      if (!c) { stage.innerHTML = ''; stage.append(UI.empty('没有闪卡', '换一个主题试试。')); return; }
      card.classList.toggle('flipped', flipped);
      front.innerHTML = App.bmd(c.front);
      back.innerHTML = App.bmd(c.back);
      counter.textContent = `${idx + 1} / ${deck.length} · ${App.topicName(c._topic)}`;
      meterLine.innerHTML = '';
      meterLine.append(UI.meter((idx + (flipped ? .5 : 0)) / deck.length || 0, 'thin'));
      const st = stats[c.id] || {};
      actions.innerHTML = '';
      actions.append(
        h('button', { class: 'btn', onclick: () => rate('no') }, '✗ 不会'),
        h('button', { class: 'btn', onclick: () => rate('mid') }, '~ 模糊'),
        h('button', { class: 'btn primary', onclick: () => rate('yes') }, '✓ 会'),
        h('button', { class: 'btn ghost', onclick: () => next(1) }, '跳过 →'));
      if (st.last) counter.textContent += ` · 上次：${{ no: '不会', mid: '模糊', yes: '会' }[st.last] || ''}`;
    }
    function next(d) { idx = (idx + d + deck.length) % deck.length; flipped = false; paint(); }
    function rate(r) {
      const c = deck[idx]; if (!c) return;
      stats[c.id] = { last: r, n: (stats[c.id] && stats[c.id].n || 0) + 1, t: Date.now() };
      App.store.set('fcstats', stats);
      if (r === 'no') { next(0); flipped = true; paint(); } else next(1);
    }
    card.addEventListener('click', () => { flipped = !flipped; card.classList.toggle('flipped', flipped); paint(); });
    card.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); flipped = !flipped; paint(); } });
    const onKey = e => {
      if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      if (e.key === ' ') { e.preventDefault(); flipped = !flipped; paint(); }
      else if (e.key === '1') rate('no');
      else if (e.key === '2') rate('mid');
      else if (e.key === '3') rate('yes');
      else if (e.key === 'y' || e.key === 'Y') { flipped = !flipped; paint(); }
      else if (e.key === 'ArrowRight') next(1);
      else if (e.key === 'ArrowLeft') next(-1);
    };
    document.addEventListener('keydown', onKey);
    App.onLeave(() => document.removeEventListener('keydown', onKey));

    const chips = h('div', { class: 'chips' },
      h('button', { class: 'chip' + (topicId ? '' : ' on'), onclick: () => { topicId = ''; App.store.set('fcTopic', ''); paintChips(); buildDeck(); paint(); } }, '全部主题'),
      topicsWithC.map(t => h('button', {
        class: 'chip' + (topicId === t.id ? ' on' : ''), 'data-t': t.id,
        onclick: () => { topicId = topicId === t.id ? '' : t.id; App.store.set('fcTopic', topicId); paintChips(); buildDeck(); paint(); },
      }, t.title)));
    function paintChips() { Array.from(chips.children).forEach((b, i) => b.classList.toggle('on', i === 0 ? !topicId : b.dataset.t === topicId)); }

    const totalCards = UI.topics().reduce((a, t) => a + (t.flashcards || []).length, 0);
    page.append(
      h('h1', null, '闪卡'),
      h('p', { class: 'muted' }, `主动回忆比反复看讲义有效。共 ${totalCards} 张卡，随机顺序；「不会」的卡会立刻再出现一次。`),
      h('div', { class: 'mt1' }, chips),
      h('div', { class: 'mt2' }, stage));
    stage.append(counter, card, meterLine, actions, hint);
    buildDeck(); paintChips(); paint();
    return page;
  };
})();