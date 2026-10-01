/* 臨床AI取證驗證中心 — 應用程式殼層（四角色工作台）、待辦引擎、首頁、案件總覽、案件詳情 */
(function () {
  const D = window.CDATA;
  const { esc, icon, badge, card, statCard, alertBox, table, kv, today, fmtNum, fmtPct } = UI;

  const App = window.App = {
    state: null,
    loadState() {
      this.state = Store.get('state', null) || { cases: JSON.parse(JSON.stringify(D.cases)), users: D.users.map((u) => ({ ...u })), permissions: JSON.parse(JSON.stringify(D.userPermissions)), settings: { pwdLen: 8, session: 60, twoFactor: true, backup: true, notify: true, perf: true, lockAttempts: 5, auditRetention: 730, retentionDays: 90, formalReviewDays: 15, sandboxOnly: true }, reports: [], auditExtra: [], seq: 0, version: 6 };
      if (this.state.version !== 6) { Store.remove('state'); Store.remove('currentUser'); this.loadState(); }
    },
    save() { Store.set('state', this.state); },
    cases() { return this.state.cases; },
    // 角色可見案件：廠商只看自己公司的案件
    visibleCases() { const g = Auth.group(); if (g === 'vendor') return this.state.cases.filter((c) => c.vendor === Auth.company()); return this.state.cases; },
    caseById(id) { const c = this.state.cases.find((x) => x.id === id); if (c && Auth.group() === 'vendor' && c.vendor !== Auth.company()) return null; return c; },
    stageOf(id) { return D.stages.find((s) => s.id === id); },
    nextStage(c) { const s = this.stageOf(c.stage); return D.stages.find((x) => x.order === s.order + 1) || null; },
    userName() { return Auth.user?.name || '訪客'; },
    log(action, target, details, status = '成功') { this.state.auditExtra.unshift({ id: 'X' + Date.now(), timestamp: UI.now() + ':00', user: `${this.userName()}（${Auth.title() || ''}）`, action, target, details, status }); this.save(); },
    note(c, text, internal = false) { c.timeline.push({ stage: c.stage, date: today(), by: this.userName(), note: text, internal }); },
    advance(c, note) { const n = this.nextStage(c); if (!n) return; c.timeline.push({ stage: n.id, date: today(), by: this.userName(), note: note || '' }); c.stage = n.id; c.stageEnteredDate = today(); c.status = n.id === '結案' ? '已完成' : '進行中'; this.log('階段推進', `${c.id} ${c.productName}`, `→ ${n.id}${note ? '：' + note : ''}`); this.save(); },

    // ---------- 三層角色導覽（user / super user / admin）：主功能列依層級顯示，個人功能放在右上角色下拉 ----------
    NAV: [
      { id: 'home', name: '首頁', href: '#/', icon: 'dashboard', tier: 'user' },
      { id: 'cases', name: '案件總覽', href: '#/cases', icon: 'folder-open', tier: 'user' },
      { id: 'review', name: '審查作業', href: '#/review', icon: 'file-search', tier: 'user', internal: true },
      { id: 'validation', name: '驗證作業', href: '#/validation', icon: 'flask-conical', tier: 'user', internal: true },
      { id: 'approvals', name: '待核決', href: '#/approvals', icon: 'gavel', tier: 'superuser' },
      { id: 'report', name: '稽核報告', href: '#/report', icon: 'file-text', tier: 'superuser' },
      { id: 'admin', name: '系統管理', href: '#/admin', icon: 'admin', tier: 'admin' }
    ],
    PERSONAL: { vendor: [{ id: 'mine', name: '我的申請', href: '#/mine', icon: 'folder-open' }, { id: 'notices', name: '通知', href: '#/notices', icon: 'bell' }], operator: [{ id: 'todo', name: '我的待辦', href: '#/todo', icon: 'list-checks' }, { id: 'notices', name: '通知', href: '#/notices', icon: 'bell' }], manager: [{ id: 'todo', name: '我的待核決', href: '#/todo', icon: 'list-checks' }, { id: 'notices', name: '通知', href: '#/notices', icon: 'bell' }], sysadmin: [{ id: 'todo', name: '我的待辦', href: '#/todo', icon: 'list-checks' }, { id: 'notices', name: '通知', href: '#/notices', icon: 'bell' }] },
    navItems() { const g = Auth.group(); return this.NAV.filter((it) => Auth.atLeast(it.tier) && !(g === 'vendor' && it.internal)).map((it) => { const n = this.todos().length; return it.id === 'approvals' && n ? { ...it, badge: n } : it; }); },
    personalItems() { const n = this.todos().length; return (this.PERSONAL[Auth.group()] || []).map((m) => (m.id === 'todo' || m.id === 'mine' ? { ...m, badge: n || undefined } : m)); },
    allowedPages() { const base = this.navItems().map((it) => it.id).concat(this.personalItems().map((m) => m.id), ['case', 'login', 'intake']); return base; },
    renderNav(active) { const nav = document.getElementById('nav'), main = document.getElementById('main'); if (active === 'login') { nav.innerHTML = ''; main.className = ''; return; } main.className = 'max-w-7xl mx-auto py-6 sm:px-6 lg:px-8'; const t = Auth.tier(); nav.innerHTML = UI.navbar({ brand: '臨床AI取證驗證中心', brandShort: '取證驗證', items: this.navItems(), active, centerBadge: { text: UI.TIER_LABEL[t][0], cls: UI.TIER_LABEL[t][1] }, menu: this.personalItems() }); },
    doLogin(e) { e.preventDefault(); const r = Auth.login(document.getElementById('loginUser').value.trim(), document.getElementById('loginPass').value); if (r.success) { UI.toast(`歡迎，${Auth.user.name}（${Auth.title()}）`, 'success'); Router.go('#/'); } else { const el = document.getElementById('loginError'); el.classList.remove('hidden'); el.querySelector('span').textContent = r.error; } },
    logout() { Auth.logout(); Router.go('#/login'); },
    start() {
      Store.prefix = 'mai.cert.'; this.loadState(); Auth.init(this.state.users, this.state.permissions, 'mai.cert.');
      if (Auth.user && !Auth.user.group) Auth.logout();
      Router.beforeEach = (r) => {
        if (!Auth.isAuthenticated && r.page !== 'login') { location.hash = '#/login'; return false; }
        if (Auth.isAuthenticated && !this.allowedPages().includes(r.page)) { UI.toast('您的角色沒有此功能的權限', 'warning'); location.hash = '#/'; return false; }
        this.renderNav({ case: 'cases', mine: 'home', todo: 'home', notices: 'home', admin: r.params?.tab === 'report' ? 'report' : 'admin' }[r.page] || r.page); return true;
      };
      Router.on('home', () => this.pages.home()).on('login', () => this.pages.login()).on('cases', (r) => this.pages.cases(r)).on('case', (r) => this.pages.caseDetail(r)).on('intake', (r) => this.pages.intake(r)).on('review', (r) => this.pages.review(r)).on('validation', (r) => this.pages.validation(r)).on('approvals', () => this.pages.approvals()).on('report', (r) => this.pages.report(r)).on('notices', () => this.pages.notices()).on('mine', () => this.pages.mine()).on('todo', () => this.pages.todo()).on('admin', (r) => this.pages.admin(r));
      Router.start();
    },
    pages: {}
  };

  const catBadge = (c) => `<span class="status-badge ${D.CATEGORY_COLORS[c] || 'bg-gray-100 text-gray-800'}">${esc(c)}</span>`;
  const stageChip = (id) => { const s = App.stageOf(id); return `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap" style="background:${s.color}1f;color:${s.color}">${icon(s.icon, 12)}${id}</span>`; };
  App.catBadge = catBadge; App.stageChip = stageChip;

  // 廠商看到的對外狀態
  App.vendorStatus = (c) => {
    if (c.status === '退回補正') return ['待補件', 'bg-red-100 text-red-800'];
    if (c.status === '已完成') return [c.review?.committee?.status === '不立案' ? '不予立案' : '已結案，可下載報告', 'bg-green-100 text-green-800'];
    const f = c.review?.formal, z = c.review?.feasibility, m = c.review?.committee;
    return { '申請提交': ['已送出，待受理', 'bg-blue-100 text-blue-800'], '形式審查': [f?.status === '待核定' ? '形式審查核定中' : '形式審查中', 'bg-yellow-100 text-yellow-800'], '資料可行性評估': [z?.status === '待確認' ? '可行性評估確認中' : '資料可行性評估中', 'bg-yellow-100 text-yellow-800'], '審查會議立案': [m?.meetingDate ? `待審查會議（${m.meetingDate}）` : '待排審查會議', 'bg-cyan-100 text-cyan-800'], '資料擷取去識別': ['已立案，驗證準備中', 'bg-amber-100 text-amber-800'], '效能驗證執行': ['驗證執行中', 'bg-emerald-100 text-emerald-800'], '報告產出': [c.closure?.status === '待結案核可' ? '報告已交付，結案中' : c.report?.status === '已簽署' ? '報告已簽署，交付中' : '報告審核中', 'bg-blue-100 text-blue-800'] }[c.stage] || ['進行中', 'bg-gray-100 text-gray-800'];
  };
  const vBadge = (c) => { const [t, cls] = App.vendorStatus(c); return `<span class="status-badge ${cls}">${t}</span>`; };
  App.vBadge = vBadge;

  // ---------- 動作規則（依角色 × 職務 × 階段） ----------
  App.actionsFor = (c) => {
    const g = Auth.group(); const a = [];
    const btn = (label, onclick, cls = 'btn-primary', ic) => ({ label, onclick, cls, ic });
    const op = () => g === 'operator'; // 院內審查人員可執行所有院內作業步驟
    const mgr = () => g === 'manager'; // 院內管理人員可執行所有核決步驟
    const f = c.review?.formal, z = c.review?.feasibility, m = c.review?.committee;
    if (g === 'vendor') {
      if (c.status === '退回補正') a.push(btn('補件並重新送審', `App.openSupplement('${c.id}')`, 'btn-primary', 'upload'));
      if (c.report?.status === '已簽署') a.push(btn('下載驗證報告', `Router.go('#/case/${c.id}?tab=report');setTimeout(()=>window.print(),300)`, 'btn-secondary', 'download'));
      return a;
    }
    if (c.status === '已完成') { a.push(btn('列印報告', `Router.go('#/case/${c.id}?tab=report');setTimeout(()=>window.print(),300)`, 'btn-secondary', 'printer')); return a; }
    if (c.status === '退回補正') return a;
    switch (c.stage) {
      case '申請提交': if (op('收案窗口／協調員')) { a.push(btn('受理收件', `App.accept('${c.id}')`, 'btn-primary', 'check')); a.push(btn('退件', `App.rejectIntake('${c.id}')`, 'btn-secondary', 'x')); } break;
      case '形式審查':
        if (op('收案窗口／協調員') && f?.status !== '待核定') a.push(btn(f?.items ? '繼續整理初審意見' : '整理初審意見', `App.openFormalPrepare('${c.id}')`, 'btn-primary', 'file-search'));
        if (mgr('驗證中心主任') && f?.status === '待核定') a.push(btn('核定形式審查', `App.openFormalDecide('${c.id}')`, 'btn-success', 'gavel'));
        break;
      case '資料可行性評估':
        if (op('大數據中心資料工程師') && z?.status !== '待確認') a.push(btn('登錄可行性評估', `App.openFeasibility('${c.id}')`, 'btn-primary', 'database'));
        if (mgr('驗證中心主任') && z?.status === '待確認') a.push(btn('確認可行性評估', `App.openFeasibilityDecide('${c.id}')`, 'btn-success', 'gavel'));
        break;
      case '審查會議立案':
        if (op('收案窗口／協調員') && m?.status !== '已排會') a.push(btn('排入審查會議', `App.openSchedule('${c.id}')`, 'btn-primary', 'calendar-days'));
        if (mgr('驗證中心主任', '審查會議委員') && m?.status === '已排會') a.push(btn('登錄審查會議決議', `App.openCommittee('${c.id}')`, 'btn-success', 'gavel'));
        break;
      case '資料擷取去識別': if (op('大數據中心資料工程師')) a.push(btn(c.extraction?.progress >= 100 ? '完成擷取，移交統計師' : '執行資料擷取', `App.runExtraction('${c.id}')`, 'btn-primary', 'database')); break;
      case '效能驗證執行':
        if (op('統計師')) a.push(c.validationRun?.status === '已完成' ? btn('進入報告產出', `App.advanceWithNote('${c.id}','驗證完成，進入報告撰寫')`, 'btn-success', 'arrow-right') : btn('執行效能驗證', `App.runValidation('${c.id}')`, 'btn-primary', 'play'));
        if (op('院內負責醫師') && c.validationRun?.status === '已完成' && !c.validationRun.clinicalOpinion) a.push(btn('填寫臨床意見', `App.openClinicalOpinion('${c.id}')`, 'btn-secondary', 'stethoscope'));
        break;
      case '報告產出':
        if (op('統計師') && (!c.report || ['草稿', '退回修改'].includes(c.report.status))) a.push(btn(c.report?.status === '退回修改' ? '修改報告並重新送簽' : '撰寫報告並送簽', `App.openReportDraft('${c.id}')`, 'btn-primary', 'pen-line'));
        if (mgr('驗證中心主任') && c.report?.status === '待簽署') a.push(btn('簽署驗證報告', `App.openSign('${c.id}')`, 'btn-success', 'pen-line'));
        if (op('收案窗口／協調員') && c.report?.status === '已簽署' && !c.closure) a.push(btn('確認交付與資料銷毀', `App.openClosure('${c.id}')`, 'btn-primary', 'archive'));
        if (mgr('驗證中心主任') && c.closure?.status === '待結案核可') a.push(btn('結案核可', `App.approveClosure('${c.id}')`, 'btn-success', 'badge-check'));
        break;
    }
    return a;
  };
  App.actionButtons = (c, size = 'btn-sm') => App.actionsFor(c).map((b) => `<button class="btn ${b.cls} ${size}" onclick="${b.onclick}">${b.ic ? icon(b.ic, 16) : ''}${b.label}</button>`).join('');

  // ---------- 待辦引擎 ----------
  App.todos = () => {
    if (!Auth.isAuthenticated) return [];
    const g = Auth.group(); const list = [];
    App.visibleCases().forEach((c) => {
      const acts = App.actionsFor(c).filter((b) => !['列印報告', '下載驗證報告'].includes(b.label));
      if (!acts.length) return;
      const days = UI.daysBetween(c.stageEnteredDate); const urgent = c.stage === '形式審查' && days > App.state.settings.formalReviewDays;
      list.push({ c, href: `#/case/${c.id}`, title: `${c.id}　${esc(c.productName)}`, tag: g === 'vendor' ? vBadge(c) : stageChip(c.stage), desc: g === 'vendor' ? (c.status === '退回補正' ? `退回原因：${esc(c.review?.formal?.rejectReason || c.review?.feasibility?.notes || '')}` : '') : `${esc(c.vendor)}　停留 ${days} 天`, urgent, actions: acts.map((b) => `<button class="btn ${b.cls} btn-xs" onclick="${b.onclick}">${b.ic ? icon(b.ic, 14) : ''}${b.label}</button>`).join('') });
    });
    return list;
  };

  // ---------- 流程動畫 ----------
  App.flowAnimation = (cases, { compact = false } = {}) => {
    const W = 1400, H = 150, n = D.stages.length, gap = W / n; const cx = (i) => gap * i + gap / 2; const cy = 70; const active = cases.filter((c) => c.status !== '已完成');
    let svg = `<svg viewBox="0 0 ${W} ${H}" class="w-full min-w-[900px]" role="img" aria-label="案件流程"><defs><marker id="flowArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#9CA3AF"/></marker></defs><path id="flowPath" d="M${cx(0)},${cy} H${cx(n - 1)}" fill="none" stroke="#E5E7EB" stroke-width="10" stroke-linecap="round"/>`;
    for (let i = 0; i < n - 1; i++) svg += `<line x1="${cx(i) + 40}" y1="${cy}" x2="${cx(i + 1) - 44}" y2="${cy}" stroke="${D.stages[i].color}" stroke-width="3" class="flow-line" opacity=".8" marker-end="url(#flowArr)"/>`;
    svg += ['#F59E0B', '#2563EB', '#10B981'].map((c, i) => `<circle r="7" fill="${c}" opacity=".9"><animateMotion dur="${7 + i * 3}s" repeatCount="indefinite"><mpath href="#flowPath"/></animateMotion></circle>`).join('');
    D.stages.forEach((s, i) => { const count = cases.filter((c) => c.stage === s.id && c.status !== '已完成').length; const done = cases.filter((c) => c.stage === s.id && c.status === '已完成').length; svg += `<g class="cursor-pointer" onclick="Router.go('#/cases?stage=${encodeURIComponent(s.id)}${s.id === '結案' ? '&done=1' : ''}')">${count ? `<circle cx="${cx(i)}" cy="${cy}" r="20" fill="none" stroke="${s.color}" stroke-width="3" class="pulse-ring"/>` : ''}<circle cx="${cx(i)}" cy="${cy}" r="30" fill="#fff" stroke="${s.color}" stroke-width="6"/><text x="${cx(i)}" y="${cy + 7}" text-anchor="middle" font-size="22" font-weight="700" fill="${count ? '#111827' : '#9CA3AF'}">${s.id === '結案' ? done : count}</text><rect x="${cx(i) - 62}" y="${cy - 68}" width="124" height="26" rx="6" fill="${s.color}" opacity=".12"/><text x="${cx(i)}" y="${cy - 50}" text-anchor="middle" font-size="15" font-weight="700" fill="${s.color}">${s.id}</text><text x="${cx(i)}" y="${cy + 52}" text-anchor="middle" font-size="11" fill="#6B7280">${s.owner}</text></g>`; });
    svg += '</svg>';
    return `<div class="w-full overflow-x-auto">${svg}</div><p class="mt-3 text-xs text-gray-500">圓圈內數字為該環節目前案件數（結案為累計完成件數）；點擊環節可在案件總覽檢視該環節的案件。</p>`;
  };

  // ---------- 首頁：依角色 ----------
  App.pages.home = () => dashboard();
  App.pages.mine = () => vendorMine();
  App.pages.todo = () => todoPage();

  // 首頁：所有角色相同版面；僅資料依權限過濾（廠商只看得到本公司案件）
  function dashboard() {
    const cases = App.visibleCases(); const active = cases.filter((c) => c.status !== '已完成'); const done = cases.filter((c) => c.status === '已完成'); const todos = App.todos();
    const overdue = active.filter((c) => c.stage === '形式審查' && UI.daysBetween(c.stageEnteredDate) > App.state.settings.formalReviewDays);
    const byCat = {}; cases.forEach((c) => { byCat[c.category] = (byCat[c.category] || 0) + 1; });
    const withRes = done.filter((c) => c.validationRun?.metrics); const met = withRes.filter((c) => c.validationRun.metrics.auroc >= c.claims.auroc).length;
    const scope = Auth.group() === 'vendor' ? `${esc(Auth.company())}　|　本公司驗證案件` : '全中心驗證案件';
    return `${UI.pageHeader({ title: '首頁', subtitle: `${scope}　|　以院內回溯性資料驗證廠商 AI 效能，產出報告供廠商送食藥署取證（上市前）`, logo: true, actions: `<button class="btn btn-primary" onclick="Router.go('#/intake')">${icon('send', 18)}提交驗證申請</button>`, status: `<span class="flex items-center"><span class="w-2 h-2 bg-green-400 rounded-full mr-2"></span>沙盒驗證環境運行正常</span><span>•</span><span>最後更新: ${today()} 09:00</span>` })}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">${statCard({ label: '需要我處理', value: todos.length, hint: '依職務自動整理', color: 'purple', icon: 'list-checks' })}${statCard({ label: '進行中案件', value: active.length, hint: `退回補正 ${active.filter((c) => c.status === '退回補正').length} 件`, color: 'yellow', icon: 'folder-open' })}${statCard({ label: '逾時案件', value: overdue.length, hint: `形式審查逾 ${App.state.settings.formalReviewDays} 個工作日`, color: 'red', icon: 'timer' })}${statCard({ label: '已完成案件', value: done.length, hint: `達宣稱 ${met} / ${withRes.length} 件`, color: 'green', icon: 'archive' })}${statCard({ label: '可下載報告', value: cases.filter((c) => c.report?.status === '已簽署').length, hint: '主任簽署後開放', color: 'blue', icon: 'download' })}</div>
      ${card({ title: '需要我處理', subtitle: '目前輪到您的案件；點擊按鈕直接處理，或進入案件頁查看完整資料', cls: 'mb-8', hover: false, body: UI.todoList(todos, '目前沒有需要您處理的案件') })}
      ${card({ title: '驗證案件流程現況', subtitle: '每一案件目前所在環節；點擊環節可在案件總覽檢視該環節案件', cls: 'mb-8', hover: false, body: cases.length ? App.flowAnimation(cases) : UI.emptyState('尚無案件，請提交驗證申請') })}
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">${card({ title: '逾時與退回', cls: 'lg:col-span-2', hover: false, body: `<div class="space-y-3">${[...overdue.map((c) => alertBox({ type: 'warning', title: `${c.id} 形式審查逾時`, body: `${esc(c.productName)} 已停留 ${UI.daysBetween(c.stageEnteredDate)} 天` })), ...active.filter((c) => c.status === '退回補正').map((c) => alertBox({ type: 'danger', title: `${c.id} 退回補正中`, body: `${esc(c.productName)}：${esc(c.review?.formal?.rejectReason || '')}` }))].join('') || UI.emptyState('沒有逾時或退回案件')}</div>` })}${card({ title: '案件類別分佈', hover: false, body: cases.length ? Charts.donut({ data: Object.entries(byCat).map(([n, v]) => ({ n, v })), label: 'n', value: 'v', size: 160, format: (v) => v + ' 件' }) : UI.emptyState('尚無案件') })}</div>
      <div class="mt-6">${card({ title: '已完成案件：驗證結果 vs 廠商宣稱（AUROC）', hover: false, body: withRes.length ? Charts.hbar({ data: withRes.map((c) => ({ n: c.productName, v: c.validationRun.metrics.auroc, claim: c.claims.auroc })), label: 'n', value: 'v', max: 1, format: (v) => v.toFixed(3), colorFn: (d) => (d.v >= d.claim ? '#10B981' : '#EF4444') }) : UI.emptyState('尚無已完成之驗證案件') })}</div>`;
  }
  function todoPage() {
    const todos = App.todos();
    return `${UI.pageHeader({ title: `${Auth.group() === 'manager' ? '我的待核決' : '我的待辦'} — ${esc(Auth.title())}`, subtitle: `${esc(Auth.user.name)}，以下是目前輪到您處理的案件` })}${card({ hover: false, body: UI.todoList(todos, '目前沒有需要您處理的案件') })}`;
  }
  function vendorMine() {
    const mine = App.visibleCases();
    return `${UI.pageHeader({ title: '我的申請', subtitle: `${esc(Auth.company())}　|　本公司提交之驗證案件與目前環節`, actions: `<button class="btn btn-primary btn-sm" onclick="Router.go('#/intake')">${icon('send', 16)}提交驗證申請</button>` })}
      ${card({ hover: false, body: mine.length ? table([{ label: '案件', render: (c) => `<a href="#/case/${c.id}" class="font-mono text-sm text-primary-600 hover:underline">${c.id}</a><div class="font-medium text-gray-900">${esc(c.productName)} <span class="text-gray-500 font-normal">${esc(c.version)}</span></div><div class="text-xs text-gray-500">${esc(c.tfdaAdviceNo)}</div>` }, { label: '狀態', render: (c) => vBadge(c) }, { label: '目前環節', render: (c) => `<div class="w-36">${UI.progress((App.stageOf(c.stage).order / 8) * 100, 'bg-amber-500')}<div class="text-[11px] text-gray-500 mt-0.5">第 ${App.stageOf(c.stage).order} / 8　${esc(c.stage)}</div></div>` }, { label: '申請日期', key: 'submittedAt' }, { label: '院內窗口', key: 'pi' }, { label: '驗證報告', render: (c) => (c.report?.status === '已簽署' ? badge('已簽署', '可下載') : c.report ? badge('處理中', c.report.status) : '<span class="text-gray-400">—</span>') }, { label: '', render: (c) => `<button class="btn btn-primary btn-xs whitespace-nowrap" onclick="Router.go('#/case/${c.id}')">開啟案件 →</button>` }], mine, { cls: 'compact' }) : UI.emptyState('尚無案件，請提交驗證申請') })}`;
  }
  // ---------- 案件總覽 ----------
  App.pages.cases = (r) => {
    const p = r.params; const showDone = p.done === '1'; const q = (p.q || '').toLowerCase(); const g = Auth.group();
    const all = App.visibleCases(); let list = all.filter((c) => (showDone ? true : c.status !== '已完成') && (!p.stage || c.stage === p.stage) && (!p.category || c.category === p.category) && (!q || `${c.id} ${c.productName} ${c.vendor} ${c.productEn}`.toLowerCase().includes(q)));
    list.sort((a, b) => App.stageOf(b.stage).order - App.stageOf(a.stage).order || b.submittedAt.localeCompare(a.submittedAt));
    const doneCount = all.filter((c) => c.status === '已完成').length;
    return `${UI.pageHeader({ title: '案件總覽', subtitle: `${g === 'vendor' ? `${esc(Auth.company())}　|　本公司` : '所有'}驗證案件與所在環節；預設不顯示已完成（結案）案件` })}
      ${card({ cls: 'mb-6', hover: false, body: `<div class="flex flex-col lg:flex-row gap-4 lg:items-center"><input class="form-input lg:flex-1" placeholder="搜尋案件編號、產品名稱或廠商..." value="${esc(p.q || '')}" onchange="App.caseFilter({q:this.value})"><select class="form-input lg:w-56" onchange="App.caseFilter({stage:this.value})"><option value="">所有環節</option>${D.stages.map((s) => `<option value="${s.id}" ${p.stage === s.id ? 'selected' : ''}>${s.order}. ${s.id}（${all.filter((c) => c.stage === s.id && (showDone || c.status !== '已完成')).length}）</option>`).join('')}</select><select class="form-input lg:w-44" onchange="App.caseFilter({category:this.value})"><option value="">所有類別</option>${Object.keys(D.CATEGORY_COLORS).map((c) => `<option ${p.category === c ? 'selected' : ''}>${c}</option>`).join('')}</select><label class="toggle flex items-center gap-2 text-sm text-gray-700 whitespace-nowrap"><input type="checkbox" ${showDone ? 'checked' : ''} onchange="App.caseFilter({done:this.checked?'1':''})"><span class="track"></span><span>顯示已完成案件（${doneCount}）</span></label></div>` })}
      ${card({ hover: false, body: `<div class="mb-3 text-sm text-gray-500">顯示 <span class="font-semibold text-gray-900">${list.length}</span> 件${showDone ? '（含已完成）' : `（另有 ${doneCount} 件已完成未顯示）`}</div>${list.length ? table([
        { label: '案件編號', render: (c) => `<a href="#/case/${c.id}" class="font-mono text-sm text-primary-600 hover:underline">${c.id}</a>` },
        { label: '產品 / 廠商', render: (c) => `<a href="#/case/${c.id}" class="font-medium text-gray-900 hover:text-primary-600">${esc(c.productName)} <span class="text-gray-500 font-normal">${esc(c.version)}</span></a><div class="text-xs text-gray-500">${esc(c.vendor)}</div>` },
        { label: '類別', render: (c) => catBadge(c.category) },
        { label: '目前環節', render: (c) => stageChip(c.stage) },
        { label: '狀態', render: (c) => badge(c.status) },
        { label: '目前輪到', render: (c) => `<span class="text-xs text-gray-600">${esc(App.whoseTurn(c))}</span>` },
        { label: '停留天數', render: (c) => { const d = UI.daysBetween(c.stageEnteredDate); return `<span class="${d > 30 && c.status === '進行中' ? 'text-orange-600 font-medium' : 'text-gray-600'}">${d} 天</span>`; } },
        { label: '院內負責醫師', key: 'pi' },
        { label: '驗證結果', render: (c) => (c.validationRun?.metrics ? `<span class="font-semibold ${c.validationRun.metrics.auroc >= c.claims.auroc ? 'text-green-600' : 'text-red-600'}">AUROC ${c.validationRun.metrics.auroc}</span>` : '<span class="text-gray-400">—</span>') },
        { label: '', render: (c) => `<button class="text-sm text-primary-600 font-medium whitespace-nowrap" onclick="Router.go('#/case/${c.id}')">開啟案件 →</button>` }
      ], list, { cls: 'compact', rowAttr: (c) => `class="cursor-pointer" onclick="if(!event.target.closest('a,button'))Router.go('#/case/${c.id}')"` }) : UI.emptyState('沒有符合條件的案件')}` })}`;
  };
  App.caseFilter = (patch) => { const p = { ...(Router.current?.params || {}), ...patch }; const qs = Object.entries(p).filter(([, v]) => v).map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join('&'); Router.go('#/cases' + (qs ? '?' + qs : '')); };
  App.whoseTurn = (c) => {
    if (c.status === '已完成') return '—'; if (c.status === '退回補正') return '廠商（補件）';
    const f = c.review?.formal, z = c.review?.feasibility, m = c.review?.committee;
    const U = '院內審查人員', S = '院內管理人員';
    return { '申請提交': `${U}（受理收件）`, '形式審查': f?.status === '待核定' ? `${S}（核定）` : `${U}（整理初審）`, '資料可行性評估': z?.status === '待確認' ? `${S}（確認）` : `${U}（可行性評估）`, '審查會議立案': m?.status === '已排會' ? `${S}（審查會議決議）` : `${U}（排會）`, '資料擷取去識別': `${U}（資料擷取）`, '效能驗證執行': c.validationRun?.status === '已完成' ? `${U}（送報告）` : `${U}（執行驗證）`, '報告產出': c.closure?.status === '待結案核可' ? `${S}（結案核可）` : c.report?.status === '已簽署' ? `${U}（交付與銷毀）` : c.report?.status === '待簽署' ? `${S}（簽署）` : `${U}（撰寫報告）` }[c.stage] || '—';
  };

  // ---------- 案件詳情（依角色遮蔽分頁） ----------
  App.pages.caseDetail = (r) => {
    const c = App.caseById(r.segs[1]); if (!c) return card({ body: UI.emptyState('找不到此案件或您沒有檢視權限') });
    const g = Auth.group(); const s = App.stageOf(c.stage); const idx = D.stages.findIndex((x) => x.id === c.stage);
    const ALL = [{ id: 'overview', name: '案件概要', icon: 'clipboard-list' }, { id: 'documents', name: '申請文件', icon: 'file-text' }, { id: 'review', name: '審查紀錄', icon: 'gavel' }, { id: 'dataset', name: '驗證資料集', icon: 'database' }, { id: 'results', name: '驗證結果', icon: 'chart' }, { id: 'report', name: '驗證報告', icon: 'file-check' }, { id: 'history', name: '歷程', icon: 'history' }];
    const allowed = g === 'vendor' ? ['overview', 'documents', 'review', 'report', 'history'] : ALL.map((t) => t.id);
    const TABS = ALL.filter((t) => allowed.includes(t.id)); let tab = r.params.tab || 'overview'; if (!allowed.includes(tab)) tab = 'overview'; App._case = c.id;
    const bodies = { overview: overviewTab, documents: documentsTab, review: reviewTab, dataset: datasetTab, results: resultsTab, report: reportTab, history: historyTab };
    return `<div class="mb-4 no-print"><a href="#/cases" class="text-sm text-primary-600 hover:text-primary-800 font-medium">← 返回案件總覽</a></div>
      ${card({ cls: 'mb-6', hover: false, body: `<div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4"><div><div class="flex items-center gap-2 flex-wrap mb-1"><span class="font-mono text-sm text-gray-500">${c.id}</span>${catBadge(c.category)}${g === 'vendor' ? vBadge(c) : badge(c.status) + stageChip(c.stage)}</div><h1 class="text-2xl font-bold text-gray-900">${esc(c.productName)} <span class="text-gray-500 text-lg font-normal">${esc(c.productEn)} ${esc(c.version)}</span></h1><p class="text-gray-600 mt-1">${esc(c.vendor)}　|　食藥署驗證建議 ${esc(c.tfdaAdviceNo)}　|　院內窗口：${esc(c.pi)}</p></div><div class="flex flex-wrap gap-2 no-print">${App.actionButtons(c)}</div></div>
        <div class="mt-6 pt-6 border-t border-gray-100">${UI.stepper(D.stages, idx)}<div class="mt-3 text-sm text-gray-600">目前環節：<span class="font-semibold" style="color:${s.color}">${c.stage}</span><span class="text-gray-400 ml-2">（第 ${s.order} / 8 環節）</span><span class="ml-3 text-gray-500">進入日期 ${c.stageEnteredDate}　停留 ${UI.daysBetween(c.stageEnteredDate)} 天</span>${g !== 'vendor' ? `<span class="ml-3 text-gray-500">目前輪到：<span class="font-medium text-gray-800">${esc(App.whoseTurn(c))}</span></span>` : ''}<div class="text-xs text-gray-500 mt-1">${s.description}　·　負責：${s.owner}</div></div></div>` })}
      ${c.status === '退回補正' ? `<div class="mb-6">${alertBox({ type: 'danger', title: g === 'vendor' ? '本案已退回補正，請依審查意見補件' : '退回補正中，等待廠商補件', body: esc(c.review?.formal?.rejectReason || c.review?.feasibility?.notes || '') })}</div>` : ''}
      ${UI.tabs(TABS, tab, 'App.caseTab')}${(bodies[tab] || overviewTab)(c, g)}`;
  };
  App.caseTab = (t) => Router.go(`#/case/${App._case}?tab=${t}`);

  function overviewTab(c, g) {
    const claims = c.claims; const m = c.validationRun?.metrics; const showResult = g !== 'vendor' || c.report?.status === '已簽署';
    return `<div class="grid grid-cols-1 lg:grid-cols-3 gap-6"><div class="lg:col-span-2 space-y-6">
      ${App.applicantCard(c)}${App.regulatoryCard(c)}${App.projectNeedsCard(c)}
      ${card({ title: '產品與預期用途', hover: false, body: kv([['產品名稱', `${esc(c.productName)}（${esc(c.productEn)}）`], ['版本', esc(c.version)], ['廠商', esc(c.vendor)], ['廠商窗口', esc(c.vendorContact)], ['類別 / 模態', `${esc(c.category)} / ${esc(c.modality)}`], ['目標病症', esc(c.targetCondition)], ['醫材分級', esc(c.deviceClass)], ['院內負責醫師', esc(c.pi)], ['預期用途', esc(c.intendedUse)]]) })}
      ${card({ title: '效能宣稱' + (showResult ? ' vs 驗證結果' : ''), subtitle: showResult ? '廠商依食藥署驗證建議提出之效能宣稱' : '驗證結果將於報告簽署後開放', hover: false, body: `<div class="grid grid-cols-3 gap-4">${[['AUROC', 'auroc'], ['敏感度', 'sensitivity'], ['特異度', 'specificity']].map(([l, k]) => `<div class="p-4 rounded-lg bg-gray-50 text-center"><div class="text-xs text-gray-500">${l}</div><div class="text-sm text-gray-600 mt-1">宣稱 ≥ <span class="font-semibold text-gray-900">${claims[k]}</span></div>${showResult ? `<div class="text-2xl font-bold mt-1 ${m ? (m[k] >= claims[k] ? 'text-green-600' : 'text-red-600') : 'text-gray-400'}">${m ? m[k] : '—'}</div><div class="text-xs text-gray-500">${m ? (m[k] >= claims[k] ? '達標' : '未達宣稱') : '尚未驗證'}</div>` : ''}</div>`).join('')}</div>` })}
      </div><div class="space-y-6">
      ${g !== 'vendor' ? card({ title: '資料需求規格', hover: false, body: kv([['資料期間', esc(c.dataSpec.period)], ['目標樣本數', `${fmtNum(c.dataSpec.sampleTarget)}（陽性 ${fmtNum(c.dataSpec.positiveTarget)}）`], ['金標準', esc(c.dataSpec.goldStandard)], ['納入條件', esc(c.dataSpec.inclusion)], ['排除條件', esc(c.dataSpec.exclusion) || '—']], 1) }) : card({ title: '資料需求（申請時提出）', hover: false, body: kv([['資料期間', esc(c.dataSpec.period)], ['目標樣本數', `${fmtNum(c.dataSpec.sampleTarget)}（陽性 ${fmtNum(c.dataSpec.positiveTarget)}）`]], 1) })}
      ${card({ title: '回溯性驗證聲明', hover: false, body: `<div class="text-sm text-gray-700 space-y-2"><p class="flex items-start gap-2">${icon('shield-check', 16, 'text-green-600 mt-0.5')}僅使用院內歷史資料對模型進行效能考核，不影響任何病人的診療。</p><p class="flex items-start gap-2">${icon('lock', 16, 'text-green-600 mt-0.5')}資料去識別化後於院內沙盒環境執行，廠商不得接觸驗證資料。</p><p class="flex items-start gap-2">${icon('ban', 16, 'text-green-600 mt-0.5')}模型尚未取證，不進入臨床環境；純資料驗證，不納入負責任AI執行中心管理範圍。</p></div>` })}
      </div></div>`;
  }
  function documentsTab(c, g) {
    const fi = (n) => c.review?.formal?.items?.find((i) => i.name === n)?.result;
    const docs = [{ name: '食藥署臨床 AI 驗證建議書', no: c.tfdaAdviceNo, date: c.tfdaAdviceDate, status: fi('食藥署驗證建議書') || 'pass' }, { name: '效能宣稱與驗證指標說明', no: `${c.id}-D02`, date: c.submittedAt, status: fi('效能宣稱與驗證指標') || 'pass' }, { name: '軟體版本凍結聲明', no: `${c.id}-D03`, date: c.submittedAt, status: fi('軟體版本凍結聲明') || 'pass' }, { name: '資料需求規格書', no: `${c.id}-D04`, date: c.submittedAt, status: fi('資料需求規格') || 'pass' }, { name: '利益衝突聲明', no: `${c.id}-D05`, date: c.submittedAt, status: fi('利益衝突聲明') || 'pass' }, ...(c.review?.committee?.contractNo ? [{ name: '驗證服務合約', no: c.review.committee.contractNo, date: c.review.committee.decidedAt, status: 'pass' }] : []), ...(c.closure?.dataDestroyed ? [{ name: '資料銷毀證明', no: `${c.id}-DST`, date: c.closure.destroyedAt, status: 'pass' }] : [])];
    return `${card({ title: '申請文件', subtitle: '廠商提交之申請文件與審查狀態（示範環境不提供檔案下載）', hover: false, cls: 'mb-6', body: table([{ label: '文件', render: (d) => `<div class="flex items-center gap-3"><div class="w-10 h-10 bg-gradient-to-br from-red-100 to-red-200 rounded-lg flex items-center justify-center">${icon('file-text', 18)}</div><span class="font-medium text-gray-900">${d.name}</span></div>` }, { label: '編號', render: (d) => `<span class="font-mono text-xs">${esc(d.no)}</span>` }, { label: '日期', key: 'date' }, { label: '審查狀態', render: (d) => badge(d.status === 'pass' ? '通過' : d.status === 'fail' ? '未通過' : '待補件') }, { label: '', render: () => `<button class="btn btn-secondary btn-xs" onclick="UI.toast('示範環境：檔案預覽已模擬')">預覽</button>` }], docs, { cls: 'compact' }) })}
      ${c.supplements?.length ? card({ title: '補件紀錄', hover: false, body: `<div class="space-y-3">${c.supplements.map((sp) => `<div class="p-3 border border-gray-200 rounded-lg"><div class="text-xs text-gray-500">${sp.date}　${esc(sp.by)}</div><ul class="mt-1 text-sm text-gray-800 list-disc pl-5">${sp.items.map((i) => `<li><span class="font-medium">${esc(i.name)}</span>：${esc(i.reply)}</li>`).join('')}</ul></div>`).join('')}</div>` }) : ''}`;
  }
  function reviewTab(c, g) {
    const rv = c.review || {}; const vendor = g === 'vendor';
    const list = (items) => items ? `<div class="space-y-2">${items.map((i) => `<div class="flex items-center justify-between p-2 rounded ${i.result === 'fail' ? 'bg-red-50' : 'bg-gray-50'}"><span class="text-sm text-gray-800">${esc(i.name)}${i.note && !vendor ? `<span class="text-xs text-gray-500 ml-2">${esc(i.note)}</span>` : ''}</span>${badge(i.result === 'pass' ? '通過' : i.result === 'fail' ? '未通過' : '待補件')}</div>`).join('')}</div>` : '<p class="text-sm text-gray-500">尚未開始</p>';
    const who = (x) => (x?.preparedBy && !vendor ? `<div class="text-xs text-gray-500 mt-1">整理：${esc(x.preparedBy)} ${x.preparedAt || ''}${x.decidedBy ? `　核定：${esc(x.decidedBy)} ${x.decidedAt || ''}` : ''}</div>` : '');
    return `<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      ${card({ title: '一、形式審查', subtitle: vendor ? '審查結論' : '協調員整理 → 驗證中心主任核定', hover: false, body: `<div class="mb-3">${rv.formal ? badge(rv.formal.status === '待核定' ? '審查中' : rv.formal.status, rv.formal.status) : badge('未啟用', '尚未開始')}</div>${who(rv.formal)}${rv.formal?.rejectReason ? `<p class="text-sm text-red-700 bg-red-50 p-2 rounded my-3">${esc(rv.formal.rejectReason)}</p>` : ''}${list(rv.formal?.items)}` })}
      ${card({ title: '二、資料可行性評估', subtitle: vendor ? '評估結論' : '資料工程師評估 → 主任確認', hover: false, body: rv.feasibility ? `<div class="mb-3">${badge(rv.feasibility.status === '待確認' ? '審查中' : rv.feasibility.status, rv.feasibility.status)}</div>${who(rv.feasibility)}${vendor ? `<p class="text-sm text-gray-700 mt-2">${rv.feasibility.status === '通過' ? '院內資料量足以進行驗證，已辦理 IRB 免審。' : rv.feasibility.status === '不可行' ? esc(rv.feasibility.notes) : '評估中。'}</p>` : kv([['可用樣本數', `${fmtNum(rv.feasibility.availableSamples)}（目標 ${fmtNum(c.dataSpec.sampleTarget)}）`], ['可用陽性數', `${fmtNum(rv.feasibility.availablePositives)}（目標 ${fmtNum(c.dataSpec.positiveTarget)}）`], ['去識別化', esc(rv.feasibility.deidentification)], ['IRB', esc(rv.feasibility.irb)], ['備註', esc(rv.feasibility.notes) || '—']], 1)}` : '<p class="text-sm text-gray-500">尚未開始</p>' })}
      ${card({ title: '三、審查會議與立案', subtitle: vendor ? '決議' : '協調員排會 → 審查會議決議', hover: false, body: rv.committee ? `<div class="mb-3">${badge(rv.committee.status === '已排會' ? '審查中' : rv.committee.status === '立案' ? '已核准' : rv.committee.status, rv.committee.status)}</div>${kv([['審查會議', `${esc(rv.committee.meeting)}${rv.committee.meetingDate ? `（${rv.committee.meetingDate}）` : ''}`], ['決議', esc(rv.committee.decision) || '待審'], ['決議編號', esc(rv.committee.decisionNo) || '—'], ['決議日期', rv.committee.decidedAt || '—'], ['合約編號', esc(rv.committee.contractNo) || '—'], ...(!vendor && rv.committee.opinion ? [['決議意見', esc(rv.committee.opinion)]] : [])], 1)}` : '<p class="text-sm text-gray-500">尚未排會</p>' })}
    </div>`;
  }
  function datasetTab(c) {
    const ex = c.extraction; const ds = c.validationRun?.dataset;
    return `<div class="grid grid-cols-1 lg:grid-cols-2 gap-6">${card({ title: '資料擷取與去識別進度', hover: false, body: ex ? `<div class="flex items-center gap-4 mb-4"><div class="flex-1">${UI.progress(ex.progress, ex.progress >= 100 ? 'bg-green-500' : 'bg-primary-600', 'h-3')}</div><span class="text-lg font-bold text-gray-900">${ex.progress}%</span></div>${kv([['已擷取', `${fmtNum(ex.extracted)} / ${fmtNum(ex.target)}`], ['已去識別', fmtNum(ex.deidentified)], ['金標準完成', fmtNum(ex.goldStandardDone)], ['開始日期', ex.startedAt || '—'], [ex.completedAt ? '完成日期' : '預計完成', ex.completedAt || ex.eta || '—']])}<div class="mt-4 space-y-3">${ex.steps.map((st) => `<div><div class="flex justify-between text-xs mb-1"><span class="text-gray-700">${esc(st.name)}</span><span class="text-gray-500">${st.done}%</span></div>${UI.progress(st.done, st.done >= 100 ? 'bg-green-500' : 'bg-blue-500')}</div>`).join('')}</div>` : UI.emptyState('立案後開始資料擷取', 'database') })}${card({ title: '驗證資料集摘要', subtitle: '去識別化後於院內沙盒環境保存', hover: false, body: ds ? `${kv([['樣本數', fmtNum(ds.n)], ['陽性 / 陰性', `${fmtNum(ds.positives)} / ${fmtNum(ds.negatives)}`], ['盛行率', fmtPct(ds.positives / ds.n)], ['資料期間', esc(ds.period)], ['金標準', esc(c.dataSpec.goldStandard)], ['保存位置', '院內沙盒驗證環境（隔離網段）']])}<div class="mt-4">${Charts.donut({ data: [{ n: '陽性', v: ds.positives }, { n: '陰性', v: ds.negatives }], label: 'n', value: 'v', size: 140, colors: ['#EF4444', '#3B82F6'], format: fmtNum })}</div>` : UI.emptyState('資料擷取完成後產生資料集摘要', 'database') })}</div>`;
  }
  function resultsTab(c) {
    const vr = c.validationRun; const m = vr?.metrics;
    if (!m) return card({ body: UI.emptyState(vr?.status === '待執行' ? '資料集已備妥，等待統計師執行效能驗證' : '尚未執行效能驗證', 'flask-conical') });
    const cell = (l, v, ci, ok) => `<div class="text-center p-3 rounded-lg bg-gray-50"><div class="text-xs text-gray-500">${l}</div><div class="text-2xl font-bold ${ok == null ? 'text-primary-600' : ok ? 'text-green-600' : 'text-red-600'}">${v}</div>${ci ? `<div class="text-[11px] text-gray-500">95% CI ${ci}</div>` : ''}</div>`;
    return `${card({ title: '效能驗證結果', subtitle: `執行日期 ${vr.runDate}　|　執行者 ${esc(vr.runBy)}　|　模型版本雜湊 ${esc(vr.modelVersionHash)}　|　樣本 ${fmtNum(m.n)} 例`, cls: 'mb-6', hover: false, body: `<div class="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">${cell('AUROC', m.auroc, m.aurocCI, m.auroc >= c.claims.auroc)}${cell('敏感度', m.sensitivity, m.sensitivityCI, m.sensitivity >= c.claims.sensitivity)}${cell('特異度', m.specificity, m.specificityCI, m.specificity >= c.claims.specificity)}${cell('PPV', m.ppv)}${cell('NPV', m.npv)}${cell('準確率', m.accuracy)}${cell('F1', m.f1)}</div>${vr.notes ? `<div class="mt-4">${alertBox({ type: 'info', title: '統計師備註', body: esc(vr.notes) })}</div>` : ''}${vr.clinicalOpinion ? `<div class="mt-3">${alertBox({ type: 'success', title: `院內負責醫師臨床意見（${esc(vr.clinicalOpinionBy)}）`, body: esc(vr.clinicalOpinion) })}</div>` : ''}` })}
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">${card({ title: 'ROC 曲線', hover: false, body: `<div class="flex justify-center">${Charts.roc({ points: m.rocData, auc: m.auroc, size: 320, color: '#F59E0B' })}</div>` })}${card({ title: '混淆矩陣', hover: false, body: Charts.confusion(m.confusion) + `<div class="mt-4 grid grid-cols-3 gap-3 text-center text-sm">${[['宣稱 AUROC', c.claims.auroc, m.auroc], ['宣稱敏感度', c.claims.sensitivity, m.sensitivity], ['宣稱特異度', c.claims.specificity, m.specificity]].map(([l, cl, ac]) => `<div class="p-2 rounded bg-gray-50"><div class="text-xs text-gray-500">${l}</div><div>${cl} → <span class="font-bold ${ac >= cl ? 'text-green-600' : 'text-red-600'}">${ac}</span></div></div>`).join('')}</div>` })}</div>
      ${card({ title: '子群體分析', subtitle: '公平性與適用範圍檢視', hover: false, body: table([{ label: '子群體', key: 'group' }, { label: '樣本數', render: (g) => fmtNum(g.n) }, { label: 'AUROC', render: (g) => `<span class="font-semibold ${g.auroc >= c.claims.auroc ? 'text-green-600' : 'text-red-600'}">${g.auroc}</span>` }, { label: '敏感度', render: (g) => `<span class="${g.sensitivity >= c.claims.sensitivity ? 'text-green-600' : 'text-red-600'}">${g.sensitivity}</span>` }, { label: '與宣稱差異', render: (g) => { const d = g.auroc - c.claims.auroc; return `<span class="font-medium ${d >= 0 ? 'text-green-600' : 'text-red-600'}">${d >= 0 ? '+' : ''}${d.toFixed(3)}</span>`; } }], vr.subgroups || [], { cls: 'compact' }) })}`;
  }
  function reportTab(c, g) {
    const rp = c.report; const m = c.validationRun?.metrics;
    if (!rp) return card({ body: UI.emptyState('驗證完成後產出驗證報告', 'file-text') });
    if (g === 'vendor' && rp.status !== '已簽署') return card({ body: UI.emptyState(`驗證報告${rp.status === '待簽署' ? '審核簽署中' : '撰寫中'}，簽署後開放下載`, 'file-text') });
    const ok = m && m.auroc >= c.claims.auroc && m.sensitivity >= c.claims.sensitivity && m.specificity >= c.claims.specificity;
    return card({ hover: false, cls: 'print-avoid-break', body: `${rp.status === '退回修改' && g !== 'vendor' ? alertBox({ type: 'warning', title: '主任退回修改', body: esc(rp.returnNote || '') }) + '<div class="mb-4"></div>' : ''}<div class="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-6 pb-6 border-b-2 border-gray-800"><div class="flex items-start gap-4"><img src="../assets/pwc-logo.png" class="h-12 w-auto" alt=""><div><h2 class="text-2xl font-bold text-gray-900">臨床 AI 效能驗證報告</h2><p class="text-gray-600 mt-1">報告編號 ${esc(rp.number)}　|　${badge(rp.status)}　|　案件 ${c.id}</p><span class="inline-block mt-2 px-2.5 py-0.5 text-xs font-medium rounded bg-amber-50 text-amber-700 border border-amber-200">供廠商送食藥署取證使用</span></div></div><div class="no-print flex gap-2"><button class="btn btn-secondary btn-sm" onclick="window.print()">${icon('printer', 16)}列印 / 匯出 PDF</button></div></div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-1 mb-6"><div>${[['受驗產品', `${esc(c.productName)} ${esc(c.version)}`], ['申請廠商', esc(c.vendor)], ['食藥署驗證建議', `${esc(c.tfdaAdviceNo)}（${c.tfdaAdviceDate}）`], ['驗證中心', '臨床AI取證驗證中心']].map(([k, v]) => `<div class="flex text-sm py-1.5 border-b border-gray-100"><span class="w-32 flex-shrink-0 text-gray-500">${k}</span><span class="text-gray-900 font-medium">${v}</span></div>`).join('')}</div><div>${[['撰寫', `${esc(rp.drafter)}（${rp.draftedAt}）`], ['簽署', rp.signedBy ? `${esc(rp.signedBy)}（${rp.signedAt}）` : '—'], ['交付廠商', rp.deliveredAt || '—'], ['驗證執行日期', c.validationRun?.runDate || '—']].map(([k, v]) => `<div class="flex text-sm py-1.5 border-b border-gray-100"><span class="w-32 flex-shrink-0 text-gray-500">${k}</span><span class="text-gray-900 font-medium">${v}</span></div>`).join('')}</div></div>
      <h3 class="font-semibold text-gray-900 mb-2">一、驗證方法</h3><p class="text-sm text-gray-700 leading-relaxed mb-4">本驗證採回溯性研究設計，自本院 ${esc(c.dataSpec.period)} 期間之${esc(c.modality)}資料中，依納入條件（${esc(c.dataSpec.inclusion)}）擷取 ${fmtNum(c.validationRun?.dataset?.n)} 例，經去識別化後於院內沙盒環境以凍結版本（${esc(c.validationRun?.modelVersionHash)}）執行推論。金標準為${esc(c.dataSpec.goldStandard)}。驗證過程廠商未接觸任何驗證資料，不影響任何病人之診療，模型未進入臨床環境。</p>
      <h3 class="font-semibold text-gray-900 mb-2">二、驗證結果</h3>${m ? table([{ label: '指標', key: 'k' }, { label: '廠商宣稱', key: 'c' }, { label: '本院驗證值', render: (r) => `<span class="font-semibold">${r.v}</span>` }, { label: '95% CI', key: 'ci' }, { label: '判定', render: (r) => (r.c === '—' ? '—' : badge(r.v >= r.c ? '達標' : '未達標')) }], [{ k: 'AUROC', c: c.claims.auroc, v: m.auroc, ci: m.aurocCI }, { k: '敏感度', c: c.claims.sensitivity, v: m.sensitivity, ci: m.sensitivityCI }, { k: '特異度', c: c.claims.specificity, v: m.specificity, ci: m.specificityCI }, { k: 'PPV', c: '—', v: m.ppv, ci: '' }, { k: 'NPV', c: '—', v: m.npv, ci: '' }, { k: '準確率', c: '—', v: m.accuracy, ci: '' }], { cls: 'compact' }) : ''}
      <h3 class="font-semibold text-gray-900 mt-6 mb-2">三、子群體分析</h3><p class="text-sm text-gray-700">${(c.validationRun?.subgroups || []).map((g2) => `${esc(g2.group)}（n=${fmtNum(g2.n)}）AUROC ${g2.auroc}、敏感度 ${g2.sensitivity}`).join('；')}。</p>
      ${c.validationRun?.clinicalOpinion ? `<h3 class="font-semibold text-gray-900 mt-6 mb-2">四、院內負責醫師臨床意見</h3><p class="text-sm text-gray-700">${esc(c.validationRun.clinicalOpinion)}</p>` : ''}
      <h3 class="font-semibold text-gray-900 mt-6 mb-2">${c.validationRun?.clinicalOpinion ? '五' : '四'}、結論</h3><div class="p-4 rounded-lg ${ok ? 'bg-green-50 border border-green-200' : 'bg-yellow-50 border border-yellow-200'} text-sm text-gray-800 leading-relaxed">${esc(rp.conclusion || '')}</div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 mt-8 border-t border-gray-200">${[['統計師', rp.drafter], ['驗證中心主任', rp.signedBy || '林驗證中心主任'], ['院內負責醫師', c.pi]].map(([r, n]) => `<div><div class="text-sm font-semibold text-gray-900 mb-1">${r}</div><div class="text-xs text-gray-500 mb-6">${esc(n)}</div><div class="border-b border-gray-400 mb-2"></div><div class="text-xs text-gray-500">簽名 / 日期：${rp.status === '已簽署' ? rp.signedAt : '____年____月____日'}</div></div>`).join('')}</div>` });
  }
  function historyTab(c, g) {
    const items = [...c.timeline].reverse().filter((t) => g !== 'vendor' || !t.internal);
    return card({ title: g === 'vendor' ? '案件歷程（對外事件）' : '案件歷程', hover: false, body: `<ol class="relative border-l border-gray-200 ml-3">${items.map((t) => { const s = App.stageOf(t.stage) || D.stages[0]; return `<li class="mb-6 ml-6"><span class="absolute -left-3 flex items-center justify-center w-6 h-6 rounded-full ring-4 ring-white" style="background:${s.color}">${icon(s.icon, 12, 'text-white')}</span><div class="flex items-center gap-2 flex-wrap"><span class="font-medium text-gray-900">${esc(t.stage)}</span><span class="text-xs text-gray-500">${t.date}　${esc(t.by)}</span>${t.internal ? '<span class="status-badge bg-gray-100 text-gray-600">院內</span>' : ''}</div>${t.note ? `<p class="text-sm text-gray-600 mt-1">${esc(t.note)}</p>` : ''}</li>`; }).join('')}</ol>` });
  }

  // 申請單位與產品法規狀態（對應取證驗證中心驗證專案申請表）
  App.applicantCard = (c) => { const a = c.applicant; if (!a) return ''; return card({ title: '申請單位與資格', subtitle: '驗證專案申請表：申請單位基本資料、醫療器材商資格與 QMS', hover: false, body: kv([['申請單位', esc(a.name)], ['負責人', esc(a.principal || '—')], ['地址', esc(a.address || '—')], ['申請單位類別', esc(a.type || '—')], ['醫療器材商資格', badge(/^具備/.test(a.dealerStatus || '') ? '通過' : /合作意願/.test(a.dealerStatus || '') ? '處理中' : '未通過', a.dealerStatus || '—')], ['品質管理系統（QMS）', badge(/^已取得/.test(a.qms || '') ? '通過' : /合作意願/.test(a.qms || '') ? '處理中' : '未通過', a.qms || '—')], ['聯絡人', `${esc(a.contact || '')}${a.title ? `（${esc(a.title)}）` : ''}`], ['電話 / Email', `${esc(a.phone || '—')}　${esc(a.email || '')}`]]) }); };
  App.regulatoryCard = (c) => { const r = c.regulatory; if (!r) return ''; const yn = (v) => (v ? badge('已核准', '是') : badge('不適用', '否')); return card({ title: '產品法規狀態與特點', subtitle: '工作原理、技術特點、取證進度、政府補助、FDC / NIH / MCT 與產品階段', hover: false, body: kv([['工作原理', esc(r.mechanism || '—')], ['技術特點', esc(r.technique || '—')], ['分級 / 分類品項', `${esc(r.deviceClass || c.deviceClass || '—')}　${esc(r.classItem || '')}`], ['政府計畫補助', r.subsidy ? [r.subsidy.source, r.subsidy.name, r.subsidy.period].filter(Boolean).map(esc).join('　') || '有' : '無'], ['曾辦理查驗登記／臨床試驗', (r.prior || []).length ? `${r.prior.map(esc).join('、')}${r.priorNo ? `　案號：${esc(r.priorNo)}` : ''}` : '否'], ['預計提交 TFDA 查驗登記', esc(r.tfdaPlan || '—')], ['國產第一件（FDC）', yn(r.fdc)], ['新醫療適應症（NIH）', r.nih ? `是　原許可證 ${esc(r.nih.origLicense || '—')}；擬新增：${esc(r.nih.newIndication || '—')}` : badge('不適用', '否')], ['多中心臨床試驗案（MCT）', yn(r.mct)], ['產品階段', (r.stages || []).length ? `<ul class="list-disc pl-4 space-y-0.5">${r.stages.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>${r.stageLicense ? `<div class="text-xs text-gray-500 mt-1">許可證字號：${esc(r.stageLicense)}</div>` : ''}` : '—']]) }); };
  App.projectNeedsCard = (c) => { const n = c.projectNeeds; if (!n || !(n.qms || n.clinical || n.other)) return ''; return card({ title: '專案需求議題', hover: false, body: kv([['品質管理系統', esc(n.qms || '—')], ['臨床證據資料／臨床試驗', esc(n.clinical || '—')], ['其他', esc(n.other || '—')]]) }); };
  App.advanceWithNote = (id, note) => { const c = App.caseById(id); const n = App.nextStage(c); UI.confirmDialog({ title: '確認推進至下一環節', body: `<p class="text-sm text-gray-700">案件 <strong>${c.id} ${esc(c.productName)}</strong></p><p class="text-sm text-gray-700 mt-2">${App.stageChip(c.stage)} <span class="mx-1">→</span> ${n ? App.stageChip(n.id) : ''}</p>${note ? `<p class="text-xs text-gray-500 mt-3">${esc(note)}</p>` : ''}<p class="text-xs text-orange-600 mt-3">推進後無法自行退回，請確認本環節作業已完成。</p>`, okText: '確認推進', onOk: () => { App.advance(c, note); UI.toast(`已推進至「${c.stage}」`, 'success'); Router.render(); } }); };
  App.pages.login = () => UI.loginPage({ brand: '臨床AI取證驗證中心', subtitle: '四個角色：User（廠商）・User（院內審查人員）・Super User・Admin', demoAccounts: [
    { name: 'User（廠商）｜陳專案經理・資誠軟體', username: 'vendor', password: 'vendor123', cls: 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-900' },
    { name: 'User（院內審查人員）｜王審查人員', username: 'reviewer', password: 'review123', cls: 'bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-900' },
    { name: 'Super User（院內管理人員）｜林主任', username: 'super', password: 'super123', cls: 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-900' },
    { name: 'Admin（系統管理人員）', username: 'admin', password: 'admin123', cls: 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-900' }
  ] });
})();
