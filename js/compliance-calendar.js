/* LEAP Business Solutions - Compliance Calendar.
   Builds a state-wise list of recurring due dates from the same data the
   Knowledge Hub uses (PT_DATA in pt-data.js, LWF_DATA in lwf-data.js),
   so a change in either file shows up here automatically. */
(function () {
  var root = document.getElementById('ccRoot');
  var pick = document.getElementById('ccState');
  if (!root || !pick || typeof PT_DATA === 'undefined' || typeof LWF_DATA === 'undefined') return;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var states = Object.keys(PT_DATA).concat(Object.keys(LWF_DATA))
    .filter(function (s, i, a) { return a.indexOf(s) === i; })
    .sort();
  pick.innerHTML = states.map(function (s) {
    return '<option value="' + esc(s) + '"' + (s === 'Maharashtra' ? ' selected' : '') + '>' + esc(s) + '</option>';
  }).join('');

  function row(when, what, law, link) {
    return '<tr><td>' + esc(when) + '</td><td>' + what + '</td><td>' + esc(law) +
      (link ? ' <a href="' + link + '">Details</a>' : '') + '</td></tr>';
  }
  function table(title, rows) {
    if (!rows.length) return '';
    return '<h2 class="cc-h">' + esc(title) + '</h2><div class="cc-wrap"><table class="cc-table"><thead><tr><th>Due</th><th>What</th><th>Law</th></tr></thead><tbody>' +
      rows.join('') + '</tbody></table></div>';
  }

  function render() {
    var st = pick.value;
    var pt = PT_DATA[st] || { applicable: false };
    var lwf = LWF_DATA[st] || { applicable: false };
    var monthly = [], periodic = [], annual = [];

    monthly.push(row('15th of the following month', 'PF return (ECR) and payment for the previous month\'s wages', 'Code on Social Security, 2020 and EPF Scheme, 2026', '/pf-esic-compliance.html'));
    monthly.push(row('15th of the following month', 'ESIC contribution for the previous month', 'Code on Social Security, 2020', '/pf-esic-compliance.html'));

    if (pt.applicable) {
      if (pt.empDue) monthly.push(row(pt.empDue, 'Professional Tax deducted from employees, paid' + (pt.empPeriodicity ? ' (' + esc(pt.empPeriodicity.toLowerCase()) + ')' : ''), st + ' Professional Tax law', '/knowledge/professional-tax/'));
      if (pt.returnDue && pt.returnDue !== pt.empDue) periodic.push(row(pt.returnDue, 'Professional Tax return', st + ' Professional Tax law', '/knowledge/professional-tax/'));
      if (pt.employerDue) annual.push(row(pt.employerDue, 'Professional Tax on the employer itself (enrolment)' + (pt.employerAmt ? ': ' + esc(pt.employerAmt) : ''), st + ' Professional Tax law', '/knowledge/professional-tax/'));
    }
    if (lwf.applicable && lwf.contributions) {
      lwf.contributions.forEach(function (c) {
        var label = 'Labour Welfare Fund' + (c.period ? ', ' + esc(c.period) : '') + (c.deductionDate ? ' (deduct on ' + esc(c.deductionDate) + ')' : '');
        periodic.push(row(c.submissionDate || '', label, st + ' Labour Welfare Fund law', '/knowledge/labour-welfare-fund/'));
      });
    }

    annual.push(row('After 31 December, by the date your District Officer sets', 'POSH annual report for the calendar year, from the Internal Committee to the employer and the District Officer', 'POSH Act, 2013 (Section 21)', '/posh-compliance.html'));
    annual.push(row('With the annual financial statements', 'Companies only: POSH complaint figures in the Board\'s Report', 'Companies (Accounts) Rules, 2014, Rule 8(5)(x)', '/posh-compliance.html'));

    var none = [];
    if (!pt.applicable) none.push('Professional Tax');
    if (!lwf.applicable) none.push('Labour Welfare Fund');

    root.innerHTML =
      table('Every month', monthly) +
      table('Half-yearly and periodic', periodic) +
      table('Once a year', annual) +
      (pt.applicable && pt.dueNote ? '<p class="cc-note"><strong>' + esc(st) + ' Professional Tax:</strong> ' + esc(pt.dueNote) + '</p>' : '') +
      (none.length ? '<p class="cc-none">' + esc(st) + ' does not levy ' + none.join(' or ') + ', according to our reference data.</p>' : '') +
      '<p class="cc-note">When a due date falls on a holiday, check the portal or the department\'s notice: some extend to the next working day and some do not. Registers, annual returns and other filings under the Labour Codes depend on each state\'s rules, which many states have not yet finalised. See the <a href="/labour-codes.html#state-status">state-wise status</a>.</p>';
  }
  pick.addEventListener('change', render);
  render();
})();
