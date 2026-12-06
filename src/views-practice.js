/* DOTE2011 复习站 — 练习与试卷页面 */
(function () {
  'use strict';
  const App = window.App;
  const h = App.h;
  const UI = App.ui;

  /* 题目索引（qid → 题目 + 所属主题） */
  function qIndex() {
    if (App._qIndex) return App._qIndex;
    const map = {};
    UI.topics().forEach(t => (t.questions || []).forEach(q => { map[q.id] = Object.assign({ _topic: t.id, _kind: 'topic' }, q); }));
    UI.papers().forEach(p => (p.problems || []).forEach(pr => { map[pr.id] = Object.assign({ _paper: p.id, _kind: 'paper' }, pr); }));
    App._qIndex = map;
    return map;
  }

  /* =========================================================
   * 刷题
   * ======================================================= */
  App.views.practice = function (args, query) {
    const page = h('div', { class: 'page' });
    const arena = h('div', { class: 'mt2' });
    const topicsWithQ = UI.topics().filter(t => (t.questions || []).length);

    let opts = {
      topic: query.topic || '',
      type: query.type || 'mix',
      level: query.level || 'any',
      n: Math.max(1, Math.min(50, Number(query.n) || 10)),
      wrongOnly: query.wrong === '1',
    };

    page.append(h('h1', null, '刷题'),
      h('p', { class: 'muted' }, '题库是原创的，按考试题型出：判断题（T/F）、单选、计算。计算题保留 4 位小数即可，容差内算对。做错的题自动进错题本。'));

    /* ---- 设置面板 ---- */
    const panel = h('div', { class: 'card mt1' });
    function paintPanel() {
      panel.innerHTML = '';
      const chips = h('div', { class: 'chips' },
        h('button', { class: 'chip' + (opts.topic ? '' : ' on'), onclick: () => { opts.topic = ''; paintPanel(); } }, `全部主题（${topicsWithQ.reduce((a, t) => a + t.questions.length, 0)} 题）`),
        topicsWithQ.map(t => h('button', {
          class: 'chip' + (opts.topic === t.id ? ' on' : ''),
          onclick: () => { opts.topic = opts.topic === t.id ? '' : t.id; paintPanel(); },
        }, `${t.title}（${t.questions.length}）`)));

      const typeSeg = App.seg([
        { value: 'mix', label: '混合' }, { value: 'tf', label: '判断题' }, { value: 'mcq', label: '单选' }, { value: 'num', label: '计算' },
      ], opts.type, v => { opts.type = v; paintPanel(); });
      const levelSeg = App.seg([
        { value: 'any', label: '不限' }, { value: '1', label: '基础' }, { value: '2', label: '中等' }, { value: '3', label: '考试难度' },
      ], opts.level, v => { opts.level = v; paintPanel(); });
      const nInput = h('input', { class: 'input', type: 'number', min: 1, max: 50, value: opts.n, style: { width: '80px' } });
      nInput.addEventListener('change', () => { opts.n = Math.max(1, Math.min(50, Number(nInput.value) || 10)); });

      panel.append(
        h('div', { class: 'field-label' }, '主题'), chips,
        h('div', { class: 'row mt2', style: { gap: '1.2rem', alignItems: 'flex-end', flexWrap: 'wrap' } },
          h('div', null, h('div', { class: 'field-label mb1' }, '题型'), typeSeg),
          h('div', null, h('div', { class: 'field-label mb1' }, '难度'), levelSeg),
          h('label', { class: 'field' }, h('span', { class: 'field-label' }, '题数'), nInput),
          h('button', { class: 'btn primary', onclick: () => start() }, '开始')));
      if (opts.wrongOnly) panel.append(h('div', { class: 'callout warn mt1' }, '当前是「只练错题」模式，开始后从错题本抽题。'));
    }

    /* ---- 会话 ---- */
    let session = null, idx = 0, results = [];

    function collect() {
      if (opts.wrongOnly) {
        const wrong = App.store.get('wrong', {});
        const map = qIndex();
        return Object.keys(wrong).map(id => map[id]).filter(q => q && q._kind === 'topic');
      }
      let arr = [];
      const ts = opts.topic ? [UI.topic(opts.topic)] : topicsWithQ;
      ts.forEach(t => (t && t.questions ? t.questions : []).forEach(q => arr.push(Object.assign({ _topic: t.id }, q))));
      if (opts.type !== 'mix') arr = arr.filter(q => q.type === opts.type);
      if (opts.level !== 'any') arr = arr.filter(q => String(q.level) === opts.level);
      return arr;
    }
    function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

    function drawRun() {
      arena.innerHTML = '';
      const q = session[idx];
      if (!q) return drawSummary();
      const head = h('div', { class: 'progress-line' },
        h('span', { class: 'small muted nowrap' }, `${idx + 1} / ${session.length}`),
        UI.meter(idx / session.length, 'thin'),
        h('span', { class: 'small muted nowrap' }, `本组对 ${results.filter(r => r).length}`));
      const meta = h('div', { class: 'q-meta' },
        UI.topicBadge(q._topic), UI.typeBadge(q.type), UI.level(q.level),
        q.lec ? h('span', { class: 'muted small' }, 'Lec ' + q.lec) : null);
      let nextBtn = null;
      const card = h('div', { class: 'q-card' },
        meta,
        h('div', { class: 'q-text', html: App.bmd(q.q) }),
        UI.answerBox(q, {
          onGraded: ok => { results[idx] = ok; if (nextBtn) { nextBtn.disabled = false; nextBtn.focus(); } },
        }),
        h('div', { class: 'btn-row mt1' },
          nextBtn = h('button', {
            class: 'btn primary', disabled: true,
            onclick: () => { idx++; drawRun(); },
          }, idx === session.length - 1 ? '看结果' : '下一题 →'),
          h('button', { class: 'btn ghost', onclick: () => { idx++; drawRun(); } }, '跳过')));
      arena.append(head, card);
    }

    function drawSummary() {
      arena.innerHTML = '';
      const n = session.length, ok = results.filter(Boolean).length;
      const pct = n ? ok / n : 0;
      const wrongOnes = session.filter((q, i) => results[i] === false);
      arena.append(h('div', { class: 'card' },
        h('h2', null, '本组结果'),
        h('div', { class: 'row', style: { gap: '2rem', alignItems: 'baseline' } },
          h('div', null, h('div', { class: 'muted small' }, '正确率'), h('b', { style: { fontSize: '2rem', fontFamily: 'var(--font-serif)' } }, UI.fmtPct(pct))),
          h('div', null, h('div', { class: 'muted small' }, '对 / 总'), h('b', { style: { fontSize: '1.4rem' } }, `${ok} / ${n}`)),
          h('div', { class: 'spacer' }),
          h('div', { class: 'btn-row' },
            h('button', { class: 'btn primary', onclick: () => start() }, '再来一组'),
            h('a', { class: 'btn', href: '#/wrong' }, '错题本'))),
        pct >= 0.9 ? h('div', { class: 'callout good mt2' }, '很稳。可以加点难度（考试难度 L3）或去刷模拟卷。')
          : pct >= 0.7 ? h('div', { class: 'callout warn mt2' }, '基本掌握，错的地方回到对应知识点看一遍公式条件。')
            : h('div', { class: 'callout bad mt2' }, '这组错得比较多，先回知识点页把要点和例题过一遍再来。'),
        wrongOnes.length ? h('div', { class: 'mt2' },
          h('h3', null, '错题'),
          h('div', { class: 'stack' }, wrongOnes.map(q => h('div', { class: 'card tight' },
            h('div', { class: 'row between' },
              h('div', { class: 'q-meta' }, UI.topicBadge(q._topic), UI.typeBadge(q.type)),
              h('button', {
                class: 'btn small', onclick: () => { session = [q]; idx = 0; results = []; drawRun(); },
              }, '重做')),
            h('div', { class: 'small', style: { marginTop: '.3rem' }, html: App.bmd(q.q) }),
            h('div', { class: 'muted small', html: '答案：' + App.md(UI.answerText(q)) }))))) : null));
    }

    function start() {
      let pool = collect();
      if (!pool.length) { arena.innerHTML = ''; arena.append(UI.empty('这个筛选下没有题', '换主题或题型试试。')); return; }
      if (opts.n >= pool.length) session = shuffle(pool.slice());
      else session = shuffle(pool.slice()).slice(0, opts.n);
      idx = 0; results = [];
      drawRun();
      arena.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }

    page.append(panel, arena);
    paintPanel();

    if (query.qid) {
      const q = qIndex()[query.qid];
      if (q) { session = [q]; idx = 0; results = []; arena.innerHTML = ''; drawRun(); }
      else arena.append(UI.empty('找不到这道题', query.qid));
    }
    return page;
  };

  /* =========================================================
   * 试卷列表
   * ======================================================= */
  App.views.papers = function () {
    const page = h('div', { class: 'page' });
    page.append(h('h1', null, '练习卷与作业'),
      h('p', { class: 'muted' }, '六份期末卷按小题整理，可对照原卷页码练习，再检查解题步骤。'));
    const ps = UI.papers();
    if (!ps.length) { page.append(UI.empty('还没有试卷数据', '数据文件准备好后会自动出现。')); return page; }
    page.append(h('div', { class: 'grid wide' }, ps.map(p => {
      const probs = p.problems || [];
      const byType = probs.reduce((m, x) => (m[x.type] = (m[x.type] || 0) + 1, m), {});
      return h('a', { class: 'card card-hover card-link', href: '#/paper/' + p.id },
        h('div', { class: 'row between' }, h('h2', { class: 'mb0' }, p.title), h('span', { class: 'badge accent' }, probs.length + ' 小题')),
        p.coverage ? h('p', { class: 'muted small mt1', html: App.bmd(p.coverage) }) : null,
        h('div', { class: 'chips' },
          (p.format || []).map(f => h('span', { class: 'badge' }, f)),
          Object.keys(byType).map(t => h('span', { class: 'badge' }, `${UI.typeName(t)} ${byType[t]}`))),
        h('div', { class: 'row between mt1' },
          h('span', { class: 'small muted' }, p.official ? '官方卷/解答' : '整理卷'),
          h('span', { class: 'small' }, '打开 →')));
    })));
    page.append(h('div', { class: 'callout tip mt2' }, '用法建议：先不看答案自己做一遍（纸张上写步骤），再逐题对步骤；错的题把考点抄到公式卡背面。'));
    return page;
  };

  /* =========================================================
   * 单份试卷
   * ======================================================= */
  App.views.paper = function (args, query) {
    const p = UI.paper(args[0]);
    if (!p) return h('div', { class: 'page' }, UI.empty('找不到这份卷子', args[0], h('a', { class: 'btn', href: '#/papers' }, '返回试卷列表')));
    const page = h('div', { class: 'page' });
    const probs = p.problems || [];
    let filter = query.type || 'all';
    const listBox = h('div', { class: 'stack mt2' });

    page.append(h('div', { class: 'card' },
      h('div', { class: 'row between' },
        h('div', null,
          h('a', { class: 'small muted', href: '#/papers' }, '试卷'),
          h('h1', { style: { margin: '.15rem 0' } }, p.title),
          p.coverage ? h('div', { class: 'muted', html: App.bmd(p.coverage) }) : null),
        h('div', { class: 'btn-row' },
          p.files && p.files.question ? h('a', { class: 'btn small', href: App.fileHref(p.files.question, 1), target: '_blank', rel: 'noopener' }, '原始题面 PDF') : null,
          p.files && p.files.solution ? h('a', { class: 'btn small', href: App.fileHref(p.files.solution, 1), target: '_blank', rel: 'noopener' }, '官方解答 PDF') : null)),
      h('div', { class: 'chips mt1' }, (p.format || []).map(f => h('span', { class: 'badge' }, f)))));

    let showAll = false;
    const filterBar = h('div', { class: 'chips' });
    const filters = [['all', `全部 ${probs.length}`]].concat(['tf', 'mcq', 'calc'].map(t => {
      const n = probs.filter(x => x.type === t).length;
      return n ? [t, `${UI.typeName(t)} ${n}`] : null;
    }).filter(Boolean));
    function paint() {
      filterBar.innerHTML = '';
      filters.forEach(([v, label]) => filterBar.append(h('button', {
        class: 'chip' + (filter === v ? ' on' : ''),
        onclick: () => { filter = v; paint(); },
      }, label)));
      listBox.innerHTML = '';
      probs.filter(x => filter === 'all' || x.type === filter).forEach(pr => listBox.append(UI.problemCard(pr, { showAnswer: showAll })));
    }
    page.append(h('div', { class: 'row between mt2' }, filterBar,
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn small', onclick: () => { showAll = true; paint(); } }, '全部展开'),
        h('button', { class: 'btn small ghost', onclick: () => { showAll = false; paint(); } }, '全部收起'),
        h('button', { class: 'btn small ghost', onclick: () => window.print() }, '打印'))));
    page.append(listBox);
    paint();
    return page;
  };

  /* =========================================================
   * 错题本
   * ======================================================= */
  App.views.wrong = function () {
    const page = h('div', { class: 'page' });
    const wrong = App.store.get('wrong', {});
    const map = qIndex();
    const ids = Object.keys(wrong).sort((a, b) => (wrong[b].last || 0) - (wrong[a].last || 0));
    const valid = ids.filter(id => map[id]);

    page.append(h('div', { class: 'row between' },
      h('div', null,
        h('h1', null, '错题本'),
        h('p', { class: 'muted' }, `做错的题自动收集，共 ${valid.length} 道。点「重做」可以单独再练；连对两次后可以手动移除。`)),
      h('div', { class: 'btn-row' },
        valid.length ? h('a', { class: 'btn primary', href: '#/practice?wrong=1&n=20' }, '练全部错题') : null,
        valid.length ? h('button', {
          class: 'btn ghost', onclick: () => App.confirm('清空错题本？这个操作不能撤销。', () => { App.store.set('wrong', {}); App.render(); }, '清空'),
        }, '清空') : null)));

    if (!valid.length) {
      page.append(UI.empty('还没有错题', '去刷几组题，做错的会自动出现在这里。', h('a', { class: 'btn primary mt1', href: '#/practice' }, '开始刷题')));
      return page;
    }

    page.append(h('div', { class: 'stack mt2' }, valid.map(id => {
      const w = wrong[id], q = map[id];
      const topicName = q._kind === 'paper' ? (UI.paper(q._paper) || {}).title : App.topicName(q._topic);
      return h('div', { class: 'card' },
        h('div', { class: 'row between' },
          h('div', { class: 'q-meta' },
            h('span', { class: 'badge' }, topicName || ''),
            q._kind === 'paper' ? h('span', { class: 'badge gold' }, '试卷') : UI.typeBadge(q.type),
            h('span', { class: 'badge bad' }, `错 ${w.n} 次`)),
          h('div', { class: 'btn-row' },
            h('button', {
              class: 'btn small', onclick: () => {
                if (q._kind === 'paper') App.go(`#/paper/${q._paper}?at=${q.id}`);
                else App.go(`#/practice?qid=${q.id}`);
              },
            }, '重做'),
            h('button', {
              class: 'btn small ghost', onclick: () => {
                App.store.update('wrong', o => { delete o[id]; });
                App.render();
              },
            }, '移除'))),
        h('div', { class: 'small mt1', html: App.bmd(q.q || q.brief || '') }),
        h('div', { class: 'muted small', html: '答案：' + App.md(UI.answerText(q)) }),
        q.explain ? h('div', { class: 'callout mt1', html: App.bmd(q.explain) }) : null);
    })));
    return page;
  };
})();