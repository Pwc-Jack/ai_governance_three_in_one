/**
 * 三大醫療AI中心 共用前端框架（純 HTML / Vanilla JS）
 * - UI: 元件輔助函式（卡片、表格、徽章、分頁、Modal、Toast、Toggle）
 * - Charts: 以 SVG 繪製的輕量圖表（長條、折線、面積、圓餅、ROC、水平長條）
 * - Router: hash 路由
 * - Auth: 登入 / 權限（比照原 AuthContext）
 * - Store: localStorage 狀態（各中心以前綴隔離；跨中心橋接使用 mai.bridge.*）
 */
(function (global) {
  'use strict';

  // ---------- 基礎工具 ----------
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const nl2br = (s) => esc(s).replace(/\n/g, '<br>');
  const fmtNum = (n) => (n == null ? '—' : Number(n).toLocaleString('zh-TW'));
  const fmtPct = (n, d = 1) => (n == null ? '—' : (Number(n) * 100).toFixed(d) + '%');
  const fmtDec = (n, d = 2) => (n == null ? '—' : Number(n).toFixed(d));
  const today = () => new Date().toISOString().slice(0, 10);
  const now = () => { const d = new Date(); return d.toISOString().slice(0, 10) + ' ' + d.toTimeString().slice(0, 5); };
  const daysBetween = (a, b) => Math.max(0, Math.round((new Date(b || today()) - new Date(a)) / 86400000));
  const uid = (p = 'ID') => p + '-' + Math.random().toString(36).slice(2, 8).toUpperCase();

  // 圖示：語意名稱 → lucide 名稱（對應原 Icon.js）
  const ICON_MAP = {
    dashboard: 'layout-dashboard', library: 'library', validation: 'clipboard-check', monitoring: 'activity', risk: 'triangle-alert', admin: 'settings', logout: 'log-out',
    inbox: 'inbox', 'clipboard-list': 'clipboard-list', database: 'database', flask: 'flask-conical', 'clipboard-check': 'clipboard-check', rocket: 'rocket', activity: 'activity', archive: 'archive',
    landmark: 'landmark', building: 'building-2', hospital: 'hospital',
    users: 'users', key: 'key-round', settings: 'settings', 'file-search': 'file-search', 'file-text': 'file-text',
    chart: 'bar-chart-3', gate: 'shield-check', phone: 'phone-call', message: 'message-square', scan: 'scan-search', trending: 'trending-up', target: 'target', eye: 'eye', microscope: 'microscope', brain: 'brain',
    save: 'save', trash: 'trash-2', printer: 'printer', send: 'send', check: 'check', x: 'x', ban: 'ban', star: 'star', pin: 'pin',
    'circle-check': 'circle-check', 'circle-alert': 'circle-alert', warning: 'triangle-alert', danger: 'octagon-alert', info: 'info', lock: 'lock', lightbulb: 'lightbulb',
    sprout: 'sprout', user: 'user', shield: 'shield', scale: 'scale', mail: 'mail', 'phone-simple': 'phone', clock: 'clock'
  };
  const icon = (name, size = 18, cls = '', extra = '') => {
    const n = ICON_MAP[name] || name;
    return `<i data-lucide="${n}" class="lucide ${cls}" style="width:${size}px;height:${size}px" aria-hidden="true" ${extra}></i>`;
  };
  const refreshIcons = () => { if (global.lucide && global.lucide.createIcons) { global.lucide.createIcons({ attrs: { 'stroke-width': 1.75 } }); } };

  // ---------- 徽章（對應 StatusBadge.js） ----------
  const BADGE = {
    'active|生產|production|normal|正常|pass|通過|達標|准予放行|生效中|已結案|success|成功|已完成|啟用|已核准|已出具|已簽署|已取證|已放行': 'bg-green-100 text-green-800',
    'testing|測試|warning|警告|處理中|復審中|覆核中|進行中|待補正|補正中|中|中風險|medium|審查中|驗證中|收案中|分析中|輕微漂移|錯誤': 'bg-yellow-100 text-yellow-800',
    'development|開發|申請中|待審核|已出具報告|已受理|已立案|info|收案前': 'bg-blue-100 text-blue-800',
    'retired|退役|已封存|未啟用|不適用|草稿|已撤回|暫緩': 'bg-gray-100 text-gray-600',
    'suspended|停用|drift|漂移|high|高風險|高|待處理|fail|未通過|未達標|不予放行|失敗|已退回|danger|嚴重|不同意': 'bg-red-100 text-red-800',
    'low|低風險|低': 'bg-green-100 text-green-800',
    'very-high|極高風險': 'bg-red-200 text-red-900',
    'very-low|極低風險': 'bg-emerald-100 text-emerald-800'
  };
  const badgeClass = (status) => {
    const s = String(status ?? '').toLowerCase();
    for (const k in BADGE) { if (k.split('|').some((x) => x.toLowerCase() === s)) return BADGE[k]; }
    return 'bg-gray-100 text-gray-800';
  };
  const badge = (status, text, cls = '') => `<span class="status-badge ${badgeClass(status)} ${cls}">${esc(text ?? status)}</span>`;

  // ---------- 卡片 / 區塊 ----------
  const card = ({ title, subtitle, body = '', cls = '', actions = '', id = '', hover = true, icon: ic }) => `
    <div ${id ? `id="${id}"` : ''} class="card ${hover ? '' : 'static'} ${cls}">
      ${title || actions ? `<div class="flex items-start justify-between mb-4 gap-4">
        <div>${title ? `<h3 class="text-lg font-semibold text-gray-900 flex items-center gap-2">${ic ? icon(ic, 18, 'text-primary-600') : ''}${title}</h3>` : ''}${subtitle ? `<p class="text-sm text-gray-500 mt-1">${subtitle}</p>` : ''}</div>
        ${actions ? `<div class="flex items-center gap-2 flex-shrink-0">${actions}</div>` : ''}
      </div>` : ''}
      ${body}
    </div>`;

  const statCard = ({ label, value, hint, color = 'primary', icon: ic, img, small }) => {
    const grad = { primary: 'from-primary-600 to-primary-800', green: 'from-green-600 to-green-800', blue: 'from-blue-600 to-blue-800', purple: 'from-purple-600 to-purple-800', red: 'from-red-600 to-red-800', yellow: 'from-yellow-600 to-orange-700', gray: 'from-gray-600 to-gray-800', cyan: 'from-cyan-600 to-cyan-800', pink: 'from-pink-600 to-pink-800', emerald: 'from-emerald-600 to-emerald-800' }[color] || 'from-primary-600 to-primary-800';
    const box = { primary: 'from-gray-100 to-gray-200', green: 'from-green-100 to-green-200', blue: 'from-blue-100 to-blue-200', purple: 'from-purple-100 to-purple-200', red: 'from-red-100 to-red-200', yellow: 'from-yellow-100 to-orange-200', gray: 'from-gray-100 to-gray-200', cyan: 'from-cyan-100 to-cyan-200', pink: 'from-pink-100 to-pink-200', emerald: 'from-emerald-100 to-emerald-200' }[color] || 'from-gray-100 to-gray-200';
    return `<div class="stat-card"><div class="flex items-center justify-between">
      <div class="min-w-0"><p class="text-sm font-medium text-gray-600 mb-1">${label}</p>
        <p class="${small || String(value).length > 8 ? 'text-2xl' : 'text-3xl'} font-bold bg-gradient-to-r ${grad} bg-clip-text text-transparent">${value}</p>
        ${hint ? `<p class="text-xs text-gray-500 mt-1">${hint}</p>` : ''}</div>
      <div class="w-16 h-16 bg-gradient-to-br ${box} rounded-2xl flex items-center justify-center shadow-lg flex-shrink-0">${img ? `<img src="${img}" class="h-8 w-auto" alt="">` : icon(ic || 'chart', 30, 'text-gray-700')}</div>
    </div></div>`;
  };

  const alertBox = ({ type = 'info', title, body, time }) => {
    const ic = { danger: 'danger', warning: 'warning', success: 'circle-check', info: 'info' }[type] || 'info';
    return `<div class="alert alert-${type}"><div class="flex items-start gap-3">${icon(ic, 20, 'mt-0.5')}<div class="flex-1 min-w-0">${title ? `<h4 class="font-semibold mb-1">${esc(title)}</h4>` : ''}<div class="text-sm">${body || ''}</div>${time ? `<p class="text-xs opacity-75 mt-1">時間: ${esc(time)}</p>` : ''}</div></div></div>`;
  };

  // ---------- 表格 ----------
  const table = (columns, rows, { empty = '目前沒有資料', cls = '', rowAttr } = {}) => {
    const head = columns.map((c) => `<th class="${c.align === 'center' ? 'text-center' : c.align === 'right' ? 'text-right' : ''} ${c.cls || ''}">${c.label}</th>`).join('');
    const body = rows.length ? rows.map((r, i) => `<tr ${rowAttr ? rowAttr(r, i) : ''}>${columns.map((c) => `<td class="${c.align === 'center' ? 'text-center' : c.align === 'right' ? 'text-right' : ''} ${c.tdCls || ''}">${c.render ? c.render(r, i) : esc(r[c.key])}</td>`).join('')}</tr>`).join('')
      : `<tr><td colspan="${columns.length}" class="text-center text-gray-500 py-10">${empty}</td></tr>`;
    return `<div class="overflow-x-auto"><table class="tbl ${cls}"><thead><tr>${head}</tr></thead><tbody class="bg-white">${body}</tbody></table></div>`;
  };

  const kv = (pairs, cols = 2) => `<dl class="grid grid-cols-1 md:grid-cols-${cols} gap-x-6 gap-y-3">${pairs.filter(Boolean).map(([k, v]) => `<div><dt class="text-xs font-medium text-gray-500">${k}</dt><dd class="text-sm text-gray-900 mt-0.5">${v ?? '—'}</dd></div>`).join('')}</dl>`;

  const tabs = (list, active, handler) => `<div class="border-b border-gray-200 mb-6 no-print"><nav class="-mb-px flex space-x-8 overflow-x-auto">${list.map((t) => `<button class="tab-btn ${t.id === active ? 'active' : ''}" onclick="${handler}('${t.id}')">${t.icon ? icon(t.icon, 16) : ''}<span>${t.name}</span>${t.badge ? `<span class="ml-1 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 rounded-full bg-red-500 text-white text-xs">${t.badge}</span>` : ''}</button>`).join('')}</nav></div>`;

  const pills = (list, active, handler) => `<div class="flex flex-wrap gap-2">${list.map((t) => `<button class="px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${t.id === active ? 'bg-primary-600 text-white border-primary-600' : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}" onclick="${handler}('${t.id}')">${t.name}${t.count != null ? ` <span class="opacity-75">(${t.count})</span>` : ''}</button>`).join('')}</div>`;

  const toggle = (checked, attrs = '', small = false) => `<label class="toggle ${small ? 'sm' : ''}"><input type="checkbox" ${checked ? 'checked' : ''} ${attrs}><span class="track"></span></label>`;

  const avatar = (name, size = 'md', cls = 'bg-primary-100 text-primary-600') => {
    const s = { sm: 'w-7 h-7 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-12 h-12 text-lg' }[size] || 'w-10 h-10';
    return `<span class="avatar ${s} ${cls}">${esc(String(name || '?').charAt(0))}</span>`;
  };

  const progress = (pct, color = 'bg-primary-600', h = 'h-2') => `<div class="w-full bg-gray-200 rounded-full ${h} overflow-hidden"><div class="${color} ${h} rounded-full progress-bar-anim" style="width:${Math.max(0, Math.min(100, pct))}%"></div></div>`;

  const emptyState = (text, ic = 'inbox') => `<div class="text-center py-12 text-gray-500">${icon(ic, 40, 'text-gray-300 mb-3')}<p>${text}</p></div>`;

  const field = ({ label, name, type = 'text', value = '', required, placeholder = '', options, rows = 3, hint, cls = '' }) => {
    let input;
    if (type === 'select') input = `<select name="${name}" class="form-input" ${required ? 'required' : ''}>${(options || []).map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o]; return `<option value="${esc(v)}" ${v === value ? 'selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
    else if (type === 'textarea') input = `<textarea name="${name}" rows="${rows}" class="form-input" placeholder="${esc(placeholder)}" ${required ? 'required' : ''}>${esc(value)}</textarea>`;
    else input = `<input type="${type}" name="${name}" value="${esc(value)}" class="form-input" placeholder="${esc(placeholder)}" ${type === 'number' ? 'step="any"' : ''} ${required ? 'required' : ''}>`;
    return `<div class="${cls}"><label class="form-label ${required ? 'req' : ''}">${label}</label>${input}${hint ? `<p class="text-xs text-gray-500 mt-1">${hint}</p>` : ''}</div>`;
  };

  // ---------- Modal / Toast ----------
  let modalStack = [];
  const openModal = ({ title, subtitle, body, footer = '', size = 'max-w-3xl', onClose }) => {
    const id = uid('modal');
    const wrap = document.createElement('div');
    wrap.className = 'modal-backdrop';
    wrap.id = id;
    wrap.innerHTML = `<div class="modal-panel ${size}">
      <div class="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-xl z-10 flex items-start justify-between gap-4">
        <div><h2 class="text-xl font-bold text-gray-900">${title || ''}</h2>${subtitle ? `<p class="text-sm text-gray-500 mt-1">${subtitle}</p>` : ''}</div>
        <button class="text-gray-400 hover:text-gray-600" aria-label="關閉" onclick="UI.closeModal('${id}')">${icon('x', 22)}</button>
      </div>
      <div class="px-6 py-5">${body}</div>
      ${footer ? `<div class="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 rounded-b-xl flex justify-end gap-3">${footer}</div>` : ''}
    </div>`;
    wrap.addEventListener('click', (e) => { if (e.target === wrap) closeModal(id); });
    document.body.appendChild(wrap);
    modalStack.push({ id, onClose });
    refreshIcons();
    return id;
  };
  const closeModal = (id) => {
    const target = id ? modalStack.find((m) => m.id === id) : modalStack[modalStack.length - 1];
    if (!target) return;
    modalStack = modalStack.filter((m) => m.id !== target.id);
    const el = document.getElementById(target.id);
    if (el) el.remove();
    if (target.onClose) target.onClose();
  };
  const closeAllModals = () => { [...modalStack].forEach((m) => closeModal(m.id)); };

  const toast = (msg, type = 'default', ms = 2600) => {
    let wrap = document.querySelector('.toast-wrap');
    if (!wrap) { wrap = document.createElement('div'); wrap.className = 'toast-wrap'; document.body.appendChild(wrap); }
    const t = document.createElement('div'); t.className = `toast ${type}`; t.textContent = msg; wrap.appendChild(t);
    setTimeout(() => t.remove(), ms);
  };

  const confirmDialog = ({ title = '請確認', body, okText = '確認', okClass = 'btn-primary', onOk }) => {
    const id = openModal({ title, body, size: 'max-w-md', footer: `<button class="btn btn-secondary btn-sm" onclick="UI.closeModal('${'__ID__'}')">取消</button><button class="btn ${okClass} btn-sm" id="__ok">${okText}</button>` });
    const el = document.getElementById(id);
    el.querySelector('button[onclick*="__ID__"]').setAttribute('onclick', `UI.closeModal('${id}')`);
    el.querySelector('#__ok').onclick = () => { closeModal(id); onOk && onOk(); };
    return id;
  };

  // ---------- 圖表（SVG） ----------
  const PALETTE = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#EC4899', '#6B7280'];
  const niceMax = (v) => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const f = v / p; const n = f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10; return n * p; };

  const barChart = ({ data, x, y, color = '#3B82F6', height = 220, yMax, yMin = 0, format = (v) => v, labelEvery = 1, colorFn, horizontalGrid = true, width }) => {
    const W = width || (data.length <= 4 ? 520 : 900), H = height, pl = 46, pr = 12, pt = 12, pb = 36;
    const vals = data.map((d) => Number(d[y]) || 0);
    const max = yMax ?? niceMax(Math.max(...vals, 0.0001));
    const min = yMin;
    const iw = W - pl - pr, ih = H - pt - pb;
    const bw = Math.max(4, (iw / data.length) * 0.6);
    const sx = (i) => pl + (iw / data.length) * (i + 0.5);
    const sy = (v) => pt + ih - ((v - min) / (max - min)) * ih;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="w-full" role="img">`;
    for (let g = 0; g <= 4; g++) { const v = min + ((max - min) * g) / 4; s += `<line x1="${pl}" x2="${W - pr}" y1="${sy(v)}" y2="${sy(v)}" stroke="#E5E7EB" stroke-dasharray="3 3"/><text x="${pl - 6}" y="${sy(v) + 4}" font-size="13" text-anchor="end" fill="#6B7280">${format(v)}</text>`; }
    data.forEach((d, i) => { const v = Number(d[y]) || 0; const c = colorFn ? colorFn(d, i) : color; s += `<rect x="${sx(i) - bw / 2}" y="${sy(v)}" width="${bw}" height="${Math.max(0, sy(min) - sy(v))}" rx="3" fill="${c}"><title>${esc(d[x])}: ${format(v)}</title></rect>`; if (i % labelEvery === 0) s += `<text x="${sx(i)}" y="${H - pb + 16}" font-size="13" text-anchor="middle" fill="#6B7280">${esc(d[x])}</text>`; });
    return s + '</svg>';
  };

  const lineChart = ({ data, x, series, height = 240, yMax, yMin, format = (v) => v, width = 900, area = false, refLine, legend = true, dots = true }) => {
    const W = width, H = height, pl = 46, pr = 14, pt = 14, pb = legend ? 52 : 34;
    const all = series.flatMap((sr) => data.map((d) => Number(d[sr.key])).filter((v) => !isNaN(v)));
    if (refLine) all.push(refLine.value);
    let max = yMax ?? niceMax(Math.max(...all, 0.0001));
    let min = yMin ?? Math.min(0, ...all);
    if (yMin === undefined && Math.min(...all) > 0 && Math.min(...all) / max > 0.5) { min = Math.floor(Math.min(...all) * 20) / 20; }
    const iw = W - pl - pr, ih = H - pt - pb;
    const sx = (i) => pl + (data.length > 1 ? (iw * i) / (data.length - 1) : iw / 2);
    const sy = (v) => pt + ih - ((v - min) / (max - min || 1)) * ih;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="w-full" role="img">`;
    for (let g = 0; g <= 4; g++) { const v = min + ((max - min) * g) / 4; s += `<line x1="${pl}" x2="${W - pr}" y1="${sy(v)}" y2="${sy(v)}" stroke="#E5E7EB" stroke-dasharray="3 3"/><text x="${pl - 6}" y="${sy(v) + 4}" font-size="13" text-anchor="end" fill="#6B7280">${format(v)}</text>`; }
    data.forEach((d, i) => { if (data.length <= 14 || i % Math.ceil(data.length / 12) === 0) s += `<text x="${sx(i)}" y="${pt + ih + 16}" font-size="13" text-anchor="middle" fill="#6B7280">${esc(d[x])}</text>`; });
    if (refLine) s += `<line x1="${pl}" x2="${W - pr}" y1="${sy(refLine.value)}" y2="${sy(refLine.value)}" stroke="${refLine.color || '#EF4444'}" stroke-dasharray="6 4" stroke-width="1.5"/><text x="${W - pr}" y="${sy(refLine.value) - 4}" font-size="13" text-anchor="end" fill="${refLine.color || '#EF4444'}">${esc(refLine.label || '')}</text>`;
    series.forEach((sr, si) => {
      const c = sr.color || PALETTE[si % PALETTE.length];
      const pts = data.map((d, i) => [sx(i), sy(Number(d[sr.key]))]).filter((p) => !isNaN(p[1]));
      if (!pts.length) return;
      const path = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
      if (area || sr.area) s += `<path d="${path} L${pts[pts.length - 1][0]},${sy(min)} L${pts[0][0]},${sy(min)} Z" fill="${c}" opacity="0.12"/>`;
      s += `<path d="${path}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round" ${sr.dashed ? 'stroke-dasharray="6 4"' : ''}/>`;
      if (dots) pts.forEach((p, i) => { s += `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="#fff" stroke="${c}" stroke-width="2"><title>${esc(sr.name)} ${esc(data[i][x])}: ${format(Number(data[i][sr.key]))}</title></circle>`; });
    });
    if (legend) series.forEach((sr, si) => { const c = sr.color || PALETTE[si % PALETTE.length]; const lx = pl + si * 130; s += `<rect x="${lx}" y="${H - 14}" width="12" height="4" rx="2" fill="${c}"/><text x="${lx + 16}" y="${H - 9}" font-size="13" fill="#374151">${esc(sr.name)}</text>`; });
    return s + '</svg>';
  };

  const hbarChart = ({ data, label, value, color = '#3B82F6', max, format = (v) => v, colorFn, height }) => {
    const mx = max ?? Math.max(...data.map((d) => Math.abs(Number(d[value]) || 0)), 0.0001);
    return `<div class="space-y-2">${data.map((d, i) => { const v = Number(d[value]) || 0; const c = colorFn ? colorFn(d, i) : color; const w = (Math.abs(v) / mx) * 100; return `<div><div class="flex justify-between text-xs mb-1"><span class="text-gray-700 font-medium">${esc(d[label])}</span><span class="text-gray-500">${format(v)}</span></div><div class="w-full bg-gray-100 rounded h-3 overflow-hidden"><div class="h-3 rounded progress-bar-anim" style="width:${w}%;background:${c}"></div></div></div>`; }).join('')}</div>`;
  };

  const donutChart = ({ data, label, value, size = 180, colors = PALETTE, centerText, format = (v) => v }) => {
    const total = data.reduce((a, d) => a + (Number(d[value]) || 0), 0) || 1;
    const r = size / 2 - 8, cx = size / 2, cy = size / 2, sw = 26;
    let acc = 0, s = `<svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" class="flex-shrink-0">`;
    data.forEach((d, i) => { const v = Number(d[value]) || 0; const start = (acc / total) * 2 * Math.PI - Math.PI / 2; acc += v; const end = (acc / total) * 2 * Math.PI - Math.PI / 2; const la = end - start > Math.PI ? 1 : 0; const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start), x2 = cx + r * Math.cos(end), y2 = cy + r * Math.sin(end); if (v > 0) s += `<path d="M${x1},${y1} A${r},${r} 0 ${la} 1 ${x2},${y2}" fill="none" stroke="${colors[i % colors.length]}" stroke-width="${sw}"><title>${esc(d[label])}: ${format(v)}</title></path>`; });
    if (centerText) s += `<text x="${cx}" y="${cy + 5}" text-anchor="middle" font-size="16" font-weight="700" fill="#111827">${esc(centerText)}</text>`;
    s += '</svg>';
    const legend = `<div class="space-y-1.5 text-sm">${data.map((d, i) => `<div class="flex items-center gap-2"><span class="w-3 h-3 rounded-sm" style="background:${colors[i % colors.length]}"></span><span class="text-gray-700 whitespace-nowrap">${esc(d[label])}</span><span class="text-gray-500 ml-auto whitespace-nowrap">${format(Number(d[value]) || 0)} (${((Number(d[value]) || 0) / total * 100).toFixed(1)}%)</span></div>`).join('')}</div>`;
    return `<div class="flex flex-col sm:flex-row items-center gap-6">${s}<div class="flex-1 w-full">${legend}</div></div>`;
  };

  const rocChart = ({ points, auc, size = 260, color = '#3B82F6', extra = [] }) => {
    const p = 34, W = size, H = size, iw = W - p - 12, ih = H - p - 12;
    const sx = (v) => p + v * iw, sy = (v) => 12 + ih - v * ih;
    let s = `<svg viewBox="0 0 ${W} ${H}" class="w-full" style="max-width:${size}px" role="img">`;
    for (let g = 0; g <= 4; g++) { const v = g / 4; s += `<line x1="${sx(0)}" x2="${sx(1)}" y1="${sy(v)}" y2="${sy(v)}" stroke="#E5E7EB"/><line y1="${sy(0)}" y2="${sy(1)}" x1="${sx(v)}" x2="${sx(v)}" stroke="#E5E7EB"/><text x="${sx(v)}" y="${H - 4}" font-size="9" text-anchor="middle" fill="#6B7280">${v.toFixed(2)}</text><text x="${p - 4}" y="${sy(v) + 3}" font-size="9" text-anchor="end" fill="#6B7280">${v.toFixed(2)}</text>`; }
    s += `<line x1="${sx(0)}" y1="${sy(0)}" x2="${sx(1)}" y2="${sy(1)}" stroke="#9CA3AF" stroke-dasharray="4 4"/>`;
    const draw = (pts, c, name) => { const path = pts.map((q, i) => (i ? 'L' : 'M') + sx(q.fpr).toFixed(1) + ',' + sy(q.tpr).toFixed(1)).join(' '); s += `<path d="${path} L${sx(1)},${sy(0)} L${sx(0)},${sy(0)} Z" fill="${c}" opacity="0.08"/><path d="${path}" fill="none" stroke="${c}" stroke-width="2.4"><title>${esc(name || 'ROC')}</title></path>`; };
    draw(points, color, 'ROC');
    extra.forEach((e, i) => draw(e.points, e.color || PALETTE[(i + 1) % PALETTE.length], e.name));
    s += `<text x="${(sx(0) + sx(1)) / 2}" y="${H - 16}" font-size="10" text-anchor="middle" fill="#374151">1 − 特異度 (FPR)</text>`;
    s += `<text transform="translate(10,${(sy(0) + sy(1)) / 2}) rotate(-90)" font-size="10" text-anchor="middle" fill="#374151">敏感度 (TPR)</text>`;
    if (auc != null) s += `<text x="${sx(0.62)}" y="${sy(0.12)}" font-size="12" font-weight="700" fill="${color}">AUC = ${Number(auc).toFixed(3)}</text>`;
    return s + '</svg>';
  };

  const confusionMatrix = (m, labels = ['陽性', '陰性']) => {
    const [[tp, fn], [fp, tn]] = m;
    const cell = (v, cls) => `<div class="p-4 rounded-lg text-center ${cls}"><div class="text-2xl font-bold">${fmtNum(v)}</div></div>`;
    return `<div class="grid grid-cols-[auto_1fr_1fr] gap-2 items-center text-sm">
      <div></div><div class="text-center text-xs font-medium text-gray-500">預測 ${labels[0]}</div><div class="text-center text-xs font-medium text-gray-500">預測 ${labels[1]}</div>
      <div class="text-xs font-medium text-gray-500 pr-2">實際 ${labels[0]}</div>${cell(tp, 'bg-green-100 text-green-800')}${cell(fn, 'bg-red-100 text-red-800')}
      <div class="text-xs font-medium text-gray-500 pr-2">實際 ${labels[1]}</div>${cell(fp, 'bg-red-100 text-red-800')}${cell(tn, 'bg-green-100 text-green-800')}
    </div><p class="text-xs text-gray-500 mt-2">TP ${fmtNum(tp)}・FN ${fmtNum(fn)}・FP ${fmtNum(fp)}・TN ${fmtNum(tn)}</p>`;
  };

  const gauge = ({ value, max = 1, label, color = '#3B82F6', size = 120 }) => {
    const pct = Math.max(0, Math.min(1, value / max)); const r = 44, c = 2 * Math.PI * r;
    return `<div class="flex flex-col items-center"><svg viewBox="0 0 120 120" width="${size}" height="${size}"><circle cx="60" cy="60" r="${r}" fill="none" stroke="#E5E7EB" stroke-width="10"/><circle cx="60" cy="60" r="${r}" fill="none" stroke="${color}" stroke-width="10" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct)}" transform="rotate(-90 60 60)" style="transition:stroke-dashoffset .8s"/><text x="60" y="66" text-anchor="middle" font-size="20" font-weight="700" fill="#111827">${max === 1 ? (value * 100).toFixed(0) + '%' : value}</text></svg>${label ? `<span class="text-xs text-gray-600 mt-1">${label}</span>` : ''}</div>`;
  };

  // ---------- Router ----------
  const Router = {
    routes: {}, beforeEach: null, current: null,
    on(name, fn) { this.routes[name] = fn; return this; },
    parse() { const h = location.hash.replace(/^#\/?/, ''); const [path, q] = h.split('?'); const params = {}; (q || '').split('&').filter(Boolean).forEach((kv) => { const [k, v] = kv.split('='); params[decodeURIComponent(k)] = decodeURIComponent(v || ''); }); const segs = path.split('/').filter(Boolean); return { page: segs[0] || 'home', segs, params }; },
    go(hash) { if (('#' + hash.replace(/^#/, '')) === location.hash) { this.render(); } else location.hash = hash.replace(/^#/, ''); },
    render() { const r = this.parse(); if (this.current && this.current.page !== r.page || (this.current && this.current.segs.join('/') !== r.segs.join('/'))) closeAllModals(); this.current = r; if (this.beforeEach && this.beforeEach(r) === false) return; const fn = this.routes[r.page] || this.routes.home; const html = fn(r); if (typeof html === 'string') { const el = document.getElementById('app'); el.innerHTML = html; el.classList.remove('fade-in'); void el.offsetWidth; el.classList.add('fade-in'); } refreshIcons(); window.scrollTo(0, 0); },
    start() { window.addEventListener('hashchange', () => this.render()); this.render(); }
  };

  // ---------- Store / Auth ----------
  const Store = {
    prefix: 'mai.',
    get(k, def) { try { const v = localStorage.getItem(this.prefix + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    set(k, v) { try { localStorage.setItem(this.prefix + k, JSON.stringify(v)); } catch (e) { /* ignore */ } },
    remove(k) { try { localStorage.removeItem(this.prefix + k); } catch (e) { /* ignore */ } },
    // 跨中心橋接資料（不加中心前綴）
    bridgeGet(k, def) { try { const v = localStorage.getItem('mai.bridge.' + k); return v == null ? def : JSON.parse(v); } catch (e) { return def; } },
    bridgeSet(k, v) { try { localStorage.setItem('mai.bridge.' + k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };

  const Auth = {
    users: [], permissions: {}, user: null, key: 'currentUser',
    init(users, permissions, prefix) { this.users = users; this.permissions = permissions; Store.prefix = prefix; this.user = Store.get(this.key, null); },
    login(username, password) { const u = this.users.find((x) => x.username === username && x.password === password); if (!u) return { success: false, error: '帳號或密碼錯誤' }; if (u.isActive === false) return { success: false, error: '此帳號已停用，請聯絡系統管理員' }; this.user = { id: u.id, username: u.username, name: u.name, role: u.role, department: u.department, email: u.email, group: u.group || (u.role === 'admin' ? 'sysadmin' : 'operator'), title: u.title || u.role, company: u.company || null }; Store.set(this.key, this.user); return { success: true }; },
    logout() { this.user = null; Store.remove(this.key); },
    get isAuthenticated() { return !!this.user; },
    isAdmin() { return this.user?.role === 'admin'; },
    group() { return this.user?.group || (this.user ? (this.user.role === 'admin' ? 'sysadmin' : 'operator') : null); },
    title() { return this.user?.title || ''; },
    company() { return this.user?.company || null; },
    is(...groups) { return groups.includes(this.group()); },
    tier() { return TIER[this.group()] || 'user'; },
    atLeast(t) { return (tierRank[this.tier()] || 0) >= (tierRank[t] || 0); },
    hasFeature(f) { if (!this.user) return false; if (this.user.role === 'admin') return true; return !!this.permissions[this.user.id]?.features?.[f]; },
    hasModel(id, action) { if (!this.user) return false; if (this.user.role === 'admin') return true; return !!this.permissions[this.user.id]?.models?.[id]?.[action]; }
  };

  // ---------- 共用版面 ----------
  const navbar = ({ brand, brandShort, items, active, homeHash = '#/', logo = '../assets/pwc-logo.png', centerBadge, menu = [] }) => {
    const u = Auth.user; const dense = items.length >= 8;
    return `<nav class="bg-white shadow-lg border-b border-gray-200 no-print sticky top-0 z-40">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"><div class="flex justify-between h-16">
        <div class="flex items-center min-w-0 flex-1">
          <a href="${homeHash}" class="flex-shrink-0 flex items-center"><img class="block h-10 sm:h-12 lg:h-14 w-auto" src="${logo}" alt="PwC Logo">
            <span class="ml-3 text-base sm:text-lg lg:text-xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent whitespace-nowrap"><span class="hidden sm:inline">${brand}</span><span class="sm:hidden">${brandShort || brand}</span></span>
            ${centerBadge ? `<span class="ml-2 hidden ${dense ? '2xl:inline-flex' : 'xl:inline-flex'} px-2 py-0.5 rounded-full text-xs font-medium ${centerBadge.cls}">${centerBadge.text}</span>` : ''}</a>
          <div class="hidden lg:ml-5 lg:flex ${dense ? 'lg:space-x-2 xl:space-x-3' : 'lg:space-x-3 xl:space-x-5'}">${items.map((it) => `<a href="${it.href}" class="nav-link ${active === it.id ? 'active' : ''}">${dense ? '' : icon(it.icon, 16, 'mr-1.5')}${it.name}${it.badge ? `<span class="ml-1.5 inline-flex items-center justify-center min-w-[1.1rem] h-4 px-1 rounded-full bg-red-500 text-white text-[10px]">${it.badge}</span>` : ''}</a>`).join('')}</div>
        </div>
        <div class="flex items-center space-x-3">
          ${u ? `<div class="relative"><button onclick="document.getElementById('userMenu').classList.toggle('hidden')" class="flex items-center text-sm rounded-lg hover:bg-gray-50 px-2 py-1.5 gap-2">${avatar(u.name, 'sm')}<span class="text-left hidden ${dense ? '2xl:block' : 'lg:block'}"><span class="block text-sm font-medium text-gray-900">${esc(u.name)}</span><span class="block text-xs text-gray-500">${esc(u.department)}</span></span>${icon('chevron-down', 14, 'text-gray-400')}</button>
            <div id="userMenu" class="hidden origin-top-right absolute right-0 mt-2 w-64 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50"><div class="py-1"><div class="px-4 py-2 text-sm text-gray-700 border-b border-gray-100"><div class="font-medium">${esc(u.name)}</div><div class="text-xs text-gray-500">${esc(u.email)}</div>${u.group ? `<div class="mt-1.5 flex items-center gap-1.5 flex-wrap"><span class="status-badge ${TIER_LABEL[TIER[u.group]]?.[1] || ''}">${TIER_LABEL[TIER[u.group]]?.[0] || ''}</span><span class="text-xs text-gray-500">${esc(u.title || '')}${u.company ? `・${esc(u.company)}` : ''}</span></div>` : ''}</div>${menu.length ? `<div class="py-1 border-b border-gray-100">${menu.map((m) => `<a href="${m.href}" onclick="document.getElementById('userMenu').classList.add('hidden')" class="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">${icon(m.icon || 'user', 16)}${m.name}${m.badge ? `<span class="ml-auto inline-flex items-center justify-center min-w-[1.1rem] h-4 px-1 rounded-full bg-red-500 text-white text-[10px]">${m.badge}</span>` : ''}</a>`).join('')}</div>` : ''}<button onclick="App.logout()" class="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2">${icon('logout', 16)}登出</button></div></div></div>`
          : `<a href="#/login" class="bg-primary-600 hover:bg-primary-700 text-white px-3 py-1.5 rounded-lg text-sm font-medium">登入</a>`}
          <button class="lg:hidden p-2 rounded-md text-gray-400 hover:bg-gray-100" onclick="document.getElementById('mobileNav').classList.toggle('hidden')" aria-label="開啟主選單">${icon('menu', 22)}</button>
        </div>
      </div></div>
      <div id="mobileNav" class="hidden lg:hidden border-t border-gray-100"><div class="pt-2 pb-3 space-y-1">${items.map((it) => `<a href="${it.href}" class="block pl-3 pr-4 py-2 border-l-4 text-base font-medium ${active === it.id ? 'bg-primary-50 border-primary-500 text-primary-700' : 'border-transparent text-gray-500 hover:bg-gray-50'}">${icon(it.icon, 18, 'mr-2')}${it.name}</a>`).join('')}</div></div>
    </nav>`;
  };

  const pageHeader = ({ title, subtitle, actions = '', logo = false, status }) => `<div class="mb-8 no-print"><div class="flex flex-col md:flex-row md:items-start md:justify-between gap-4"><div class="flex items-center">${logo ? `<img src="../assets/pwc-logo.png" alt="PwC Logo" class="h-12 w-auto mr-4">` : ''}<div><h1 class="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">${title}</h1>${subtitle ? `<p class="text-gray-600 mt-2 text-lg">${subtitle}</p>` : ''}${status ? `<div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-gray-500">${status}</div>` : ''}</div></div>${actions ? `<div class="flex items-center gap-3 flex-shrink-0">${actions}</div>` : ''}</div></div>`;

  const loginPage = ({ brand, subtitle = '請登入以存取系統功能', demoAccounts, footer, onSubmit = 'App.doLogin(event)' }) => `
    <div class="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div class="max-w-md w-full space-y-8">
        <div class="text-center"><div class="mx-auto h-12 flex justify-center"><img src="../assets/pwc-logo.png" alt="PwC Logo" class="h-12 w-auto"></div><h2 class="mt-6 text-3xl font-bold text-gray-900">${brand}</h2><p class="mt-2 text-sm text-gray-600">${subtitle}</p></div>
        <div class="card static"><form onsubmit="${onSubmit}" class="space-y-6"><div id="loginError" class="hidden bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">${icon('warning', 18, 'text-red-500')}<span></span></div>
          <div><label class="form-label">使用者名稱</label><input name="username" id="loginUser" class="form-input" placeholder="請輸入使用者名稱" required></div>
          <div><label class="form-label">密碼</label><input name="password" id="loginPass" type="password" class="form-input" placeholder="請輸入密碼" required></div>
          <button type="submit" class="w-full btn-plain py-2">登入</button></form></div>
        <div class="card static"><h3 class="text-lg font-semibold text-gray-900 mb-3">示範帳號</h3><p class="text-sm text-gray-600 mb-4">點擊下方按鈕快速填入示範帳號：</p><div class="grid grid-cols-1 gap-2">${demoAccounts.map((a) => `<button type="button" onclick="document.getElementById('loginUser').value='${a.username}';document.getElementById('loginPass').value='${a.password}'" class="text-left p-3 ${a.cls} rounded-lg border transition-colors"><div class="font-medium">${esc(a.name)}</div><div class="text-sm opacity-80">${a.username} / ${a.password}</div></button>`).join('')}</div></div>
        <div class="text-center"><p class="text-xs text-gray-500">${footer || '© 2026 PwC Taiwan AI 治理中心'}</p></div>
      </div></div>`;

  // 生命週期 / 流程 stepper（橫向）
  const stepper = (stages, currentIdx, { colorFn } = {}) => `<div class="overflow-x-auto"><div class="flex items-start min-w-[640px]">${stages.map((s, i) => { const done = i < currentIdx, cur = i === currentIdx; const color = colorFn ? colorFn(s, i) : (s.color || '#2563EB'); return `<div class="flex-1 flex flex-col items-center relative">${i < stages.length - 1 ? `<div class="absolute top-4 left-1/2 w-full h-0.5 ${done ? 'bg-gray-400' : 'bg-gray-200'}"></div>` : ''}<div class="relative z-10 flex items-center justify-center rounded-full ${cur ? 'w-9 h-9 ring-4 ring-offset-2' : 'w-8 h-8'} ${done ? 'bg-gray-400 text-white' : cur ? 'text-white' : 'bg-white border-2 border-gray-300 text-gray-400'}" style="${cur ? `background:${color};--tw-ring-color:${color}33` : ''}">${done ? icon('check', 16) : `<span class="text-xs font-bold">${i + 1}</span>`}</div><div class="mt-2 text-xs text-center ${cur ? 'font-semibold text-gray-900' : 'text-gray-500'}">${esc(s.id || s.name)}</div>${cur ? `<span class="mt-1 text-[10px] px-1.5 py-0.5 rounded-full text-white" style="background:${color}">目前階段</span>` : ''}</div>`; }).join('')}</div></div>`;

  const GROUP_LABEL = { vendor: ['User（廠商人員）', 'bg-amber-100 text-amber-800'], operator: ['User（院內作業人員）', 'bg-blue-100 text-blue-800'], manager: ['Super User（院內管理人員）', 'bg-purple-100 text-purple-800'], sysadmin: ['Admin（系統管理人員）', 'bg-gray-200 text-gray-800'] };
  const TIER = { vendor: 'user', operator: 'user', manager: 'superuser', sysadmin: 'admin' };
  const TIER_LABEL = { user: ['User', 'bg-blue-100 text-blue-800'], superuser: ['Super User', 'bg-purple-100 text-purple-800'], admin: ['Admin', 'bg-gray-200 text-gray-800'] };
  const tierOf = (group) => TIER[group] || 'user';
  const tierRank = { user: 1, superuser: 2, admin: 3 };
  const groupBadge = (g) => { const x = GROUP_LABEL[g] || [g, 'bg-gray-100 text-gray-800']; return `<span class="status-badge ${x[1]}">${x[0]}</span>`; };
  const todoList = (items, empty = '目前沒有待辦事項') => items.length ? `<div class="divide-y divide-gray-100">${items.map((t) => `<div class="py-3 flex flex-col md:flex-row md:items-center gap-3"><div class="flex-1 min-w-0"><div class="flex items-center gap-2 flex-wrap">${t.tag || ''}<a href="${t.href}" class="font-medium text-gray-900 hover:text-primary-600">${t.title}</a>${t.urgent ? '<span class="status-badge bg-red-100 text-red-800">逾時</span>' : ''}</div><div class="text-xs text-gray-500 mt-0.5">${t.desc || ''}</div></div><div class="flex gap-2 flex-shrink-0">${t.actions || ''}</div></div>`).join('')}</div>` : emptyState(empty, 'circle-check');
  global.UI = { groupBadge, todoList, GROUP_LABEL, TIER, TIER_LABEL, tierOf, tierRank, esc, nl2br, fmtNum, fmtPct, fmtDec, today, now, daysBetween, uid, icon, refreshIcons, badge, badgeClass, card, statCard, alertBox, table, kv, tabs, pills, toggle, avatar, progress, emptyState, field, openModal, closeModal, closeAllModals, toast, confirmDialog, navbar, pageHeader, loginPage, stepper, PALETTE };
  global.Charts = { bar: barChart, line: lineChart, hbar: hbarChart, donut: donutChart, roc: rocChart, confusion: confusionMatrix, gauge };
  global.Router = Router; global.Store = Store; global.Auth = Auth;
})(window);
