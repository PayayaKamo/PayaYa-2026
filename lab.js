'use strict';
(() => {
  const root = document.getElementById('roleLab');
  const pages = window.PAYAYA?.entries;
  if (!root || !Array.isArray(pages)) return;

  // Use the original entries throughout so the yearbook's dialog can turn pages within the selected group.
  const byName = new Map();
  const casts = new Map();
  for (const page of pages) {
    const people = new Set((page[8] || []).filter(Boolean));
    casts.set(page, people);
    for (const name of people) {
      if (!byName.has(name)) byName.set(name, []);
      byName.get(name).push(page);
    }
  }
  const names = [...byName.keys()].sort((a, b) => byName.get(b).length - byName.get(a).length);
  if (names.length < 2) return;
  const together = (a, b) => byName.get(a).filter(p => casts.get(p).has(b));
  const combos = [];
  names.forEach((a, i) => {
    for (const b of names.slice(i + 1)) {
      const count = together(a, b).length;
      if (count) combos.push({ a, b, count });
    }
  });
  combos.sort((a, b) => b.count - a.count);
  const initial = combos[0] || {a: names[0], b: names[1]};
  const choice = [initial.a, initial.b];
  const find = selector => root.querySelector(selector);
  const fill = (selector, html) => { find(selector).innerHTML = html; };
  const countLabel = list => num(list.length) + ' 篇';
  const keyMonth = p => Number(p[0].slice(0, 2)) - 1;
  const metrics = [2, 3, 4];
  const symbols = ['heart', 'save', 'chat'];
  const labels = ['点赞', '收藏', '留言'];
  const buttons = (kind, options, label) => `<div class="rl-switch" role="group" aria-label="${label}">${
    options.map((name, i) => `<button type="button" data-lab-${kind}="${i}" aria-pressed="${i === 0}">${name}</button>`).join('')
  }</div>`;
  const lineKey = (i, label) => `<span class="rl-key rl-k${i}">${esc(label)}</span>`;
  const options = names.map(name => `<option value="${esc(name)}">${esc(name)}</option>`).join('');
  const panel = i => `<div class="rl-person rl-k${i}">
    <label class="rl-pick"><span class="sr">选择第${i ? '二' : '一'}位角色</span>
      <select data-lab-select="${i}">${options}</select>
    </label>
    <div class="rl-profile"></div>
  </div>`;
  const flask = `<svg viewBox="0 0 42 45" width="37" height="40" aria-hidden="true" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
    <path d="M12 4h17M16 4v12L4 34Q1 41 10 41h22q9 0 5-7L25 16V4" fill="#fff"/>
    <path d="M11 24q5-3 10 0t9 0l7 10q4 7-5 7H10q-9 0-6-7Z" fill="#fee290"/>
    <circle cx="15" cy="32" r="2.7" fill="#fff"/><circle cx="25" cy="29" r="1.5" fill="#fff"/>
    <path d="M31 11q5 0 5-6 0 6 5 6-5 0-5 6 0-6-5-6Z" fill="#fb8c7a" stroke-width="1.6"/>
  </svg>`;
  root.setAttribute('role', 'region');
  root.setAttribute('aria-labelledby', 'rl-title');
  root.dataset.labMode = '0';
  root.innerHTML = `
    <div class="rl-heading">
      <h3 id="rl-title">${flask}角色研究室</h3>
      <button type="button" class="plain rl-random" data-lab-random ${combos.length < 2 ? 'hidden' : ''}>${icon('dice')}抽一组同框</button>
    </div>
    <p class="hint">从 ${names.length} 位角色里挑两位，看看她们在哪些日子碰了面。点开原画，接着往下翻。</p>
    <div class="rl-panels">${buttons('panel', ['同框册', '互动对比', '出场足迹'], '研究室视角')}</div>
    <div class="rl-notebook">
      <div class="rl-spread">
        ${panel(0)}
        <div class="rl-middle"></div>
        ${panel(1)}
      </div>
      <p class="sr rl-notice" aria-live="polite"></p>
      <div class="rl-details">
        <div class="rl-figures">
          <div class="rl-head"><h4>每篇的回响</h4>${buttons('stat', ['篇均', '中位数'], '统计口径')}</div>
          <table>
            <thead><tr><th scope="col">出场</th>${labels.map((label,i) =>
              `<th scope="col">${icon(symbols[i])}${label}</th>`).join('')}</tr></thead>
            <tbody></tbody>
          </table>
          <p class="rl-foot">个人出场包含同框。留言只计读者发言，缺少记录的篇目不计入对应指标。</p>
        </div>
        <div class="rl-timeline">
          <div class="rl-head"><h4>出场足迹</h4>${buttons('trend', ['逐月', '累计'], '月份统计方式')}</div>
          <div class="rl-chart" role="group" aria-label="选择月份查看出场篇数，可用左右方向键切换"></div>
          <div class="rl-readout" aria-live="polite"></div>
          <p class="rl-foot">按小红书发布日期统计。选月份，再点名字或同框，翻看这一段的日记。</p>
        </div>
      </div>
    </div>`;

  let groups, rowNames, displayed, series, cursor, month, monthLists;
  let statistic = 0, running = 0;
  const selectors = [...root.querySelectorAll('[data-lab-select]')];
  // Prefer an actual solo or two-person illustration for the corresponding print.
  function printFor(list, size, avoid) {
    const available = list.filter(a => a[6] && !avoid.has(a[6]));
    const pool = available.length ? available : list.filter(a => a[6]);
    const exact = pool.filter(a => casts.get(a).size === size);
    return [...(exact.length ? exact : pool)].sort((a,b) => (b[2] ?? -1) - (a[2] ?? -1))[0] || list[0];
  }
  function renderPerson(i, photo) {
    const list = groups[i], name = choice[i], shared = groups[2].length;
    const percentage = shared * 100 / list.length;
    const open = `data-lab-view="${i}" aria-label="翻看${esc(name)}出场的 ${countLabel(list)}绘日记，从${esc(photo[1])}开始"`;
    const area = selectors[i].closest('.rl-person').querySelector('.rl-profile');
    area.innerHTML = `
      <button type="button" class="rl-print" ${open}>${pic(photo)}</button>
      <div class="rl-personal">
        <p>出场 <b>${num(list.length)}</b> 篇</p>
        <div class="rl-gauge"><span style="width:${percentage}%"></span></div>
        <p class="rl-fraction">其中 <strong>${Number(percentage.toFixed(1))}%</strong> 同框</p>
        <button type="button" class="rl-turn" ${open}>出场回顾 ${icon('arrow')}</button>
      </div>`;
  }
  function renderTogether() {
    const joined = groups[2];
    if (!joined.length) {
      const links = choice.map((name, i) => {
        const combo = combos.find(c => c.a === name || c.b === name);
        if (!combo) return '';
        const partner = combo.a === name ? combo.b : combo.a;
        return `<button type="button" data-lab-partner="${i}" data-lab-name="${esc(partner)}">
          ${esc(name)} × ${esc(partner)} ${icon('arrow')}
        </button>`;
      }).join('');
      fill('.rl-middle', `<div class="rl-unused">
        ${icon('book')}<strong>这一页，留给下次相遇</strong>
        <p>本年收录的绘日记中，两人同框 0 篇。</p>
        ${links ? '<small>翻翻她们和别人的故事</small>' + links : '<small>可以换一组，也可以各自回顾。</small>'}
      </div>`);
      return;
    }
    const photo = joined[cursor];
    displayed[2] = photo;
    const duo = joined.filter(p => casts.get(p).size === 2).length;
    const mainText = duo === joined.length ? '每一篇都只有她们俩' :
      duo ? `${duo} 篇只有她们俩` : '每一篇还有其他伙伴';
    fill('.rl-middle', `
      <button type="button" class="rl-photo" data-lab-view="2" aria-label="查看同框绘日记，${esc(photo[1])}">${pic(photo)}</button>
      <div class="rl-album">
        <p class="rl-total">同框 <b>${joined.length}</b> 篇</p><p class="rl-duo">${mainText}</p>
        <button type="button" data-lab-view="2" class="rl-caption"><time>${photo[0].replace('-', ' / ')}</time>
          <strong>${esc(photo[1])}</strong></button>
        <div class="rl-flip">${joined.length === 1 ? '<button type="button" data-lab-view="2">翻开这一篇 ↗</button>' :
          `<button type="button" aria-label="上一张同框图" data-lab-flip="-1">←</button>
          <span>${cursor + 1} / ${joined.length}</span>
          <button type="button" aria-label="下一张同框图" data-lab-flip="1">→</button>`}
        </div>
      </div>`);
  }

  function score(group, k) {
    const values = group.map(p => p[k]).filter(Number.isFinite);
    if (!values.length) return '—';
    if (!statistic) return (values.reduce((sum, v) => sum + v, 0) / values.length).toFixed(1);
    values.sort((a, b) => a - b);
    const mid = Math.floor(values.length / 2);
    return num(values.length % 2 ? values[mid] : (values[mid - 1] + values[mid]) / 2);
  }
  function renderStats() {
    fill('.rl-figures tbody', groups.map((list,i) => `<tr>
      <th scope="row">${lineKey(i, rowNames[i])}</th>
      ${metrics.map(k => `<td>${score(list, k)}</td>`).join('')}
    </tr>`).join(''));
  }
  // The plot and the accessible month controls share one scale and one set of values.
  function renderChart() {
    series = groups.map(list => {
      const values = Array(12).fill(0);
      for (const page of list) values[keyMonth(page)]++;
      if (running) for (let i=1; i<12; ++i) values[i] += values[i-1];
      return values;
    });
    const max = Math.max(...series.flat(), 1);
    const interval = [1, 2, 5, 10, 20, 25, 50, 100].find(x => 4*x >= max) || Math.ceil(max / 4);
    const high = Math.max(interval, Math.ceil(max / interval) * interval);
    const y = value => 100 - 100 * value / high;
    const guides = Array.from({length:1 + high/interval}, (_, j) =>
      `<span class="rl-axis" style="top:${y(j * interval)}%">${j * interval}</span>`).join('');
    const strokes = series.map((values,i) =>
      `<polyline class="rl-k${i}" vector-effect="non-scaling-stroke" points="${values.map((v,m) => (m*2+1)*25 + ',' + y(v)).join(' ')}"/>`).join('');
    const controls = Array.from({length:12}, (_,m) => {
      const text = rowNames.map((name,i) => name+' '+series[i][m]+' 篇').join('，');
      return `<button type="button" data-lab-month="${m}" aria-pressed="${month === m}" aria-label="${running ? '截至' : ''}${m+1} 月，${esc(text)}">
        ${series.map((arr,i) => `<i class="rl-k${i}" style="top:${y(arr[m])}%"></i>`).join('')}
        <span>${m+1}</span></button>`;
    }).join('');
    fill('.rl-chart', `${guides}<svg viewBox="0 0 600 100" preserveAspectRatio="none" aria-hidden="true">${strokes}</svg>${controls}`);
    renderMonth();
  }
  function renderMonth() {
    monthLists = groups.map(list => list.filter(p => running ? keyMonth(p) <= month : keyMonth(p) === month));
    root.querySelectorAll('[data-lab-month]').forEach(b => {
      const active = +b.dataset.labMonth === month;
      b.setAttribute('aria-pressed', active);
      b.tabIndex = active ? 0 : -1;
    });
    fill('.rl-readout', `<strong>${running ? '截至 ' : ''}${month + 1} 月</strong><div>${monthLists.map((list, i) =>
      `<button type="button" data-lab-slice="${i}" ${list.length ? '' : 'disabled'}>${lineKey(i, rowNames[i])} <b>${list.length}</b> 篇</button>`).join('')}</div>`);
  }
  function update() {
    selectors.forEach((el, i) => { el.value = choice[i]; });
    groups = [byName.get(choice[0]), byName.get(choice[1]), together(...choice)];
    rowNames = [...choice, '同框'];
    const joint = printFor(groups[2], 2, new Set());
    const used = new Set([joint?.[6]]);
    displayed = choice.map((_,i) => {
      const photo = printFor(groups[i], 1, used);
      used.add(photo[6]);
      renderPerson(i,photo);
      return photo;
    });
    cursor = Math.max(0, groups[2].indexOf(joint));
    month = joint ? keyMonth(joint) : keyMonth(displayed[0]);
    renderTogether();
    renderStats();
    renderChart();
    find('.rl-notice').textContent = choice.join('和') + '，同框 ' + countLabel(groups[2]) + '。';
  }
  selectors.forEach((el, i) => el.addEventListener('change', () => {
    if (el.value === choice[1-i]) choice[1-i] = choice[i];
    choice[i] = el.value;
    update();
  }));
  root.addEventListener('keydown', e => {
    if (e.target.dataset.labMonth == null || e.altKey || e.ctrlKey || e.metaKey) return;
    const next = { ArrowLeft:(month + 11) % 12, ArrowRight:(month + 1) % 12, Home:0, End:11 }[e.key];
    if (!Number.isInteger(next)) return;
    e.preventDefault();
    month = next;
    renderMonth();
    find('[data-lab-month="' + month + '"]').focus({preventScroll:true});
  });
  root.addEventListener('click', e => {
    const el = e.target.closest('button');
    if (!el || el.disabled) return;
    const d = el.dataset;
    if (d.labPanel != null) {
      root.dataset.labMode = d.labPanel;
      for (const btn of el.parentElement.children) btn.setAttribute('aria-pressed', btn === el);
    } else if (d.labView != null) {
      const i = +d.labView;
      show(displayed[i], groups[i], null, i === 2 ? choice.join(' × ') : choice[i]+'的出场');
    } else if (d.labSlice != null) {
      const list = monthLists[+d.labSlice];
      if (list.length) show(list[0], list, null, (running ? '截至 ' : '') + (month+1) + ' 月 · ' + rowNames[+d.labSlice]);
    } else if (d.labMonth != null) {
      month = +d.labMonth;
      renderMonth();
    } else if (d.labStat != null || d.labTrend != null) {
      for (const btn of el.parentElement.children) btn.setAttribute('aria-pressed', btn === el);
      if (d.labStat != null) { statistic = +d.labStat; renderStats(); }
      else { running = +d.labTrend; renderChart(); }
    } else if (d.labFlip) {
      const n = groups[2].length;
      cursor = (cursor + +d.labFlip + n) % n;
      renderTogether();
      find('.rl-notice').textContent = day(displayed[2][0]) + '，' + displayed[2][1];
      find('[data-lab-flip="' + d.labFlip + '"]').focus({preventScroll:true});
    } else if (d.labPartner != null) {
      const i = 1 - +d.labPartner;
      choice[i] = d.labName;
      update();
      selectors[i].focus({preventScroll:true});
    } else if (d.labRandom != null) {
      const options = combos.filter(p => !choice.includes(p.a) || !choice.includes(p.b));
      if (options.length) {
        const pair = options[Math.floor(Math.random() * options.length)];
        choice[0] = pair.a; choice[1] = pair.b;
        update();
      }
    }
  });
  update();
})();
