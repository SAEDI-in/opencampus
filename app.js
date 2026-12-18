'use strict';
const store = 'opencampus.v1',
  e = escapeHTML;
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
  const start = move(day, -((new Date(day + 'T12:00').getDay() + 6) % 7));
  $('#range').textContent = pretty(day, { month: 'long', year: 'numeric' });
  $('#heading').textContent = pretty(day, { weekday: 'long', day: 'numeric', month: 'short' });
  $('#jump').value = day;
  let total = 0;
  $('#week').innerHTML = Array.from({ length: 7 }, (_, i) => {
    const key = move(start, i),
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
  $('#clear').hidden = !events.some((v) => v.sample);
  availability();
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
  $('#remove').hidden = !ev;
  $('#formTitle').textContent = ev ? 'Edit event' : 'New event';
  $('#error').textContent = '';
  $('#dialog').showModal();
}
$('#new').onclick = () => edit();
$('#cancel').onclick = () => $('#dialog').close();
function commit(next) {
  events = next;
  save(store, events);
  $('#dialog').close();
  if (!rooms().includes(room)) room = '';
  render();
}
$('#form').onsubmit = (evt) => {
  evt.preventDefault();
  const values = Object.fromEntries(new FormData(evt.target));
  values.title = values.title.trim();
  values.room = rooms().find((r) => roomKey(r) === roomKey(values.room)) || values.room.trim();
  values.id = editing?.id || uid();
  const clash = conflict(events, values);
  const error =
    !values.title || !values.room
      ? 'Enter a name and room.'
      : values.start >= values.end
        ? 'The end must be later on the same day.'
        : clash
          ? 'Room conflict with ' +
            clash.title +
            ' (' +
            clash.start +
            ' – ' +
            clash.end +
            '). Choose another room or time.'
          : '';
  if (error) {
    $('#error').textContent = error;
    return;
  }
  day = values.day;
  room = '';
  commit(events.filter((v) => v !== editing).concat(values));
};
$('#remove').onclick = () => {
  if (editing && confirm('Delete this event?')) commit(events.filter((v) => v !== editing));
};
$('#clear').onclick = () => commit(events.filter((v) => !v.sample));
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
  if (key && /^\d{4}-\d\d-\d\d$/.test(key)) {
    day = key;
    render();
  }
}
$('#week').onclick = (ev) => go(ev.target.closest('button')?.dataset.date);
$('#jump').onchange = (ev) => go(ev.target.value);
$('#today').onclick = () => go(today());
$('#prev').onclick = () => go(move(day, -7));
$('#next').onclick = () => go(move(day, 7));
$('#export').onclick = () => download('campus-' + day + '.ics', calendar(agenda()), 'text/calendar');
render();
