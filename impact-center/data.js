/* AI影響性研究中心 — 模擬資料（隨機對照試驗 + 衛生經濟分析 + HTA 證據） */
(function () {
  const users = [
    { id: 1, username: 'vendor', password: 'vendor123', name: '陳專案經理', role: 'vendor', group: 'vendor', title: '廠商人員（AI 提供者）', company: '資誠軟體股份有限公司', department: '資誠軟體股份有限公司', email: 'pm@smartmed.example', isActive: true, lastLogin: '2026-09-10 11:00' },
    { id: 2, username: 'reviewer', password: 'review123', name: '許審查人員', role: 'reviewer', group: 'operator', title: '院內審查人員', department: 'AI影響性研究中心', email: 'hsu.reviewer@mmh.org.tw', isActive: true, lastLogin: '2026-09-10 09:10' },
    { id: 3, username: 'super', password: 'super123', name: '吳主任', role: 'manager', group: 'manager', title: '院內管理人員', department: 'AI影響性研究中心', email: 'wu.director@mmh.org.tw', isActive: true, lastLogin: '2026-09-09 18:02' },
    { id: 4, username: 'admin', password: 'admin123', name: '系統管理員', role: 'admin', group: 'sysadmin', title: '系統管理人員', department: '資訊室', email: 'admin@mmh.org.tw', isActive: true, lastLogin: '2026-09-10 08:45' }
  ];
  const ROLE_TITLES = [['vendor', '廠商人員（AI 提供者）'], ['reviewer', '院內審查人員'], ['manager', '院內管理人員'], ['admin', '系統管理人員']];
  const systemFeatures = [
    { id: 'dashboard', name: '儀表板', description: '試驗流程總覽與統計', category: 'core' },
    { id: 'studies', name: '案件總覽', description: '瀏覽影響性研究案件與詳情', category: 'core' },
    { id: 'intake', name: '申請與收案', description: '受理隨機對照試驗計畫申請', category: 'core' },
    { id: 'review', name: '審查作業', description: '形式審查、IRB/GCP 審查與負責任AI同步審查', category: 'advanced' },
    { id: 'trial', name: '試驗執行', description: '受試者收案、隨機分派與追蹤', category: 'advanced' },
    { id: 'analysis', name: '結局與經濟分析', description: '臨床結局統計與衛生經濟分析', category: 'advanced' },
    { id: 'hta', name: 'HTA 報告', description: '產出健保署 HTA 證據報告', category: 'advanced' },
    { id: 'audit', name: '審計追蹤', description: '查看系統操作記錄與稽核報告', category: 'security' },
    { id: 'admin', name: '系統管理', description: '管理用戶權限和系統設定', category: 'admin' }
  ];
  const ACTIONS = ['view', 'edit', 'review', 'enroll', 'analyze'];
  const presets = { full: [1, 1, 1, 1, 1], reviewer: [1, 0, 1, 0, 1], pi: [1, 1, 0, 1, 1], crc: [1, 1, 0, 1, 0], stat: [1, 0, 0, 0, 1], viewer: [1, 0, 0, 0, 0] };
  const ids = ['IS-2026-006', 'IS-2026-005', 'IS-2026-004', 'IS-2026-003', 'IS-2026-002', 'IS-2026-001', 'IS-2025-003', 'IS-2025-002', 'IS-2025-001', 'IS-2026-101', 'IS-2026-102', 'IS-2026-103', 'IS-2026-104', 'IS-2026-105', 'IS-2026-106', 'IS-2026-107', 'IS-2026-108'];
  const perms = (features, preset) => ({ features, models: Object.fromEntries(ids.map((id) => [id, Object.fromEntries(ACTIONS.map((a, i) => [a, !!presets[preset][i]]))])) });
  const all = (v) => Object.fromEntries(systemFeatures.map((f) => [f.id, v]));
  const GROUP_FEATURES = {
    sysadmin: { ...all(false), dashboard: true, studies: true, audit: true, admin: true },
    manager: { ...all(true), admin: false },
    operator: { ...all(false), dashboard: true, studies: true, intake: true, review: true, trial: true, analysis: true, hta: true },
    vendor: { ...all(false), dashboard: true, studies: true, intake: true }
  };
  const PRESET_BY_GROUP = { sysadmin: 'full', manager: 'reviewer', operator: 'pi', vendor: 'viewer' };
  const userPermissions = Object.fromEntries(users.map((u) => [u.id, perms({ ...GROUP_FEATURES[u.group] }, PRESET_BY_GROUP[u.group])]));

  const stages = [
    { id: '申請提交', order: 1, icon: 'send', color: '#EC4899', description: '研究團隊提交 RCT 計畫書、AI 產品資訊與統計分析計畫', owner: '主持人 / 廠商' },
    { id: '形式審查', order: 2, icon: 'file-search', color: '#8B5CF6', description: '計畫書完整性、AI 取證狀態、試驗設計與樣本數計算', owner: '研究中心' },
    { id: 'IRB/GCP審查', order: 3, icon: 'scale', color: '#3B82F6', description: '人體研究倫理審查、受試者同意書、GCP 符合性', owner: 'IRB' },
    { id: '負責任AI同步審查', order: 4, icon: 'git-branch', color: '#06B6D4', description: 'AI 將進入臨床環境，同步送審負責任AI執行中心納管', owner: '負責任AI執行中心' },
    { id: '核准立案', order: 5, icon: 'badge-check', color: '#F59E0B', description: '研究中心核准立案、試驗登錄與啟動會議', owner: '研究中心' },
    { id: '受試者收案', order: 6, icon: 'users', color: '#10B981', description: '篩選、知情同意與納入受試者', owner: '研究協調師' },
    { id: '隨機分派與追蹤', order: 7, icon: 'shuffle', color: '#2563EB', description: '隨機分派至 AI 輔助組 / 標準照護組並追蹤結局', owner: '主持人' },
    { id: '結局與經濟分析', order: 8, icon: 'chart', color: '#7C3AED', description: '主要／次要結局統計分析與衛生經濟分析', owner: '統計師 / 衛經分析師' },
    { id: 'HTA報告與結案', order: 9, icon: 'file-text', color: '#6B7280', description: '產出健保署 HTA 證據報告、送件與結案', owner: '研究中心主任' }
  ];
  const AREA_COLORS = { '急重症': 'bg-red-100 text-red-800', '癌症篩檢': 'bg-blue-100 text-blue-800', '慢性病': 'bg-emerald-100 text-emerald-800', '心血管': 'bg-purple-100 text-purple-800', '醫療效率': 'bg-amber-100 text-amber-800' };

  const months = (start, n, target, curve) => { const out = []; let cum = 0; for (let i = 0; i < n; i++) { const d = new Date(start + '-01'); d.setMonth(d.getMonth() + i); cum = Math.min(target, Math.round(target * curve(i / (n - 1)))); out.push({ m: d.toISOString().slice(0, 7), cum, monthly: i ? cum - out[i - 1].cum : cum }); } return out; };

  const studies = [
    { id: 'IS-2026-006', title: '敗血症早期預警 AI 對住院病人死亡率之影響：隨機對照試驗', short: '敗血症預警 RCT', area: '急重症', ai: { name: 'SepsisWatch', vendor: '康聯智慧健康', version: 'v2.2', license: 'TFDA 第二等級（衛部醫器製字第 0089xx 號）', certCase: 'CV-2026-003' }, pi: '急診醫學部 林急診醫師', department: '急診醫學部', sponsor: '康聯智慧健康（廠商贊助）', submittedAt: '2026-09-06', stage: '申請提交', stageEnteredDate: '2026-09-06', status: '進行中',
      design: { type: '雙臂平行、開放標籤隨機對照試驗', arms: [{ name: 'AI 輔助組', desc: '敗血症預警 AI 提示 + 標準照護', n: 900 }, { name: '標準照護組', desc: '標準照護（qSOFA 篩檢）', n: 900 }], randomization: '區組隨機 1:1（依病房分層）', blinding: '結局評估者盲化', sampleSize: 1800, power: '80% 檢定力偵測 28 天死亡率由 12% 降至 9%（α=0.05）', followUp: '28 天', duration: '18 個月' },
      endpoints: { primary: '28 天全因死亡率', secondary: ['敗血症辨識時間', '抗生素給藥時間', 'ICU 轉入率', '住院天數', '每人醫療成本'] },
      irb: { status: '尚未送審' }, raiSync: null, enrollment: null, timeline: [{ stage: '申請提交', date: '2026-09-06', by: '林急診醫師', note: '提交 RCT 計畫書 v1.0、SAP 與 AI 產品許可證資料' }] },
    { id: 'IS-2026-005', title: '急診胸部 X 光氣胸 AI 偵測對處置時間之影響：隨機對照試驗', short: '氣胸偵測 RCT', area: '急重症', ai: { name: 'PTX-Detect', vendor: '影智醫療科技', version: 'v2.0', license: 'TFDA 第二等級（衛部醫器製字第 0091xx 號）', certCase: 'CV-2026-005' }, pi: '急診醫學部 林急診醫師', department: '急診醫學部', sponsor: '院內研究計畫', submittedAt: '2026-08-22', stage: '形式審查', stageEnteredDate: '2026-08-26', status: '進行中',
      design: { type: '雙臂平行隨機對照試驗', arms: [{ name: 'AI 輔助組', desc: 'AI 優先警示 + 放射師判讀', n: 600 }, { name: '標準照護組', desc: '常規判讀流程', n: 600 }], randomization: '簡單隨機 1:1', blinding: '結局評估者盲化', sampleSize: 1200, power: '80% 檢定力偵測胸管置入時間中位數縮短 30 分鐘', followUp: '住院期間', duration: '12 個月' },
      endpoints: { primary: '氣胸診斷至處置（胸管置入）時間', secondary: ['漏診率', '急診停留時間', '30 天再入院率', '每人醫療成本'] },
      irb: { status: '尚未送審' }, raiSync: null, enrollment: null, timeline: [{ stage: '申請提交', date: '2026-08-22', by: '林急診醫師', note: '' }, { stage: '形式審查', date: '2026-08-26', by: '許研究協調師', note: '收件完成，進入形式審查' }], review: { formal: { status: '待核定', preparedBy: '許研究協調師', preparedAt: '2026-09-05', summary: '文件齊全，樣本數計算已補充效應量依據，建議通過送 IRB。', items: [{ name: 'RCT 計畫書與統計分析計畫（SAP）', result: 'pass' }, { name: 'AI 產品 TFDA 許可證', result: 'pass' }, { name: '樣本數計算', result: 'pass', note: '已補充效應量假設依據' }, { name: '受試者同意書草案', result: 'pass' }, { name: '衛生經濟分析計畫', result: 'pass' }, { name: '利益衝突聲明', result: 'pass' }] } } },
    { id: 'IS-2026-004', title: '頭部 CT 顱內出血 AI 優先判讀對治療時效與神經功能結局之影響', short: '顱內出血優先判讀 RCT', area: '急重症', ai: { name: 'ICH-Alert', vendor: '智影科技有限公司', version: 'v1.3', license: 'TFDA 第二等級（衛部醫器製字第 0087xx 號）', certCase: 'CV-2026-007' }, pi: '神經內科 郭神經醫師', department: '神經內科', sponsor: '科技部研究計畫', submittedAt: '2026-07-15', stage: 'IRB/GCP審查', stageEnteredDate: '2026-08-12', status: '進行中',
      design: { type: '階梯楔形群集隨機試驗', arms: [{ name: 'AI 輔助組', desc: 'AI 優先判讀排序', n: 800 }, { name: '標準照護組', desc: '依到院順序判讀', n: 800 }], randomization: '群集（急診時段）階梯楔形', blinding: '結局評估者盲化', sampleSize: 1600, power: '80% 檢定力偵測 door-to-treatment 縮短 25 分鐘', followUp: '90 天', duration: '18 個月' },
      endpoints: { primary: '顱內出血病人 door-to-treatment 時間', secondary: ['90 天 mRS 0–2 比例', '院內死亡率', '放射科報告時間', '每人醫療成本'] },
      irb: { number: 'IRB-2026-0812', status: '審查中', submittedAt: '2026-08-12', consentVersion: 'v1.1', gcp: '主持人 GCP 證書有效（2028-03）', items: [{ name: '風險利益評估', result: 'pass' }, { name: '受試者同意書', result: 'pending', note: '請以白話說明 AI 角色與可能錯誤' }, { name: '資料保護與去識別', result: 'pass' }, { name: '弱勢族群保護', result: 'pass' }, { name: 'GCP 符合性', result: 'pass' }] }, raiSync: null, enrollment: null,
      timeline: [{ stage: '申請提交', date: '2026-07-15', by: '郭神經醫師', note: '' }, { stage: '形式審查', date: '2026-07-18', by: '許研究協調師', note: '' }, { stage: 'IRB/GCP審查', date: '2026-08-12', by: '吳研究中心主任', note: '形式審查通過，送 IRB 審查（IRB-2026-0812）' }], review: { formal: { status: '通過', decidedAt: '2026-08-11' } } },
    { id: 'IS-2026-003', title: '糖尿病視網膜病變 AI 篩檢於基層轉診之隨機對照試驗', short: '視網膜篩檢轉診 RCT', area: '慢性病', ai: { name: 'RetinaScreen', vendor: '明眸智慧醫療', version: 'v4.1', license: 'TFDA 第二等級（衛部醫器製字第 0082xx 號）', certCase: 'CV-2026-004' }, pi: '眼科 周眼科醫師', department: '眼科', sponsor: '衛福部委託計畫', submittedAt: '2026-06-01', stage: '負責任AI同步審查', stageEnteredDate: '2026-08-28', status: '進行中',
      design: { type: '雙臂平行隨機對照試驗', arms: [{ name: 'AI 輔助組', desc: '基層 AI 即時篩檢 + 轉診建議', n: 1500 }, { name: '標準照護組', desc: '常規眼底照相送眼科判讀', n: 1500 }], randomization: '區組隨機 1:1（依院區分層）', blinding: '結局評估者盲化', sampleSize: 3000, power: '90% 檢定力偵測可轉診 DR 轉診完成率由 45% 提升至 60%', followUp: '6 個月', duration: '24 個月' },
      endpoints: { primary: '可轉診視網膜病變病人 3 個月內完成眼科轉診比例', secondary: ['視網膜病變早期偵測率', '雷射／抗 VEGF 治療及時率', '病人等候天數', '每人篩檢成本'] },
      irb: { number: 'IRB-2026-0640', status: '核准', submittedAt: '2026-06-25', approvedAt: '2026-08-20', consentVersion: 'v1.2', gcp: '主持人 GCP 證書有效（2027-11）', items: [{ name: '風險利益評估', result: 'pass' }, { name: '受試者同意書', result: 'pass' }, { name: '資料保護與去識別', result: 'pass' }, { name: '弱勢族群保護', result: 'pass' }, { name: 'GCP 符合性', result: 'pass' }] },
      raiSync: { bridgeId: 'INT-IS-IS-2026-003', syncedAt: '2026-08-28', syncedBy: '吳研究中心主任' }, enrollment: null,
      timeline: [{ stage: '申請提交', date: '2026-06-01', by: '周眼科醫師', note: '' }, { stage: '形式審查', date: '2026-06-04', by: '許研究協調師', note: '' }, { stage: 'IRB/GCP審查', date: '2026-06-25', by: '吳研究中心主任', note: '送 IRB 審查' }, { stage: '負責任AI同步審查', date: '2026-08-28', by: '吳研究中心主任', note: 'IRB 核准（IRB-2026-0640）；AI 將進入基層臨床環境，同步送審負責任AI執行中心' }], review: { formal: { status: '通過', decidedAt: '2026-06-24' } } },
    { id: 'IS-2026-002', title: '低劑量 CT 肺結節 AI 輔助對早期肺癌偵測率之影響：隨機對照試驗', short: '肺結節早期偵測 RCT', area: '癌症篩檢', ai: { name: 'LungNodule-AI', vendor: '資誠軟體股份有限公司', version: 'v5.0', license: 'TFDA 第二等級（衛部醫器製字第 0079xx 號）', certCase: 'CV-2026-002' }, pi: '胸腔內科 李胸腔醫師', department: '胸腔內科', sponsor: '國衛院合作計畫', submittedAt: '2026-02-10', stage: '受試者收案', stageEnteredDate: '2026-05-20', status: '進行中',
      design: { type: '雙臂平行隨機對照試驗', arms: [{ name: 'AI 輔助組', desc: 'LDCT + AI 結節偵測與風險分級', n: 2000 }, { name: '標準照護組', desc: 'LDCT 常規判讀', n: 2000 }], randomization: '區組隨機 1:1（依年齡、吸菸分層）', blinding: '結局評估者盲化', sampleSize: 4000, power: '80% 檢定力偵測第 I 期肺癌偵測率由 1.0% 提升至 1.6%', followUp: '12 個月', duration: '30 個月' },
      endpoints: { primary: '第 I 期肺癌偵測率', secondary: ['整體肺癌偵測率', '不必要侵入性檢查率', '判讀時間', '每人篩檢成本', 'QALY'] },
      irb: { number: 'IRB-2026-0233', status: '核准', submittedAt: '2026-02-28', approvedAt: '2026-04-15', consentVersion: 'v1.3', gcp: '主持人 GCP 證書有效（2027-06）', items: [{ name: '風險利益評估', result: 'pass' }, { name: '受試者同意書', result: 'pass' }, { name: '資料保護與去識別', result: 'pass' }, { name: '弱勢族群保護', result: 'pass' }, { name: 'GCP 符合性', result: 'pass' }] },
      raiSync: { bridgeId: 'INT-IS-IS-2026-002', syncedAt: '2026-04-16', syncedBy: '吳研究中心主任', status: '已核准', reviewedBy: '王稽核員', reviewedAt: '2026-05-05', execModelId: 'AI-902' }, approval: { decidedAt: '2026-05-18', decisionNo: 'ISC-2026-05-01', registry: 'NCT0645xxxx', kickoff: '2026-05-20' },
      enrollment: { target: 4000, screened: 3620, consented: 2610, enrolled: 2480, sites: [{ name: '本院', enrolled: 1620 }, { name: '分院 A', enrolled: 560 }, { name: '分院 B', enrolled: 300 }], byMonth: months('2026-05', 5, 2480, (t) => 0.1 + 0.9 * t), arms: { 'AI 輔助組': 1245, '標準照護組': 1235 }, withdrawals: 42, deviations: 3 }, adverseEvents: [{ id: 'AE-2026-011', date: '2026-08-14', arm: 'AI 輔助組', severity: '輕微', description: '因 AI 標示疑似結節接受追加 CT，無後續處置', related: '可能相關', reportedBy: '李胸腔醫師', status: '已通報 IRB' }],
      timeline: [{ stage: '申請提交', date: '2026-02-10', by: '李胸腔醫師', note: '' }, { stage: '形式審查', date: '2026-02-13', by: '許研究協調師', note: '' }, { stage: 'IRB/GCP審查', date: '2026-02-28', by: '吳研究中心主任', note: '' }, { stage: '負責任AI同步審查', date: '2026-04-16', by: '吳研究中心主任', note: 'IRB 核准；同步送審負責任AI執行中心' }, { stage: '核准立案', date: '2026-05-06', by: '吳研究中心主任', note: '負責任AI執行中心核准納管（AI-902）' }, { stage: '受試者收案', date: '2026-05-20', by: '許研究協調師', note: '核准立案 ISC-2026-05-01，試驗登錄 NCT0645xxxx，啟動會議完成' }], review: { formal: { status: '通過', decidedAt: '2026-02-27' } } },
    { id: 'IS-2026-001', title: '急診骨折檢測 AI 對漏診率與重返急診率之影響：隨機對照試驗', short: '骨折檢測 RCT', area: '急重症', ai: { name: '骨折檢測模型', vendor: '院內研發（放射科）', version: 'v3.2', license: 'TFDA 第二等級（衛部醫器製字第 0066xx 號）', certCase: null }, pi: '放射科 陳放射師', department: '放射科', sponsor: '院內研究計畫', submittedAt: '2025-11-05', stage: '隨機分派與追蹤', stageEnteredDate: '2026-07-01', status: '進行中',
      design: { type: '雙臂平行隨機對照試驗', arms: [{ name: 'AI 輔助組', desc: '急診 X 光 AI 骨折標示 + 醫師判讀', n: 1200 }, { name: '標準照護組', desc: '醫師常規判讀', n: 1200 }], randomization: '區組隨機 1:1（依時段分層）', blinding: '結局評估者盲化', sampleSize: 2400, power: '80% 檢定力偵測漏診率由 4.0% 降至 2.0%', followUp: '30 天', duration: '14 個月' },
      endpoints: { primary: '急診骨折漏診率（30 天內經放射科覆核確認）', secondary: ['30 天重返急診率', '判讀時間', '病人等候時間', '每人醫療成本'] },
      irb: { number: 'IRB-2025-1120', status: '核准', submittedAt: '2025-11-20', approvedAt: '2026-01-08', consentVersion: 'v1.0', gcp: '主持人 GCP 證書有效（2027-01）', items: [{ name: '風險利益評估', result: 'pass' }, { name: '受試者同意書', result: 'pass' }, { name: '資料保護與去識別', result: 'pass' }, { name: '弱勢族群保護', result: 'pass' }, { name: 'GCP 符合性', result: 'pass' }] },
      raiSync: { bridgeId: 'INT-IS-IS-2026-001', syncedAt: '2026-01-09', syncedBy: '吳研究中心主任', status: '已核准', reviewedBy: '系統管理員', reviewedAt: '2026-01-20', execModelId: 'AI-001' }, approval: { decidedAt: '2026-02-01', decisionNo: 'ISC-2026-02-01', registry: 'NCT0631xxxx', kickoff: '2026-02-10' },
      enrollment: { target: 2400, screened: 3100, consented: 2460, enrolled: 2400, sites: [{ name: '本院急診', enrolled: 2400 }], byMonth: months('2026-02', 5, 2400, (t) => 0.15 + 0.85 * t), arms: { 'AI 輔助組': 1201, '標準照護組': 1199 }, withdrawals: 28, deviations: 5 },
      followUp: { completed: 1860, pending: 540, lastVisit: '2026-10-15', interim: { name: '期中分析（50%）', date: '2026-06-30', result: '未達提前停止條件', dsmb: null, preparedBy: '黃統計師' } }, adverseEvents: [{ id: 'AE-2026-004', date: '2026-05-02', arm: '標準照護組', severity: '中度', description: '漏診之遠端橈骨骨折延遲 5 日確診', related: '不相關（對照組）', reportedBy: '陳放射師', status: '已通報 IRB' }, { id: 'AE-2026-007', date: '2026-06-18', arm: 'AI 輔助組', severity: '輕微', description: 'AI 偽陽性導致追加斜位 X 光', related: '可能相關', reportedBy: '陳放射師', status: '已通報 IRB' }],
      timeline: [{ stage: '申請提交', date: '2025-11-05', by: '陳放射師', note: '' }, { stage: '形式審查', date: '2025-11-08', by: '許研究協調師', note: '' }, { stage: 'IRB/GCP審查', date: '2025-11-20', by: '吳研究中心主任', note: '' }, { stage: '負責任AI同步審查', date: '2026-01-09', by: '吳研究中心主任', note: '' }, { stage: '核准立案', date: '2026-01-21', by: '吳研究中心主任', note: '負責任AI執行中心核准' }, { stage: '受試者收案', date: '2026-02-10', by: '許研究協調師', note: '' }, { stage: '隨機分派與追蹤', date: '2026-07-01', by: '陳放射師', note: '收案達標 2,400 人，進入追蹤期' }], review: { formal: { status: '通過', decidedAt: '2025-11-19' } } },
    { id: 'IS-2025-003', title: '12 導程心電圖 AI 心房顫動偵測對中風預防之影響：隨機對照試驗', short: '心房顫動偵測 RCT', area: '心血管', ai: { name: 'AFib-Sense', vendor: '心律科技股份有限公司', version: 'v2.5', license: 'TFDA 第二等級（衛部醫器製字第 0058xx 號）', certCase: null }, pi: '心臟內科 王心臟醫師', department: '心臟內科', sponsor: '心律科技（廠商贊助）', submittedAt: '2025-05-12', stage: '結局與經濟分析', stageEnteredDate: '2026-08-05', status: '進行中',
      design: { type: '雙臂平行隨機對照試驗', arms: [{ name: 'AI 輔助組', desc: '門診 ECG AI 心房顫動偵測 + 抗凝評估提示', n: 1750 }, { name: '標準照護組', desc: '常規 ECG 判讀', n: 1750 }], randomization: '區組隨機 1:1', blinding: '結局評估者盲化', sampleSize: 3500, power: '80% 檢定力偵測心房顫動新診斷率由 2.5% 提升至 4.0%', followUp: '12 個月', duration: '24 個月' },
      endpoints: { primary: '12 個月內心房顫動新診斷率', secondary: ['抗凝治療啟動率', '12 個月缺血性中風發生率', '每人醫療成本', 'QALY'] },
      irb: { number: 'IRB-2025-0530', status: '核准', submittedAt: '2025-05-30', approvedAt: '2025-07-10', consentVersion: 'v1.1', gcp: '主持人 GCP 證書有效（2027-05）', items: [] },
      raiSync: { bridgeId: 'INT-IS-IS-2025-003', syncedAt: '2025-07-11', syncedBy: '吳研究中心主任', status: '已核准', reviewedBy: '王稽核員', reviewedAt: '2025-07-25', execModelId: 'AI-905' }, approval: { decidedAt: '2025-08-01', decisionNo: 'ISC-2025-08-01', registry: 'NCT0610xxxx', kickoff: '2025-08-10' },
      enrollment: { target: 3500, screened: 4200, consented: 3560, enrolled: 3500, sites: [{ name: '本院', enrolled: 2600 }, { name: '分院 A', enrolled: 900 }], byMonth: months('2025-08', 8, 3500, (t) => 0.1 + 0.9 * t), arms: { 'AI 輔助組': 1751, '標準照護組': 1749 }, withdrawals: 61, deviations: 4 },
      followUp: { completed: 3439, pending: 0, lastVisit: '2026-07-30' },
      outcomes: { analysisDate: '2026-09-01', analyst: '黃統計師', population: 'ITT（意圖治療分析）', primary: { name: '12 個月心房顫動新診斷率', control: 0.026, intervention: 0.043, unit: '%', rr: 1.65, arr: 0.017, nnt: 59, ci: 'RR 1.18–2.31', p: 0.003 }, secondary: [{ name: '抗凝治療啟動率（AF 病人）', control: 0.58, intervention: 0.81, unit: '%', p: 0.001 }, { name: '12 個月缺血性中風發生率', control: 0.011, intervention: 0.006, unit: '%', p: 0.09 }, { name: '判讀時間（分鐘，中位數）', control: 6.2, intervention: 4.1, unit: 'min', p: 0.001 }], safety: { control: 12, intervention: 11, note: '兩組不良事件無顯著差異；AI 組 3 例偽陽性導致額外 Holter 檢查' }, subgroups: [{ group: '≥ 65 歲', rr: 1.82 }, { group: '< 65 歲', rr: 1.41 }, { group: '女性', rr: 1.70 }, { group: '男性', rr: 1.60 }] },
      economics: { status: '分析中', perspective: '健保署付費者觀點', horizon: '5 年（Markov 模型）', costControl: 18400, costIntervention: 19900, incrementalCost: 1500, qalyControl: 4.12, qalyIntervention: 4.19, incrementalQaly: 0.07, icer: 21400, threshold: 900000, strokeAverted: 5, savingsPerStroke: 620000, budgetImpact: -8600000, note: '每預防 1 例中風節省約 62 萬元；5 年預算影響為淨節省。' },
      timeline: [{ stage: '申請提交', date: '2025-05-12', by: '王心臟醫師', note: '' }, { stage: '形式審查', date: '2025-05-15', by: '許研究協調師', note: '' }, { stage: 'IRB/GCP審查', date: '2025-05-30', by: '吳研究中心主任', note: '' }, { stage: '負責任AI同步審查', date: '2025-07-11', by: '吳研究中心主任', note: '' }, { stage: '核准立案', date: '2025-07-26', by: '吳研究中心主任', note: '' }, { stage: '受試者收案', date: '2025-08-10', by: '許研究協調師', note: '' }, { stage: '隨機分派與追蹤', date: '2026-03-20', by: '王心臟醫師', note: '收案完成 3,500 人' }, { stage: '結局與經濟分析', date: '2026-08-05', by: '黃統計師', note: '追蹤完成，資料鎖定，開始分析' }], review: { formal: { status: '通過', decidedAt: '2025-05-29' } } },
    { id: 'IS-2025-002', title: '臨床文件摘要 LLM 對醫師文書時間與病摘品質之影響：隨機對照試驗', short: '病摘 LLM RCT', area: '醫療效率', ai: { name: '臨床文件摘要助理', vendor: '院內研發（醫療資訊部）', version: 'v1.2', license: '非醫療器材（院內資訊系統功能）', certCase: null }, pi: '醫療資訊部 郭資訊師', department: '醫療資訊部', sponsor: '院內研究計畫', submittedAt: '2025-03-03', stage: 'HTA報告與結案', stageEnteredDate: '2026-06-15', status: '已完成',
      design: { type: '交叉設計隨機對照試驗（醫師為單位）', arms: [{ name: 'AI 輔助組', desc: 'LLM 摘要草稿 + 醫師編修', n: 60 }, { name: '標準照護組', desc: '醫師自行撰寫', n: 60 }], randomization: '交叉順序隨機', blinding: '品質評估者盲化', sampleSize: 120, power: '80% 檢定力偵測每份病摘時間縮短 8 分鐘', followUp: '3 個月', duration: '9 個月' },
      endpoints: { primary: '每份出院病摘撰寫時間', secondary: ['病摘品質評分（1–5）', '幻覺／錯誤率', '醫師滿意度', '每份病摘人力成本'] },
      irb: { number: 'IRB-2025-0315', status: '核准', submittedAt: '2025-03-15', approvedAt: '2025-04-20', consentVersion: 'v1.0', gcp: '主持人 GCP 證書有效', items: [] },
      raiSync: { bridgeId: 'INT-IS-IS-2025-002', syncedAt: '2025-04-21', syncedBy: '吳研究中心主任', status: '已核准', reviewedBy: '王稽核員', reviewedAt: '2025-05-02', execModelId: 'AI-013' }, approval: { decidedAt: '2025-05-05', decisionNo: 'ISC-2025-05-01', registry: '院內登錄', kickoff: '2025-05-12' },
      enrollment: { target: 120, screened: 130, consented: 122, enrolled: 120, sites: [{ name: '本院', enrolled: 120 }], byMonth: months('2025-05', 3, 120, (t) => 0.4 + 0.6 * t), arms: { 'AI 輔助組': 60, '標準照護組': 60 }, withdrawals: 3, deviations: 0 },
      followUp: { completed: 117, pending: 0, lastVisit: '2025-11-30' },
      outcomes: { analysisDate: '2026-01-15', analyst: '黃統計師', population: 'Per-protocol', primary: { name: '每份病摘撰寫時間（分鐘）', control: 22.4, intervention: 11.8, unit: 'min', diff: -10.6, ci: '−12.1 ~ −9.1', p: 0.001 }, secondary: [{ name: '病摘品質評分（1–5）', control: 4.0, intervention: 4.1, unit: '分', p: 0.31 }, { name: '摘要錯誤率', control: 0.021, intervention: 0.034, unit: '%', p: 0.04 }, { name: '醫師滿意度（1–5）', control: 3.2, intervention: 4.2, unit: '分', p: 0.001 }], safety: { control: 0, intervention: 0, note: 'AI 組錯誤率略高（3.4% vs 2.1%），皆於醫師編修時修正，無病人安全事件' } },
      economics: { status: '已完成', perspective: '醫院觀點', horizon: '1 年', costControl: 186, costIntervention: 112, incrementalCost: -74, qalyControl: null, qalyIntervention: null, incrementalQaly: null, icer: null, budgetImpact: -3200000, note: '每份病摘人力成本由 186 元降至 112 元，年節省約 320 萬元（以 43,000 份估算）。' },
      hta: { status: '已結案', dossierNo: 'HTA-2026-003', submittedTo: '院內醫療科技評估委員會（非健保給付項目）', submittedAt: '2026-06-15', recommendation: '建議全院推廣，納入資訊系統常規功能', conclusion: 'LLM 摘要輔助顯著縮短醫師病摘撰寫時間（−10.6 分鐘/份），品質無差異，錯誤率略升但皆於編修時修正。醫院觀點年節省約 320 萬元。' },
      timeline: [{ stage: '申請提交', date: '2025-03-03', by: '郭資訊師', note: '' }, { stage: '核准立案', date: '2025-05-05', by: '吳研究中心主任', note: '' }, { stage: '受試者收案', date: '2025-05-12', by: '許研究協調師', note: '' }, { stage: '結局與經濟分析', date: '2025-12-10', by: '黃統計師', note: '' }, { stage: 'HTA報告與結案', date: '2026-06-15', by: '吳研究中心主任', note: 'HTA 報告 HTA-2026-003 送院內醫療科技評估委員會，結案' }], review: { formal: { status: '通過', decidedAt: '2025-03-14' } } },
    { id: 'IS-2025-001', title: '急性缺血性中風 CT 灌注 AI 對血栓移除治療時效與功能結局之影響', short: '中風灌注 AI RCT', area: '急重症', ai: { name: 'StrokeViz', vendor: '腦影科技', version: 'v3.1', license: 'TFDA 第二等級（衛部醫器輸字第 0345xx 號）', certCase: null }, pi: '神經內科 郭神經醫師', department: '神經內科', sponsor: '腦影科技（廠商贊助）', submittedAt: '2024-11-20', stage: 'HTA報告與結案', stageEnteredDate: '2026-05-20', status: '已完成',
      design: { type: '雙臂平行隨機對照試驗', arms: [{ name: 'AI 輔助組', desc: 'CT 灌注 AI 自動判讀 + 神經科會診', n: 420 }, { name: '標準照護組', desc: '常規判讀流程', n: 420 }], randomization: '區組隨機 1:1', blinding: '結局評估者盲化', sampleSize: 840, power: '80% 檢定力偵測 90 天 mRS 0–2 由 40% 提升至 52%', followUp: '90 天', duration: '16 個月' },
      endpoints: { primary: '90 天 mRS 0–2 比例（功能獨立）', secondary: ['door-to-groin 時間', '90 天死亡率', '症狀性顱內出血率', '每人醫療成本', 'QALY'] },
      irb: { number: 'IRB-2024-1205', status: '核准', submittedAt: '2024-12-05', approvedAt: '2025-01-15', consentVersion: 'v1.2', gcp: '主持人 GCP 證書有效', items: [] },
      raiSync: { bridgeId: 'INT-IS-IS-2025-001', syncedAt: '2025-01-16', syncedBy: '吳研究中心主任', status: '已核准', reviewedBy: '王稽核員', reviewedAt: '2025-01-28', execModelId: 'AI-906' }, approval: { decidedAt: '2025-02-03', decisionNo: 'ISC-2025-02-01', registry: 'NCT0598xxxx', kickoff: '2025-02-10' },
      enrollment: { target: 840, screened: 1020, consented: 860, enrolled: 840, sites: [{ name: '本院', enrolled: 840 }], byMonth: months('2025-02', 8, 840, (t) => 0.1 + 0.9 * t), arms: { 'AI 輔助組': 421, '標準照護組': 419 }, withdrawals: 14, deviations: 2 },
      followUp: { completed: 826, pending: 0, lastVisit: '2026-01-20' },
      outcomes: { analysisDate: '2026-03-10', analyst: '黃統計師', population: 'ITT（意圖治療分析）', primary: { name: '90 天 mRS 0–2 比例', control: 0.41, intervention: 0.53, unit: '%', rr: 1.29, arr: 0.12, nnt: 9, ci: 'RR 1.10–1.52', p: 0.002 }, secondary: [{ name: 'door-to-groin 時間（分鐘，中位數）', control: 96, intervention: 71, unit: 'min', p: 0.001 }, { name: '90 天死亡率', control: 0.16, intervention: 0.12, unit: '%', p: 0.08 }, { name: '症狀性顱內出血率', control: 0.05, intervention: 0.05, unit: '%', p: 0.9 }], safety: { control: 48, intervention: 45, note: '兩組安全性結局相當' }, subgroups: [{ group: '≥ 80 歲', rr: 1.22 }, { group: '< 80 歲', rr: 1.33 }, { group: 'NIHSS ≥ 15', rr: 1.38 }, { group: 'NIHSS < 15', rr: 1.18 }] },
      economics: { status: '已完成', perspective: '健保署付費者觀點', horizon: '終身（Markov 模型）', costControl: 1260000, costIntervention: 1195000, incrementalCost: -65000, qalyControl: 3.85, qalyIntervention: 4.31, incrementalQaly: 0.46, icer: -141300, threshold: 900000, budgetImpact: -186000000, note: 'AI 組因功能結局改善，長期照護成本下降，屬「優勢策略（dominant）」：成本較低且 QALY 較高。' },
      hta: { status: '核價通過', dossierNo: 'HTA-2026-001', submittedTo: '健保署醫療科技評估（HTA）小組', submittedAt: '2026-05-20', decisionAt: '2026-08-30', recommendation: '建議納入健保給付（AI 判讀加成）', conclusion: '本 RCT 顯示 CT 灌注 AI 輔助顯著提升 90 天功能獨立比例（53% vs 41%，NNT 9），縮短 door-to-groin 時間 25 分鐘；衛生經濟分析顯示為優勢策略，終身觀點每人節省 6.5 萬元並增加 0.46 QALY。健保署 HTA 小組於 2026-08-30 決議建議納入給付。' },
      timeline: [{ stage: '申請提交', date: '2024-11-20', by: '郭神經醫師', note: '' }, { stage: '形式審查', date: '2024-11-25', by: '許研究協調師', note: '' }, { stage: 'IRB/GCP審查', date: '2024-12-05', by: '吳研究中心主任', note: '' }, { stage: '負責任AI同步審查', date: '2025-01-16', by: '吳研究中心主任', note: '' }, { stage: '核准立案', date: '2025-01-29', by: '吳研究中心主任', note: '' }, { stage: '受試者收案', date: '2025-02-10', by: '許研究協調師', note: '' }, { stage: '隨機分派與追蹤', date: '2025-10-01', by: '郭神經醫師', note: '' }, { stage: '結局與經濟分析', date: '2026-01-25', by: '黃統計師', note: '' }, { stage: 'HTA報告與結案', date: '2026-05-20', by: '吳研究中心主任', note: 'HTA 證據報告 HTA-2026-001 送健保署' }], review: { formal: { status: '通過', decidedAt: '2024-12-04' } } }
  ];

  const checklists = { formal: ['RCT 計畫書與統計分析計畫（SAP）', 'AI 產品 TFDA 許可證', '樣本數計算', '受試者同意書草案', '衛生經濟分析計畫', '利益衝突聲明'], irb: ['風險利益評估', '受試者同意書', '資料保護與去識別', '弱勢族群保護', 'GCP 符合性'] };

  const auditLogs = [
    { id: 1, timestamp: '2026-09-10 09:15:02', user: '許研究協調師', action: '受試者收案', target: 'IS-2026-002 肺結節早期偵測 RCT', details: '本週新增 96 名受試者完成知情同意並隨機分派', status: '成功' },
    { id: 2, timestamp: '2026-09-09 16:30:44', user: '黃統計師', action: '結局分析', target: 'IS-2025-003 心房顫動偵測 RCT', details: '完成主要結局 ITT 分析：RR 1.65（p=0.003）', status: '完成' },
    { id: 3, timestamp: '2026-09-09 10:22:10', user: '鄭衛生經濟分析師', action: '衛生經濟分析', target: 'IS-2025-003 心房顫動偵測 RCT', details: 'Markov 模型參數更新，ICER 初步估計 21,400 元/QALY', status: '進行中' },
    { id: 4, timestamp: '2026-09-06 14:05:31', user: '林急診醫師', action: '案件申請', target: 'IS-2026-006 敗血症預警 RCT', details: '提交 RCT 計畫書與 AI 產品資料', status: '成功' },
    { id: 5, timestamp: '2026-08-30 11:00:00', user: '吳研究中心主任', action: 'HTA 送件', target: 'IS-2025-001 中風灌注 AI RCT', details: '健保署 HTA 小組決議建議納入給付', status: '成功' },
    { id: 6, timestamp: '2026-08-28 09:40:12', user: '吳研究中心主任', action: '負責任AI同步審查', target: 'IS-2026-003 視網膜篩檢轉診 RCT', details: '同步送審負責任AI執行中心納管申請（INT-IS-IS-2026-003）', status: '成功' },
    { id: 7, timestamp: '2026-08-12 15:18:27', user: '吳研究中心主任', action: 'IRB 送審', target: 'IS-2026-004 顱內出血優先判讀 RCT', details: '送 IRB 審查（IRB-2026-0812）', status: '成功' },
    { id: 8, timestamp: '2026-07-01 08:30:00', user: '陳放射師', action: '階段推進', target: 'IS-2026-001 骨折檢測 RCT', details: '收案達標，進入追蹤期', status: '成功' },
    { id: 9, timestamp: '2026-06-30 17:45:09', user: '黃統計師', action: '期中分析', target: 'IS-2026-001 骨折檢測 RCT', details: 'DSMB 期中分析：未達提前停止條件', status: '完成' },
    { id: 10, timestamp: '2026-06-20 10:05:55', user: '系統管理員', action: '系統維護', target: 'EDC 電子資料擷取系統', details: 'EDC 版本升級與備份', status: '成功' }
  ];

  const auditReports = [{
    id: 'IRPT-2026-001', year: 2026, reportType: '半年度稽核', reportStatus: '已出具', reportId: 'IAUD-2026-H1-001', title: 'AI影響性研究中心作業稽核報告', version: 'v1.0', confidentiality: '機密 — 限稽核委員會及受稽單位', period: { start: '2026-01-01', end: '2026-06-30' }, periodLabel: '2026 年上半年度', issuedDate: '2026-07-25', auditedUnit: 'AI影響性研究中心', auditor: '內部稽核室 — 王稽核員', reviewer: '稽核委員會主席 — 林主委',
    basis: ['人體研究法及藥品優良臨床試驗作業準則（GCP）', '衛福部「醫療科技評估（HTA）」作業要點', '本院「AI 影響性研究作業辦法」v1.0', '本院「AI 模型治理作業辦法」v2.1（負責任AI同步審查）', 'ISO/IEC 42001 人工智慧管理系統'],
    scope: '本次稽核範圍涵蓋 2026 年上半年度進行中及完成之 AI 影響性研究案件，就 IRB/GCP 審查、負責任AI同步審查、受試者知情同意、隨機分派與資料完整性、統計分析獨立性及 HTA 報告品質等面向進行查核。',
    findings: [
      { id: 'F-01', category: '負責任AI同步審查', description: 'IS-2026-003 案 IRB 核准後 8 日始同步送審負責任AI執行中心，期間 AI 已於一基層院區安裝測試，未待納管核准。', riskLevel: 'high', recommendation: '負責任AI同步審查應與 IRB 審查並行啟動；納管核准前不得於臨床環境安裝 AI。', responsibleUnit: 'AI影響性研究中心 / 眼科', dueDate: '2026-09-30', status: '處理中' },
      { id: 'F-02', category: '知情同意', description: '抽核 IS-2026-002 案 60 份同意書，2 份簽署日期晚於隨機分派日期。', riskLevel: 'medium', recommendation: 'EDC 應設定同意書簽署日期為隨機分派之必要前置欄位。', responsibleUnit: '研究協調師', dueDate: '2026-08-31', status: '已結案' },
      { id: 'F-03', category: '資料完整性', description: 'IS-2026-001 案期中分析資料鎖定紀錄未留存雜湊值。', riskLevel: 'low', recommendation: '資料鎖定時產生並歸檔資料集雜湊值。', responsibleUnit: '醫學研究部', dueDate: '2026-09-30', status: '待處理' },
      { id: 'F-04', category: 'HTA 報告', description: 'IS-2025-001 案 HTA 報告衛生經濟敏感度分析未涵蓋 AI 授權費用變動情境。', riskLevel: 'low', recommendation: 'HTA 報告範本增列 AI 授權費用之單因子敏感度分析。', responsibleUnit: '醫務管理室', dueDate: '2026-10-31', status: '待處理' }
    ],
    conclusion: '整體而言，本中心已建立 RCT 申請、IRB/GCP 審查、負責任AI同步審查、收案追蹤與 HTA 報告之完整流程，統計分析由院內統計師獨立執行，HTA 報告品質獲健保署 HTA 小組採認。惟負責任AI同步審查之時序控管仍有改善空間，其中 1 項為高風險（納管核准前於臨床環境安裝 AI），建議優先處理。'
  }];


  // ---- 示範用：廠商「資誠軟體」的 AI 在每一環節各有一件試驗；廠商需處理者僅限被退回補件之案件 ----
  const VENDOR = '資誠軟體股份有限公司';
  const clone = (tplId, id, patch) => { const t = JSON.parse(JSON.stringify(studies.find((x) => x.id === tplId))); Object.assign(t.ai, patch.ai || {}, { vendor: VENDOR, contact: '陳專案經理' }); delete patch.ai; if (t.raiSync) t.raiSync.bridgeId = `INT-IS-${id}`; return Object.assign(t, { id }, patch); };
  studies.push(
    clone('IS-2026-006', 'IS-2026-101', { title: '住院敗血症風險預警 AI 對死亡率之影響：隨機對照試驗', short: '敗血症預警 RCT（PwC）', ai: { name: 'PwC SepsisGuard', version: 'v1.4' }, submittedAt: '2026-09-09', stageEnteredDate: '2026-09-09' }),
    clone('IS-2026-005', 'IS-2026-102', { title: '急診胸痛 AI 心電圖判讀對再灌流時間之影響：隨機對照試驗', short: '胸痛 ECG RCT（PwC）', ai: { name: 'PwC ArrhythmiaAI', version: 'v2.0' }, status: '退回補正', submittedAt: '2026-08-20', stageEnteredDate: '2026-08-29', review: { formal: { status: '退回補正', rejectReason: '樣本數計算說明缺少檢定力假設與預期效應量，請補附統計分析計畫（SAP）附錄。', items: [] } } }),
    clone('IS-2026-004', 'IS-2026-103', { title: '氣胸 AI 偵測於急診之隨機對照試驗', short: '氣胸偵測 RCT（PwC）', ai: { name: 'PwC-PTX', version: 'v1.5' }, submittedAt: '2026-07-25', stageEnteredDate: '2026-08-18' }),
    clone('IS-2026-003', 'IS-2026-104', { title: '眼底影像 AI 篩檢於基層轉診之隨機對照試驗', short: '眼底篩檢 RCT（PwC）', ai: { name: 'PwC RetinaCheck', version: 'v3.0' }, submittedAt: '2026-07-01', stageEnteredDate: '2026-09-02' }),
    clone('IS-2026-003', 'IS-2026-105', { title: '手術部位感染 AI 預測對術後照護之影響：隨機對照試驗', short: '術後感染預測 RCT（PwC）', ai: { name: 'PwC InfectionWatch', version: 'v1.1' }, stage: '核准立案', submittedAt: '2026-06-10', stageEnteredDate: '2026-09-05', raiSync: { bridgeId: 'INT-IS-IS-2026-105', syncedAt: '2026-08-15', syncedBy: '許審查人員', status: '已核准', reviewedBy: '王稽核員', reviewedAt: '2026-08-30', execModelId: 'AI-905' } }),
    clone('IS-2026-001', 'IS-2026-106', { title: '骨折偵測 AI 於急診之隨機對照試驗', short: '骨折偵測 RCT（PwC）', ai: { name: 'PwC FractureAssist', version: 'v2.1', license: 'TFDA 第二等級（衛部醫器製字第 0091xx 號）' }, submittedAt: '2025-12-20', stageEnteredDate: '2026-07-15' }),
    clone('IS-2025-003', 'IS-2026-107', { title: '心房顫動 AI 偵測對中風預防之影響：隨機對照試驗', short: '心房顫動偵測 RCT（PwC）', ai: { name: 'PwC AFib-Sense', version: 'v2.6' }, submittedAt: '2025-09-01', stageEnteredDate: '2026-08-20' }),
    clone('IS-2025-001', 'IS-2026-108', { title: '中風影像 AI 判讀對治療時效之影響：隨機對照試驗', short: '中風影像 RCT（PwC）', ai: { name: 'PwC StrokeView', version: 'v1.8' }, submittedAt: '2025-03-01', stageEnteredDate: '2026-06-30' })
  );
  // ---- 廠商資格與產品法規狀態（對應取證驗證中心驗證專案申請表）：種子案件帶入示範值 ----
  studies.forEach((x, i) => { const k = i % 3; const internal = /院內/.test(x.ai.vendor);
    x.vendorProfile = x.vendorProfile || { type: internal ? '醫療院所' : '國內公司行號', dealerStatus: internal ? '未取得國內醫療器材商資格，但有申請或已與醫療器材商取得合作意願共識' : '具備國內醫療器材商資格', qms: internal ? '未符合申請產品品項之品質管理系統(QMS)，但有申請或已與醫療器材商取得合作意願共識' : '已取得品質管理系統(QMS)認可登錄函' };
    Object.assign(x.ai, { mechanism: x.ai.mechanism || (k === 2 ? '演進式演算法' : '閉鎖式演算法'), technique: x.ai.technique || ['電腦輔助偵測（CADe）', '電腦輔助診斷（CADx）', '電腦輔助篩檢（CAT）'][k], classItem: x.ai.classItem || (x.area === '心血管' ? '第二等級　A.1340 心電圖分析軟體' : '第二等級　M.5300 醫學影像處理軟體') });
    x.regulatory = x.regulatory || { subsidy: k === 1 ? '健保署 AI 給付試辦計畫，2026-01 ~ 2027-12' : null, nih: k === 0 ? null : k === 1 ? `${x.endpoints.primary}之臨床效益作為新增效能宣稱` : null, multicenter: (x.enrollment?.sites || []).length > 1 ? '多中心（本院主責）' : '單一中心' };
  });
  window.IDATA = { users, ROLE_TITLES, GROUP_FEATURES, systemFeatures, userPermissions, stages, studies, checklists, auditLogs, auditReports, AREA_COLORS, months };
})();
