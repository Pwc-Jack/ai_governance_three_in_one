/* 負責任AI執行中心 — 風險評估（風險評估表 / 風險評估矩陣 / AI風險判斷） */
(function () {
  const D = window.DATA;
  const { esc, icon, badge, card, alertBox } = UI;
  App._riskForm = App._riskForm || {};

  const Q1 = [
    ['systemSecurity', '【系統安全、故障與限制】', '系統穩定性、資料安全、模型攻擊防護', ['完善的資安防護、系統穩定、有備援機制', '基本資安措施，偶有系統不穩定', '資安防護不足、系統不穩定、易受攻擊'], ['防範：Prompt Injection、對抗攻擊、資料外洩', '例：模型被惡意輸入攻擊 → 高風險', '例：完整資安防護系統 → 低風險']],
    ['humanAiInteraction', '【人機互動失衡】', 'AI自主決策程度與人為監督平衡', ['AI輔助，人類最終決策，有覆核機制', 'AI建議，人類通常採納但保留覆核權', 'AI全自動決策，無人為監督'], ['例：AI協助標註影像 → 低風險', '例：AI自動下達用藥劑量 → 高風險', '重點：人為監督與最終決策權']],
    ['privacyViolation', '【隱私與智慧財產權侵害】', '個資保護、資料使用合規性', ['完整個資保護、去識別化處理、合規使用', '基本個資保護，部分資料可能識別', '個資保護不足、可能洩露敏感資訊'], ['依據：個資法、資通安全管理法', '例：病歷資料未去識別化 → 高風險', '例：完整匿名化處理 → 低風險']],
    ['discriminationContent', '【歧視與違法生成內容】', '模型公平性、偏見檢測與內容過濾', ['經過公平性驗證、無偏見、有內容過濾', '基本公平性檢測，可能存在輕微偏見', '未檢測偏見、可能產生歧視性結果'], ['例：性別、年齡、種族偏見', '例：對特定族群診斷準確率偏低 → 高風險', '例：經過公平性驗證 → 低風險']],
    ['misinformation', '【錯誤訊息與詐騙】', '輸出準確性、誤導性資訊防範', ['高準確性、有驗證機制、輸出穩定', '準確性尚可，偶有錯誤輸出', '準確性不足、易產生錯誤或誤導資訊'], ['例：AI生成錯誤診斷報告 → 高風險', '例：輸出不一致、隨機性高 → 高風險', '例：經過充分驗證的模型 → 低風險']],
    ['maliciousAttack', '【惡意行為與攻擊】', '模型被惡意利用、攻擊防護', ['完善攻擊防護、存取控制、監控機制', '基本防護措施，部分攻擊可能成功', '防護不足、易被惡意利用或攻擊'], ['例：模型被用於非法目的', '例：對抗攻擊、模型竊取', '例：完整身份驗證與存取控制 → 低風險']],
    ['socialEconomicHarm', '【社會經濟危害】', '對社會、經濟、就業的影響', ['輔助性質、不影響就業、提升效率', '部分取代人力、需要適應調整', '大量取代人力、造成社會經濟衝擊'], ['例：AI完全取代放射師判讀 → 高風險', '例：AI輔助醫師提升效率 → 低風險', '考量：就業影響、社會接受度']]
  ];
  const Q2 = [
    ['patientHealthImpact', '【對病人健康影響】', 'AI錯誤對病人健康造成的潛在危害', ['無直接健康影響，僅影響便利性', '可能延誤治療或增加不適', '可能導致錯誤治療或危及生命'], ['例：病歷摘要錯誤 → 低風險', '例：癌症診斷誤判 → 高風險', '例：藥物劑量錯誤 → 高風險']],
    ['hospitalOperationImpact', '【對醫院營運影響】', '對醫院財務、聲譽、合規的影響', ['無重大營運影響', '成本增加、效率降低、聲譽影響', '重大財務損失、法律責任、合規風險'], ['例：掛號推薦錯誤 → 低風險', '例：保險申報錯誤 → 中風險', '例：重大醫療糾紛 → 高風險']],
    ['staffImpact', '【對醫護人員影響】', '對醫護人員工作、責任、專業判斷的影響', ['輔助工作，不影響專業判斷', '增加工作負擔或判讀壓力', '取代專業判斷、責任歸屬不清'], ['例：AI排班建議 → 低風險', '例：AI自動覆核醫囑 → 高風險', '重點：專業自主權與責任歸屬']]
  ];
  const Q3 = [
    ['preventiveMeasures', '【事前防護措施】', 'SBOM、安全設計審查、加密、存取控管', [['完善防護', '有SBOM、安全審查、加密、存取控管'], ['部分防護', '基本安全措施，部分項目待完善'], ['防護不足', '缺乏完整的事前防護機制']], ['SBOM：軟體物料清單', '安全設計審查、資料加密', '身份驗證、權限控管'], ['完善', '部分', '不足']],
    ['incidentResponse', '【事中應變機制】', '事件通報、應變小組、定期演練', [['完善機制', '有通報機制、應變小組、定期演練'], ['基本機制', '有通報管道，但應變能力有限'], ['機制不足', '缺乏完整的事件應變機制']], ['24小時通報機制', '專業應變小組', '定期應變演練'], ['完善', '基本', '不足']],
    ['postIncidentTracking', '【事後追蹤改善】', '事後驗證、外部審計、跡證保存', [['完善追蹤', '有事後驗證、外部審計、跡證保存'], ['基本追蹤', '有基本記錄，但缺乏系統性追蹤'], ['追蹤不足', '缺乏事後驗證和改善機制']], ['事後驗證與分析', '外部獨立審計', '完整跡證保存'], ['完善', '基本', '不足']],
    ['complianceDocumentation', '【法遵與文件追蹤】', '個資法/資通安全管理法合規、AI清冊管理', [['完整合規', '符合個資法、資安法，有完整AI清冊'], ['部分合規', '基本法規遵循，文件管理待完善'], ['合規不足', '未完整遵循相關法規要求']], ['個資法、資通安全管理法', 'AI應用清冊定期更新', '安全防護會議召開'], ['完整', '部分', '不足']]
  ];
  const LV = ['low', 'medium', 'high'];
  const lvlPill = (v, text) => v ? `<span class="px-2 py-1 rounded text-xs font-medium ${v === 'high' ? 'bg-red-100 text-red-800' : v === 'medium' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}">${text || (v === 'high' ? '高風險' : v === 'medium' ? '中風險' : '低風險')}</span>` : '';

  const overall = (f) => {
    const vals = Object.entries(f).filter(([k, v]) => k !== 'additionalNotes' && v).map(([, v]) => v); if (!vals.length) return null;
    const c = (l) => vals.filter((v) => v === l).length; const h = c('high'), m = c('medium'), l = c('low');
    if (h >= 4) return { level: '極高風險', color: 'red', description: '需要最嚴格的治理措施，建議暫停使用直到風險降低' };
    if (h >= 2) return { level: '高風險', color: 'red', description: '需要嚴格的驗證與持續監控，確保安全性' };
    if (h >= 1 || m >= 4) return { level: '中風險', color: 'yellow', description: '需要適度的治理措施和定期評估' };
    if (m >= 1 || l >= 5) return { level: '低風險', color: 'green', description: '風險相對較低，但仍需基本的監控措施' };
    return { level: '極低風險', color: 'green', description: '風險極低，可採用輕量級治理措施' };
  };
  const rank = { low: 1, medium: 2, high: 3 };
  const maxLevel = (arr) => { const v = arr.filter(Boolean); if (!v.length) return null; return v.sort((a, b) => rank[b] - rank[a])[0]; };
  const derive = (f, ra) => {
    const consequence = maxLevel(['systemSecurity', 'privacyViolation', 'discriminationContent', 'misinformation', 'maliciousAttack', 'socialEconomicHarm', 'patientHealthImpact', 'hospitalOperationImpact', 'staffImpact'].map((k) => f[k]));
    const influence = f.humanAiInteraction || null;
    const monitorability = (f.incidentResponse || f.postIncidentTracking) ? { monitorable: f.incidentResponse !== 'high' && f.postIncidentTracking !== 'high' } : null;
    const live = consequence && influence ? { consequence, influence } : null;
    const highlight = live || (ra ? { consequence: ra.riskMatrix.consequence, influence: ra.riskMatrix.influence } : null);
    return { live, highlight, label: live ? '目前評估' : '本模型', monitorability };
  };
  const colorCls = { red: 'bg-red-100 text-red-800', yellow: 'bg-yellow-100 text-yellow-800', green: 'bg-green-100 text-green-800' };

  App.riskSet = (id, key, val) => { App._riskForm[id] = App._riskForm[id] || {}; App._riskForm[id][key] = val; Router.render(); };
  App.riskTab = (t) => Router.go(`#/risk?modelId=${App._riskModel}&tab=${t}`);

  App.pages.risk = (r) => {
    const m = App.modelById(r.params.modelId); const ra = m ? D.riskAssessments[m.id] : null;
    if (!m || !ra) {
      const list = D.models.filter((x) => D.riskAssessments[x.id]);
      return `<div class="mb-8"><h1 class="text-2xl font-bold text-gray-900">模型風險評估</h1><p class="text-gray-600 mt-2">選擇要進行風險評估的模型</p></div>${App.modelPicker({ title: '選擇模型', subtitle: '點擊模型進行風險評估', models: list, grad: 'from-orange-100 to-orange-200', hash: '#/risk', footer: `其餘 ${D.models.length - list.length} 項模型之風險評估表單建置中，其風險分級結果可於稽核報告檢視。`, chip: (x) => `${badge(x.status)}<span class="text-gray-500">Owner: ${esc(x.owner)}</span>` })}`;
    }
    App._riskModel = m.id; const tab = r.params.tab || 'form'; const f = App._riskForm[m.id] || {}; const ov = overall(f); const dv = derive(f, ra);
    const TABS = [{ id: 'form', name: '風險評估表', icon: 'clipboard-list' }, { id: 'matrix', name: '風險評估矩陣', icon: 'target' }, { id: 'judgment', name: 'AI風險判斷', icon: 'brain' }];
    return `<div class="mb-8 flex items-center justify-between"><div><h1 class="text-2xl font-bold text-gray-900">模型風險評估</h1><p class="text-gray-600 mt-2">${esc(m.name)} - AI 模型風險評估與合規性分析</p></div><button class="text-sm text-primary-600 hover:underline" onclick="Router.go('#/risk')">← 選擇其他模型</button></div>
      <div class="mb-6">${alertBox({ type: ra.complianceAssessment.status === 'Compliant' ? 'success' : 'danger', title: `最新評估結果 - ${ra.complianceAssessment.status === 'Compliant' ? '合規' : '不合規'}`, body: `評估日期: ${ra.assessmentDate} | 評估者: ${esc(ra.assessedBy)} | 風險等級: ${D.riskLevelDefinition[ra.riskMatrix.riskLevel]?.label || ra.riskMatrix.riskLevel}` })}</div>
      ${UI.tabs(TABS, tab, 'App.riskTab')}
      ${tab === 'form' ? formTab(m, f, ov) : tab === 'matrix' ? matrixTab(m, ra, dv) : judgmentTab(m, ra, f, ov)}`;
  };

  function formTab(m, f, ov) {
    const radio = (name, val, label) => `<label class="flex items-start text-sm"><input type="radio" name="${name}" class="mt-1 mr-2" ${f[name] === val ? 'checked' : ''} onchange="App.riskSet(${m.id},'${name}','${val}')"><span>${label}</span></label>`;
    const row = (n, i, q, prefixes, resultText, rowspan) => { const [name, t, sub, opts, notes] = q; return `<tr><td class="px-4 py-4 text-sm text-gray-700 border-r border-gray-200 align-top">${n}.${i + 1}</td><td class="px-4 py-4 text-sm font-medium text-gray-900 border-r border-gray-200 align-top">${t}<br><span class="font-normal text-gray-600">${sub}</span></td><td class="px-4 py-4 text-sm text-gray-700 border-r border-gray-200"><div class="space-y-2">${opts.map((o, j) => radio(name, LV[j], Array.isArray(o) ? `<strong>${o[0]}：</strong>${o[1]}` : `<strong>${prefixes[j]}：</strong>${o}`)).join('')}</div></td><td class="px-4 py-4 text-sm text-gray-600 border-r border-gray-200 align-top">${notes.join('<br>')}</td><td class="px-4 py-4 text-center border-r border-gray-200 align-top">${lvlPill(f[name], resultText ? resultText[LV.indexOf(f[name])] : null)}</td>${i === 0 ? `<td class="px-4 py-4 text-center align-top" rowspan="${rowspan}">${ov ? `<span class="px-3 py-2 rounded-full text-sm font-medium ${colorCls[ov.color]}">${ov.level}</span>` : '<span class="text-xs text-gray-400">尚未作答</span>'}</td>` : ''}</tr>`; };
    const secRow = (cls, tc, t) => `<tr class="${cls}"><td colspan="6" class="px-4 py-2 text-sm font-bold ${tc} border-b border-gray-200">${t}</td></tr>`;
    const P = ['低風險', '中風險', '高風險'];
    return card({ title: 'AI 模型風險評估表', cls: 'mb-6', hover: false, body: `
      <div class="mb-4 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg"><h4 class="font-medium text-blue-900 mb-2">評估架構說明</h4><p class="text-sm text-blue-800">本評估表依據國家指引建立三層風險評估架構：<br><strong>一、AI 模型固有風險</strong>（七大風險類型）→<strong>二、AI 應用影響範圍</strong>（衝擊評估）→<strong>三、AI 風險管理能力</strong>（全生命週期管理）</p><p class="text-sm text-blue-800 mt-2">評估結果與「風險評估矩陣」分頁<strong>即時掛勾</strong>：「一、AI 模型固有風險」與「二、AI 應用影響範圍」各題中最嚴重的評級，反映<strong>決策後果（Decision Consequence）</strong>；1.2 人機互動的 AI 自主程度，對應<strong>模型話語權（Model Influence）</strong>；3.2 事中應變與 3.3 事後追蹤則構成<strong>可監控性（Monitorability）</strong>檢核——監控機制不足時，無論落點為何一律視為高風險。勾選題目後，矩陣落點將即時更新。</p></div>
      <div class="overflow-x-auto"><table class="min-w-full border border-gray-200"><thead class="bg-gray-50"><tr>${['項次|w-16', '評估項目|w-48', '風險評估選項|', '說明與範例|w-64', '評估結果|w-32', '風險等級|w-32'].map((h, i) => { const [t, w] = h.split('|'); return `<th class="px-4 py-3 text-left text-sm font-medium text-gray-700 ${i < 5 ? 'border-r' : ''} border-gray-200 ${w}">${t}</th>`; }).join('')}</tr></thead><tbody class="bg-white divide-y divide-gray-200">
        ${secRow('bg-red-50', 'text-red-900', '一、AI 模型固有風險 (依據國家指引七大風險類型)')}${Q1.map((q, i) => row(1, i, q, P, null, 7)).join('')}
        ${secRow('bg-green-50', 'text-green-900', '二、AI 應用影響範圍 (衝擊評估)')}${Q2.map((q, i) => row(2, i, q, P, null, 3)).join('')}
        ${secRow('bg-purple-50', 'text-purple-900', '三、AI 風險管理能力 (全生命週期管理措施)')}${Q3.map((q, i) => row(3, i, q, null, q[5], 4)).join('')}
      </tbody></table></div>
      <div class="mt-6"><label class="form-label">補充說明</label><textarea rows="3" class="form-input" placeholder="請填寫其他相關的風險評估說明..." onchange="App._riskForm[${m.id}]=App._riskForm[${m.id}]||{};App._riskForm[${m.id}].additionalNotes=this.value">${esc(f.additionalNotes || '')}</textarea></div>
      <div class="mt-6 flex gap-3"><button class="btn btn-primary flex-1" onclick="this.textContent='評估中...';this.disabled=true;setTimeout(()=>{UI.toast('風險評估已完成！合規性分析正在進行中...','success');App.log('風險評估','${esc(m.name)}','完成風險評估表填寫');App.riskTab('judgment')},1200)">完成風險評估</button><button class="btn btn-secondary" onclick="App.riskTab('matrix')">查看矩陣落點 →</button></div>` });
  }

  App.riskMatrix = ({ highlight, highlightLabel = '本模型', showGovernance = true, showAxisDescriptions = true, monitorability = null }) => {
    const def = D.riskMatrixDefinition; const cons = [...def.consequences].reverse();
    const cc = { green: 'bg-green-100 border-green-300 text-green-900', yellow: 'bg-yellow-100 border-yellow-300 text-yellow-900', red: 'bg-red-100 border-red-300 text-red-900' };
    const hit = highlight ? def.matrix[`${highlight.consequence}-${highlight.influence}`] : null;
    const escalated = monitorability && monitorability.monitorable === false && hit && hit.level !== 'high' && hit.level !== 'very-high';
    const lbl = (lv, list) => list.find((x) => x.level === lv)?.label;
    return `<div class="print-avoid-break"><div class="overflow-x-auto"><div class="grid gap-1.5 items-stretch min-w-[560px] pt-3 pr-2" style="grid-template-columns:auto auto repeat(3,minmax(0,1fr))">
      <div class="flex items-center justify-center pr-1" style="grid-row:span 3"><span class="text-xs font-medium text-gray-500 whitespace-nowrap" style="writing-mode:vertical-rl">決策後果 Decision Consequence</span></div>
      ${cons.map((c, ci) => `${ci > 0 ? '<div></div>' : ''}<div class="flex flex-col justify-center pr-2 text-right w-28"><span class="text-sm font-semibold text-gray-800">${c.label}</span>${showAxisDescriptions ? `<span class="text-xs text-gray-500">${c.description}</span>` : ''}</div>${def.influences.map((inf) => { const cell = def.matrix[`${c.level}-${inf.level}`]; const isHit = highlight && highlight.consequence === c.level && highlight.influence === inf.level; return `<div class="relative rounded-lg border p-3 text-center min-h-[72px] flex flex-col justify-center ${cc[cell.color]} ${isHit ? 'ring-2 ring-blue-600 ring-offset-2 shadow-md' : ''}"><div class="text-sm font-bold">${cell.risk}</div>${showGovernance ? `<div class="text-xs mt-0.5 opacity-80">${cell.governance}</div>` : ''}${isHit ? `<span class="absolute -top-2.5 -right-2 bg-blue-600 text-white text-xs px-2 py-0.5 rounded-full flex items-center shadow whitespace-nowrap">${icon('pin', 11, 'mr-1')}${highlightLabel}</span>` : ''}</div>`; }).join('')}`).join('')}
      <div style="grid-column:span 2"></div>${def.influences.map((inf) => `<div class="text-center pt-1"><span class="text-sm font-semibold text-gray-800">${inf.label}</span>${showAxisDescriptions ? `<div class="text-xs text-gray-500">${inf.description}</div>` : ''}</div>`).join('')}
      <div style="grid-column:span 2"></div><div class="text-center pt-1" style="grid-column:span 3"><span class="text-xs font-medium text-gray-500">模型話語權 Model Influence →</span></div>
    </div></div>
    ${hit ? `<div class="mt-4 flex flex-wrap items-center justify-between gap-2 p-3 bg-blue-50 rounded-lg border border-blue-200 text-sm"><span class="text-blue-900">落點：決策後果 <strong>${lbl(highlight.consequence, def.consequences)}</strong> × 模型話語權 <strong>${lbl(highlight.influence, def.influences)}</strong></span><span class="font-medium text-blue-900">${escalated ? `→ 高風險（${hit.risk}因不可監控上調），建議治理強度：<strong>嚴格治理</strong>` : `→ ${hit.risk}，建議治理強度：<strong>${hit.governance}</strong>`}</span></div>` : ''}
    ${monitorability ? (monitorability.monitorable ? `<div class="mt-2 flex items-center p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-800">${icon('circle-check', 18, 'mr-2 text-green-600')}可監控性檢核：模型具備事中監控與事後追蹤機制，維持矩陣落點之風險等級。</div>` : `<div class="mt-2 flex items-center p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">${icon('warning', 18, 'mr-2 text-red-600')}可監控性檢核：模型缺乏有效的監控／追蹤機制，無論矩陣落點為何，一律視為<strong>高風險</strong>並採<strong>嚴格治理</strong>。</div>`) : ''}
    <p class="mt-3 text-xs text-gray-500">※ 可監控性（Monitorability）原則：模型上線後，其輸出若無法被持續監控與稽核，無論矩陣落點為何，一律視為高風險（嚴格治理）。</p></div>`;
  };

  function matrixTab(m, ra, dv) {
    const def = D.riskMatrixDefinition; const cc = { red: 'bg-red-100 text-red-800', yellow: 'bg-yellow-100 text-yellow-800', green: 'bg-green-100 text-green-800' };
    const axis = (ic, title, list, key, foot, reasoning) => `<div class="p-4 border border-gray-200 rounded-lg"><h4 class="font-medium text-gray-900 mb-3 flex items-center">${icon(ic, 18, 'mr-2 text-gray-500')}${title}</h4><div class="space-y-2 text-sm">${list.map((i) => `<div class="flex items-center"><span class="px-2 py-0.5 rounded text-xs font-medium mr-2 w-8 text-center flex-shrink-0 ${cc[i.color]}">${i.label}</span><span class="text-gray-700">${i.description}</span>${dv.highlight?.[key] === i.level ? `<span class="ml-2 px-2 py-0.5 rounded-full bg-blue-600 text-white text-xs flex-shrink-0">${dv.label}</span>` : ''}</div>`).join('')}</div><p class="mt-3 text-xs text-gray-500">${foot}</p>${!dv.live && ra ? `<p class="mt-2 text-sm text-gray-600 italic border-l-2 border-gray-300 pl-2">${esc(reasoning)}</p>` : ''}</div>`;
    return card({ title: '風險分級評估框架（Risk-Based Credibility Assessment）', subtitle: '參考美國 FDA 藥品與生物製品 AI 使用指引', cls: 'mb-6', hover: false, body: `
      <button class="mb-4 inline-flex items-center text-sm font-medium text-blue-700 hover:text-blue-900" onclick="const p=document.getElementById('methodology');p.hidden=!p.hidden;this.querySelector('span').textContent=p.hidden?'▼ 展開':'▲ 收合'">${icon('info', 16, 'mr-1.5')}評估方法說明：風險 = 模型話語權 × 決策後果，再以可監控性調整<span class="ml-2 text-xs text-blue-500">▼ 展開</span></button>
      <div id="methodology" hidden class="mb-4 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg"><h4 class="font-medium text-blue-900 mb-2">風險 = 模型話語權 × 決策後果，再以可監控性調整</h4><p class="text-sm text-blue-800 mb-2">本平台參考美國 FDA 2025 年 1 月草案指引提出的「風險分級可信度評估框架（Risk-Based Credibility Assessment）」核心概念，並依醫院場景調整。AI 模型的風險先由兩個獨立維度決定，再以可監控性檢核調整：</p><ul class="text-sm text-blue-800 list-disc pl-5 space-y-1 mb-2"><li><strong>模型話語權（Model Influence）</strong>：AI 輸出在最終決策中的自主程度——從僅供醫師參考、AI 建議需人工覆核，到 AI 全自動決策。</li><li><strong>決策後果（Decision Consequence）</strong>：若 AI 判斷錯誤，可能造成的影響嚴重性——從效率損失，到危及病人生命安全。</li><li><strong>可監控性（Monitorability）</strong>：模型上線後，其輸出能否被持續監控、稽核與追蹤——<strong>無法被有效監控的模型，無論落點為何，一律視為高風險</strong>。</li></ul><p class="text-sm text-blue-800">兩軸交叉後落在下方 3×3 風險矩陣，據以決定<strong>適度治理（Right-sized Governance）</strong>的強度：低風險應用採輕量管理、高風險應用施以最嚴格的驗證與持續監控，避免對所有 AI 專案採取一刀切的治理成本。三個維度皆與風險評估表掛勾——勾選作答後，矩陣落點與可監控性檢核將即時更新。</p></div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">${axis('brain', '模型話語權（Model Influence）', def.influences, 'influence', '對應風險評估表 1.2「人機互動失衡」之作答', ra.assessmentForm.influence.reasoning)}${axis('risk', '決策後果（Decision Consequence）', def.consequences, 'consequence', '取風險評估表「一、固有風險」與「二、影響範圍」各題中最嚴重的評級', ra.assessmentForm.consequence.reasoning)}</div>
      ${App.riskMatrix({ highlight: dv.highlight, highlightLabel: dv.label, monitorability: dv.monitorability })}
      <p class="mt-4 text-xs text-gray-500">參考來源：U.S. FDA Draft Guidance（2025 年 1 月）《Considerations for the Use of Artificial Intelligence to Support Regulatory Decision-Making for Drug and Biological Products》。本平台援引其風險分級概念作為醫院內部 AI 治理方法論，非表示取得 FDA 認證或背書。</p>` });
  }

  function judgmentTab(m, ra, f, ov) {
    const ca = ra.complianceAssessment; const ok = ca.status === 'Compliant';
    const L = (v) => (v === 'high' ? '高風險' : v === 'medium' ? '中風險' : v === 'low' ? '低風險' : '');
    const M = (v, arr) => (v ? arr[LV.indexOf(v)] : '');
    const lines = (items) => items.filter(([, v]) => v).map(([k, v]) => `<div>${k}：${v}</div>`).join('') || '<div class="text-gray-400">尚未作答</div>';
    const rec = { '極高風險': [['立即停用', '暫停模型使用直到風險降低至可接受範圍'], ['全面審查', '進行完整的安全性和合規性重新評估'], ['外部稽核', '委託第三方專業機構進行獨立評估'], ['重新訓練', '根據發現的問題重新設計和訓練模型']], '高風險': [['嚴格監控', '建立24小時監控機制和即時警報系統'], ['人為覆核', '所有AI決策必須經過專業人員覆核'], ['定期審查', '每月進行風險評估和效能檢查'], ['應變準備', '建立完整的事件應變和通報機制']], '中風險': [['定期監控', '建立定期的效能監控和風險檢查'], ['適度覆核', '重要決策需要人為覆核確認'], ['持續改善', '根據使用經驗持續優化模型'], ['文件管理', '維護完整的使用記錄和評估文件']] };
    const recList = ov ? (rec[ov.level] || [['基本監控', '維持基本的效能監控和使用記錄'], ['定期評估', '每季進行一次風險評估更新'], ['使用者培訓', '確保使用者了解模型限制和適用範圍'], ['持續維護', '保持模型的更新和維護']]) : null;
    return `${ov ? card({ title: '最終 AI 風險評估結果', subtitle: '依風險評估表作答即時計算', cls: 'mb-6', hover: false, body: `<div class="space-y-6"><div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg"><span class="font-medium text-gray-900">綜合風險等級：</span><span class="px-4 py-2 rounded-full text-lg font-bold ${colorCls[ov.color]}">${ov.level}</span></div><div class="p-4 border-l-4 border-blue-500 bg-blue-50"><p class="text-sm text-blue-800"><strong>風險評估說明：</strong>${ov.description}</p></div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4"><div class="p-4 border rounded-lg bg-red-50 border-red-200"><h4 class="font-medium text-red-900 mb-2">AI 模型固有風險</h4><div class="space-y-1 text-sm">${lines([['系統安全', L(f.systemSecurity)], ['人機互動', L(f.humanAiInteraction)], ['隱私保護', L(f.privacyViolation)], ['偏見內容', L(f.discriminationContent)], ['錯誤訊息', L(f.misinformation)], ['惡意攻擊', L(f.maliciousAttack)], ['社會經濟', L(f.socialEconomicHarm)]])}</div></div><div class="p-4 border rounded-lg bg-green-50 border-green-200"><h4 class="font-medium text-green-900 mb-2">應用影響範圍</h4><div class="space-y-1 text-sm">${lines([['病人健康', L(f.patientHealthImpact)], ['醫院營運', L(f.hospitalOperationImpact)], ['醫護人員', L(f.staffImpact)]])}</div></div><div class="p-4 border rounded-lg bg-purple-50 border-purple-200"><h4 class="font-medium text-purple-900 mb-2">風險管理能力</h4><div class="space-y-1 text-sm">${lines([['事前防護', M(f.preventiveMeasures, ['完善', '部分', '不足'])], ['事中應變', M(f.incidentResponse, ['完善', '基本', '不足'])], ['事後追蹤', M(f.postIncidentTracking, ['完善', '基本', '不足'])], ['法規合規', M(f.complianceDocumentation, ['完整', '部分', '不足'])]])}</div></div></div>
      <div class="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200"><h4 class="font-medium text-blue-900 mb-3">基於國家指引的治理建議</h4><div class="space-y-2 text-sm text-blue-800">${recList.map(([a, b]) => `<div>• <strong>${a}</strong>：${b}</div>`).join('')}</div></div></div>` }) : `<div class="mb-6">${alertBox({ type: 'info', title: '尚未填寫風險評估表', body: '請先於「風險評估表」分頁作答，系統將即時計算綜合風險等級並產生治理建議。以下顯示本模型既有的合規性判斷紀錄。' })}</div>`}
      ${card({ title: 'AI 合規性判斷 (LLM 分析)', cls: 'mb-6', hover: false, body: `<div class="space-y-6"><div class="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200"><div class="flex items-center"><span class="font-medium text-gray-900 mr-3">合規狀態：</span>${badge(ok ? '通過' : '未通過', ok ? '合規' : '不合規')}</div><div class="text-sm text-gray-600 bg-white px-3 py-1 rounded-full">信心度: ${(ca.confidence * 100).toFixed(0)}%</div></div>
        <div class="bg-gray-50 p-6 rounded-lg border-l-4 border-blue-500"><h4 class="font-medium text-gray-900 mb-3 flex items-center">${icon('brain', 18, 'text-blue-600 mr-2')}AI 智能分析說明</h4><div class="text-gray-700 text-sm leading-relaxed"><p>${esc(ca.reasoning)}</p></div><div class="mt-4 p-4 bg-white rounded-lg border border-blue-100"><h5 class="font-medium text-blue-900 mb-2">基於《國家關鍵基礎設施AI指引》分析</h5><div class="text-sm text-blue-800 space-y-1">${[['系統安全性', '符合資安防護要求，具備完整的存取控制機制', '需加強資安防護措施'], ['人為監督', '建立適當的人工覆核機制，確保專業人員最終決策權', '需強化人為監督機制'], ['透明度要求', '提供充分的模型說明和使用限制資訊', '需提升模型透明度和可解釋性'], ['風險管理', '具備完整的風險識別和管控措施', '需建立更完善的風險管理機制'], ['持續監控', '建立定期效能監控和評估機制', '需加強持續監控和評估']].map(([k, a, b]) => `<div>• <strong>${k}</strong>：${ok ? a : b}</div>`).join('')}</div></div></div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6"><div class="bg-orange-50 p-4 rounded-lg border border-orange-200"><h4 class="font-medium text-orange-900 mb-3 flex items-center">${icon('warning', 18, 'text-orange-600 mr-2')}識別風險</h4><ul class="space-y-3">${[...ca.risks, '需要持續監控不同X光設備的相容性', '建議加強兒童骨折檢測的特別驗證', '需要建立跨醫院環境的泛化性驗證'].filter((x, i, a) => a.indexOf(x) === i).map((x) => `<li class="flex items-start">${icon('warning', 18, 'text-orange-500 mr-2 mt-0.5')}<span class="text-sm text-orange-800">${esc(x)}</span></li>`).join('')}</ul></div><div class="bg-green-50 p-4 rounded-lg border border-green-200"><h4 class="font-medium text-green-900 mb-3 flex items-center">${icon('check', 18, 'text-green-600 mr-2')}改進建議</h4><ul class="space-y-3">${[...ca.recommendations, '定期更新訓練資料，確保模型與時俱進', '建立跨醫院驗證機制，提升泛化能力', '加強醫師培訓，提升AI輔助診斷效果', '建立SBOM軟體物料清單，強化安全管理'].map((x) => `<li class="flex items-start">${icon('check', 18, 'text-green-500 mr-2 mt-0.5')}<span class="text-sm text-green-800">${esc(x)}</span></li>`).join('')}</ul></div></div>
        <div class="bg-gradient-to-r from-gray-50 to-blue-50 p-4 rounded-lg border border-gray-200"><h4 class="font-medium text-gray-900 mb-3 flex items-center">${icon('chart', 18, 'text-blue-600 mr-2')}合規性評分詳細分解</h4><div class="grid grid-cols-2 md:grid-cols-4 gap-4">${[['85%', 'text-blue-600', '整體合規度'], ['92%', 'text-green-600', '技術規範'], ['78%', 'text-yellow-600', '風險管控'], ['88%', 'text-purple-600', '治理措施']].map(([v, c, l]) => `<div class="text-center p-3 bg-white rounded-lg"><div class="text-2xl font-bold ${c}">${v}</div><div class="text-xs text-gray-600 mt-1">${l}</div></div>`).join('')}</div></div>
        <div class="bg-blue-50 p-4 rounded-lg border border-blue-200"><h4 class="font-medium text-blue-900 mb-2 flex items-center">${icon('microscope', 18, 'text-blue-600 mr-2')}AI 分析方法說明</h4><div class="text-sm text-blue-800 space-y-1"><div>• <strong>多維度評估</strong>：基於國家指引的七大風險類型進行綜合分析</div><div>• <strong>智能推理</strong>：運用大型語言模型進行邏輯推理和風險識別</div><div>• <strong>標準對照</strong>：對照《國家關鍵基礎設施AI指引》進行合規性檢查</div><div>• <strong>持續學習</strong>：基於最新法規和最佳實務持續更新分析模型</div></div></div></div>` })}
      ${card({ title: '治理建議', hover: false, body: `<div class="space-y-4"><div class="flex items-center justify-between"><span class="font-medium text-gray-900">建議治理等級：</span><span class="px-4 py-2 rounded-full text-sm font-medium ${colorCls[ra.riskMatrix.riskColor]}">${ra.governanceRecommendation.level}</span></div><div><h4 class="font-medium text-gray-900 mb-3">具體要求</h4><ul class="space-y-2">${ra.governanceRecommendation.requirements.map((x) => `<li class="flex items-start">${icon('clipboard-list', 18, 'text-blue-500 mr-2 mt-1')}<span class="text-sm text-gray-700">${esc(x)}</span></li>`).join('')}</ul></div></div>` })}`;
  }
})();
