'use strict';
const store = 'opencampus.v1',
  e = escapeHTML;
let weekly = location.hash === '#week';
let day = stamp(new Date()),
  editing,
  room = '';
const standard = ['Design Studio', 'Lecture Hall A', 'Seminar Room'];
const samples = [
  ['09:00', '10:15', 'Design systems lab', 0, 'Bring a laptop for the interface critique.'],
  ['11:00', '12:00', 'Robotics club', 1, 'Sensor calibration and demo runs.'],
  ['14:00', '15:30', 'Open source study group', 2, 'Find your first issue and pair up.'],
  ['10:00', '11:30', 'Product design review', 0, '', 1],
  ['15:30', '17:00', 'Career talks', 1, '', 2],
  ['14:00', '15:00', 'Campus radio', 2, '', -1],
].map(([start, end, title, r, details, offset = 0]) => ({
  day: move(day, offset),
  id: uid(),
  start,
  end,
  title,
  room: standard[r],
  details,
  sample: true,
}));
let events = restore(store, samples);
if (!events.length || events[0] === samples[0]) save(store, events);
const pretty = (day, opts) => new Date(day + 'T12:00').toLocaleDateString('en-GB', opts);
const today = () => stamp(new Date());
function rooms() {
  return [...new Set([...standard, ...events.map((v) => v.room)])];
}
function visible() {
  return events.filter((v) => !room || v.room === room);
}
function agenda() {
  return visible()
    .filter((v) => v.day === day)
    .sort((a, b) => a.start.localeCompare(b.start));
}
function render() {
  const dates = weekDays(day);
  $('#range').textContent = pretty(day, { month: 'long', year: 'numeric' });
  $('#heading').textContent = pretty(day, { weekday: 'long', day: 'numeric', month: 'short' });
  $('#jump').value = day;
  let total = 0;
  $('#week').innerHTML = Array.from({ length: 7 }, (_, i) => {
    const key = dates[i],
      count = visible().filter((ev) => ev.day === key).length;
    total += count;
    return (
      '<button data-date="' +
      key +
      '" aria-pressed="' +
      (key === day) +
      '" ' +
      (key === today() ? 'aria-current="date"' : '') +
      '>' +
      pretty(key, { weekday: 'short' }) +
      '<b>' +
      Number(key.slice(-2)) +
      '</b><small>' +
      count +
      ' <span class="desktop">' +
      (count === 1 ? 'event' : 'events') +
      '</span></small></button>'
    );
  }).join('');
  $('#summary').textContent =
    total + ' ' + (total === 1 ? 'event' : 'events') + ' this week' + (room ? ' in ' + room : '');
  if (!rooms().includes(room)) room = '';
  $('#options').innerHTML = rooms()
    .map((r) => '<option value="' + e(r) + '">' + e(r) + '</option>')
    .join('');
  $('#filter').innerHTML = '<option value="">All rooms</option>' + $('#options').innerHTML;
  $('#filter').value = room;
  const palette = [
    ['#376bba', '#eef5ff'],
    ['#a36424', '#fff5df'],
    ['#138474', '#e8f9f3'],
    ['#8850cb', '#f7f2ff'],
  ];
  $('#agenda').innerHTML =
    agenda()
      .map((ev) => {
        const [tone, shade] = palette[rooms().indexOf(ev.room) % palette.length];
        return (
          '<div class="event"><time>' +
          ev.start +
          '</time><button data-id="' +
          ev.id +
          '" style="--tone:' +
          tone +
          ';--shade:' +
          shade +
          '">' +
          e(ev.room) +
          ' · ' +
          ev.start +
          ' – ' +
          ev.end +
          (ev.sample ? ' · Sample' : '') +
          '<strong>' +
          e(ev.title) +
          '</strong><p>' +
          e(ev.details) +
          '</p><small>Edit event ↗</small></button></div>'
        );
      })
      .join('') || '<p class="muted">Nothing scheduled. Add an event to plan your day.</p>';
  $('#export').disabled = !agenda().length;
  $('#removeSamples').hidden = $('#clear').hidden = !events.some((v) => v.sample);
  availability();
  renderWeek(dates);
}
function availability() {
  const at = $('#at').value;
  $('#rooms').innerHTML = at
    ? rooms()
        .map((r) => {
          const used = events.find((v) => v.room === r && v.day === day && v.start <= at && v.end > at);
          return (
            '<div class="row"><b>' +
            e(r) +
            '</b><span class="pill ' +
            (used ? 'busy' : '') +
            '">' +
            (used ? 'Until ' + used.end : 'Free') +
            '</span></div>'
          );
        })
        .join('')
    : 'Choose a time.';
}
function edit(ev) {
  editing = ev;
  const form = $('#form').elements,
    values = ev || { title: '', day, room: room || standard[0], start: '10:00', end: '11:00', details: '' };
  for (const k of ['day', 'title', 'room', 'start', 'end', 'details']) form[k].value = values[k];
  form.weeks.value = 1;
  $('#recurrence').hidden = Boolean(ev);
  $('#remove').hidden = !ev;
  $('#formTitle').textContent = ev ? 'Edit event' : 'New event';
  $('#error').textContent = '';
  $('#dialog').showModal();
}
$('#new').onclick = () => edit();
$('#cancel').onclick = () => $('#dialog').close();
function commit(next) {
  events = next;
  const saved = save(store, events);
  $('#dialog').close();
  if (!rooms().includes(room)) room = '';
  render();
  return saved;
}
$('#form').onsubmit = (evt) => {
  evt.preventDefault();
  const values = Object.fromEntries(new FormData(evt.target));
  values.title = values.title.trim();
  values.room = rooms().find((r) => roomKey(r) === roomKey(values.room)) || values.room.trim();
  values.id = editing?.id || uid();
  const count = editing ? 1 : Number(values.weeks);
  delete values.weeks;
  const result = planSeries(events, values, count);
  const error =
    !values.title || !values.room
      ? 'Enter a name and room.'
      : values.start >= values.end
        ? 'The end must be later on the same day.'
        : result.error;
  if (error) {
    $('#error').textContent = error;
    return;
  }
  day = values.day;
  room = '';
  const batch = result.batch.map((item, i) => (i ? { ...item, id: uid() } : item));
  if (batch.length > 1) weekly = true;
  if (commit(events.filter((v) => v !== editing).concat(batch)) && batch.length > 1)
    notice('Saved ' + batch.length + ' classes through ' + batch.at(-1).day + '.');
};
$('#remove').onclick = () => {
  if (editing && confirm('Delete this event?')) commit(events.filter((v) => v !== editing));
};
$('#removeSamples').onclick = $('#clear').onclick = () => commit(events.filter((v) => !v.sample));
$('#agenda').onclick = (evt) => {
  const btn = evt.target.closest('button');
  if (btn) edit(events.find((v) => v.id === btn.dataset.id));
};
$('#at').oninput = availability;
$('#filter').onchange = (ev) => {
  room = ev.target.value;
  render();
};
function go(key) {
  if (key && key >= '1900-01-01' && key <= '2200-12-31' && /^\d{4}-\d\d-\d\d$/.test(key)) {
    day = key;
    render();
  }
}
$('#week').onclick = (ev) => {
  const date = ev.target.closest('button')?.dataset.date;
  if (date) {
    weekly = false;
    go(date);
  }
};
$('#jump').onchange = (ev) => go(ev.target.value);
$('#today').onclick = () => go(today());
$('#prev').onclick = () => go(move(day, -7));
$('#next').onclick = () => go(move(day, 7));
$('#export').onclick = () => download('campus-' + day + '.ics', calendar(agenda()), 'text/calendar');
render();

function renderWeek(dates) {
  $('.layout').hidden = weekly;
  $('#week').hidden = weekly;
  $('#timetable').hidden = $('#printWeek').hidden = !weekly;
  for (const [id, active] of [
    ['dayView', !weekly],
    ['weekView', weekly],
  ]) {
    $('#' + id).classList.toggle('active', active);
    $('#' + id).setAttribute('aria-pressed', String(active));
  }
  if (!weekly) return;
  $('#weekRoom').innerHTML = $('#filter').innerHTML;
  $('#weekRoom').value = room;
  const format = (d) => pretty(d, { month: 'short', day: 'numeric', year: 'numeric' });
  $('#weekTitle').textContent = format(dates[0]) + ' – ' + format(dates[6]);
  const mins = (t) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
  let total = 0,
    count = 0;
  const eventsInView = visible();
  $('#columns').innerHTML = dates
    .map((date) => {
      const list = eventsInView.filter((v) => v.day === date).sort((a, b) => a.start.localeCompare(b.start));
      count += list.length;
      const rows = list
        .map((ev) => {
          total += mins(ev.end) - mins(ev.start);
          return (
            '<button class="room' +
            (rooms().indexOf(ev.room) % 3) +
            '" data-event="' +
            e(ev.id) +
            '"><time>' +
            e(ev.start) +
            ' – ' +
            e(ev.end) +
            '</time><strong>' +
            e(ev.title) +
            '</strong><small>' +
            e(ev.room) +
            (ev.sample ? ' · Sample' : '') +
            '</small></button>'
          );
        })
        .join('');
      return (
        '<section><h3>' +
        pretty(date, { weekday: 'short', day: 'numeric' }) +
        '</h3>' +
        rows +
        '<button class="add" data-add="' +
        date +
        '" aria-label="Add event on ' +
        date +
        '">＋ Add</button></section>'
      );
    })
    .join('');
  $('#hours').textContent =
    count +
    ' events · ' +
    Math.floor(total / 60) +
    ' h ' +
    (total % 60) +
    ' min scheduled' +
    (room ? ' · ' + room : ' · All rooms');
}
$('#columns').onclick = (evt) => {
  const button = evt.target.closest('button');
  if (!button) return;
  if (button.dataset.add) {
    edit();
    $('#form').elements.day.value = button.dataset.add;
  } else edit(events.find((ev) => ev.id === button.dataset.event));
};
$('#weekRoom').onchange = $('#filter').onchange;
$('#printWeek').onclick = () => window.print();
$('#dayView').onclick = () => {
  weekly = false;
  render();
};
$('#weekView').onclick = () => {
  weekly = true;
  render();
};
