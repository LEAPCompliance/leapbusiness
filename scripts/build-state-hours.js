/* Writes the state-wise working hours and leave block into knowledge/working-hours-overtime/index.html
   between the STATE-HOURS markers. Data: scripts/state-hours-data.js. Run: node scripts/build-state-hours.js */
const fs = require('fs'), path = require('path');
const D = require('./state-hours-data.js');
const F = path.join(__dirname, '../knowledge/working-hours-overtime/index.html');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-');
const H = ['State', 'Hours a day / week', 'Rest break', 'Spread-over', 'Overtime limit', 'CL', 'SL', 'PL / EL'];
const NONE = 'Not fixed by the Act';
/* Leave rows: [days a year, who gets it, carry forward]. NS = the Act gives no carry forward rule for it. */
const NS = 'Not stated in the Act', LAPSE = 'No, lapses at year end', NO = 'No', ALL = 'Every employee', Q = 'Every employee, credited every quarter';
const P20 = '1 day for every 20 days worked', A240 = 'After 240 days of work in the year', M12 = 'After 12 months of service';
const std12 = [['12 days', ALL, NS], ['12 days', 'When sick or injured', NS]];
const E20 = '1 day for every 20 days of employment';
const pun = [['7 days', ALL, NS], ['7 days', ALL, NS], [E20, 'After 20 days of employment in the year', 'Up to 30 days']];
const y = (c, cfC, el, cf) => [[c + ' days', cfC === LAPSE ? ALL : Q, cfC], [NONE, '', ''], [P20, el, cf]];
const LV = {
  'Andhra Pradesh': [...std12, ['15 days', 'After 240 days of service in 12 months', 'Up to 60 days. 8 days can be encashed each year']],
  'Assam': [['8 days', Q, NS], ['7 days (medical leave)', 'Every employee, credited at the start of the year', LAPSE], [P20, 'After 90 days of work in 6 months', 'Up to 45 days']],
  'Chandigarh': pun, 'Haryana': pun, 'Himachal Pradesh': pun, 'Punjab': pun,
  'Chhattisgarh': y(8, NS, A240, 'Up to 45 days'), 'Manipur': y(8, NS, A240, 'Up to 45 days'), 'Uttarakhand': y(8, NS, A240, 'Up to 45 days'),
  'Maharashtra': [['8 days', Q, LAPSE], [NONE, '', ''], [P20, A240 + '. With 3 months of service or more: up to 5 days for every 60 days worked', 'Up to 45 days']],
  'Jammu and Kashmir': y(14, LAPSE, A240, 'Up to 30 days'),
  'Delhi': [['12 days, CL and SL together', '1 day for every month of service', NO], ['Included in CL', '', ''], ['15 days', 'After 12 months. 5 days for every 4 months completed', 'Up to 45 days']],
  'Goa': [['6 days', ALL, LAPSE], ['9 days', 'When sick or injured', LAPSE], ['15 days', A240, 'Up to 45 days']],
  'Gujarat': [['7 days', 'Every employee, credited at the start of the year', LAPSE], ['7 days', 'Every employee, credited at the start of the year', LAPSE], [P20, A240, 'Up to 63 days']],
  'Jharkhand': [['12 days', ALL, NO], ['12 days on half pay', 'With a medical certificate', NO], [P20, A240, 'Up to 45 days']],
  'Karnataka': [['12 days, CL and SL together', 'For sickness or any other reasonable cause', NS], ['Included in CL', '', ''], [P20, ALL, 'Up to 30 days']],
  'Kerala': [...std12, ['12 days', M12, 'Up to 24 days']], 'Tamil Nadu': [...std12, ['12 days', M12, 'Up to 24 days']], 'Puducherry': [...std12, ['12 days', M12, 'Up to 24 days']],
  'Madhya Pradesh': [['14 days', ALL, NS], [NONE, '', ''], ['1 month', M12, 'Up to 3 months']],
  'Meghalaya': [...std12, ['16 days', M12, 'Up to 30 days']], 'Nagaland': [...std12, ['16 days', M12, 'Up to 30 days']],
  'Odisha': [[NONE, '', ''], ['15 days', 'After 1 year of service', NS], [P20, A240, 'Up to 30 days']],
  'Rajasthan': [[NONE, '', ''], [NONE, '', ''], ['1 day for every 12 days worked', A240, 'Up to 30 days']],
  'Sikkim': [...std12, ['20 days', M12, 'Up to 60 days']],
  'Telangana': [...std12, ['15 days', 'After 240 days of service in 12 months', 'Up to 60 days. 8 days can be encashed each year']],
  'Tripura': [['12 days', '1 day for every month of service', NO], ['14 days on half pay', 'With a medical certificate', 'Up to 112 days'], ['15 days', 'For every completed year. 5 days for every 4 months completed', 'Up to 56 days']],
  'Uttar Pradesh': [['10 days', ALL, NS], ['15 days', 'After 6 months of service', NS], ['15 days', M12, 'Up to 45 days']],
  'West Bengal': [['10 days', ALL, NO], ['14 days on half pay', 'With a medical certificate', 'Up to 56 days'], ['14 days', ALL, 'Up to 28 days']]
};
const HR = [['Working hours', '', 'hours'], ['Rest break', '', 'rest'], ['Spread-over', 'Start to finish, with breaks', 'spread'], ['Overtime limit', '', 'ot'], ['Overtime pay', '', 'rate']];
const LN = [['CL', 'Casual leave'], ['SL', 'Sick leave'], ['PL / EL', 'Privilege or earned leave']];
/* Moves "(s.12)" out of the sentence into its own column */
const secOf = t => [...new Set((t.match(/\(s\.[^)]*(?:\(\d+\))?[^)]*\)/g) || []).flatMap(x => x.slice(1, -1).split(', ')).map(x => x.replace(/^s\./, '').replace(/^(\w+)\(1\)?$/, '$1')))].join(', ');
const plain = t => t.replace(/ ?\(s\.\d+\w*\(\d\)\)/g, '').replace(/ ?\(s\.[^)]*\)/g, '');
/* Yearly count for HR. 6-day week = 365 - 52 weekly offs - 8 holidays = 305 days worked. 5-day week = 365 - 104 - 8 = 253.
   Days of employment (Punjab Act family) count weekly offs and leave too: 365 / 20 = 18. */
const YR = { [P20]: ['About 15 days', '6-day week. For a 5-day week, about 13 days'], '1 day for every 12 days worked': ['About 25 days', '6-day week. For a 5-day week, about 21 days'], [E20]: ['18 days', 'Full year of employment'] };
const days = t => YR[t] ? `<strong>${YR[t][0]}</strong><small>${YR[t][1]}</small><small>Rule: ${t}</small>` : `<strong>${esc(t)}</strong>`;
const yrNote = t => t === E20 ? ' Yearly count: 365 days of employment / 20 = 18 days. Weekly offs and leave days count.' : YR[t] ? ' Yearly count is for a full year with 52 weekly offs (104 for a 5-day week) and 8 holidays: 305 days worked, or 253. Absence and unpaid leave reduce it, so check attendance before you credit.' : '';
const lead = t => esc(t).replace(/^(Shops|Commercial establishments|Establishments):/, '<b>$1:</b>').replace(/\. (Shops|Commercial establishments|Establishments):/g, '<br><b>$1:</b>');
const leaveT = d => `<h4>Leave</h4>
  <div class="hl-scroll"><table class="hl-table sh-t sh-lv"><thead><tr><th scope="col">Leave</th><th scope="col">Days a year</th><th scope="col">Who gets it</th><th scope="col">Carry forward</th></tr></thead><tbody>${LV[d.n].map((r, i) => `<tr><th scope="row">${LN[i][0]}<small>${LN[i][1]}</small></th>${r[1] ? `<td data-l="Days a year">${days(r[0])}</td><td data-l="Who gets it">${esc(r[1])}</td><td data-l="Carry forward">${esc(r[2])}</td>` : `<td colspan="3" class="sh-nil">${esc(r[0])}</td>`}</tr>`).join('')}</tbody></table></div>`;
const hoursT = d => `<h4>Working hours and overtime</h4>
  <div class="hl-scroll"><table class="hl-table sh-t sh-hr"><thead><tr><th scope="col">Rule</th><th scope="col">Limit</th><th scope="col">Section</th></tr></thead><tbody>${HR.map(([l, sm, k]) => `<tr><th scope="row">${l}${sm ? `<small>${sm}</small>` : ''}</th><td>${lead(plain(d[k]))}</td><td>${secOf(d[k]) || '-'}</td></tr>`).join('')}</tbody></table></div>`;
const chk = '<span class="sh-chk">Check first</span>';

const nav = '<div class="hl-states" id="shStates" hidden><button type="button" data-s="all" aria-pressed="true">All states</button>' +
  D.map(d => `<button type="button" data-s="${slug(d.n)}" aria-pressed="false">${d.n}</button>`).join('') + '</div>\n' +
  '  <div class="hl-bar" id="shBar" hidden><select id="shPick" class="hl-pick" aria-label="Choose a state"><option value="all">All states</option>' +
  D.map(d => `<option value="${slug(d.n)}">${d.n}</option>`).join('') + '</select></div>';

const table = `<div class="sh-sec" id="sh-all">
  <div class="hl-scroll" tabindex="0" role="region" aria-label="All states, working hours and leave"><table class="hl-table sh-all"><thead><tr>${H.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>
${D.map(d => `<tr><th scope="row"><a href="#${slug(d.n)}">${d.n}</a>${d.warn ? ' ' + chk : ''}</th>${d.repealed ? `<td colspan="7">${esc(d.q[0])}</td>` : [0,1,2,3,5,6,4].map(k => k === 4 && YR[LV[d.n][2][0]] ? YR[LV[d.n][2][0]][0] : d.q[k]).map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
  </tbody></table></div>
  <p class="cc-note">CL is casual leave, SL is sick leave and PL or EL is privilege or earned leave, all in days a year. Spread-over is the time from start to finish, with breaks. "None fixed" means the Act gives no separate number. "Check first" marks a state where a change is waiting to start, or where one point is not fully confirmed. PL marked "About" is for a full year on a 6-day week. Open the state for a 5-day week, the section numbers and the details.</p>
  </div>`;

const secs = D.map(d => `<section class="sh-sec sh-one" id="${slug(d.n)}">
  <h3>${d.n}${d.warn ? ' ' + chk : ''}</h3>
  <p class="sh-act">${esc(d.act)}</p>
  ${d.repealed ? `<p class="cc-note">${esc(d.who)} <a href="#osh-code">See the OSH Code rules</a>.</p>` :
  `<p class="sh-who"><strong>Applies to:</strong> ${esc(d.who)}</p>
  ${leaveT(d)}
  <p class="sh-sec-no">Leave section in the Act: s.${secOf(d.el)}.${yrNote(LV[d.n][2][0])}</p>
  ${hoursT(d)}
  <p class="sh-new"><strong>Latest change:</strong> ${esc(d.latest)}</p>${d.note ? `\n  <p class="sh-note"><strong>Please note:</strong> ${esc(d.note)}</p>` : ''}`}
  </section>`).join('\n  ');

const A = '<!-- STATE-HOURS:START -->', B = '<!-- STATE-HOURS:END -->';
const src = fs.readFileSync(F, 'utf8'), i = src.indexOf(A), j = src.indexOf(B);
if (i < 0 || j < 0) throw new Error('markers missing');
fs.writeFileSync(F, src.slice(0, i + A.length) + '\n  ' + nav + '\n  ' + table + '\n  ' + secs + '\n  ' + src.slice(j));
console.log('built', D.length, 'states');
