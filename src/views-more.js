/* DOTE2011 复习站 — 进度 / 计划 / 关于 */
(function () {
  'use strict';
  const App = window.App;
  const h = App.h;
  const UI = App.ui;
  const S = window.S;

  /* =========================================================
   * 进度
   * ======================================================= */
  App.views.progress = function () {
    const page = h('div', { class: 'page' });
    const topics = UI.topics();
    const sections = App.store.get('sections', {});
    const answers = App.store.get('answers', {});
    const wrong = App.store.get('wrong', {});
    const daily = App.store.get('daily', {});
    const fcs = App.store.get('fcstats', {});

    let totalSec = 0, doneSec = 0, nAns = 0, nOk = 0;
    topics.forEach(t => (t.sections || []).forEach(s => { totalSec++; if (sections[s.id] === 'done') doneSec++; }));
    Object.values(answers).forEach(r => { nAns += r.n; nOk += r.ok; });

    // 连续天数
    let streak = 0;
    for (let i = 0; i < 400; i++) {
      const k = App.dayKey(Date.now() - i * 86400000);
      const d = daily[k];
      if (d && d.n > 0) streak++;
      else if (i > 0) break;
    }
    const fcSeen = Object.keys(fcs).length;
    const fcYes = Object.values(fcs).filter(x => x.last === 'yes').length;

    page.append(h('h1', null, '进度'),
      h('p', { class: 'muted' }, '数据只存在这台电脑的浏览器里（localStorage）。换浏览器或清缓存会丢，重要的话在下面导出备份。'));

    page.append(h('div', { class: 'grid mt2' },
      h('div', { class: 'card' }, h('div', { class: 'muted small' }, '知识点掌握'), h('b', { style: { fontSize: '1.8rem', fontFamily: 'var(--font-serif)' } }, `${doneSec} / ${totalSec}`), UI.meter(totalSec ? doneSec / totalSec : 0)),
      h('div', { class: 'card' }, h('div', { class: 'muted small' }, '累计做题'), h('b', { style: { fontSize: '1.8rem', fontFamily: 'var(--font-serif)' } }, nAns), h('div', { class: 'muted small' }, `正确率 ${nAns ? UI.fmtPct(nOk / nAns) : '—'}`)),
      h('div', { class: 'card' }, h('div', { class: 'muted small' }, '连续学习'), h('b', { style: { fontSize: '1.8rem', fontFamily: 'var(--font-serif)' } }, streak + ' 天'), h('div', { class: 'muted small' }, `今日 ${(daily[App.dayKey(Date.now())] || {}).n || 0} 题`)),
      h('div', { class: 'card' }, h('div', { class: 'muted small' }, '闪卡'), h('b', { style: { fontSize: '1.8rem', fontFamily: 'var(--font-serif)' } }, `${fcYes} / ${fcSeen}`), h('div', { class: 'muted small' }, '标记「会」/ 已过')),
      h('div', { class: 'card' }, h('div', { class: 'muted small' }, '错题本'), h('b', { style: { fontSize: '1.8rem', fontFamily: 'var(--font-serif)' } }, Object.keys(wrong).length), h('div', { class: 'muted small' }, h('a', { href: '#/wrong' }, '去看看 →')))));

    // 主题表
    const rows = topics.map(t => {
      const st = App.topicStats(t.id);
      return h('tr', null,
        h('td', null, h('a', { href: '#/topic/' + t.id }, t.title)),
        h('td', { class: 'num' }, `${st.done}/${st.sections}`),
        h('td', null, UI.meter(st.mastery, 'thin')),
        h('td', { class: 'num' }, st.n),
        h('td', { class: 'num' }, st.acc == null ? '—' : UI.fmtPct(st.acc)),
        h('td', null, h('a', { class: 'btn small ghost', href: `#/practice?topic=${t.id}&n=10` }, '练 10 题')));
    });
    page.append(h('section', { class: 'card mt2' },
      h('h2', null, '分主题'),
      h('table', { class: 'table' },
        h('thead', null, h('tr', null, h('th', null, '主题'), h('th', null, '掌握'), h('th', null, '进度'), h('th', null, '做题'), h('th', null, '正确率'), h('th', null, ''))),
        h('tbody', null, rows))));

    page.append(h('section', { class: 'card mt2' },
      h('h2', null, '最近做题'),
      UI.heatmap(56)));

    // 数据管理
    const file = h('input', { type: 'file', accept: '.json', style: { display: 'none' } });
    file.addEventListener('change', async () => {
      const f = file.files[0]; if (!f) return;
      try {
        const obj = JSON.parse(await f.text());
        App.store.replaceAll(obj);
        App.toast('已导入进度');
        App.render();
      } catch (e) { App.toast('导入失败：不是有效的进度文件', 'warn'); }
    });
    page.append(h('section', { class: 'card mt2' },
      h('h2', null, '数据'),
      h('div', { class: 'btn-row' },
        h('button', { class: 'btn', onclick: () => App.download('dote2011-progress-' + App.dayKey(Date.now()) + '.json', JSON.stringify(App.store.all(), null, 2)) }, '导出进度'),
        h('button', { class: 'btn', onclick: () => file.click() }, '导入进度'),
        h('button', {
          class: 'btn danger', onclick: () => App.confirm('清空所有学习记录（掌握标记、作答、错题、闪卡）？导出的备份文件不受影响。', () => { App.store.reset(); App.render(); App.toast('已清空'); }, '清空'),
        }, '清空记录'),
        file),
      h('div', { class: 'muted small mt1' }, '导出的 JSON 可以复制到另一台电脑，用「导入进度」恢复。')));

    return page;
  };

  /* =========================================================
   * 计划
   * ======================================================= */
  App.views.plan = function () {
    const page = h('div', { class: 'page' });
    const meta = window.DATA.meta || {};
    const units = UI.units();
    const left = UI.unitsLeft();
    const days = UI.daysToExam();
    const per = UI.perDay();
    const exam = App.examDate();

    page.append(h('h1', null, '复习计划'),
      h('p', { class: 'muted' }, '计划按「剩余节数 ÷ 剩余天数」自动算，标记为掌握的节会自动从清单里消失。'));

    const dtVal = exam.toISOString().slice(0, 16);
    const dt = h('input', { class: 'input', type: 'datetime-local', value: (() => {
      const d = exam; const p = n => String(n).padStart(2, '0');
      return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
    })() });
    page.append(h('div', { class: 'card mt2' },
      h('div', { class: 'row between', style: { alignItems: 'flex-end' } },
        h('label', { class: 'field' }, h('span', { class: 'field-label' }, '考试时间'), dt, h('span', { class: 'field-hint' }, '默认按 Syllabus：2026-12-03 16:30，105 分钟')),
        h('button', {
          class: 'btn primary', onclick: () => {
            const v = dt.value; if (!v) return;
            App.store.set('examDate', v);
            App.toast('已更新考试时间');
            App.render();
          },
        }, '保存')),
      h('div', { class: 'hero-stats mt2' },
        h('div', { class: 'hero-stat' }, h('span', null, '距考试'), h('b', null, days + ' 天')),
        h('div', { class: 'hero-stat' }, h('span', null, '剩余知识点'), h('b', null, left.length + ' 节')),
        h('div', { class: 'hero-stat' }, h('span', null, '建议每天'), h('b', null, per + ' 节')),
        h('div', { class: 'hero-stat' }, h('span', null, '全部节数'), h('b', null, units.length + ' 节')))));

    page.append(h('div', { class: 'callout warn mt2' }, `已掌握 ${units.length - left.length} 节，还剩 ${left.length} 节；按剩余天数算，每天约 ${per} 节。${left.length > days * per ? '时间紧，优先看有公式和例题的节，术语表可以扫读。' : '节奏正常，记得留出最后 1–2 天只过错题和公式卡。'}`));

    // 未来 7 天
    const tl = h('ul', { class: 'timeline mt1' });
    const daysList = [];
    for (let d = 0; d < 7; d++) {
      const date = new Date(Date.now() + d * 86400000);
      const chunk = left.slice(d * per, (d + 1) * per);
      daysList.push({ date, chunk });
    }
    daysList.forEach(({ date, chunk }, i) => {
      const label = i === 0 ? '今天' : i === 1 ? '明天' : '周' + App.weekday(date);
      tl.append(h('li', { class: i === 0 ? '' : '' },
        h('div', { class: 'tl-date' }, `${label} · ${date.getMonth() + 1}/${date.getDate()}`),
        chunk.length ? h('ul', { class: 'points', style: { margin: '.2rem 0 0' } }, chunk.map(u => h('li', null,
          h('a', { href: `#/topic/${u.topic}?at=${u.section}`, html: App.pick(u.title) }),
          h('span', { class: 'muted small' }, ' · ' + App.topicName(u.topic)))))
          : h('div', { class: 'muted small' }, i === 6 ? '机动 / 补漏' : '（没有剩余节，刷题即可）')));
    });
    page.append(h('section', { class: 'card mt2' }, h('h2', null, '接下来 7 天'), tl,
      left.length > per * 7 ? h('div', { class: 'muted small' }, `7 天按每天 ${per} 节只能排 ${per * 7} 节，剩下 ${left.length - per * 7} 节接在后面；实在看不完就优先「公式 + 例题」多的节。`) : null));

    // 全部节清单
    const byTopic = {};
    left.forEach(u => { (byTopic[u.topic] = byTopic[u.topic] || []).push(u); });
    const pending = h('div', { class: 'stack' }, Object.keys(byTopic).map(tid => {
      const chips = h('div', { class: 'chips mt1' }, byTopic[tid].map(u => h('a', { class: 'chip', href: `#/topic/${u.topic}?at=${u.section}`, html: App.pick(u.title) })));
      return h('div', null,
        h('div', { class: 'row between' }, h('b', null, App.topicName(tid)), h('span', { class: 'muted small' }, byTopic[tid].length + ' 节')),
        chips);
    }));
    page.append(h('section', { class: 'card mt2' },
      h('h2', null, '待掌握清单'),
      left.length ? pending : h('p', { class: 'muted' }, '全部标记完成了。')));

    page.append(h('div', { class: 'callout tip mt2' },
      h('b', null, '考前 3 天怎么用这个站：'),
      h('ol', { style: { margin: '.3em 0 0' } },
        h('li', null, '每天 1 份练习卷（Practice Final 优先），限时 105 分钟，写完整步骤。'),
        h('li', null, '对答案时只看「步骤」和「考点」，错题当场进错题本。'),
        h('li', null, '晚上过一遍公式速查 + 当天错题的闪卡。'),
        h('li', null, '考前一天不要再开新知识点，只过错题、公式卡、术语表。'))));
    return page;
  };

  /* =========================================================
   * 关于
   * ======================================================= */
  App.views.about = function () {
    const page = h('div', { class: 'page' });
    const meta = window.DATA.meta || {};
    const c = meta.counts || {};
    page.append(h('h1', null, '关于本站'),
      h('div', { class: 'card mt1' },
        h('h2', null, '课程'),
        h('table', { class: 'table' },
          h('tbody', null,
            h('tr', null, h('th', null, '课程'), h('td', null, meta.course || 'DOTE2011')),
            h('tr', null, h('th', null, '中文名'), h('td', null, `${meta.courseZh || ''} / ${meta.courseZhTw || ''}`)),
            h('tr', null, h('th', null, '学期'), h('td', null, meta.term || '')),
            h('tr', null, h('th', null, '教师'), h('td', null, meta.teacher || '')),
            h('tr', null, h('th', null, '期末考试'), h('td', null, meta.examText || '')))),
        h('div', { class: 'callout mt1' }, '闭卷练习时，先辨认题目条件，再列出公式并写清计算步骤。')));

    page.append(h('div', { class: 'card mt2' },
      h('h2', null, '内容怎么来的'),
      h('ul', null,
        h('li', null, '6 份 past paper 的题面、答案与步骤从 PDF 抽取后**用英文重写**，每个知识点和公式都标了试卷页码（L1–L6 对应 6 份卷，如 L5 p.5），点页码可以直接打开原卷对应页。'),
        h('li', null, '题目是**原创**的（模仿考试风格与考点，换情境与数字），答案用 src/stats.js 实际计算并核对，数值题有容差。'),
        h('li', null, '卷子里没有的补充内容（公式推导、计算技巧）会标「AI 补充」，跟原卷区分开。'),
        h('li', null, 'past paper 的题面是精简复述（关键数字 + 要求）；有官方答案的卷用官方口径，没给的由 AI 用 Python 实算并标注。')),
      h('div', { class: 'callout warn mt1' }, '版权：past paper 版权归 Lingnan University 及课程教师所有。本站是个人复习用的改写与索引，不复制原文；请不要把原始 PDF 转发给第三方。')));

    page.append(h('div', { class: 'card mt2' },
      h('h2', null, '数据'),
      h('table', { class: 'table' },
        h('tbody', null,
          h('tr', null, h('th', null, '主题'), h('td', null, c.topics || 0)),
          h('tr', null, h('th', null, '小节'), h('td', null, c.sections || 0)),
          h('tr', null, h('th', null, '公式'), h('td', null, c.formulas || 0)),
          h('tr', null, h('th', null, '例题'), h('td', null, c.examples || 0)),
          h('tr', null, h('th', null, '原创题'), h('td', null, c.questions || 0)),
          h('tr', null, h('th', null, '闪卡'), h('td', null, c.flashcards || 0)),
          h('tr', null, h('th', null, '试卷小题'), h('td', null, c.problems || 0)),
          h('tr', null, h('th', null, '英文对照'), h('td', null, (meta.i18nStats ? `${meta.i18nStats.done} / ${meta.i18nStats.total} 条（${Math.round(meta.i18nStats.done / Math.max(1, meta.i18nStats.total) * 100)}%）` : ''))),
            h('tr', null, h('th', null, '构建时间'), h('td', null, meta.builtAt || '')))),
      h('div', { class: 'muted small mt1' }, '内容数据在 content/*.json，改完运行 node build.cjs 重新打包。')));

    page.append(h('div', { class: 'card mt2' },
      h('h2', null, '中英对照'),
      h('ul', null,
        h('li', null, '右上角「EN+中」按钮切换：**EN+中**（英文为主、中文小字辅助，默认）→ **EN**（只显示英文）→ **中**（只显示中文）。'),
        h('li', null, '正文为英文（Lingnan 英文授课），界面按钮保持中文，方便操作。'),
        h('li', null, '英文由中文内容逐句翻译而来，术语按课程英文原词；公式、数字、页码与中文版完全一致。'),
        h('li', null, '若某句还没有英文，会直接显示中文原文。'))));
page.append(h('div', { class: 'card mt2' },
      h('h2', null, '使用说明'),
      h('ul', null,
        h('li', null, '整个网站是离线单页应用，双击 index.html 就能用；不需要联网、不需要安装。'),
        h('li', null, '「原始资料」文件夹要和 index.html 放在同一层，点页码才能打开 PDF。'),
        h('li', null, '学习记录存在浏览器 localStorage（键名 bus2201-review-v1），换设备用「进度 → 导出/导入」。'),
        h('li', null, '快捷键：/ 或 Ctrl+K 搜索；闪卡页 空格翻面、1/2/3 评分；Esc 关闭弹窗。'))));
    return page;
  };
})();