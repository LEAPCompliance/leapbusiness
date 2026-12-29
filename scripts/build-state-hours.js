/* Writes the state-wise working hours and leave block into knowledge/working-hours-overtime/index.html
   between the STATE-HOURS markers. Data: scripts/state-hours-data.js. Run: node scripts/build-state-hours.js */
const fs = require('fs'), path = require('path');
const D = require('./state-hours-data.js');
const F = path.join(__dirname, '../knowledge/working-hours-overtime/index.html');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const slug = s => s.toLowerCase().replace(/[^a-z]+/g, '-');
const H = ['State', 'Hours a day / week', 'Rest break', 'Spread-over', 'Overtime limit', 'Earned leave a year', 'Casual leave', 'Sick leave'];
const ROWS = [['Applies to', 'who'], ['Working hours', 'hours'], ['Rest break', 'rest'], ['Spread-over (start to finish, with breaks)', 'spread'], ['Overtime limit', 'ot'], ['Overtime rate', 'rate'], ['Earned or privilege leave', 'el'], ['Carry forward of earned leave', 'cf'], ['Casual leave', 'cl'], ['Sick leave', 'sl'], ['Latest change', 'latest']];
const chk = '<span class="sh-chk">Check first</span>';

const nav = '<div class="hl-states" id="shStates" hidden><button type="button" data-s="all" aria-pressed="true">All states</button>' +
  D.map(d => `<button type="button" data-s="${slug(d.n)}" aria-pressed="false">${d.n}</button>`).join('') + '</div>\n' +
  '  <div class="hl-bar" id="shBar" hidden><select id="shPick" class="hl-pick" aria-label="Choose a state"><option value="all">All states</option>' +
  D.map(d => `<option value="${slug(d.n)}">${d.n}</option>`).join('') + '</select></div>';

const table = `<div class="sh-sec" id="sh-all">
  <div class="hl-scroll" tabindex="0" role="region" aria-label="All states, working hours and leave"><table class="hl-table sh-all"><thead><tr>${H.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>
${D.map(d => `<tr><th scope="row"><a href="#${slug(d.n)}">${d.n}</a>${d.warn ? ' ' + chk : ''}</th>${d.repealed ? `<td colspan="7">${esc(d.q[0])}</td>` : d.q.map(c => `<td>${esc(c)}</td>`).join('')}</tr>`).join('\n')}
  </tbody></table></div>
  <p class="cc-note">Leave is in days a year. "None fixed" means the Act gives no separate number. "Check first" marks a state where a change is waiting to start, or where one point is not fully confirmed. Open the state for the section numbers and the details.</p>
  </div>`;

const secs = D.map(d => `<section class="sh-sec sh-one" id="${slug(d.n)}">
  <h3>${d.n}${d.warn ? ' ' + chk : ''}</h3>
  <p class="sh-act">${esc(d.act)}</p>
  ${d.repealed ? `<p class="cc-note">${esc(d.who)} <a href="#osh-code">See the OSH Code rules</a>.</p>` :
  `<div class="hl-scroll"><table class="hl-table sh-det"><tbody>${ROWS.map(([l, k]) => `<tr><th scope="row">${l}</th><td>${esc(d[k])}${/[.]$/.test(d[k]) ? '' : '.'}</td></tr>`).join('')}</tbody></table></div>${d.note ? `\n  <p class="sh-note"><strong>Please note:</strong> ${esc(d.note)}</p>` : ''}`}
  </section>`).join('\n  ');

const A = '<!-- STATE-HOURS:START -->', B = '<!-- STATE-HOURS:END -->';
const src = fs.readFileSync(F, 'utf8'), i = src.indexOf(A), j = src.indexOf(B);
if (i < 0 || j < 0) throw new Error('markers missing');
fs.writeFileSync(F, src.slice(0, i + A.length) + '\n  ' + nav + '\n  ' + table + '\n  ' + secs + '\n  ' + src.slice(j));
console.log('built', D.length, 'states');
