/* Chessable weekly checklists: public read-only, Google Sheets-backed owner edits. */
const WEEKLY_PLAN_SHEET = 'Chessable Weekly Plans';
const WEEKLY_PLAN_SEED = {
  week: '2026-12-20',
  items: [
    'Finish the video for The Chess Elevator',
    'Review The Chess Elevator down to zero pending reviews',
    'Finish Chapter 3 of the Scotch',
    'Finish reviewing Chapter 1 of Checkmate Puzzles for Beginners',
    "Complete 10 new variations in Smithy's Opening Fundamentals",
    'Review all other active courses as much as possible'
  ].map((text, i) => ({ id: 'initial-' + i, text, done: false }))
};
const wp = { token: null, rows: [], selected: '', ready: false, busy: false, error: '', creating: false, date: '', draft: '', item: '', editing: '', editText: '' };
let wpReadGeneration = 0;
function wpReset() {
  wpReadGeneration++;
  Object.assign(wp, { token: null, rows: [], selected: '', ready: false, busy: false, error: '', creating: false, date: '', draft: '', item: '', editing: '', editText: '' });
}
function wpRepaint() {
  if (tab === 'Chessable' && chessableView === 'Plans') render();
}
function wpDateShift(date, days) {
  const d = new Date(date + 'T12:00:00Z');
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
function wpCurrentWeek() {
  const p = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date());
  const get = k => p.find(x => x.type === k).value;
  const date = get('year') + '-' + get('month') + '-' + get('day');
  return wpDateShift(date, -new Date(date + 'T12:00:00Z').getUTCDay());
}
function wpValidWeek(date) {
  return /^\d{4}-\d{2}-\d{2}$/.test(date) &&
    !isNaN(new Date(date + 'T12:00:00Z').getTime()) &&
    wpDateShift(date, 0) === date && new Date(date + 'T12:00:00Z').getUTCDay() === 0;
}
function wpLabel(date) {
  const fmt = (s, options) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-CA', { ...options, timeZone: 'UTC' });
  return fmt(date, { month: 'short', day: 'numeric' }) + ' – ' + fmt(wpDateShift(date, 6), { month: 'short', day: 'numeric', year: 'numeric' });
}
function wpRange(a1) {
  return '/values/' + encodeURIComponent("'" + WEEKLY_PLAN_SHEET + "'!" + a1);
}
function wpGuard(token) {
  if (!token || ownerToken !== token || wp.token !== token) throw Error('Sign in again to continue.');
}
async function wpEnsureSheet(token) {
  const meta = await goalsApi('?fields=sheets.properties.title');
  wpGuard(token);
  if (meta.sheets?.some(s => s.properties.title === WEEKLY_PLAN_SHEET)) return;
  try {
    await goalsApi(':batchUpdate', {
      method: 'POST',
      body: JSON.stringify({ requests: [{ addSheet: { properties: { title: WEEKLY_PLAN_SHEET } } }] })
    });
  } catch (e) {
    wpGuard(token);
    const check = await goalsApi('?fields=sheets.properties.title');
    if (!check.sheets?.some(s => s.properties.title === WEEKLY_PLAN_SHEET)) throw e;
  }
  wpGuard(token);
}
async function wpRead(token) {
  wpGuard(token);
  const r = await goalsApi(wpRange('A1:C'));
  wpGuard(token);
  const rows = r.values || [];
  if (!rows.length) {
    await goalsApi(wpRange('A1:C1') + '?valueInputOption=RAW', { method: 'PUT', body: JSON.stringify({ values: [['week_start', 'checklist_json', 'updated_at']] }) });
    wpGuard(token);
    return [];
  }
  if (rows[0][0] !== 'week_start' || rows[0][1] !== 'checklist_json') throw Error('Weekly Plans sheet has unexpected headers.');
  return rows.slice(1).flatMap((row, i) => {
    if (!row.length) return [];
    const [week, json] = row;
    const items = JSON.parse(json);
    if (!wpValidWeek(week) || !Array.isArray(items) || items.some(x => !x || typeof x.id !== 'string' || typeof x.text !== 'string' || typeof x.done !== 'boolean')) {
      throw Error('Invalid saved checklist in row ' + (i + 2) + '.');
    }
    return [{ week, items, row: i + 2 }];
  });
}
async function wpAppend(token, plan) {
  wpGuard(token);
  await goalsApi(wpRange('A:C') + ':append?valueInputOption=RAW&insertDataOption=INSERT_ROWS', {
    method: 'POST', body: JSON.stringify({ values: [[plan.week, JSON.stringify(plan.items), new Date().toISOString()]] })
  });
  wpGuard(token);
}
function wpPublicRead() {
  return new Promise((resolve, reject) => {
    const callback = 'weeklyPlans_' + crypto.randomUUID().replace(/-/g, '');
    const script = document.createElement('script');
    let settled = false;
    const timer = setTimeout(() => finish(Error('Connection timed out.')), 15000);
    function finish(error, rows) {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      script.remove();
      delete window[callback];
      if (error) reject(error); else resolve(rows);
    }
    window[callback] = payload => {
      const rows = payload?.weeklyPlans;
      if (payload?.success !== true || !Array.isArray(rows) || rows.some(r =>
        !r || !wpValidWeek(r.week) || !Array.isArray(r.items) ||
        r.items.some(x => !x || typeof x.id !== 'string' || typeof x.text !== 'string' || typeof x.done !== 'boolean')
      )) { finish(Error('The published weekly plans are unavailable.')); return; }
      finish(null, rows);
    };
    script.onerror = () => finish(Error('Could not connect to the published weekly plans.'));
    script.src = PUBLIC_COURSES_API + '?view=weeklyPlans&callback=' + encodeURIComponent(callback) + '&t=' + Date.now();
    document.head.appendChild(script);
  });
}
function wpApplyRows(rows) {
  wp.rows = rows;
  wp.ready = true;
  const current = wpCurrentWeek();
  if (!rows.some(r => r.week === wp.selected)) wp.selected = rows.some(r => r.week === current) ? current : [...rows].sort((a,b) => b.week.localeCompare(a.week))[0]?.week || '';
}
async function wpLoad() {
  const token = ownerToken;
  if (wp.busy) return;
  const generation = ++wpReadGeneration;
  wp.token = token;
  wp.busy = true;
  wp.error = '';
  try {
    if (!token) {
      const rows = await wpPublicRead();
      if (generation === wpReadGeneration && !ownerToken) wpApplyRows(rows);
      return;
    }
    await wpEnsureSheet(token);
    let rows = await wpRead(token);
    if (!rows.some(r => r.week === WEEKLY_PLAN_SEED.week)) {
      await wpAppend(token, WEEKLY_PLAN_SEED);
      rows = await wpRead(token);
    }
    if (generation === wpReadGeneration && ownerToken === token) wpApplyRows(rows);
  } catch (e) {
    if (generation === wpReadGeneration && ownerToken === token) wp.error = e.message;
  } finally {
    if (generation === wpReadGeneration && ownerToken === token) { wp.busy = false; wpRepaint(); }
  }
}
async function wpMutate(mutation, kind) {
  const token = ownerToken;
  if (!token || wp.busy || !wp.ready || wp.token !== token) return;
  wp.busy = true;
  wp.error = '';
  wpRepaint();
  try {
    const rows = await wpRead(token);
    const plan = mutation(rows);
    if (!plan) return;
    if (plan.row) {
      wpGuard(token);
      await goalsApi(wpRange('B' + plan.row + ':C' + plan.row) + '?valueInputOption=RAW', {
        method: 'PUT', body: JSON.stringify({ values: [[JSON.stringify(plan.items), new Date().toISOString()]] })
      });
    } else {
      await wpAppend(token, plan);
    }
    wpGuard(token);
    wp.rows = await wpRead(token);
    wp.selected = plan.week;
    if (kind === 'create') { wp.creating = false; wp.date = wp.draft = ''; }
    if (kind === 'add') wp.item = '';
    if (kind === 'edit') { wp.editing = ''; wp.editText = ''; }
  } catch (e) {
    if (wp.token === token) wp.error = e.message;
  } finally {
    if (wp.token === token) { wp.busy = false; wpRepaint(); }
  }
}
function wpEditGoal(rows, week, id, text) {
  const latest = rows.find(r => r.week === week);
  const item = latest?.items.find(x => x.id === id);
  if (!item) throw Error('This goal no longer exists.');
  const clean = text.trim();
  if (!clean || clean.length > 400) throw Error('Enter a goal between 1 and 400 characters.');
  item.text = clean;
  return latest;
}
function wpNewItem(text) {
  return { id: crypto.randomUUID(), text, done: false };
}
function wpNextWeek() {
  let date = wpCurrentWeek();
  while (wp.rows.some(r => r.week === date)) date = wpDateShift(date, 7);
  return date;
}
function renderWeeklyPlans(el) {
  if (wp.token !== ownerToken) wpReset();
  const signedIn = Boolean(ownerToken);
  if (!wp.ready && !wp.busy && !wp.error) wpLoad();
  const rows = wp.rows;
  const plan = rows.find(r => r.week === wp.selected);
  const editable = signedIn && wp.ready && !wp.busy;
  const disabled = editable ? '' : 'disabled';
  const done = plan?.items.filter(x => x.done).length || 0;
  const total = plan?.items.length || 0;
  el.innerHTML = `<div class="heading"><div><h1>Weekly plans</h1><div class="muted">Set Chessable goals and track your progress each week.</div></div></div>
    ${renderChessableNav()}
    ${!signedIn ? '<div class="notice">Sign in with Google to check off or edit goals, save progress and create future plans.</div>' : ''}
    ${wp.error ? `<div class="notice" role="alert">Could not save or load weekly plans: ${esc(wp.error)} <button class="btn" id="wpRetry">Reload plans</button></div>` : ''}
    ${!wp.ready ? (wp.busy ? '<section class="panel" role="status">Loading weekly plans…</section>' : '') : `
    <section class="panel wp-toolbar"><div class="tools">
      <label for="wpWeek">Week</label>
      <select id="wpWeek" ${wp.busy ? 'disabled' : ''}>${[...rows].sort((a,b) => b.week.localeCompare(a.week)).map(r => `<option value="${esc(r.week)}" ${r.week === plan?.week ? 'selected' : ''}>${esc(wpLabel(r.week))}${r.week === wpCurrentWeek() ? ' · This week' : ''}</option>`).join('')}</select>
      ${signedIn ? `<button type="button" id="wpCreate" ${disabled}>+ New weekly plan</button>` : ''}
      <button type="button" id="wpRefresh" ${wp.busy ? 'disabled' : ''}>Refresh</button>
    </div></section>
    ${signedIn && wp.creating ? `<section class="panel"><h2>New weekly plan</h2><form id="wpNewForm" class="wp-form">
      <label for="wpDate">Week begins (Sunday)</label><input type="date" id="wpDate" value="${esc(wp.date)}" required ${disabled}>
      <label for="wpDraft">Goals — one per line</label><textarea id="wpDraft" rows="6" placeholder="Finish a chapter…&#10;Review a course to zero…" required ${disabled}>${esc(wp.draft)}</textarea>
      <div class="tools"><button type="submit" ${disabled}>Create plan</button><button type="button" id="wpCancel" ${disabled}>Cancel</button></div>
    </form></section>` : ''}
    ${plan ? `<section class="panel wp-checklist"><div class="heading"><div><h2>${esc(wpLabel(plan.week))}</h2><div class="muted" role="status">${done} of ${total} complete${wp.busy ? ' · Loading…' : ''}</div></div><strong>${total ? Math.round(done / total * 100) : 0}%</strong></div>
      <div class="bar" role="progressbar" aria-label="Weekly progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${total ? Math.round(done / total * 100) : 0}"><div class="fill" style="width:${total ? done/total*100 : 0}%"></div></div>
      <div class="wp-items">${plan.items.map((x, i) => signedIn && wp.editing === x.id
        ? `<form id="wpEditForm" class="wp-form wp-edit-row"><label for="wpEditText">Edit goal</label><input id="wpEditText" value="${esc(wp.editText)}" maxlength="400" required ${disabled}><div class="tools"><button type="submit" ${disabled}>Save changes</button><button type="button" id="wpEditCancel" ${disabled}>Cancel</button></div></form>`
        : `<div class="wp-goal-row"><label class="wp-item ${x.done ? 'wp-done' : ''}"><input type="checkbox" data-wp-index="${i}" ${x.done ? 'checked' : ''} ${disabled}><span>${esc(x.text)}</span></label>${signedIn ? `<button type="button" class="wp-edit-button" data-wp-edit="${i}" aria-label="Edit goal: ${esc(x.text)}" ${disabled}>Edit</button>` : ''}</div>`).join('')}</div>
      ${signedIn ? `<form id="wpAddForm" class="tools"><input id="wpItem" aria-label="Add another goal" placeholder="Add another goal…" maxlength="400" value="${esc(wp.item)}" ${disabled} required><button type="submit" ${disabled}>Add goal</button></form>` : ''}
    </section>` : '<section class="panel">No weekly plans yet.</section>'}`}`;
  const byId = id => el.querySelector('#' + id);
  if (byId('wpRetry')) byId('wpRetry').onclick = () => { wp.error = ''; wpLoad(); wpRepaint(); };
  if (!wp.ready) return;
  byId('wpWeek').onchange = e => { wp.selected = e.target.value; wp.item = ''; wp.editing = wp.editText = ''; wpRepaint(); };
  byId('wpRefresh').onclick = () => { wpLoad(); wpRepaint(); };
  if (!editable) return;
  byId('wpCreate').onclick = () => { wp.creating = true; wp.date = wpNextWeek(); wpRepaint(); byId('wpDate')?.focus(); };
  if (byId('wpNewForm')) {
    byId('wpDate').oninput = e => { wp.date = e.target.value; };
    byId('wpDraft').oninput = e => { wp.draft = e.target.value; };
    byId('wpCancel').onclick = () => { wp.creating = false; wp.date = wp.draft = ''; wpRepaint(); };
    byId('wpNewForm').onsubmit = e => {
      e.preventDefault();
      const week = wp.date;
      const goals = wp.draft.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      if (!wpValidWeek(week)) { alert('Choose a Sunday for the start of the week.'); return; }
      if (!goals.length || goals.length > 50 || goals.some(s => s.length > 400)) { alert('Enter 1–50 goals, each no longer than 400 characters.'); return; }
      wpMutate(rows => {
        if (rows.some(r => r.week === week)) throw Error('A plan already exists for this week. Select it from the week menu.');
        return { week, items: goals.map(wpNewItem) };
      }, 'create');
    };
  }
  if (!plan) return;
  el.querySelectorAll('[data-wp-index]').forEach(box => {
    box.onchange = () => {
      const id = plan.items[Number(box.dataset.wpIndex)].id;
      const checked = box.checked;
      wpMutate(rows => {
        const latest = rows.find(r => r.week === plan.week);
        const item = latest?.items.find(x => x.id === id);
        if (!item) throw Error('This goal no longer exists.');
        item.done = checked;
        return latest;
      });
    };
  });
  el.querySelectorAll('[data-wp-edit]').forEach(button => {
    button.onclick = () => {
      const item = plan.items[Number(button.dataset.wpEdit)];
      wp.editing = item.id;
      wp.editText = item.text;
      wpRepaint();
      byId('wpEditText')?.focus();
    };
  });
  if (byId('wpEditForm')) {
    byId('wpEditText').oninput = e => { wp.editText = e.target.value; };
    byId('wpEditCancel').onclick = () => { wp.editing = wp.editText = ''; wpRepaint(); };
    byId('wpEditForm').onsubmit = e => {
      e.preventDefault();
      const text = wp.editText.trim(), id = wp.editing;
      if (!text || text.length > 400) { alert('Enter a goal between 1 and 400 characters.'); return; }
      wpMutate(rows => wpEditGoal(rows, plan.week, id, text), 'edit');
    };
  }
  byId('wpItem').oninput = e => { wp.item = e.target.value; };
  byId('wpAddForm').onsubmit = e => {
    e.preventDefault();
    const text = wp.item.trim();
    if (!text) return;
    wpMutate(rows => {
      const latest = rows.find(r => r.week === plan.week);
      if (!latest) throw Error('This plan no longer exists.');
      if (latest.items.length >= 50) throw Error('A weekly plan can contain up to 50 goals.');
      latest.items.push(wpNewItem(text));
      return latest;
    }, 'add');
  };
}
