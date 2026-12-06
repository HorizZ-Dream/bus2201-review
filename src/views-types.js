/* BUS2201 — 题型通关：按 past paper 题型顺序，一道真题教会 + 一道同类练习 */
(function () {
  'use strict';
  const App = window.App;
  const h = App.h;
  const UI = App.ui;
  const D = () => window.DATA || {};
  const T = () => (D().types && D().types.types) || [];

  const doneMap = () => App.store.get('typesDone', {});
  const isDone = id => !!doneMap()[id];
  const markDone = (id, v) => App.store.update('typesDone', o => { if (v) o[id] = 1; else delete o[id]; });

  /** 英文主 + 中文小字；纯中文模式只显示中文 */
  function bi(en, zh) {
    if (!en && !zh) return '';
    if (App.lang === 'zh') return `<span class="bi-zh-inline">${App.md(zh || en)}</span>`;
    if (App.lang === 'en' || !zh) return `<span class="bi-en-inline">${App.md(en)}</span>`;
    return `<span class="bi-en-inline">${App.md(en)}</span><span class="bi-zh-inline">${App.md(zh)}</span>`;
  }
  function biBlock(en, zh) {
    if (!en && !zh) return '';
    if (App.lang === 'zh') return `<div class="bi-zh">${App.md(zh || en)}</div>`;
    if (App.lang === 'en' || !zh) return `<div class="bi-en">${App.md(en)}</div>`;
    return `<div class="bi"><div class="bi-en">${App.md(en)}</div><div class="bi-zh">${App.md(zh)}</div></div>`;
  }

  function header(active) {
    const list = T();
    const done = list.filter(t => isDone(t.id)).length;
    return h('div', { class: 'card' },
      h('div', { class: 'row between' },
        h('div', null,
          h('h1', { style: { margin: '0 0 .2rem' } }, '题型通关'),
          h('div', { class: 'muted small' }, `按 past paper 的题型顺序走一遍：${list.length} 个题型，每个先看一道真题，再做一道同类题。不用先读理论。`)),
        h('div', { style: { minWidth: '160px' } },
          h('div', { class: 'small muted' }, `已完成 ${done}/${list.length}`),
          UI.meter(list.length ? done / list.length : 0),
          h('div', { class: 'btn-row mt1' },
            h('a', { class: 'btn small primary', href: '#/types/' + (list.find(t => !isDone(t.id)) || list[0] || { id: 't01' }).id }, done ? '继续' : '从第 1 型开始')))),
      h('div', { class: 'chips mt1' },
        h('span', { class: 'badge' }, 'Section A: 概念 MCQ'),
        h('span', { class: 'badge' }, 'Section B: 计算/论述'),
        h('span', { class: 'badge gold' }, '每型 5–10 分钟')));
  }

  App.views.types = function (args, query) {
    const list = T();
    if (!list.length) {
      return h('div', { class: 'page' }, UI.empty('题型数据还没生成', 'content/types.json 生成后这里会自动出现。'));
    }
    const id = args[0];
    if (!id) return listPage(list);

    const idx = list.findIndex(t => t.id === id);
    if (idx < 0) return listPage(list);
    return detailPage(list, idx);
  };

  function listPage(list) {
    const page = h('div', { class: 'page' });
    page.append(header());
    page.append(h('div', { class: 'mt2' }, h('div', { class: 'section-title' }, h('h2', null, '题型顺序'), h('div', { class: 'line' }))));
    const grid = h('div', { class: 'grid wide' });
    list.forEach((t, i) => {
      const done = isDone(t.id);
      grid.append(h('a', { class: 'card card-hover card-link', href: '#/types/' + t.id, style: done ? { borderColor: 'var(--ok)' } : null },
        h('div', { class: 'row between' },
          h('div', { class: 'row', style: { gap: '.4rem' } },
            h('span', { class: 'tag' }, String(i + 1).padStart(2, '0')),
            h('span', { class: 'badge ' + (t.exam === 'A' ? '' : 'accent') }, 'Section ' + (t.exam || 'B')),
            h('span', { class: 'badge' }, (t.marks || '') + ' 分')),
          done ? h('span', { class: 'badge ok' }, '✓ 已过') : null),
        h('div', { class: 'mt1', html: `<b>${App.md(t.title)}</b><div class="muted small">${App.md(t.titleZh || '')}</div>` }),
        h('div', { class: 'muted tiny mt1' }, (t.years || []).join(' · '))));
    });
    page.append(grid);
    return page;
  }

  function detailPage(list, idx) {
    const t = list[idx];
    const page = h('div', { class: 'page' });
    const prev = list[idx - 1], next = list[idx + 1];

    page.append(h('div', { class: 'card' },
      h('div', { class: 'row between' },
        h('div', null,
          h('a', { class: 'small muted', href: '#/types' }, '题型通关'),
          h('div', { class: 'row', style: { gap: '.4rem', marginTop: '.2rem' } },
            h('span', { class: 'tag' }, `${idx + 1}/${list.length}`),
            h('span', { class: 'badge ' + (t.exam === 'A' ? '' : 'accent') }, 'Section ' + (t.exam || 'B')),
            h('span', { class: 'badge' }, (t.marks || '') + ' 分'),
            (t.years || []).map(y => h('span', { class: 'badge gold' }, y))),
          h('h1', { style: { margin: '.3rem 0 .1rem' } }, t.title),
          h('div', { class: 'muted' }, t.titleZh || '')),
        h('div', { class: 'btn-row', style: { alignSelf: 'flex-start' } },
          prev ? h('a', { class: 'btn small', href: '#/types/' + prev.id }, '← 上一型') : null,
          next ? h('a', { class: 'btn small', href: '#/types/' + next.id }, '下一型 →') : null)),
      h('div', { class: 'callout tip mt1' }, h('b', null, '怎么认出来：'), ' ', t.why || '')));

    // 真题讲解
    const teach = t.teach || {};
    const steps = h('div', { class: 'steps-box' },
      h('div', { class: 'steps-title', style: { textTransform: 'none' } }, `真题讲解 · ${teach.source || ''}${teach.page ? ' · p.' + teach.page : ''}`),
      h('div', { class: 'q-text', html: biBlock(teach.brief, teach.briefZh) }),
      h('ol', { class: 'steps' }, (teach.steps || []).map(s => h('li', { html: bi(s.en, s.zh) }))),
      teach.answer ? h('div', { class: 'callout good', html: '<b>答案 / Answer：</b>' + biBlock(teach.answer, teach.answerZh) }) : null);

    // 练习
    const pr = t.practice || {};
    const isMcq = Array.isArray(pr.options) && pr.options.length > 0;
    const result = h('div', { class: 'result-line' });
    const explain = h('div', { class: 'explain', hidden: true },
      h('div', { class: 'callout', html: biBlock('', pr.explainZh || '') }),
      h('div', { class: 'steps-box' }, h('div', { class: 'steps-title', style: { textTransform: 'none' } }, 'Steps'), h('ol', { class: 'steps' }, (pr.steps || []).map(x => h('li', { html: bi(x.en, x.zh) })))));
    let graded = false;
    const finish = (ok, msg) => {
      if (graded) return;
      graded = true;
      result.className = 'result-line ' + (ok ? 'ok' : 'bad');
      result.textContent = msg;
      explain.hidden = false;
      markDone(t.id, true);
      App.recordAnswer('type-' + t.id, ok, { topic: 'type' });
    };

    let answerBody;
    if (isMcq) {
      const optBtns = pr.options.map((o, i) => h('button', { class: 'option', onclick: () => pick(i) },
        h('span', { class: 'opt-key' }, 'ABCDEFGH'[i]),
        h('span', null, h('span', { class: 'bi-en-inline', html: App.md(o) }),
          (pr.optionsZh && pr.optionsZh[i]) ? h('span', { class: 'bi-zh-inline', html: App.md(pr.optionsZh[i]) }) : null)));
      const pick = i => {
        if (graded) return;
        optBtns.forEach(b => { b.disabled = true; });
        optBtns[pr.answerIndex].classList.add('correct');
        if (i !== pr.answerIndex) optBtns[i].classList.add('wrong');
        const ok = i === pr.answerIndex;
        finish(ok, ok ? '✓ 对了' : '✗ 不对，正确答案：' + 'ABCDEFGH'[pr.answerIndex]);
      };
      answerBody = h('div', { class: 'options' }, optBtns);
    } else {
      const ansArr = Array.isArray(pr.answer) ? pr.answer : [pr.answer];
      const labels = pr.labels || [];
      const inputs = ansArr.map((v, i) => App.field(labels[i] || (ansArr.length > 1 ? '答案 ' + (i + 1) : '答案'), { type: 'number', step: 'any', placeholder: '输入数值' }));
      const check = () => {
        if (graded) return;
        const vals = inputs.map(f => { const raw = String(f.input.value || '').trim(); return raw === '' ? NaN : Number(raw); });
        if (vals.some(v => !isFinite(v))) { App.toast('先填完再对答案', 'warn'); return; }
        const tol = typeof pr.tol === 'number' ? pr.tol : 0.01;
        const ok = vals.length === ansArr.length && vals.every((v, i) => Math.abs(v - ansArr[i]) <= tol + 1e-9);
        inputs.forEach(f => { f.input.disabled = true; });
        finish(ok, ok ? '✓ 对了' : '✗ 不对，答案：' + ansArr.map((v, i) => (labels[i] ? labels[i] + ' = ' : '') + v).join('；'));
      };
      inputs.forEach(f => f.input.addEventListener('keydown', e => { if (e.key === 'Enter') check(); }));
      answerBody = h('div', null, h('div', { class: 'answer-inputs' }, inputs.map(f => f.wrap)),
        h('div', { class: 'btn-row' }, h('button', { class: 'btn primary', onclick: check }, '对答案')));
    }

    const practiceCard = h('div', { class: 'card mt2' },
      h('div', { class: 'row between' },
        h('h2', { class: 'mb0' }, '换你来做'),
        h('span', { class: 'badge' }, isMcq ? '同类选择题' : '同类题 · 新数字')),
      h('div', { class: 'q-text mt1', html: biBlock(pr.q, pr.qZh) }),
      answerBody,
      h('div', { class: 'btn-row mt1' }, h('button', { class: 'btn ghost', onclick: () => { explain.hidden = false; } }, '看步骤')),
      result, explain);

    const actions = h('div', { class: 'card mt2 row between' },
      h('div', null, h('b', null, next ? '下一型：' + next.title : '最后一型了'),
        h('div', { class: 'muted small' }, next ? (next.titleZh || '') : '回列表再过一遍')),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', onclick: () => { markDone(t.id, false); App.render(); } }, '标记未完成'),
        next ? h('a', { class: 'btn primary', href: '#/types/' + next.id, onclick: () => markDone(t.id, true) }, '下一型 →') : h('a', { class: 'btn primary', href: '#/types' }, '回列表')));

    page.append(h('div', { class: 'card mt2' }, steps), practiceCard, actions);
    return page;
  }
})();