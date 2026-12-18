'use strict';
function stamp(day) {
  return [
    day.getFullYear(),
    String(day.getMonth() + 1).padStart(2, '0'),
    String(day.getDate()).padStart(2, '0'),
  ].join('-');
}
function move(day, n) {
  const date = new Date(day + 'T12:00');
  date.setDate(date.getDate() + n);
  return stamp(date);
}
function roomKey(room) {
  return room.trim().replace(/\s+/g, ' ').toLowerCase();
}
function conflict(events, proposal) {
  return events.find(
    (event) =>
      event.id !== proposal.id &&
      event.day === proposal.day &&
      roomKey(event.room) === roomKey(proposal.room) &&
      event.start < proposal.end &&
      proposal.start < event.end,
  );
}
function calendar(events) {
  const clean = (s) =>
    s
      .replace(/\\/g, '\\\\')
      .replace(/\r?\n/g, '\\n')
      .replace(/[;,]/g, (c) => '\\' + c);
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SAEDI Labs//OpenCampus//EN'];
  for (const ev of events) {
    const date = ev.day.replaceAll('-', '') + 'T';
    lines.push(
      'BEGIN:VEVENT',
      'UID:' + ev.id + '@opencampus',
      'DTSTAMP:' +
        new Date()
          .toISOString()
          .replace(/[-:]/g, '')
          .replace(/\.\d{3}/, ''),
      'DTSTART:' + date + ev.start.replace(':', '') + '00',
      'DTEND:' + date + ev.end.replace(':', '') + '00',
      'SUMMARY:' + clean(ev.title),
      'LOCATION:' + clean(ev.room),
      'DESCRIPTION:' + clean(ev.details),
      'END:VEVENT',
    );
  }
  return lines.concat('END:VCALENDAR', '').join('\r\n');
}

function weekDays(day) {
  const monday = move(day, -((new Date(day + 'T12:00').getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, i) => move(monday, i));
}
// Validate the complete batch before the caller writes any occurrences.
function planSeries(events, values, count) {
  if (!Number.isInteger(count) || count < 1 || count > 20) return { error: 'Choose between 1 and 20 weeks.' };
  const batch = [];
  for (let i = 0; i < count; i++) {
    const day = move(values.day, 7 * i);
    if (day > '2200-12-31') return { error: 'The last class falls outside the supported date range.' };
    const item = { ...values, day };
    const clash = conflict(events, item);
    if (clash)
      return {
        error:
          'Room conflict on ' +
          day +
          ' with ' +
          clash.title +
          ' (' +
          clash.start +
          ' – ' +
          clash.end +
          '). Choose another room or time.',
      };
    batch.push(item);
  }
  return { batch };
}
if (typeof module !== 'undefined') module.exports = { stamp, move, conflict, calendar, planSeries, weekDays };
