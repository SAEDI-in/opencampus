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
if (typeof module !== 'undefined') module.exports = { stamp, move, conflict, calendar };
