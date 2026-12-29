/* ============================================
   LEAP Business Solutions – Compliance & Payroll Calculators
   Indicative estimates only. Not legal/financial advice.
   ============================================ */

/* ESIC contributions are rounded up to the next whole rupee. The toFixed guard stops
   floating-point noise (e.g. 135.00000000000003) from adding a rupee. */
function ceilRupee(x) {
  return Math.ceil(Number(x.toFixed(4)));
}

function fmtINR(n) {
  if (isNaN(n)) return '₹0';
  return '₹' + Math.round(n).toLocaleString('en-IN');
}

/* Fires a GA4 event when someone actually runs a calculator, so engagement per
   tool is visible in GA4 (not just pageviews). No-ops until the GA4 base
   snippet is installed, so this is safe to ship ahead of that. */
function trackCalcClick(toolName) {
  if (typeof gtag === 'function') {
    gtag('event', 'calculate_click', { tool_name: toolName });
  }
}

/* Every calculator's result panel starts (and returns, on Reset) to this
   placeholder. Results only ever get written by the Calculate button itself,
   never by typing, toggling, resetting or page load, so every rendered
   result corresponds to exactly one tracked calculate_click event. */
const CALC_PLACEHOLDER = '<p style="font-size:14px;color:var(--text-secondary);margin:0">Fill in the details and click Calculate to see your result.</p>';

/* ---------- 1. CTC <-> Take-Home ---------- */
let ctcDirection = 'ctc'; // 'ctc' = CTC -> Take-Home, 'th' = Take-Home -> CTC

const CTC_STATES = {
  MH: { name: 'Maharashtra', pt: maharashtraPTState, lwfEE: 25 / 6, lwfER: 75 / 6, lwfFreq: 'half-yearly (Jun & Dec)', febNote: 'Maharashtra charges ₹300 in February (vs ₹200 other months) to reach the ₹2,500 annual cap.' },
  KA: { name: 'Karnataka', pt: (g) => (g < 25000 ? 0 : 200), lwfEE: 50 / 12, lwfER: 100 / 12, lwfFreq: 'annual', febNote: 'Karnataka charges ₹300 in February (vs ₹200 other months) to reach the ₹2,500 annual cap.' },
  GJ: { name: 'Gujarat', pt: (g) => (g <= 12000 ? 0 : 200), lwfEE: 6 / 6, lwfER: 12 / 6, lwfFreq: 'half-yearly (Jun & Dec)', febNote: null },
  WB: { name: 'West Bengal', pt: ptWestBengal, lwfEE: 3 / 6, lwfER: 30 / 6, lwfFreq: 'half-yearly (Jun & Dec)', febNote: null },
  TN: { name: 'Tamil Nadu', pt: ptTamilNaduMonthly, lwfEE: 20 / 12, lwfER: 40 / 12, lwfFreq: 'annual', febNote: null, halfYearly: true },
  TS: { name: 'Telangana', pt: ptTelanganaAP, lwfEE: 2 / 12, lwfER: 5 / 12, lwfFreq: 'annual', febNote: null },
  AP: { name: 'Andhra Pradesh', pt: ptTelanganaAP, lwfEE: 30 / 12, lwfER: 70 / 12, lwfFreq: 'annual', febNote: null },
  MP: { name: 'Madhya Pradesh', pt: (g) => (g <= 18750 ? 0 : 208), lwfEE: 10 / 6, lwfER: 50 / 6, lwfFreq: 'half-yearly (Jun & Dec)', febNote: 'Madhya Pradesh charges ₹212 in February (vs ₹208 other months) to reach the ₹2,500 annual cap.' },
};

function maharashtraPTState(gross, female) {
  if (female) return gross <= 25000 ? 0 : 200;
  if (gross <= 7500) return 0;
  if (gross <= 10000) return 175;
  return 200;
}
function ptWestBengal(gross) {
  /* Notification No. 1607-F.T., effective 1 October 2026 */
  if (gross <= 20000) return 0;
  if (gross <= 30000) return 100;
  if (gross <= 50000) return 140;
  if (gross <= 100000) return 170;
  return 208;
}
function ptTamilNaduMonthly(gross) {
  const hy = gross * 6;
  let half;
  if (hy <= 21000) half = 0;
  else if (hy <= 30000) half = 180;
  else if (hy <= 45000) half = 425;
  else if (hy <= 60000) half = 930;
  else if (hy <= 75000) half = 1025;
  else half = 1250;
  return half / 6;
}
function ptTelanganaAP(gross) {
  if (gross <= 15000) return 0;
  if (gross <= 20000) return 150;
  return 200;
}

function setCtcDirection(dir) {
  ctcDirection = dir;
  document.getElementById('ctc-dir-ctc').classList.toggle('active', dir === 'ctc');
  document.getElementById('ctc-dir-th').classList.toggle('active', dir === 'th');
  document.getElementById('ctc-amount-label').textContent = dir === 'ctc' ? 'Monthly CTC (₹)' : 'Monthly Take-Home (₹)';
}

function resetCtc() {
  setCtcDirection('ctc');
  document.getElementById('ctc-amount').value = 50000;
  document.getElementById('ctc-state').value = 'MH';
  document.getElementById('ctc-gender').value = 'Male';
  document.getElementById('ctc-basicmode').value = 'manual';
  document.getElementById('ctc-basicpct').value = 50;
  document.getElementById('ctc-hrapct').value = 50;
  document.getElementById('ctc-comm').value = 0;
  document.getElementById('ctc-conv').value = 0;
  document.getElementById('ctc-class').value = '';
  document.getElementById('ctc-minwage').value = '';
  document.getElementById('ctc-minwage-hint').textContent = '';
  document.getElementById('ctc-summary').innerHTML = '';
  document.getElementById('th-result').innerHTML = CALC_PLACEHOLDER;
  ctcBasicModeChange();
}

/* "Basic + DA calculation method" toggle. Manual keeps both % fields editable
   (the calculator's original behaviour). The other two modes compute Basic
   automatically and always target 50% HRA, so both % fields are disabled in
   those modes to make clear they are not being used. */
function ctcBasicModeChange() {
  const mode = document.getElementById('ctc-basicmode').value;
  const pctField = document.getElementById('ctc-basicpct');
  const pctWrap = document.getElementById('ctc-basicpct-wrap');
  const hraField = document.getElementById('ctc-hrapct');
  const hraWrap = document.getElementById('ctc-hrapct-wrap');
  const note = document.getElementById('ctc-basicmode-note');
  if (!pctField) return;
  pctField.disabled = mode !== 'manual';
  if (pctWrap) pctWrap.style.opacity = mode !== 'manual' ? '0.5' : '1';
  if (hraField) hraField.disabled = mode !== 'manual';
  if (hraWrap) hraWrap.style.opacity = mode !== 'manual' ? '0.5' : '1';
  const notes = {
    manual: '',
    esicfree: 'Basic + DA is set to 50% of Gross, with a floor of ₹21,500 so it stays above the ₹21,000 ESIC threshold and ESIC does not apply.',
    minwage: 'Basic + DA is set to 50% of Gross, or to the Minimum Wage entered below if that is higher, whichever keeps it compliant. Enter the Minimum Wage below for this to work; without it, this mode falls back to 50% of Gross unchecked.'
  };
  if (note) note.textContent = notes[mode] || '';
}

/* Looks up the Minimum Wage for the chosen State + Class of Employment in
   LEAP's Minimum Wages Hub (js/minwage-data.js). Auto-fills the field when a
   rate exists there; otherwise leaves it for manual entry and says so. The
   field stays editable either way, so a looked-up figure can be overridden. */
function ctcLookupMinWage() {
  const hint = document.getElementById('ctc-minwage-hint');
  const cls = document.getElementById('ctc-class').value;
  if (!hint) return;
  if (!cls) { hint.textContent = ''; return; }

  const st = CTC_STATES[document.getElementById('ctc-state').value];
  if (typeof MIN_WAGE_DATA === 'undefined' || typeof minWageRate !== 'function') {
    hint.textContent = 'Enter the Minimum Wage for this category manually.';
    return;
  }
  const entry = MIN_WAGE_DATA[st.name];
  if (entry && entry.hasZones) {
    hint.innerHTML = st.name + '’s Minimum Wage differs by zone/area — check the <a href="/knowledge/minimum-wages/" target="_blank" style="color:var(--primary);font-weight:600">Minimum Wages Hub</a> for the right figure and enter it manually.';
    return;
  }
  const rate = minWageRate(st.name, cls);
  if (rate != null) {
    document.getElementById('ctc-minwage').value = rate;
    hint.innerHTML = 'Auto-filled from LEAP’s Minimum Wages Hub' + (entry.updated ? ', updated ' + entry.updated : '') + '. <a href="/knowledge/minimum-wages/" target="_blank" style="color:var(--primary);font-weight:600">View source →</a>';
  } else {
    hint.textContent = 'We haven’t added ' + st.name + '’s Minimum Wage rates yet — enter the figure manually.';
  }
}

/* Deep link from the Minimum Wages Hub: /calculators/ctc/?mw_state=...&mw_class=...&mw_rate=...
   pre-fills the state (if it's one of the 8 this calculator supports), the
   class and the rate, and points the visitor at Calculate. It does not run
   the calculation itself: results only ever appear from the Calculate button
   (see CALC_PLACEHOLDER), so every result shown still corresponds to exactly
   one tracked calculate_click event. */
function ctcApplyMinWageLink() {
  const amountField = document.getElementById('ctc-amount');
  if (!amountField) return;
  const params = new URLSearchParams(window.location.search);
  const mwState = params.get('mw_state');
  const mwClass = params.get('mw_class');
  const mwRate = params.get('mw_rate');
  /* Comes from the address bar, so escape it before it goes into the page as HTML. */
  const mwZone = (params.get('mw_zone') || '').slice(0, 60).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  if (!mwState && !mwClass && !mwRate) return;

  let stateSupported = true;
  if (mwState) {
    const code = Object.keys(CTC_STATES).find((k) => CTC_STATES[k].name === mwState);
    if (code) document.getElementById('ctc-state').value = code;
    else stateSupported = false;
  }
  if (mwClass) document.getElementById('ctc-class').value = mwClass;
  if (mwRate) {
    document.getElementById('ctc-minwage').value = mwRate;
    if (stateSupported) document.getElementById('ctc-minwage-hint').innerHTML = 'Filled in from LEAP’s Minimum Wages Hub' + (mwZone ? ' for ' + mwZone : '') + '. <a href="/knowledge/minimum-wages/" target="_blank" style="color:var(--primary);font-weight:600">View source →</a>';
  } else if (mwState && stateSupported && mwClass) ctcLookupMinWage();

  if (mwState && !stateSupported) {
    document.getElementById('ctc-minwage-hint').textContent = mwState + ' is not yet one of the states this calculator supports for Professional Tax / LWF' + (mwRate ? ' — the Minimum Wage below has still been filled in.' : ', so the Minimum Wage could not be filled in automatically. Enter it manually.');
  }

  const btn = document.querySelector('#ctc-takehome .btn-primary');
  if (btn) { btn.focus({ preventScroll: true }); btn.scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}

/* PF wage ceiling: Rs 25,000/month from 17 September 2026 (Gazette S.O. 5109(E)),
   up from Rs 15,000 (Notification GSR 609(E), 2014). Employer rate of 13% = 12%
   (EPS + EPF) + 0.5% EDLI + 0.5% admin charges, same structure as the EPF calculator. */
const CTC_PF_CEILING = 25000;

/* ESIC wage threshold is ₹21,000 (already used below as esicApplicable).
   "ESIC-Free Basic" mode floors Basic + DA at ₹21,500, a ₹500 margin above
   that threshold, so it stays clear of it. */
const CTC_ESIC_FREE_FLOOR = 21500;

/* Basic + DA for the chosen mode. "minwage" mode uses whatever Minimum Wage
   figure is already in the calculator's own Minimum Wage field (looked up
   from LEAP's Minimum Wages Hub, or entered manually) rather than a number
   baked into this formula, so it never goes stale and never hardcodes a
   state's statutory rate here. */
function ctcBasicForMode(gross, mode, basicPct, minWage) {
  if (mode === 'esicfree') return Math.min(gross, Math.max(CTC_ESIC_FREE_FLOOR, gross * 0.5));
  if (mode === 'minwage') {
    const half = gross * 0.5;
    if (minWage > 0 && half < minWage) return Math.min(minWage, gross);
    return half;
  }
  return gross * (basicPct / 100);
}

function ctcForward(gross, p) {
  const basicDA = ctcBasicForMode(gross, p.basicMode, p.basicPct, p.minWage);
  /* ESIC-Free and Minimum-Wage modes always target 50% of Basic for HRA,
     matching the internal CTC template, regardless of what's left in the
     (disabled) manual HRA % field. Manual mode uses the field as entered. */
  const hraPct = p.basicMode === 'manual' ? p.hraPct : 50;
  const hraTarget = basicDA * (hraPct / 100);
  const room = Math.max(gross - basicDA - p.comm - p.conv, 0);
  const hra = Math.min(hraTarget, room);   /* same effect as the template's floor/ceiling formula, verified against it; never lets Special Allowance go negative */
  const special = Math.max(gross - basicDA - hra - p.comm - p.conv, 0);
  const grossTotal = basicDA + hra + p.comm + p.conv + special; // = gross

  const pfWage = grossTotal - hra;
  const pfEmp = pfWage > CTC_PF_CEILING ? CTC_PF_CEILING * 0.12 : pfWage * 0.12;
  const esicApplicable = basicDA <= 21000;
  const esicEmp = esicApplicable ? ceilRupee(basicDA * 0.0075) : 0;
  const st = CTC_STATES[p.state];
  const pt = st.pt(gross, p.female);
  const lwfEmp = st.lwfEE;
  const netSalary = grossTotal - pfEmp - esicEmp - pt - lwfEmp;

  const pfEmployer = pfWage > CTC_PF_CEILING ? CTC_PF_CEILING * 0.13 : pfWage * 0.13;
  const esicEmployer = esicApplicable ? ceilRupee(basicDA * 0.0325) : 0;
  const lwfEmployer = st.lwfER;
  const bonus = basicDA * 0.0833;
  const gratuity = basicDA * 0.0481;
  const employerCostTotal = pfEmployer + esicEmployer + lwfEmployer + bonus + gratuity;

  const ctc = grossTotal + employerCostTotal;
  const minWageOk = !(p.minWage > 0) || basicDA >= p.minWage;
  return { basicDA, hra, comm: p.comm, conv: p.conv, special, grossTotal, pfEmp, esicApplicable, esicEmp, pt, lwfEmp, netSalary, pfWage, pfEmployer, esicEmployer, lwfEmployer, bonus, gratuity, employerCostTotal, ctc, minWageOk };
}

function ctcSolveGross(targetVal, getter, p) {
  let lo = 0, hi = Math.max(targetVal * 3, 200000);
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    const val = getter(ctcForward(mid, p));
    if (val < targetVal) lo = mid; else hi = mid;
  }
  return (lo + hi) / 2;
}

function calcTakeHome() {
  if (!document.getElementById('ctc-amount')) return;
  const amount = parseFloat(document.getElementById('ctc-amount').value) || 0;
  const stateCode = document.getElementById('ctc-state').value;
  const gender = document.getElementById('ctc-gender').value;
  const female = gender === 'Female';
  const basicMode = document.getElementById('ctc-basicmode') ? document.getElementById('ctc-basicmode').value : 'manual';
  const basicPct = parseFloat(document.getElementById('ctc-basicpct').value) || 50;
  const hraPct = parseFloat(document.getElementById('ctc-hrapct').value) || 0;
  const comm = parseFloat(document.getElementById('ctc-comm').value) || 0;
  const conv = parseFloat(document.getElementById('ctc-conv').value) || 0;
  const minWage = parseFloat(document.getElementById('ctc-minwage').value) || 0;
  const classLabels = { unskilled: 'Unskilled', semiskilled: 'Semi-Skilled', skilled: 'Skilled', highlyskilled: 'Highly Skilled' };
  const classLabel = classLabels[document.getElementById('ctc-class').value] || '';

  const p = { basicMode, basicPct, hraPct, comm, conv, state: stateCode, female, minWage };
  const st = CTC_STATES[stateCode];

  let gross;
  if (ctcDirection === 'ctc') {
    gross = ctcSolveGross(amount, (r) => r.ctc, p);
  } else {
    gross = ctcSolveGross(amount, (r) => r.netSalary, p);
  }
  const r = ctcForward(gross, p);

  document.getElementById('ctc-summary').innerHTML = ctcDirection === 'ctc'
    ? `Monthly CTC of ${fmtINR(amount)} → estimated take-home of <strong>${fmtINR(r.netSalary)}</strong>/month`
    : `Target take-home of ${fmtINR(amount)} → estimated CTC of <strong>${fmtINR(r.ctc)}</strong>/month`;

  document.getElementById('th-result').innerHTML = `
    <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--secondary);margin-bottom:4px">Part A — Earnings</div>
    <div class="calc-row"><span>Basic + DA (${basicMode === 'esicfree' ? 'ESIC-Free mode' : basicMode === 'minwage' ? 'Minimum-Wage mode' : basicPct + '% of gross'})${minWage > 0 ? (r.minWageOk ? ' <span style="color:#1a7d3c;font-weight:700">✓ Compliant</span>' : ' <span style="color:#c0392b;font-weight:700">⚠ NC — below Minimum Wage</span>') : ''}</span><strong>${fmtINR(r.basicDA)}</strong></div>
    ${minWage > 0 && !r.minWageOk ? `<div class="calc-alert" style="margin:4px 0 12px"><span class="calc-alert-icon">⚠️</span><div><h5>Basic + DA is below the Minimum Wage you entered</h5><p>Basic + DA of ${fmtINR(r.basicDA)} is less than the Minimum Wage floor of ${fmtINR(minWage)}${classLabel ? ' for the ' + classLabel + ' category' : ' you specified'} in ${st.name}. Raise the Basic + DA % (or the gross/CTC) so Basic + DA is at least ${fmtINR(minWage)}, or confirm the correct notified Minimum Wage for this employee's zone and skill category.</p></div></div>` : ''}
    <div class="calc-row"><span>HRA (${basicMode === 'manual' ? hraPct + '% of Basic + DA' : 'targets 50% of Basic + DA, capped by what\'s left of gross'})</span><strong>${fmtINR(r.hra)}</strong></div>
    <div class="calc-row"><span>Communication Allowance</span><strong>${fmtINR(r.comm)}</strong></div>
    <div class="calc-row"><span>Conveyance / Fuel Allowance</span><strong>${fmtINR(r.conv)}</strong></div>
    <div class="calc-row"><span>Special Allowance (balancing)</span><strong>${fmtINR(r.special)}</strong></div>
    <div class="calc-row calc-total"><span>Gross Salary</span><strong>${fmtINR(r.grossTotal)}</strong></div>

    <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--secondary);margin:16px 0 4px">Part B — Employee Deductions</div>
    <div class="calc-row"><span>PF — Employee (12%${r.pfWage > CTC_PF_CEILING ? ', capped ' + fmtINR(CTC_PF_CEILING * 0.12) : ''})</span><strong>- ${fmtINR(r.pfEmp)}</strong></div>
    <div class="calc-row"><span>ESIC — Employee ${r.esicApplicable ? '(0.75%)' : '(n/a, Basic+DA above ₹21,000)'}</span><strong>- ${fmtINR(r.esicEmp)}</strong></div>
    <div class="calc-row"><span>Professional Tax (${st.name})</span><strong>- ${fmtINR(r.pt)}</strong></div>
    <div class="calc-row"><span>LWF — Employee (monthly provision)</span><strong>- ${fmtINR(r.lwfEmp)}</strong></div>
    <div class="calc-row calc-total"><span>Net Take-Home Salary</span><strong>${fmtINR(r.netSalary)}</strong></div>

    <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--secondary);margin:16px 0 4px">Part C — Employer Cost (Over &amp; Above Gross)</div>
    <div class="calc-row"><span>PF — Employer (13%${r.pfWage > CTC_PF_CEILING ? ', capped ' + fmtINR(CTC_PF_CEILING * 0.13) : ''})</span><strong>${fmtINR(r.pfEmployer)}</strong></div>
    <div class="calc-row"><span>ESIC — Employer ${r.esicApplicable ? '(3.25%)' : '(n/a, Basic+DA above ₹21,000)'}</span><strong>${fmtINR(r.esicEmployer)}</strong></div>
    <div class="calc-row"><span>LWF — Employer (monthly provision)</span><strong>${fmtINR(r.lwfEmployer)}</strong></div>
    <div class="calc-row"><span>Statutory Bonus (8.33%)</span><strong>${fmtINR(r.bonus)}</strong></div>
    <div class="calc-row"><span>Gratuity provision (4.81%)</span><strong>${fmtINR(r.gratuity)}</strong></div>
    <div class="calc-row calc-total"><span>Employer Cost (Part C Total)</span><strong>${fmtINR(r.employerCostTotal)}</strong></div>

    <div class="calc-row calc-total" style="margin-top:16px;padding-top:16px;border-top:2px solid var(--primary);font-size:17px"><span>💼 Total CTC (Monthly)</span><strong>${fmtINR(r.ctc)}</strong></div>
    <div class="calc-row"><span>Total CTC (Annual)</span><strong>${fmtINR(r.ctc * 12)}</strong></div>

    <div style="margin-top:16px;padding-top:16px;border-top:1px dashed var(--border);font-size:13px;color:var(--text-secondary);line-height:1.7">
      <strong style="color:var(--text-primary)">Notes:</strong><br>
      • ${minWage > 0 ? `Basic + DA is checked against the Minimum Wage of ${fmtINR(minWage)} you entered. Minimum Wages vary by state, zone and skill category and are revised roughly every six months with the VDA, so confirm you used the current notified figure for this employee.` : `Basic + DA must also meet the applicable Minimum Wages floor for the employee's state, zone and skill category. Enter that figure in "Minimum Wage" above to have it checked automatically — this calculator does not look it up for you.`}<br>
      • PF wages = Gross − HRA (i.e. Basic+DA + all allowances except HRA), capped at the statutory wage ceiling of ${fmtINR(CTC_PF_CEILING)}/month, effective 17 September 2026 (Gazette S.O. 5109(E)); it was ₹15,000/month before that date.<br>
      • ESIC applies only where Basic+DA is ₹21,000/month or less; both employee and employer contributions stop above that. Each ESIC contribution is rounded up to the next whole rupee.<br>
      ${st.febNote ? `• ${st.febNote}<br>` : ''}
      ${st.halfYearly ? `• ${st.name} levies Professional Tax half-yearly (April &amp; October); the figure shown is a monthly-equivalent average — the actual deduction happens as one lump sum twice a year.<br>` : ''}
      • LWF for ${st.name} is a ${st.lwfFreq} contribution, shown here as an averaged monthly provision; applicable only to employees below managerial/supervisory level, subject to each state's own threshold.<br>
      • Gratuity is a books provision — actually payable only after 5 years' continuous service (1 year for fixed-term employees under the new Labour Codes).<br>
      • Income-tax (TDS) is not modelled here — consult a tax professional for a personalised computation.<br>
      • These are indicative estimates for general awareness — <a href="/contact" style="color:var(--primary);font-weight:600">contact LEAP</a> to get your exact CTC structure finalised.
    </div>
  ` + ctcScenarioCompareHtml(gross, p);
}

/* Side-by-side comparison of the two automatic Basic + DA structuring modes,
   at the same gross salary, so the cost and take-home trade-off is visible
   regardless of which mode is selected above. */
function ctcScenarioCompareHtml(gross, p) {
  const a = ctcForward(gross, Object.assign({}, p, { basicMode: 'minwage' }));
  const b = ctcForward(gross, Object.assign({}, p, { basicMode: 'esicfree' }));
  const row = (label, av, bv, bold) => {
    const diff = bv - av;
    const style = bold ? ' style="font-weight:700;border-top:1px solid var(--border)"' : '';
    const cellStyle = bold ? ' style="padding-top:8px"' : '';
    return `<tr${style}><td${cellStyle}>${label}</td><td${cellStyle}>${fmtINR(av)}</td><td${cellStyle}>${fmtINR(bv)}</td><td${cellStyle}>${diff === 0 ? 'No change' : signedINR(diff)}</td></tr>`;
  };
  function signedINR(n) { return (n > 0 ? '+' : n < 0 ? '-' : '') + fmtINR(Math.abs(n)); }

  const ctcDiff = b.ctc - a.ctc;
  const takeHomeDiff = b.netSalary - a.netSalary;
  const verdict = ctcDiff === 0
    ? 'Same CTC either way.'
    : (ctcDiff < 0
      ? `ESIC-Free works out cheaper for the company by ${fmtINR(Math.abs(ctcDiff))}/month.`
      : `ESIC-Free costs the company ${fmtINR(ctcDiff)}/month more.`)
    + ` Employee take-home is ${takeHomeDiff >= 0 ? '+' : '-'}${fmtINR(Math.abs(takeHomeDiff))}/month with ESIC-Free.`;

  const minWageNote = p.minWage > 0 ? '' : '<p style="font-size:12.5px;color:var(--text-secondary);margin:4px 0 10px">Minimum-Wage column is shown without a Minimum Wage figure entered above, so it is just 50% of gross here, enter the Minimum Wage to check it properly.</p>';

  return `
    <div style="margin-top:28px;padding-top:20px;border-top:1px solid var(--border)">
      <div style="font-size:12px;font-weight:700;letter-spacing:0.06em;text-transform:uppercase;color:var(--secondary);margin-bottom:6px">ESIC-Free vs Minimum-Wage structuring, same Gross Salary</div>
      ${minWageNote}
      <div style="overflow-x:auto">
      <table style="width:100%;border-collapse:collapse;font-size:13px">
        <thead><tr style="text-align:left;border-bottom:2px solid var(--border)"><th style="padding:6px 8px 6px 0">Item</th><th style="padding:6px 8px">Minimum-Wage Basic</th><th style="padding:6px 8px">ESIC-Free Basic</th><th style="padding:6px 8px">Difference</th></tr></thead>
        <tbody>
          ${row('Basic + DA', a.basicDA, b.basicDA)}
          ${row('HRA', a.hra, b.hra)}
          ${row('Special Allowance', a.special, b.special)}
          ${row('PF (Employee)', a.pfEmp, b.pfEmp)}
          ${row('ESIC (Employee)', a.esicEmp, b.esicEmp)}
          ${row('Net Salary (take-home)', a.netSalary, b.netSalary)}
          ${row('PF (Employer)', a.pfEmployer, b.pfEmployer)}
          ${row('ESIC (Employer)', a.esicEmployer, b.esicEmployer)}
          ${row('Bonus + Gratuity + LWF (Employer)', a.bonus + a.gratuity + a.lwfEmployer, b.bonus + b.gratuity + b.lwfEmployer)}
          ${row('Employer Cost', a.employerCostTotal, b.employerCostTotal)}
          ${row('CTC', a.ctc, b.ctc, true)}
        </tbody>
      </table>
      </div>
      <p style="font-size:13px;color:var(--text-secondary);margin-top:10px">${verdict}</p>
    </div>
  `;
}

/* ---------- 2. EPF Split ---------- */
/* International workers have no wage ceiling, so the restrict option does not
   apply and is disabled to prevent EPS exceeding the employer's 12%. This runs
   on the checkbox's own onchange (not gated behind Calculate) since it is a
   form-validity constraint, not a result. */
function epfPaintIW() {
  const iwBox = document.getElementById('epf-iw');
  const restrictBox = document.getElementById('epf-restrict');
  if (!iwBox || !restrictBox) return;
  restrictBox.disabled = iwBox.checked;
}

/* The period picker sets the ceiling; hand-editing the ceiling flips the picker to Custom. */
const EPF_CEILINGS = { 'new': 25000, 'old': 15000 };
function epfOnPeriod() {
  const p = document.getElementById('epf-period').value;
  if (EPF_CEILINGS[p]) document.getElementById('epf-ceiling').value = EPF_CEILINGS[p];
}
function epfOnCeilingEdit() {
  const c = parseFloat(document.getElementById('epf-ceiling').value) || 0;
  const sel = document.getElementById('epf-period');
  sel.value = c === EPF_CEILINGS['new'] ? 'new' : c === EPF_CEILINGS['old'] ? 'old' : 'custom';
}

function calcEpfSplit() {
  if (!document.getElementById('epf-wages')) return;
  const wages   = parseFloat(document.getElementById('epf-wages').value) || 0;
  const ceiling = parseFloat(document.getElementById('epf-ceiling').value) || 0;
  const iw      = document.getElementById('epf-iw').checked;
  const restrictBox = document.getElementById('epf-restrict');

  epfPaintIW();
  const restrict = iw ? false : restrictBox.checked;

  const el = document.getElementById('epf-result');
  if (wages <= 0) {
    el.innerHTML = '<p style="font-size:14px;color:var(--text-secondary);margin:0">Enter PF wages above to see the contribution split.</p>';
    return;
  }

  const cappedWage = ceiling > 0 ? Math.min(wages, ceiling) : wages;
  const base       = restrict ? cappedWage : wages;   // base for BOTH employee and employer 12%
  const epsBase    = iw ? wages : cappedWage;

  const employee    = Math.round(base * 0.12);
  const employer12  = Math.round(base * 0.12);
  const eps         = Math.round(epsBase * 0.0833);
  const employerEPF = Math.max(employer12 - eps, 0);
  const edli        = Math.round(cappedWage * 0.005);
  /* Plain 0.5% of EPF wages. The ₹500 monthly minimum is an establishment-level
     floor on total EPF wages, taken as already met, so it is not applied here. */
  const admin = Math.round(base * 0.005);

  const employerTotal = employerEPF + eps + edli + admin;
  const outflow       = employee + employerTotal;
  const credited      = employee + employerEPF + eps;   // A/c 1 + A/c 10, in the employee's name

  el.innerHTML = `
    <div class="epf-sumgrid">
      <div class="epf-sumcard"><span>Employee share</span><strong>${fmtINR(employee)}</strong></div>
      <div class="epf-sumcard"><span>Employer share (total)</span><strong>${fmtINR(employerTotal)}</strong></div>
      <div class="epf-sumcard wide"><span>Total monthly outflow</span><strong>${fmtINR(outflow)}</strong></div>
    </div>

    <div class="epf-group-head">Employee account A/c 1</div>
    <div class="epf-line"><span>EPF 12% on ${restrict ? 'ceiling wage' : 'PF wages'} (${fmtINR(base)})</span><strong>${fmtINR(employee)}</strong></div>

    <div class="epf-group-head">Employer breakdown</div>
    <div class="epf-line"><span>A/c 1: EPF (3.67% balance)</span><strong>${fmtINR(employerEPF)}</strong></div>
    <div class="epf-line"><span>A/c 10: EPS (8.33% of ${fmtINR(epsBase)})</span><strong>${fmtINR(eps)}</strong></div>
    <div class="epf-line"><span>A/c 21: EDLI (0.5%, capped at ${fmtINR(cappedWage)})</span><strong>${fmtINR(edli)}</strong></div>
    <div class="epf-line"><span>A/c 2: EPF admin (0.5%)</span><strong>${fmtINR(admin)}</strong></div>

    <div class="epf-group-head">Credited in the employee&rsquo;s name</div>
    <div class="epf-line"><span>A/c 1 EPF (employee ${fmtINR(employee)} + employer ${fmtINR(employerEPF)})</span><strong>${fmtINR(employee + employerEPF)}</strong></div>
    <div class="epf-line"><span>A/c 10 EPS / Pension</span><strong>${fmtINR(eps)}</strong></div>
    <div class="epf-line credit"><span>Total credited to the employee</span><strong>${fmtINR(credited)}</strong></div>

    <p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin-top:12px">
      EDLI (A/c 21) and admin charges (A/c 2) are employer overheads paid to EPFO. They are <strong>not</strong> credited to the employee&rsquo;s PF account.
    </p>
    <p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin-top:6px">Admin charges are shown as a straight 0.5% of this employee&rsquo;s EPF wages. The ₹500 monthly minimum (₹75 for non-functional establishments) applies to the establishment&rsquo;s total EPF wages rather than per employee, and is taken as already met.</p>
    ${iw ? '<p style="font-family:\'Inter\',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin-top:6px"><strong>International worker:</strong> EPS is computed on full PF wages with no ceiling, so the employer share is also computed on full wages.</p>' : ''}

    <div class="epf-src">
      <h5>Source provisions</h5>
      <p>
        Contribution rates (employee 12%; employer 8.33% EPS and 3.67% EPF; EDLI 0.5%; admin 0.5%): Q7 and Q13 of the EPFO FAQ on the wage ceiling revision, circulated by EPFO Regional Office Mumbai (Bandra) vide Note No. MH/BAN/Co-Ord/2026-27/182 dated 30.09.2026 (<a href="/govt-faqs/">read the FAQ</a>).<br>
        Framework: Chapter III, Code on Social Security, 2020, with the Employees&rsquo; Provident Funds Scheme, 2026, the Employees&rsquo; Pension Scheme, 2026 and the EDLI Scheme, 2026.<br>
        ${epfCeilingSource(ceiling)}
      </p>
    </div>
  `;
}

function epfCeilingSource(ceiling) {
  if (ceiling === 25000) return 'Wage ceiling \u20b925,000: Gazette S.O. 5109(E) dated 17.09.2026 (Chapter III, Code on Social Security, 2020), superseding S.O. 2702(E) dated 29.05.2026.';
  if (ceiling === 15000) return 'Wage ceiling \u20b915,000: Notification GSR 609(E) dated 22.08.2014, the ceiling before 17.09.2026.';
  return 'Wage ceiling: the custom amount you entered. The notified ceiling is \u20b925,000 from 17.09.2026 (Gazette S.O. 5109(E)) and was \u20b915,000 before.';
}

function resetEpfSplit() {
  document.getElementById('epf-wages').value   = 25000;
  document.getElementById('epf-ceiling').value = 25000;
  document.getElementById('epf-period').value  = 'new';
  document.getElementById('epf-restrict').checked = true;
  document.getElementById('epf-iw').checked       = false;
  epfPaintIW();
  document.getElementById('epf-result').innerHTML = CALC_PLACEHOLDER;
}

/* ---------- 3. ESIC wage base under the Code on Wages 50% rule ---------- */
/* Mirrors the LEAP ESIC wage-code template:
     TR     = total remuneration (every component)
     E50    = exclusions that count toward the 50% test
     ENOT   = exclusions kept out of the 50% test
     cap    = 50% of TR
     excess = max(0, E50 - cap)                       -> added back to wages
     wages  = TR - ENOT - min(E50, cap)               == included + excess       */

const ESIC_CATS = {
  inc:  'Included in Wages',
  e50:  'Excluded (counts toward 50%)',
  enot: 'Excluded (NOT in 50% test)'
};

const ESIC_DEFAULT_ROWS = [
  ['Basic Pay',                     0, 'inc'],
  ['Dearness Allowance (DA)',       0, 'inc'],
  ['Retaining Allowance (RA)',      0, 'inc'],
  ['House Rent Allowance (HRA)',    0, 'e50'],
  ['Conveyance Allowance',          0, 'e50'],
  ['Special / Other Allowance',     0, 'e50'],
  ['Overtime',                      0, 'e50'],
  ['Bonus / Incentive',             0, 'e50'],
  ['Commission',                    0, 'e50'],
  ['Employer PF / Pension',         0, 'e50'],
  ['Gratuity',                      0, 'enot'],
  ['Retrenchment Compensation',     0, 'enot']
];

function esicRowHtml(name, amount, cat) {
  const opts = Object.keys(ESIC_CATS)
    .map(k => `<option value="${k}"${k === cat ? ' selected' : ''}>${ESIC_CATS[k]}</option>`).join('');
  return `<tr>
    <td><input type="text" value="${name.replace(/"/g,'&quot;')}" /></td>
    <td><input type="number" class="esic-amt" value="${amount}" min="0" /></td>
    <td><select class="esic-cat cat-${cat}" onchange="this.className='esic-cat cat-'+this.value">${opts}</select></td>
    <td><button type="button" class="row-del" title="Remove" onclick="this.closest('tr').remove()">×</button></td>
  </tr>`;
}

function addEsicRow(name, amount, cat) {
  document.getElementById('esic-rows').insertAdjacentHTML('beforeend', esicRowHtml(name, amount, cat));
}

function buildEsicRows() {
  const body = document.getElementById('esic-rows');
  if (!body) return;
  body.innerHTML = ESIC_DEFAULT_ROWS.map(r => esicRowHtml(r[0], r[1], r[2])).join('');
}

function onEsicPwd() {
  document.getElementById('esic-ceiling').value =
    document.getElementById('esic-pwd').checked ? 25000 : 21000;
}

function resetEsic() {
  buildEsicRows();
  document.getElementById('esic-ceiling').value = 21000;
  document.getElementById('esic-ee').value = 0.75;
  document.getElementById('esic-er').value = 3.25;
  document.getElementById('esic-pwd').checked = false;
  document.getElementById('esic-result').innerHTML = CALC_PLACEHOLDER;
}

function calcEsicSplit() {
  const tbody = document.getElementById('esic-rows');
  if (!tbody) return;

  let TR = 0, E50 = 0, ENOT = 0, INC = 0, basic = 0;
  const rows = [...tbody.querySelectorAll('tr')];
  rows.forEach((tr, i) => {
    const amt = parseFloat(tr.querySelector('.esic-amt').value) || 0;
    const cat = tr.querySelector('.esic-cat').value;
    TR += amt;
    if (cat === 'e50') E50 += amt;
    else if (cat === 'enot') ENOT += amt;
    else { INC += amt; if (i === 0) basic = amt; }
  });

  const ceiling = parseFloat(document.getElementById('esic-ceiling').value) || 0;
  const eeRate  = (parseFloat(document.getElementById('esic-ee').value) || 0) / 100;
  const erRate  = (parseFloat(document.getElementById('esic-er').value) || 0) / 100;

  const cap    = 0.5 * TR;
  const excess = Math.max(0, E50 - cap);
  const wages  = TR - ENOT - Math.min(E50, cap);
  const adjBasic = basic + excess;

  const el = document.getElementById('esic-result');
  if (TR <= 0) {
    el.innerHTML = '<p style="font-size:14px;color:var(--text-secondary);margin:0">Enter at least one component amount to see the wage base.</p>';
    return;
  }

  const eligible = wages <= ceiling;
  const ee = eligible ? ceilRupee(wages * eeRate) : 0;
  const er = eligible ? ceilRupee(wages * erRate) : 0;
  const e50Pct = TR > 0 ? (E50 / TR) * 100 : 0;
  const breached = excess > 0;

  el.innerHTML = `
    <div class="epf-sumgrid">
      <div class="epf-sumcard"><span>ESIC wage base</span><strong>${fmtINR(wages)}</strong></div>
      <div class="epf-sumcard"><span>ESIC applicable?</span><strong style="color:${eligible ? '#1a7d3c' : '#c0392b'}">${eligible ? 'Yes' : 'No'}</strong></div>
      <div class="epf-sumcard wide"><span>Total monthly ESIC contribution</span><strong>${fmtINR(ee + er)}</strong></div>
    </div>

    <div class="epf-group-head">The 50% test</div>
    <div class="epf-line"><span>Total remuneration (TR)</span><strong>${fmtINR(TR)}</strong></div>
    <div class="epf-line"><span>Exclusions counting toward the 50% test</span><strong>${fmtINR(E50)} <span style="font-weight:400;color:var(--text-secondary)">(${e50Pct.toFixed(1)}%)</span></strong></div>
    <div class="epf-line"><span>50% of TR (the cap)</span><strong>${fmtINR(cap)}</strong></div>
    <div class="epf-line"><span>Excess to add back to wages</span><strong style="color:${breached ? '#c0392b' : 'inherit'}">${fmtINR(excess)}</strong></div>

    <div class="epf-group-head">Wage base build-up</div>
    <div class="epf-line"><span>Components included in wages</span><strong>${fmtINR(INC)}</strong></div>
    <div class="epf-line"><span>Add back: excess over the 50% cap</span><strong>${fmtINR(excess)}</strong></div>
    <div class="epf-line"><span>Excluded, kept out of the 50% test</span><strong>${fmtINR(ENOT)}</strong></div>
    <div class="epf-line credit"><span>Wages for ESIC</span><strong>${fmtINR(wages)}</strong></div>
    <div class="epf-line"><span>Adjusted Basic for ESIC (Basic + excess)</span><strong>${fmtINR(adjBasic)}</strong></div>

    <div class="epf-group-head">Contribution</div>
    ${eligible ? `
      <div class="epf-line"><span>Employee (${(eeRate*100).toFixed(2)}% of ${fmtINR(wages)})</span><strong>${fmtINR(ee)}</strong></div>
      <div class="epf-line"><span>Employer (${(erRate*100).toFixed(2)}% of ${fmtINR(wages)})</span><strong>${fmtINR(er)}</strong></div>
      <div class="epf-line credit"><span>Total monthly ESIC</span><strong>${fmtINR(ee + er)}</strong></div>
      <p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin:8px 0 0">Each contribution is rounded up to the next whole rupee.</p>`
    : `<p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin:8px 0 0">
         The ESIC wage base of ${fmtINR(wages)} exceeds the ${fmtINR(ceiling)} ceiling, so ESIC is not applicable for this employee. If the employee was already covered, contributions continue until the end of the running contribution period.
       </p>`}

    ${breached ? `
      <div class="epf-src" style="border-left:3px solid #c0392b">
        <h5>50% cap breached</h5>
        <p>Exclusions are ${e50Pct.toFixed(1)}% of total remuneration, above the 50% limit. ${fmtINR(excess)} has been added back into the wage base, which raises PF, gratuity and bonus liability as well, not just ESIC. Restructuring Basic upward would remove this add-back.</p>
      </div>`
    : `
      <div class="epf-src" style="border-left:3px solid #1a7d3c">
        <h5>Structure meets the 50% floor</h5>
        <p>Exclusions are ${e50Pct.toFixed(1)}% of total remuneration, within the 50% limit, so nothing is added back to wages.</p>
      </div>`}

    <div class="epf-src">
      <h5>Source provisions</h5>
      <p>
        Definition of wages and the 50% proviso: Section 2(y), Code on Wages, 2019, adopted by Section 2(88), Code on Social Security, 2020.<br>
        ESIC contribution rates 0.75% employee / 3.25% employer, and wage ceiling ₹21,000 per month (₹25,000 for persons with disability): as prescribed earlier under Rules 50 and 51 of the ESI (Central) Rules, 1950 (rates w.e.f. 01.07.2019). Confirm against ESIC&rsquo;s current notification under the Code on Social Security, 2020.
      </p>
    </div>
  `;
}

/* ---------- 4. Professional Tax (PAN-India) ---------- */
/* Slab data comes from js/pt-data.js, shared with the Knowledge Hub reference table. */

function ptSlabMatch(slabs, income) {
  for (const row of slabs) {
    const upto = row[0];
    if (upto === null || income <= upto) return { amt: row[1], feb: row[2] || null };
  }
  return { amt: 0, feb: null };
}

/* Returns the PT amount in the state's own basis unit, plus how many
   times a year that amount is levied. */
function ptCompute(stateName, monthlyWage, female) {
  const st = PT_DATA[stateName];
  if (!st || !st.applicable) return null;
  const k = st.calc;

  const periodsPerYear = k.basis === 'monthly' ? 12 : (k.basis === 'halfyearly' ? 2 : 1);
  const income = k.basis === 'monthly' ? monthlyWage
               : k.basis === 'halfyearly' ? monthlyWage * 6
               : monthlyWage * 12;

  const slabs = k.gender ? (female ? k.slabsFemale : k.slabsMale) : k.slabs;
  const hit = ptSlabMatch(slabs, income);
  const perPeriod = hit.amt;

  let annual = perPeriod * periodsPerYear;
  let febAmount = null;

  /* Only the slabs that would otherwise fall short carry a higher February
     figure, used to reach (without exceeding) the ₹2,500 annual cap. */
  if (hit.feb && k.basis === 'monthly' && perPeriod > 0) {
    febAmount = hit.feb;
    annual = perPeriod * 11 + hit.feb;
  }

  return {
    basis: k.basis, periodsPerYear, income, perPeriod, febAmount,
    annual, monthlyEquivalent: annual / 12, act: k.act, genderBased: !!k.gender
  };
}

function onPtStateChange() {
  if (!document.getElementById('pt-state')) return;
  const stateName = document.getElementById('pt-state').value;
  const st = PT_DATA[stateName];
  const femaleRow = document.getElementById('pt-female-row');
  femaleRow.style.display = (st && st.applicable && st.calc.gender) ? 'flex' : 'none';
}

function calcPT() {
  if (!document.getElementById('pt-state')) return;
  const stateName = document.getElementById('pt-state').value;
  const wage   = parseFloat(document.getElementById('pt-gross').value) || 0;
  const female = document.getElementById('pt-female').checked;
  const el = document.getElementById('pt-result');
  const st = PT_DATA[stateName];

  if (!st) { el.innerHTML = ''; return; }

  if (!st.applicable) {
    el.innerHTML = `
      <div class="epf-sumgrid">
        <div class="epf-sumcard wide"><span>Monthly liability</span><strong>Not applicable</strong></div>
      </div>
      <div class="epf-src" style="margin-top:12px">
        <h5>Professional Tax is not levied in ${stateName}</h5>
        <p>${st.note ? st.note : 'No PT registration, deduction, remittance or return obligations apply to establishments in this state.'}</p>
      </div>`;
    return;
  }

  if (wage <= 0) {
    el.innerHTML = '<p style="font-size:14px;color:var(--text-secondary);margin:0">Enter a gross monthly wage to see the liability.</p>';
    return;
  }

  const r = ptCompute(stateName, wage, female);
  const basisLabel = r.basis === 'monthly' ? 'month' : (r.basis === 'halfyearly' ? 'half-year' : 'year');
  const monthlyDisplay = r.basis === 'monthly' ? r.perPeriod : r.monthlyEquivalent;

  let periodRow = '';
  if (r.basis !== 'monthly') {
    periodRow = `<div class="epf-line"><span>${r.basis === 'halfyearly' ? 'Half-yearly' : 'Annual'} income assessed</span><strong>${fmtINR(r.income)}</strong></div>
                 <div class="epf-line"><span>PT per ${basisLabel} (as notified)</span><strong>${fmtINR(r.perPeriod)}</strong></div>`;
  }

  el.innerHTML = `
    <div class="epf-sumgrid">
      <div class="epf-sumcard"><span>${r.basis === 'monthly' ? 'Monthly liability' : 'Monthly equivalent'}</span><strong>${fmtINR(monthlyDisplay)}</strong></div>
      <div class="epf-sumcard"><span>Annual</span><strong>${fmtINR(r.annual)}</strong></div>
    </div>

    <div class="epf-src" style="margin-top:4px">
      <h5>Article 276 ceiling</h5>
      <p>Annual professional tax cannot exceed ₹2,500 per person under Article 276(2) of the Constitution.</p>
    </div>

    <div class="epf-group-head">How this is computed</div>
    <div class="epf-line"><span>State</span><strong>${stateName}</strong></div>
    <div class="epf-line"><span>Gross monthly wage</span><strong>${fmtINR(wage)}</strong></div>
    ${r.genderBased ? `<div class="epf-line"><span>Slab applied</span><strong>${female ? 'Female' : 'Male'}</strong></div>` : ''}
    ${periodRow}
    ${r.febAmount ? `<div class="epf-line"><span>Regular months (Mar to Jan)</span><strong>${fmtINR(r.perPeriod)} × 11</strong></div>
                     <div class="epf-line"><span>February (catch-up to the annual cap)</span><strong>${fmtINR(r.febAmount)}</strong></div>` : ''}
    <div class="epf-line credit"><span>Annual liability</span><strong>${fmtINR(r.annual)}</strong></div>

    ${r.basis !== 'monthly' ? `<p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin-top:12px">${stateName} levies PT ${r.basis === 'halfyearly' ? 'half-yearly' : 'annually'}, so the monthly figure shown is an averaged equivalent. The actual deduction is made ${r.periodsPerYear === 1 ? 'once a year' : 'twice a year'} as a lump sum.</p>` : ''}
    ${r.febAmount ? `<p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin-top:12px">${fmtINR(r.febAmount)} is payable in February (${fmtINR(r.perPeriod)} regular + ${fmtINR(r.febAmount - r.perPeriod)} catch-up) so the annual liability reaches, but does not exceed, ₹2,500.</p>` : ''}

    <div class="epf-src">
      <h5>Source provision</h5>
      <p>${r.act}</p>
    </div>

    <div class="epf-src" style="border-left:3px solid var(--secondary)">
      <h5>Employer obligations in ${stateName}</h5>
      <p>
        Employee PT periodicity: ${st.empPeriodicity} &nbsp;|&nbsp; Due: ${st.empDue}<br>
        Employer PT (EC): ${st.employerAmt} &nbsp;|&nbsp; Due: ${st.employerDue}<br>
        Remittance: ${st.remittance} &nbsp;|&nbsp; Returns: ${st.returnMode}<br>
        Full state-wise reference: <a href="/knowledge/professional-tax/" style="color:var(--primary);font-weight:600">Knowledge Hub PT tool →</a>
      </p>
    </div>
  `;
}

function resetPT() {
  document.getElementById('pt-state').value = 'Maharashtra';
  document.getElementById('pt-gross').value = 25000;
  document.getElementById('pt-female').checked = false;
  onPtStateChange();
  document.getElementById('pt-result').innerHTML = CALC_PLACEHOLDER;
}

/* ---------- 5. Gratuity ---------- */
const GRAT_CEILING = 2000000;

function gratSel(name) {
  const el = document.querySelector(`input[name="${name}"]:checked`);
  return el ? el.value : null;
}

function gratPaint(name, map) {
  Object.keys(map).forEach(v => {
    const card = document.getElementById(map[v]);
    if (card) card.classList.toggle('on', gratSel(name) === v);
  });
}

function onGratRegime() {
  if (!document.getElementById('gr-ft-desc')) return;
  gratPaint('gr-regime', { act: 'gr-reg-act-card', code: 'gr-reg-code-card' });
  gratPaint('gr-type',   { perm: 'gr-type-perm-card', ft: 'gr-type-ft-card' });
  /* The fixed-term rule only changes once the Code is in force. */
  document.getElementById('gr-ft-desc').textContent =
    gratSel('gr-regime') === 'code' ? 'Pro-rata after 1 year' : '5-year threshold under 1972 Act';
}

function onGratCause() {
  if (!document.getElementById('gr-c-resign-card')) return;
  gratPaint('gr-cause', {
    resign: 'gr-c-resign-card', retire: 'gr-c-retire-card',
    death: 'gr-c-death-card',  disable: 'gr-c-disable-card'
  });
}

function resetGratuity() {
  document.querySelector('input[name="gr-regime"][value="code"]').checked = true;
  document.querySelector('input[name="gr-type"][value="perm"]').checked = true;
  document.querySelector('input[name="gr-cause"][value="resign"]').checked = true;
  document.getElementById('grat-wages').value = 50000;
  document.getElementById('grat-years').value = 7;
  document.getElementById('grat-months').value = 3;
  onGratRegime(); onGratCause();
  document.getElementById('grat-result').innerHTML = CALC_PLACEHOLDER;
}

function gratSource(regime, type, proRata) {
  if (regime === 'code') {
    return proRata ? 'Proviso to Section 53(2), Code on Social Security, 2020'
                   : 'Section 53(1), Code on Social Security, 2020';
  }
  return 'Section 4(1), Payment of Gratuity Act, 1972';
}

function calcGratuity() {
  const wages  = parseFloat(document.getElementById('grat-wages').value) || 0;
  const years  = parseFloat(document.getElementById('grat-years').value) || 0;
  const months = parseFloat(document.getElementById('grat-months').value) || 0;
  const regime = gratSel('gr-regime');
  const type   = gratSel('gr-type');
  const cause  = gratSel('gr-cause');
  const el = document.getElementById('grat-result');
  if (!el) return;

  const actualService = years + months / 12;
  /* Fixed-term employees get pro-rata treatment only under the Code. */
  const proRata   = (regime === 'code' && type === 'ft');
  const threshold = proRata ? 1 : 5;
  const waived    = (cause === 'death' || cause === 'disable');
  const eligible  = waived || actualService >= threshold;

  let basis;
  if (waived) basis = 'Five-year threshold waived: cessation due to ' + (cause === 'death' ? 'death.' : 'disablement.');
  else if (eligible) basis = 'Qualifying-service threshold met.';
  else basis = `Qualifying service of ${actualService.toFixed(2)} years is below the ${threshold}-year threshold.`;

  if (!eligible) {
    el.innerHTML = `
      <div class="epf-sumgrid">
        <div class="epf-sumcard wide"><span>Gratuity payable</span><strong>Not eligible</strong></div>
      </div>
      <div class="epf-group-head">Why</div>
      <div class="epf-line"><span>Service completed</span><strong>${years} year(s) ${months} month(s)</strong></div>
      <div class="epf-line"><span>Threshold required</span><strong>${threshold} year(s)</strong></div>
      <div class="epf-line"><span>Eligibility basis</span><strong>${basis}</strong></div>
      <div class="epf-src">
        <h5>Note</h5>
        <p>The threshold does not apply where service ends due to death or disablement. Several High Courts have also held that 4 years and 240 days of service in the fifth year satisfies the five-year requirement; that interpretation is not applied automatically here.</p>
      </div>`;
    return;
  }

  /* Pro-rata keeps the fraction; otherwise a part-year over six months rounds up. */
  const qualifying = proRata ? actualService : (months > 6 ? years + 1 : years);
  const qualLabel  = proRata ? qualifying.toFixed(4) : qualifying;

  const raw    = (wages * 15 * qualifying) / 26;
  const capped = Math.min(raw, GRAT_CEILING);

  el.innerHTML = `
    <div class="epf-sumgrid">
      <div class="epf-sumcard wide"><span>Gratuity payable</span><strong>${fmtINR(capped)}</strong></div>
    </div>

    <div class="epf-line"><span>Formula</span><strong>(${fmtINR(wages)} × 15 × ${qualLabel}) / 26</strong></div>
    <div class="epf-line"><span>Qualifying service used</span><strong>${qualLabel} year(s)</strong></div>
    <div class="epf-line"><span>Days multiplier</span><strong>15</strong></div>
    <div class="epf-line"><span>Divisor</span><strong>26</strong></div>
    <div class="epf-line"><span>Eligibility basis</span><strong>${basis}</strong></div>
    ${raw > GRAT_CEILING ? `<div class="epf-line"><span>Computed before ceiling</span><strong>${fmtINR(raw)}</strong></div>
      <div class="epf-line credit"><span>Capped at the statutory ceiling</span><strong>${fmtINR(GRAT_CEILING)}</strong></div>` : ''}

    ${!proRata && months > 6 ? `<p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin-top:12px">${months} months in the final year exceeds six, so service has been rounded up to ${qualifying} years.</p>` : ''}
    ${!proRata && months > 0 && months <= 6 ? `<p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin-top:12px">${months} months in the final year is six or fewer, so the part-year is disregarded.</p>` : ''}
    ${proRata ? `<p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin-top:12px">Fixed-term employee under the Code: gratuity is computed pro-rata on ${qualLabel} years of actual service rather than on rounded completed years.</p>` : ''}
    ${qualifying === 0 ? `<p style="font-family:'Inter',sans-serif;font-size:13px;color:var(--text-secondary);line-height:1.7;margin-top:12px">The threshold is waived, but service rounds to zero completed years, so the formula yields nil. Where death or disablement occurs very early in service, check whether any group gratuity or insurance scheme provides a minimum benefit.</p>` : ''}

    <div class="epf-src">
      <h5>Source provision</h5>
      <p>${gratSource(regime, type, proRata)}</p>
    </div>
  `;
}

/* ---------- 6. Statutory Bonus ---------- */
const BONUS_ELIG_CEILING = 21000;   /* Section 2(13) */
const BONUS_CALC_FLOOR   = 7000;    /* proviso to Section 12 */
const BONUS_MIN_DAYS     = 30;      /* Section 8 */

/* Keeps the "8.33%" label next to the slider in sync as you drag it - this is
   just reflecting the slider's own value, not a calculated result, so it stays
   live rather than waiting for Calculate. */
function bonusPaintRate() {
  const slider = document.getElementById('bonus-pct');
  const label = document.getElementById('bonus-pct-label');
  if (!slider || !label) return;
  const rate = parseFloat(slider.value) || 8.33;
  label.textContent = rate.toFixed(2).replace(/\.?0+$/,'') + '%';
}

function resetBonus() {
  document.getElementById('bonus-salary').value  = 21000;
  document.getElementById('bonus-minwage').value = 11000;
  document.getElementById('bonus-days').value    = 365;
  document.getElementById('bonus-pct').value     = 8.33;
  bonusPaintRate();
  document.getElementById('bonus-result').innerHTML = CALC_PLACEHOLDER;
}

function bonusAlert(title, msg) {
  return `<div class="calc-alert"><span class="calc-alert-icon">⚠</span><div><h5>${title}</h5><p>${msg}</p></div></div>`;
}

function calcBonus() {
  if (!document.getElementById('bonus-salary')) return;   /* section not on this page */
  const salary  = parseFloat(document.getElementById('bonus-salary').value) || 0;
  const minWage = parseFloat(document.getElementById('bonus-minwage').value) || 0;
  const days    = parseFloat(document.getElementById('bonus-days').value) || 0;
  const rate    = parseFloat(document.getElementById('bonus-pct').value) || 8.33;
  const el = document.getElementById('bonus-result');
  if (!el) return;

  bonusPaintRate();

  if (salary <= 0) {
    el.innerHTML = '<p style="font-size:14px;color:var(--text-secondary);margin:0">Enter a monthly salary to compute the bonus.</p>';
    return;
  }

  /* Section 2(13): employees drawing above the ceiling are outside the Act. */
  if (salary > BONUS_ELIG_CEILING) {
    el.innerHTML = bonusAlert('Not eligible for statutory bonus',
      `Salary ${fmtINR(salary)} exceeds the eligibility ceiling of ${fmtINR(BONUS_ELIG_CEILING)} under Section 2(13).`);
    return;
  }

  /* Section 8: at least 30 working days in the accounting year. */
  if (days < BONUS_MIN_DAYS) {
    el.innerHTML = bonusAlert('Not eligible for statutory bonus',
      `${days} day(s) worked is below the minimum of ${BONUS_MIN_DAYS} working days in the accounting year required by Section 8.`);
    return;
  }

  /* Proviso to Section 12: cap the basis at the higher of ₹7,000 and the
     scheduled minimum wage, but never above what the employee actually earns. */
  const ceilingBasis = Math.max(BONUS_CALC_FLOOR, minWage);
  const basis        = Math.min(salary, ceilingBasis);

  let basisSource;
  if (salary <= ceilingBasis)          basisSource = 'Actual salary (at or below the calculation ceiling)';
  else if (minWage > BONUS_CALC_FLOOR) basisSource = 'Higher of ₹7,000 and scheduled minimum wage';
  else                                 basisSource = '₹7,000 calculation ceiling';

  const daysCapped = Math.min(days, 365);
  const proRata    = daysCapped / 365;
  const annualBasis = basis * 12 * proRata;
  const bonus       = Math.round(annualBasis * (rate / 100));

  el.innerHTML = `
    <div class="epf-sumgrid">
      <div class="epf-sumcard wide">
        <span>Annual bonus payable</span>
        <strong>${fmtINR(bonus)}</strong>
        <div style="font-family:'Inter',sans-serif;font-size:12.5px;color:var(--text-secondary);margin-top:6px">At ${rate}% on an annual basis of ${fmtINR(annualBasis)}.</div>
      </div>
    </div>

    <div class="epf-line"><span>Basis wage (monthly)</span><strong>${fmtINR(basis)}</strong></div>
    <div class="epf-line"><span>Basis source</span><strong>${basisSource}</strong></div>
    <div class="epf-line"><span>Annual basis${daysCapped < 365 ? ' (pro-rated)' : ''}</span><strong>${fmtINR(annualBasis)}</strong></div>
    <div class="epf-line"><span>Bonus rate</span><strong>${rate}%</strong></div>
    ${daysCapped < 365 ? `<div class="epf-line"><span>Pro-rating applied</span><strong>${daysCapped} / 365 days</strong></div>` : ''}

    <div class="epf-src">
      <h5>Source provisions</h5>
      <p>
        Eligibility: Section 2(13) and Section 8, Payment of Bonus Act, 1965.<br>
        Calculation ceiling: proviso to Section 12.<br>
        Rate band: Section 10 (min 8.33%) and Section 11 (max 20%).<br>
        Pro-rating: Section 13.
      </p>
    </div>
  `;
}

/* ---------- 7. Maternity Benefit ---------- */
const MAT_MEDICAL_BONUS = 3500;   /* Section 8 */
const MAT_MIN_DAYS      = 80;     /* Section 5(2) */

const MAT_SCENARIOS = {
  first2: {
    days: 182,
    label: '26 weeks (182 days) under Section 5(3) for first two surviving children.'
  },
  third: {
    days: 84,
    label: '12 weeks (84 days) under proviso to Section 5(3) where the woman has two or more surviving children.'
  },
  adopt: {
    days: 84,
    label: '12 weeks (84 days) under Section 5(4) for commissioning or adopting mother of a child below three months.'
  },
  miscarriage: {
    days: 42,
    label: '6 weeks (42 days) leave with wages from the day of miscarriage or medical termination under Section 9.'
  }
};

function resetMaternity() {
  document.getElementById('mat-wage').value     = 25000;
  document.getElementById('mat-days').value     = 240;
  document.getElementById('mat-scenario').value = 'first2';
  document.getElementById('mat-prepaid').checked = false;
  document.getElementById('mat-result').innerHTML = CALC_PLACEHOLDER;
}

function calcMaternity() {
  if (!document.getElementById('mat-wage')) return;
  const wage      = parseFloat(document.getElementById('mat-wage').value) || 0;
  const daysWork  = parseFloat(document.getElementById('mat-days').value) || 0;
  const scenKey   = document.getElementById('mat-scenario').value;
  const prepaid   = document.getElementById('mat-prepaid').checked;
  const el = document.getElementById('mat-result');
  const scen = MAT_SCENARIOS[scenKey];

  if (wage <= 0) {
    el.innerHTML = '<p style="font-size:14px;color:var(--text-secondary);margin:0">Enter a monthly wage to compute the benefit.</p>';
    return;
  }

  /* Section 5(2): at least 80 days actually worked in the preceding 12 months. */
  if (daysWork < MAT_MIN_DAYS) {
    el.innerHTML = `<div class="calc-alert"><span class="calc-alert-icon">⚠</span><div>
      <h5>Not eligible for maternity benefit</h5>
      <p>${daysWork} day(s) actually worked is below the minimum of ${MAT_MIN_DAYS} days in the 12 months immediately preceding the expected date of delivery, required by the Code on Social Security, 2020, which carried over Section 5(2) of the Maternity Benefit Act, 1961.</p>
    </div></div>`;
    return;
  }

  const dailyWage   = wage / 30;
  const leaveDays   = scen.days;
  const cashBenefit = dailyWage * leaveDays;
  const bonus       = prepaid ? 0 : MAT_MEDICAL_BONUS;
  const total       = cashBenefit + bonus;

  el.innerHTML = `
    <div class="epf-sumgrid">
      <div class="epf-sumcard wide">
        <span>Total benefit payable</span>
        <strong>${fmtINR(total)}</strong>
        <div style="font-family:'Inter',sans-serif;font-size:12.5px;color:var(--text-secondary);margin-top:6px">${leaveDays} days of paid leave at average daily wage of ${fmtINR(dailyWage)}.</div>
      </div>
    </div>

    <div class="epf-line"><span>Leave days</span><strong>${leaveDays} days</strong></div>
    <div class="epf-line"><span>Average daily wage</span><strong>${fmtINR(dailyWage)}</strong></div>
    <div class="epf-line"><span>Cash benefit (wages × days)</span><strong>${fmtINR(cashBenefit)}</strong></div>
    <div class="epf-line"><span>Medical bonus</span><strong>${prepaid ? 'Not applicable' : fmtINR(bonus)}</strong></div>

    <div class="epf-src">
      <h5>Source provisions</h5>
      <p>
        ${scen.label}<br>
        Eligibility: Code on Social Security, 2020, Chapter VI (formerly Section 5(2), Maternity Benefit Act, 1961).<br>
        Cash benefit: Section 5(1) and Section 6.<br>
        Medical bonus: Section 8 (₹3,500, may be increased by Central Government notification).<br>
        Nursing breaks: Section 11 (till child attains 15 months).
      </p>
    </div>
  `;
}

/* ---------- 8. Allowance Heatmap: Code on Wages s.2(y) reckoner ---------- */
/* wfCat maps each row to how it enters the 50% floor test used by the calculator below:
   'inc' = counted as wages, 'e50' = excluded but counted in the 50% test sum,
   'enot' = excluded and kept out of the 50% test sum entirely (episodic/termination payments). */
const HEATMAP_DATA = [
  { name: 'Basic salary', verdict: 'included', clause: 's.2(y)(i)', risk: 'low', note: 'Express inclusion. Forms the floor for the 50% rule under the proviso.', wfCat: 'inc' },
  { name: 'Dearness allowance', verdict: 'included', clause: 's.2(y) main', risk: 'low', note: 'Inclusive head; not in the exclusion list.', wfCat: 'inc' },
  { name: 'Retaining allowance', verdict: 'included', clause: 's.2(y) main', risk: 'low', note: 'Inclusive head; payable to keep the employee on rolls during off-season.', wfCat: 'inc' },
  { name: 'Statutory bonus', verdict: 'excluded', clause: 's.2(y)(a)', risk: 'low', note: 'Bonus payable under any law including the Payment of Bonus Act.', wfCat: 'e50' },
  { name: 'Value of house accommodation', verdict: 'excluded', clause: 's.2(y)(b)', risk: 'low', note: 'Value of any house accommodation, light, water, medical attendance or other amenity.', wfCat: 'e50' },
  { name: "Employer's PF contribution", verdict: 'excluded', clause: 's.2(y)(c)', risk: 'low', note: 'Employer’s contribution to pension or PF and interest accrued thereon.', wfCat: 'e50' },
  { name: 'Conveyance allowance / travel concession', verdict: 'excluded', clause: 's.2(y)(d)', risk: 'low', note: 'Conveyance allowance or value of travelling concession.', wfCat: 'e50' },
  { name: 'Special expenses sum (nature of employment)', verdict: 'excluded', clause: 's.2(y)(e)', risk: 'medium', note: 'Sum paid to defray special expenses entailed by the nature of employment. Test of genuineness.', wfCat: 'e50' },
  { name: 'House rent allowance', verdict: 'excluded', clause: 's.2(y)(f)', risk: 'low', note: 'HRA is expressly excluded.', wfCat: 'e50' },
  { name: 'Overtime allowance', verdict: 'excluded', clause: 's.2(y)(g)', risk: 'low', note: 'Remuneration for overtime work.', wfCat: 'e50' },
  { name: 'Commission payable to employee', verdict: 'excluded', clause: 's.2(y)(h)', risk: 'low', note: 'Any commission payable to the employee.', wfCat: 'e50' },
  { name: 'Gratuity payable on termination', verdict: 'excluded', clause: 's.2(y)(i)', risk: 'low', note: 'Gratuity payable on termination of employment.', wfCat: 'enot' },
  { name: 'Retrenchment compensation / other retiral benefit / ex-gratia on termination', verdict: 'excluded', clause: 's.2(y)(j)', risk: 'low', note: 'Any retrenchment compensation, other retiral benefit or ex-gratia on termination.', wfCat: 'enot' },
  { name: 'Performance / variable pay (annual)', verdict: 'conditional', clause: 's.2(y) main + proviso', risk: 'medium', note: 'Inclusive unless characterised as commission (s.2(y)(h)). Conservative position: include for 50% test if linked to wages, exclude only if pure commission.', wfCat: 'inc' },
  { name: 'Production / incentive bonus (monthly)', verdict: 'conditional', clause: 's.2(y) main', risk: 'high', note: 'Likely included if regular and forms part of pay; statutory bonus alone is excluded. Misclassification risks 50% proviso failure.', wfCat: 'inc' },
  { name: 'Shift allowance', verdict: 'conditional', clause: 's.2(y) main', risk: 'medium', note: 'Not in the express exclusions. Treat as inclusive unless directly compensating overtime, in which case s.2(y)(g) applies.', wfCat: 'inc' },
  { name: 'Night-shift allowance', verdict: 'conditional', clause: 's.2(y) main', risk: 'medium', note: 'Same treatment as shift allowance; exclude only the overtime element.', wfCat: 'inc' },
  { name: 'Education allowance', verdict: 'conditional', clause: 's.2(y) main', risk: 'medium', note: 'Not expressly excluded. Treat as inclusive for the 50% test unless structured as reimbursement against bills.', wfCat: 'inc' },
  { name: 'Medical allowance (fixed, no bills)', verdict: 'conditional', clause: 's.2(y) main', risk: 'medium', note: 'If paid as a fixed cash component without bills, treated as wages. Reimbursement against bills falls under s.2(y)(b) amenity.', wfCat: 'inc' },
  { name: 'City compensatory allowance', verdict: 'conditional', clause: 's.2(y) main', risk: 'medium', note: 'No express exclusion; defaults to inclusion.', wfCat: 'inc' },
  { name: 'Telephone / internet reimbursement (against bills)', verdict: 'excluded', clause: 's.2(y)(e) read with s.2(y)(b)', risk: 'medium', note: 'If paid against bills as a special expense, excluded. Fixed cash allowance leans towards inclusion.', wfCat: 'e50' },
  { name: 'Fuel reimbursement (against bills)', verdict: 'excluded', clause: 's.2(y)(d)', risk: 'medium', note: 'Falls within conveyance / travel exclusion if structured as reimbursement.', wfCat: 'e50' },
  { name: 'Books and periodicals reimbursement', verdict: 'excluded', clause: 's.2(y)(e)', risk: 'low', note: 'Special expense reimbursement against bills.', wfCat: 'e50' },
  { name: 'Driver salary reimbursement', verdict: 'excluded', clause: 's.2(y)(d)', risk: 'medium', note: 'Conveyance-linked benefit; structure with bills and policy.', wfCat: 'e50' },
  { name: "Children's education reimbursement (against bills)", verdict: 'excluded', clause: 's.2(y)(e)', risk: 'low', note: 'Special expense if supported by school bills.', wfCat: 'e50' },
  { name: 'Hostel reimbursement (against bills)', verdict: 'excluded', clause: 's.2(y)(e)', risk: 'low', note: 'Special expense if supported by bills.', wfCat: 'e50' },
  { name: 'Leave travel allowance / concession', verdict: 'excluded', clause: 's.2(y)(d)', risk: 'low', note: 'Travelling concession is expressly excluded.', wfCat: 'e50' },
  { name: 'Meal vouchers / canteen subsidy', verdict: 'excluded', clause: 's.2(y)(b)', risk: 'medium', note: 'Value of amenity. Cash meal allowance defaults to inclusion.', wfCat: 'e50' },
  { name: 'Mobile handset reimbursement', verdict: 'excluded', clause: 's.2(y)(e)', risk: 'medium', note: 'Special expense if reimbursed against invoice.', wfCat: 'e50' },
  { name: 'Company-provided car (perk)', verdict: 'excluded', clause: 's.2(y)(b)', risk: 'low', note: 'Value of amenity.', wfCat: 'e50' },
  { name: 'Employer-provided housing (perk)', verdict: 'excluded', clause: 's.2(y)(b)', risk: 'low', note: 'Value of house accommodation.', wfCat: 'e50' },
  { name: 'Insurance premium paid by employer', verdict: 'excluded', clause: 's.2(y)(c)/(b)', risk: 'medium', note: 'If part of group cover and not in cash, treated as amenity.', wfCat: 'e50' },
  { name: 'NPS employer contribution', verdict: 'excluded', clause: 's.2(y)(c)', risk: 'low', note: "Employer's contribution to pension scheme.", wfCat: 'e50' },
  { name: 'Stock-based compensation (ESOP / RSU / SAR)', verdict: 'excluded', clause: 's.2(y) main (not wages)', risk: 'medium', note: "Not 'remuneration' in cash within Section 2(y); historically treated outside wages. Documented exclusion preferable.", wfCat: 'enot' },
  { name: 'Joining bonus / sign-on bonus', verdict: 'conditional', clause: 's.2(y) main', risk: 'high', note: "Lump-sum at hire; arguably outside 'periodically payable wages'. Conservative position: track separately, exclude from 50% with reasons.", wfCat: 'enot' },
  { name: 'Notice-pay recovery / payout', verdict: 'excluded', clause: 's.2(y)(j)', risk: 'low', note: 'Termination-linked payment, excluded under retiral / ex-gratia clause.', wfCat: 'enot' },
  { name: 'Leave encashment on separation', verdict: 'excluded', clause: 's.2(y)(j)', risk: 'low', note: 'Treated as retiral benefit on separation.', wfCat: 'enot' },
  { name: 'Leave encashment during service', verdict: 'conditional', clause: 's.2(y) main', risk: 'medium', note: 'If routinely encashed mid-service, leans towards inclusion.', wfCat: 'inc' },
  { name: 'Provident Fund employee contribution', verdict: 'included', clause: 'deducted from wages', risk: 'low', note: "Employee's own contribution is a deduction from wages; the underlying component remains wages.", wfCat: 'inc' },
  { name: 'Professional Tax deduction', verdict: 'included', clause: 'deducted from wages', risk: 'low', note: 'Statutory deduction; the gross component remains wages.', wfCat: 'inc' }
];

let hmFilter = 'all';
const HM_VERDICT_LABEL = { included: 'Included', excluded: 'Excluded', conditional: 'Conditional' };

function setHeatmapFilter(filter) {
  hmFilter = filter;
  document.querySelectorAll('.hm-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });
  renderHeatmap();
}

function renderHeatmap() {
  const searchEl = document.getElementById('hm-search');
  const bodyEl = document.getElementById('hm-tbody');
  const countEl = document.getElementById('hm-count');
  if (!searchEl || !bodyEl) return;

  const q = searchEl.value.trim().toLowerCase();
  const rows = HEATMAP_DATA.filter(r => {
    if (hmFilter !== 'all' && r.verdict !== hmFilter) return false;
    if (q && !r.name.toLowerCase().includes(q) && !r.clause.toLowerCase().includes(q) && !r.note.toLowerCase().includes(q)) return false;
    return true;
  });

  bodyEl.innerHTML = rows.length ? rows.map(r => `
    <tr>
      <td><strong>${r.name}</strong></td>
      <td><span class="hm-badge hm-badge-${r.verdict}">${HM_VERDICT_LABEL[r.verdict]}</span></td>
      <td class="hm-clause">${r.clause}</td>
      <td><span class="hm-risk hm-risk-${r.risk}">${r.risk.toUpperCase()}</span></td>
      <td class="hm-note">${r.note}</td>
    </tr>
  `).join('') : `<tr><td colspan="5" class="hm-empty">No components match your search or filter.</td></tr>`;

  countEl.textContent = `Showing ${rows.length} of ${HEATMAP_DATA.length}`;
}

function calcHeatmap() {
  renderHeatmap();
}

/* ---------- 8b. Wage Floor Calculator (50% test over user-entered components) ---------- */
const WF_CATS = {
  inc:  'Included in wages',
  e50:  'Excluded (counts toward 50% test)',
  enot: 'Excluded (not in 50% test)'
};

const WF_DEFAULT_ROWS = [
  ['Basic salary', 0, 'inc'],
  ['Dearness allowance', 0, 'inc'],
  ['Retaining allowance', 0, 'inc'],
  ['House rent allowance', 0, 'e50'],
  ['Conveyance allowance / travel concession', 0, 'e50'],
  ['Special expenses sum (nature of employment)', 0, 'e50'],
  ['Overtime allowance', 0, 'e50'],
  ['Statutory bonus', 0, 'e50'],
  ['Commission payable to employee', 0, 'e50'],
  ["Employer's PF contribution", 0, 'e50'],
  ['Gratuity payable on termination', 0, 'enot'],
  ['Retrenchment compensation / other retiral benefit / ex-gratia on termination', 0, 'enot']
];

function wfRowHtml(name, amount, cat) {
  const opts = Object.keys(WF_CATS)
    .map(k => `<option value="${k}"${k === cat ? ' selected' : ''}>${WF_CATS[k]}</option>`).join('');
  return `<tr>
    <td><input type="text" list="wf-component-list" value="${name.replace(/"/g,'&quot;')}" oninput="wfOnComponentInput(this)" /></td>
    <td><input type="number" class="wf-amt" value="${amount}" min="0" /></td>
    <td><select class="wf-cat cat-${cat}" onchange="this.className='wf-cat cat-'+this.value">${opts}</select></td>
    <td><button type="button" class="row-del" title="Remove" onclick="this.closest('tr').remove()">×</button></td>
  </tr>`;
}

/* Auto-fills the treatment dropdown when the typed name matches a known
   reckoner component. Purely a data-entry helper, not a result, so it stays
   live rather than waiting for Calculate. */
function wfOnComponentInput(input) {
  const match = HEATMAP_DATA.find(r => r.name.toLowerCase() === input.value.trim().toLowerCase());
  if (match) {
    const sel = input.closest('tr').querySelector('.wf-cat');
    sel.value = match.wfCat;
    sel.className = 'wf-cat cat-' + match.wfCat;
  }
}

function addWfRow(name, amount, cat) {
  document.getElementById('wf-rows').insertAdjacentHTML('beforeend', wfRowHtml(name, amount, cat));
}

function buildWfRows() {
  const list = document.getElementById('wf-component-list');
  if (list) list.innerHTML = HEATMAP_DATA.map(r => `<option value="${r.name.replace(/"/g,'&quot;')}"></option>`).join('');
  const body = document.getElementById('wf-rows');
  if (!body) return;
  body.innerHTML = WF_DEFAULT_ROWS.map(r => wfRowHtml(r[0], r[1], r[2])).join('');
}

function resetWf() {
  buildWfRows();
  const el = document.getElementById('wf-result');
  if (el) el.innerHTML = CALC_PLACEHOLDER;
}

function calcWageFloor() {
  const tbody = document.getElementById('wf-rows');
  const el = document.getElementById('wf-result');
  if (!tbody || !el) return;

  let TR = 0, E50 = 0, ENOT = 0, INC = 0;
  [...tbody.querySelectorAll('tr')].forEach(tr => {
    const amt = parseFloat(tr.querySelector('.wf-amt').value) || 0;
    const cat = tr.querySelector('.wf-cat').value;
    TR += amt;
    if (cat === 'e50') E50 += amt;
    else if (cat === 'enot') ENOT += amt;
    else INC += amt;
  });

  if (TR <= 0) {
    el.innerHTML = '<p style="font-size:14px;color:var(--text-secondary);margin:0">Enter at least one component amount to see the result.</p>';
    return;
  }

  const cap = 0.5 * TR;
  const excess = Math.max(0, E50 - cap);
  const wages = TR - ENOT - Math.min(E50, cap);
  const wagePct = (wages / TR) * 100;
  const e50Pct = (E50 / TR) * 100;
  const compliant = excess === 0;

  el.innerHTML = `
    <div class="epf-sumgrid">
      <div class="epf-sumcard"><span>Wages for PF / gratuity / bonus</span><strong>${fmtINR(wages)}</strong></div>
      <div class="epf-sumcard"><span>Meets 50% floor?</span><strong style="color:${compliant ? '#1a7d3c' : '#c0392b'}">${compliant ? 'Yes' : 'No'}</strong></div>
    </div>
    <div class="heatmap-bar"><div class="heatmap-fill" style="width:${Math.min(wagePct,100)}%;background:${compliant ? '#1a7d3c' : '#c0392b'}"></div></div>

    <div class="epf-group-head">The 50% test</div>
    <div class="epf-line"><span>Total remuneration (TR)</span><strong>${fmtINR(TR)}</strong></div>
    <div class="epf-line"><span>Excluded heads counted in the test</span><strong>${fmtINR(E50)} <span style="font-weight:400;color:var(--text-secondary)">(${e50Pct.toFixed(1)}%)</span></strong></div>
    <div class="epf-line"><span>50% of TR (the cap)</span><strong>${fmtINR(cap)}</strong></div>
    <div class="epf-line"><span>Excess to add back to wages</span><strong style="color:${excess > 0 ? '#c0392b' : 'inherit'}">${fmtINR(excess)}</strong></div>

    <div class="epf-group-head">Wage build-up</div>
    <div class="epf-line"><span>Components already included</span><strong>${fmtINR(INC)}</strong></div>
    <div class="epf-line"><span>Add back: excess over the cap</span><strong>${fmtINR(excess)}</strong></div>
    <div class="epf-line"><span>Excluded, kept out of the test entirely</span><strong>${fmtINR(ENOT)}</strong></div>
    <div class="epf-line credit"><span>Wages for PF / gratuity / bonus</span><strong>${fmtINR(wages)}</strong></div>

    ${!compliant ? `
    <div class="epf-src" style="border-left:3px solid #c0392b">
      <h5>50% floor breached</h5>
      <p>Excluded heads are ${e50Pct.toFixed(1)}% of total remuneration, above the 50% limit. ${fmtINR(excess)} has been added back into wages, which raises PF, gratuity and bonus liability. Restructuring Basic upward removes this add-back.</p>
    </div>` : `
    <div class="epf-src" style="border-left:3px solid #1a7d3c">
      <h5>Structure meets the 50% floor</h5>
      <p>Excluded heads are ${e50Pct.toFixed(1)}% of total remuneration, within the 50% limit, so nothing is added back to wages.</p>
    </div>`}
  `;
}

/* Each calculator is independent: run them in isolation so a failure in one
   (for example a stale cached script meeting freshly deployed markup) cannot
   stop the others from initialising.

   Only setup/paint functions run on load: building table rows, painting the
   initially-selected regime/type/cause cards, showing or hiding the female-PT
   row. None of these compute or render a result - results only ever appear
   from the Calculate button itself (see CALC_PLACEHOLDER), so every result a
   visitor sees corresponds to exactly one tracked calculate_click event. The
   reckoner table's own search/filter (calcHeatmap/renderHeatmap) is a browse
   feature rather than a calculation, so it stays live as before. */
document.addEventListener('DOMContentLoaded', () => {
  [epfPaintIW, buildEsicRows, onPtStateChange, onGratRegime, onGratCause,
   bonusPaintRate, calcHeatmap, buildWfRows, ctcApplyMinWageLink]
    .forEach(fn => {
      try { fn(); }
      catch (err) { console.warn('Calculator init skipped:', fn.name, err); }
    });
});
