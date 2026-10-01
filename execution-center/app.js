/* 負責任AI執行中心 — 應用程式殼層：狀態、登入、導覽、首頁 */
(function () {
  const D = window.DATA;
  const { esc, icon, badge, card, statCard, alertBox, today } = UI;

  const App = window.App = {
    center: '負責任AI執行中心',
    state: null,

    // ---------- 狀態（Demo 用，存於 localStorage） ----------
    loadState() {
      this.state = Store.get('state', null) || { applications: D.intakeApplications.map((a) => ({ ...a })), approvedModels: [], stageOverrides: {}, retired: {}, permissions: null, users: null, settings: { pwdLen: 8, session: 60, twoFactor: false, backup: true, notify: true, perf: true }, auditExtra: [], intakeSeq: 0, version: 3 };
      if (this.state.version !== 3) { Store.remove('state'); this.state = null; return this.loadState(); }
      if (!this.state.permissions) this.state.permissions = JSON.parse(JSON.stringify(D.userPermissions));
      if (!this.state.users) this.state.users = D.users.map((u) => ({ ...u }));
      if (!this.state.reports) this.state.reports = [];
      this.state.users.forEach((u) => { if (!u.group) { u.group = u.role === 'admin' ? 'sysadmin' : u.role === 'auditor' ? 'manager' : 'operator'; u.title = { admin: '系統管理人員', auditor: '院內管理人員', doctor: '院內審查人員', nurse: '院內審查人員' }[u.role] || u.role; } });
      if (!this.state.users.find((u) => u.username === 'vendor')) { this.state.users.push({ id: 6, username: 'vendor', password: 'vendor123', name: '陳專案經理', role: 'vendor', group: 'vendor', title: '廠商人員', company: '資誠軟體股份有限公司', department: '資誠軟體股份有限公司', email: 'pm@smartmed.example', isActive: true, lastLogin: '2026-09-10 11:00' }); this.state.permissions[6] = { features: { dashboard: true, models: true }, models: {} }; }
      if (!this.state.auditExtra) this.state.auditExtra = [];
      if (!this.state.retired) this.state.retired = {};
    },
    save() { Store.set('state', this.state); },

    // 跨中心橋接：影響性研究中心 送審至本中心的納管申請（取證驗證中心僅做資料驗證，不納入本中心管理範圍）
    bridgeApps() { return Store.bridgeGet('intake', []); },
    saveBridgeApps(list) { Store.bridgeSet('intake', list); },
    allApplications() {
      const bridged = this.bridgeApps().map((b) => ({ ...b, bridged: true }));
      const all = [...bridged, ...this.state.applications].sort((a, b) => (b.submittedAt || '').localeCompare(a.submittedAt || ''));
      if (Auth.group() === 'vendor') return all.filter((a) => (a.form?.companyName || a.applicantUnit) === Auth.company());
      return all;
    },
    pendingCount() { return this.allApplications().filter((a) => a.status === '待審核').length; },

    allModels() {
      const list = [...D.models, ...this.state.approvedModels].map((m) => {
        const ov = this.state.stageOverrides[m.id];
        let out = { ...m };
        if (ov) out = { ...out, lifecycleStage: ov.stage, stageEnteredDate: ov.advancedAt, stageAdvancedBy: ov.advancedBy, stagePreviousStage: ov.from };
        const rt = this.state.retired[m.id];
        if (rt) out = { ...out, status: '退役', lifecycleStage: '除役', suspendedDate: rt.date, suspendReason: rt.reason, stageEnteredDate: rt.date };
        return out;
      });
      if (Auth.group() === 'vendor') { const mine = new Set(this.allApplications().map((a) => a.id)); return list.filter((m) => (m.intakeApplicationId && mine.has(m.intakeApplicationId)) || m.department === Auth.company()); }
      return list;
    },
    modelById(id) { return this.allModels().find((m) => String(m.id) === String(id)); },
    stageOf(id) { return D.lifecycleStages.find((s) => s.id === id); },
    nextStageOf(m) { const s = this.stageOf(m.lifecycleStage); if (!s) return null; return D.lifecycleStages.find((x) => x.order === s.order + 1) || null; },
    canAdvance(m) { const s = this.stageOf(m.lifecycleStage); return !!s && [1, 2, 3, 4].includes(s.order) && !!this.nextStageOf(m); },
    reviewerName() { return Auth.user?.name || '治理辦公室'; },
    canReview() { return !Auth.isAuthenticated || Auth.isAdmin() || Auth.hasFeature('audit'); },

    log(action, target, details, status = '成功') { this.state.auditExtra.unshift({ id: 'X' + Date.now(), timestamp: UI.now().replace('T', ' ') + ':00', user: Auth.user?.name || '訪客（未登入）', action, target, details, status }); this.save(); },

    submitApplication(source, form) {
      this.state.intakeSeq = (this.state.intakeSeq || 0) + 1;
      const app = { id: 'INT-2026-' + String(this.state.intakeSeq + 3).padStart(3, '0'), source, name: form.nameZh, version: form.version, applicantUnit: form.department || form.companyName || form.centerName || '未填寫', applicantName: form.applicantName || form.contactName || '未填寫', submittedAt: today(), status: '待審核', reviewedBy: null, reviewedAt: null, rejectReason: null, form };
      this.state.applications.unshift(app); this.log('納管申請', `${app.name} ${app.version}`, `來源：${source}，申請編號 ${app.id}`); this.save(); return app;
    },
    approveApplication(id, reviewer) {
      const b = this.bridgeApps(); const bi = b.findIndex((x) => x.id === id);
      let app;
      if (bi >= 0) { app = b[bi]; if (app.status !== '待審核') return; app.status = '已核准'; app.reviewedBy = reviewer; app.reviewedAt = today(); app.rejectReason = null; app.execModelId = 900 + this.state.approvedModels.length + 1; this.saveBridgeApps(b); }
      else { app = this.state.applications.find((x) => x.id === id); if (!app || app.status !== '待審核') return; app.status = '已核准'; app.reviewedBy = reviewer; app.reviewedAt = today(); app.rejectReason = null; }
      const seq = this.state.approvedModels.length + 1; const f = app.form || {};
      this.state.approvedModels.push({ id: 900 + seq, name: app.name, version: app.version || 'v0.1', owner: f.applicantName || f.contactName || app.applicantName || '待指派', department: f.department || f.companyName || f.centerName || app.applicantUnit || '未指定', status: '申請中', auc: null, driftStatus: '未啟用', lastUpdated: today(), description: f.functionDescription || '', riskLevel: 'medium', lifecycleStage: '納管申請', stageEnteredDate: today(), nextMilestone: '完成需求評估並提報治理委員會立案', deployedDate: null, suspendedDate: null, suspendReason: null, hasAlert: false, deploymentBlocked: false, intakeSource: app.source, intakeApplicationId: app.id });
      this.log('納管審核', `${app.name}`, `核准納管申請 ${app.id}，登錄資源清冊`); this.save();
    },
    rejectApplication(id, reviewer, reason) {
      const b = this.bridgeApps(); const bi = b.findIndex((x) => x.id === id);
      if (bi >= 0) { Object.assign(b[bi], { status: '已退回', reviewedBy: reviewer, reviewedAt: today(), rejectReason: reason }); this.saveBridgeApps(b); }
      else { const app = this.state.applications.find((x) => x.id === id); if (!app) return; Object.assign(app, { status: '已退回', reviewedBy: reviewer, reviewedAt: today(), rejectReason: reason }); }
      this.log('納管審核', id, `退回補正：${reason}`); this.save();
    },
    advanceStage(m, reviewer) { if (!this.canAdvance(m)) return; const next = this.nextStageOf(m); this.state.stageOverrides[m.id] = { stage: next.id, from: m.lifecycleStage, advancedBy: reviewer, advancedAt: today() }; this.log('階段推進', `${m.name} ${m.version}`, `${m.lifecycleStage} → ${next.id}`); this.save(); },
    retireModel(m, reason) { this.state.retired[m.id] = { date: today(), reason }; this.log('模型退役', `${m.name} ${m.version}`, reason); this.save(); },

    // ---------- 登入 / 導覽 ----------
    NAV: [
      { id: 'home', name: '首頁', href: '#/', icon: 'dashboard', feature: 'dashboard' },
      { id: 'resources', name: '資源清冊', href: '#/resources', icon: 'library', features: ['models', 'data-management'] },
      { id: 'review', name: '審查作業', href: '#/review', icon: 'scale', feature: 'models', internal: true },
      { id: 'validation', name: '模型驗證', href: '#/validation', icon: 'validation', feature: 'validation' },
      { id: 'monitoring', name: '模型監控', href: '#/monitoring', icon: 'monitoring', feature: 'monitoring' },
      { id: 'risk', name: '風險評估', href: '#/risk', icon: 'risk', feature: 'risk-assessment' },
      { id: 'report', name: '稽核報告', href: '#/report', icon: 'file-text', feature: 'audit', internal: true },
      { id: 'admin', name: '系統管理', href: '#/admin', icon: 'admin', feature: 'admin', adminOnly: true }
    ],
    PERSONAL: { vendor: [{ id: 'mine', name: '我的納管申請', href: '#/mine', icon: 'folder-open' }] },
    personalItems() { const n = this.pendingCount(); return (this.PERSONAL[Auth.group()] || []).map((m) => (m.id === 'mine' && n ? { ...m, badge: n } : m)); },
    navItems() {
      return this.NAV.filter((it) => { if (it.internal && Auth.group() === 'vendor') return false; if (it.adminOnly) return Auth.isAuthenticated && Auth.isAdmin(); if (!Auth.isAuthenticated) return true; if (it.feature) return Auth.hasFeature(it.feature); if (it.features) return it.features.some((f) => Auth.hasFeature(f)); return true; })
        .map((it) => it.id === 'review' && this.pendingCount() ? { ...it, badge: this.pendingCount() } : it);
    },
    renderNav(active) {
      const nav = document.getElementById('nav'); const main = document.getElementById('main');
      if (active === 'login') { nav.innerHTML = ''; main.className = ''; return; }
      main.className = 'max-w-7xl mx-auto py-6 sm:px-6 lg:px-8';
      const t = Auth.isAuthenticated ? Auth.tier() : null; nav.innerHTML = UI.navbar({ brand: '負責任AI執行中心', brandShort: '執行中心', items: this.navItems(), active, centerBadge: t ? { text: UI.TIER_LABEL[t][0], cls: UI.TIER_LABEL[t][1] } : { text: '落地時', cls: 'bg-blue-100 text-blue-800' }, menu: this.personalItems() });
    },
    doLogin(e) { e.preventDefault(); const u = document.getElementById('loginUser').value.trim(), p = document.getElementById('loginPass').value; const r = Auth.login(u, p); if (r.success) { UI.toast(`歡迎，${Auth.user.name}`, 'success'); Router.go('#/'); } else { const el = document.getElementById('loginError'); el.classList.remove('hidden'); el.querySelector('span').textContent = r.error; } },
    logout() { Auth.logout(); UI.toast('已登出'); Router.go('#/login'); },

    start() {
      Store.prefix = 'mai.exec.'; this.loadState();
      Auth.init(this.state.users, this.state.permissions, 'mai.exec.');
      Router.beforeEach = (r) => { this.renderNav(r.page === 'admin' ? 'admin' : r.page === 'documentation' || r.page === 'resources' ? 'resources' : r.page); if (['admin', 'review', 'report', 'mine'].includes(r.page) && !Auth.isAuthenticated) { location.hash = '#/login'; return false; } if (r.page === 'review' && Auth.group() === 'vendor') { location.hash = '#/mine'; return false; } if (r.page === 'report' && !(Auth.isAdmin() || Auth.hasFeature('audit'))) { UI.toast('您的角色沒有此功能的權限', 'warning'); location.hash = '#/'; return false; } return true; };
      Router.on('home', () => this.pages.home()).on('login', () => this.pages.login()).on('resources', (r) => this.pages.resources(r)).on('documentation', (r) => this.pages.documentation(r)).on('validation', (r) => this.pages.validation(r)).on('monitoring', (r) => this.pages.monitoring(r)).on('risk', (r) => this.pages.risk(r)).on('review', (r) => this.pages.review(r)).on('mine', () => this.pages.mine()).on('report', (r) => this.pages.report(r)).on('admin', (r) => this.pages.admin(r));
      Router.start();
    },

    pages: {}
  };

  // ---------- 生命週期流程圖（蛇行版面，對應 LifecyclePipeline.js） ----------
  // AI 生命週期流程動畫（與取證驗證中心／影響性研究中心相同風格）：8 階段兩列蛇行、流動光點
  App.lifecyclePipeline = (models, clickable = true) => {
    const ST = D.lifecycleStages; const n = ST.length, W = 1400, colW = W / 4, R1 = 80, R2 = 250;
    const pos = ST.map((s, i) => (i < 4 ? { x: colW * i + colW / 2, y: R1 } : { x: colW * (3 - (i - 4)) + colW / 2, y: R2 }));
    let path = `M${pos[0].x},${pos[0].y}`; for (let i = 1; i < 4; i++) path += ` H${pos[i].x}`; path += ` Q${pos[3].x + 110},${R1} ${pos[3].x + 110},${(R1 + R2) / 2} Q${pos[3].x + 110},${R2} ${pos[3].x},${R2}`; for (let i = 5; i < n; i++) path += ` H${pos[i].x}`;
    let svg = `<svg viewBox="0 0 ${W} 330" class="w-full min-w-[900px]" role="img" aria-label="AI 生命週期各階段模型數量"><path id="lcPath" d="${path}" fill="none" stroke="#E5E7EB" stroke-width="10" stroke-linecap="round"/><path d="${path}" fill="none" stroke="#2563EB" stroke-width="3" opacity=".5" class="flow-line"/>`;
    svg += ['#2563EB', '#10B981', '#F59E0B'].map((c, i) => `<circle r="7" fill="${c}" opacity=".9"><animateMotion dur="${9 + i * 4}s" repeatCount="indefinite"><mpath href="#lcPath"/></animateMotion></circle>`).join('');
    ST.forEach((s, i) => { const p = pos[i]; const isLast = i === n - 1; const count = models.filter((m) => m.lifecycleStage === s.id).length; const labelY = i < 4 ? p.y - 50 : p.y + 62; svg += `<g ${clickable ? `class="cursor-pointer" onclick="Router.go('#/resources?tab=models&stage=${encodeURIComponent(s.id)}')"` : ''}>${count && !isLast ? `<circle cx="${p.x}" cy="${p.y}" r="20" fill="none" stroke="${s.color}" stroke-width="3" class="pulse-ring"/>` : ''}<circle cx="${p.x}" cy="${p.y}" r="30" fill="#fff" stroke="${s.color}" stroke-width="6"/><text x="${p.x}" y="${p.y + 7}" text-anchor="middle" font-size="22" font-weight="700" fill="${count ? '#111827' : '#9CA3AF'}">${count}</text><rect x="${p.x - 70}" y="${labelY - 18}" width="140" height="26" rx="6" fill="${s.color}" opacity=".12"/><text x="${p.x}" y="${labelY}" text-anchor="middle" font-size="14" font-weight="700" fill="${s.color}">${s.order}. ${s.id}</text><text x="${p.x}" y="${i < 4 ? p.y + 50 : p.y - 42}" text-anchor="middle" font-size="11" fill="#6B7280">${esc(s.description || '').slice(0, 18)}</text></g>`; });
    svg += '</svg>';
    return `<div class="w-full overflow-x-auto">${svg}</div><p class="mt-3 text-xs text-gray-500">圓圈內數字為該階段目前的 AI 模型數量，合計 ${models.length} 項${clickable ? '；點擊階段可在資源清冊檢視該階段的模型' : ''}。第 5 階段「驗證測試」須通過上架放行閘門才可部署上線。</p>`;
  };

  // 生命週期 stepper（對應 LifecycleStepper.js）
  App.lifecycleStepper = (m) => {
    const idx = D.lifecycleStages.findIndex((s) => s.id === m.lifecycleStage);
    const cur = D.lifecycleStages[idx];
    const stayed = m.stageEnteredDate ? UI.daysBetween(m.stageEnteredDate) : null;
    const nodes = D.lifecycleStages.map((s, i) => {
      const done = i < idx, isCur = i === idx; const size = isCur ? 34 : 26; const color = isCur ? s.color : done ? '#9CA3AF' : '#E5E7EB';
      return `<div class="flex flex-col items-center flex-shrink-0" style="width:76px"><div class="rounded-full flex items-center justify-center font-bold" style="width:${size}px;height:${size}px;font-size:${isCur ? 14 : 11}px;background:${done || isCur ? color : '#fff'};border:2px solid ${done || isCur ? color : '#D1D5DB'};color:${done || isCur ? '#fff' : '#9CA3AF'}">${done ? icon('check', 14) : s.order}</div><div class="mt-2 text-center leading-tight ${isCur ? 'font-semibold' : ''}" style="font-size:11px;color:${isCur ? s.color : done ? '#6B7280' : '#9CA3AF'}">${s.id}</div>${isCur ? '<span class="mt-1 text-[10px] px-1.5 py-0.5 rounded-full bg-gray-900 text-white">目前階段</span>' : ''}</div>${i < 7 ? `<div class="flex-1 min-w-[12px]" style="height:3px;margin-top:${isCur ? 16 : 12}px;border-radius:2px;background:${i < idx ? '#9CA3AF' : '#E5E7EB'}"></div>` : ''}`;
    }).join('');
    return `<div class="overflow-x-auto"><div class="flex items-start min-w-[680px] pt-1">${nodes}</div></div>
      <div class="mt-4 pt-3 border-t border-gray-100 text-sm text-gray-600 space-y-1">
        <div>目前階段：<span class="font-semibold" style="color:${cur?.color}">${esc(m.lifecycleStage)}</span><span class="text-gray-400 ml-2">（第 ${cur?.order} / 8 階段）</span>${m.stageEnteredDate ? `<span class="ml-3 text-gray-500">進入日期 ${m.stageEnteredDate}　停留 ${stayed} 天</span>` : ''}</div>
        ${cur?.description ? `<div class="text-xs text-gray-500">${cur.description}</div>` : ''}
        ${m.stageAdvancedBy ? `<div class="text-xs text-gray-500">最後推進：${esc(m.stagePreviousStage)} → ${esc(m.lifecycleStage)}，由 ${esc(m.stageAdvancedBy)} 於 ${m.stageEnteredDate} 確認</div>` : ''}
        ${m.nextMilestone ? `<div class="text-xs text-gray-500">下一里程碑：${esc(m.nextMilestone)}</div>` : ''}
      </div>`;
  };

  // 模型選擇卡（驗證 / 監控 / 風險共用）
  App.modelPicker = ({ title, subtitle, models, grad, hash, footer, chip }) => card({ title, subtitle, hover: false, body: `<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">${models.map((m) => `<div class="p-6 border border-gray-200 rounded-xl hover:border-primary-300 hover:shadow-lg cursor-pointer transition-all duration-200 hover:-translate-y-1" onclick="Router.go('${hash}?modelId=${m.id}')"><div class="flex items-center mb-4"><div class="w-12 h-12 bg-gradient-to-br ${grad} rounded-xl flex items-center justify-center mr-4"><span class="text-lg font-bold text-gray-700">${esc(m.name.charAt(0))}</span></div><div><h3 class="font-semibold text-gray-900">${esc(m.name)}</h3><p class="text-sm text-gray-500">${esc(m.version)}</p></div></div><p class="text-sm text-gray-600 mb-3">${esc(m.description)}</p><div class="flex justify-between items-center text-xs">${chip(m)}</div></div>`).join('')}</div>${footer ? `<p class="mt-4 text-sm text-gray-500">${footer}</p>` : ''}` });

  // ---------- 首頁 ----------
  App.pages.home = () => {
    const models = App.allModels();
    const stats = { total: models.length, prod: models.filter((m) => m.status === '生產').length }; const best = [...models].filter((m) => m.auc != null).sort((a, b) => b.auc - a.auc)[0]; const latest = [...models].filter((m) => m.lastUpdated).sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))[0]; const vendor = Auth.group() === 'vendor'; const names = models.map((m) => m.name); const alerts = vendor ? D.alerts.filter((a) => names.some((n) => a.message.includes(n))) : D.alerts; const apps = App.allApplications().filter((a) => a.status === '待審核');
    return `${UI.pageHeader({ title: '負責任AI執行中心 - 總覽', subtitle: `${vendor ? `${esc(Auth.company())}　|　本公司納管之 AI 模型　|　` : ''}監控和管理醫療 AI 模型的完整生命週期：審查、在地測試、上線後持續監測`, logo: true, status: `<span class="flex items-center"><span class="w-2 h-2 bg-green-400 rounded-full mr-2"></span>系統運行正常</span><span>•</span><span>最後更新: 2026-09-10 09:00</span><span>•</span><span>PwC Taiwan</span>`, actions: `<button onclick="App.openIntakeForm()" class="bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2 group">${icon('inbox', 22, 'group-hover:scale-110 transition-transform')}<span class="font-semibold">模型納管申請</span></button>` })}
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        ${statCard({ label: '醫療AI模型總數', value: stats.total, hint: vendor ? '本公司納管模型' : '涵蓋多個醫療科別', img: '../assets/pwc-logo.png' })}
        ${statCard({ label: '生產中模型', value: stats.prod, hint: '正在臨床使用', color: 'green', icon: 'rocket' })}
        ${statCard({ label: '最高準確率', value: best ? best.auc.toFixed(2) : '—', hint: best ? esc(best.name) : '尚無效能資料', color: 'blue', icon: 'chart' })}
        ${statCard({ label: '最近更新', value: latest ? latest.lastUpdated : '—', hint: latest ? esc(latest.name) : `納管申請待審核 ${apps.length} 件`, color: 'purple', icon: 'scan' })}
      </div>
      ${card({ title: 'AI 生命週期現況', subtitle: `${vendor ? '本公司' : '全院'} AI 模型在八個生命週期階段的分佈`, cls: 'mb-8', hover: false, body: models.length ? App.lifecyclePipeline(models) : UI.emptyState('尚無納管模型；提交納管申請並經審核核准後登錄') })}
      <div class="mb-8"><h2 class="text-lg font-semibold text-gray-900 mb-4">系統警示</h2><div class="space-y-4">${alerts.length || (!vendor && App.bridgeApps().some((b) => b.status === '待審核')) ? '' : UI.emptyState('目前沒有與本公司模型相關的警示')}${alerts.map((a) => alertBox({ type: a.type, title: a.title, body: `<p>${esc(a.message)}</p>`, time: a.timestamp })).join('')}
        ${(vendor ? [] : App.bridgeApps().filter((b) => b.status === '待審核')).map((b) => alertBox({ type: 'info', title: `跨中心送審：${b.center || '影響性研究中心'}`, body: `<p>${esc(b.name)} ${esc(b.version || '')} 已由${esc(b.center || '影響性研究中心')}同步送審納管申請（${esc(b.id)}），請至「資源清冊 → 審查作業」處理。</p>`, time: b.submittedAt })).join('')}</div></div>
      ${card({ title: '快速操作', subtitle: '常用功能一鍵直達', hover: false, body: `<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <button class="btn btn-primary text-center group flex-col" onclick="Router.go('#/resources')"><div class="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform"><img src="../assets/pwc-logo.png" class="h-6 w-auto" alt=""></div><span class="font-semibold">查看AI模型</span><span class="text-xs opacity-80">瀏覽所有AI診斷模型</span></button>
        ${Auth.hasFeature('monitoring') ? `<button class="btn btn-success text-center group flex-col" onclick="Router.go('#/monitoring?modelId=${models[0]?.id || 1}')"><div class="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">${icon('trending', 24)}</div><span class="font-semibold">執行 Drift 檢測</span><span class="text-xs opacity-80">檢測影像資料漂移</span></button>` : ''}
        ${Auth.hasFeature('validation') ? `<button class="btn btn-warning text-center group flex-col" onclick="Router.go('#/validation')"><div class="w-12 h-12 bg-white bg-opacity-20 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">${icon('check', 24)}</div><span class="font-semibold">模型驗證測試</span><span class="text-xs opacity-80">評估診斷準確性</span></button>` : ''}
        ${Auth.isAdmin() || Auth.hasFeature('audit') ? `<button class="btn btn-secondary text-center group flex-col" onclick="Router.go('${Auth.isAdmin() ? '#/admin?tab=audit' : '#/report'}')"><div class="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">${icon('scan', 24, 'text-primary-600')}</div><span class="font-semibold text-gray-700">查看審計記錄</span><span class="text-xs text-gray-500">追蹤系統操作歷史</span></button>` : `<button class="btn btn-secondary text-center group flex-col" onclick="Router.go('#/mine')"><div class="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">${icon('folder-open', 24, 'text-primary-600')}</div><span class="font-semibold text-gray-700">我的納管申請</span><span class="text-xs text-gray-500">追蹤申請所在環節</span></button>`}
      </div>` })}`;
  };

  App.pages.login = () => UI.loginPage({ brand: '負責任AI執行中心', subtitle: '四個角色：User（廠商）・User（院內審查人員）・Super User・Admin', demoAccounts: [
    { name: 'User（廠商）｜陳專案經理・資誠軟體', username: 'vendor', password: 'vendor123', cls: 'bg-amber-50 hover:bg-amber-100 border-amber-200 text-amber-900' },
    { name: 'User（院內審查人員）｜陳放射師', username: 'doctor1', password: 'doctor123', cls: 'bg-blue-50 hover:bg-blue-100 border-blue-200 text-blue-900' },
    { name: 'Super User（院內管理人員）｜王稽核員', username: 'auditor', password: 'audit123', cls: 'bg-purple-50 hover:bg-purple-100 border-purple-200 text-purple-900' },
    { name: 'Admin（系統管理人員）', username: 'admin', password: 'admin123', cls: 'bg-gray-50 hover:bg-gray-100 border-gray-200 text-gray-900' }
  ] });
})();
