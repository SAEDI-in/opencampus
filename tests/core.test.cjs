const test = require('node:test'),
  assert = require('node:assert/strict');
const { move, conflict, calendar } = require('../calendar.js');
const event = {
  id: 'a',
  title: 'Lab, hall',
  day: '2028-02-28',
  room: 'Lab A',
  start: '09:00',
  end: '10:00',
  details: 'First\nSecond',
};
const clash = (changes) => conflict([event], { ...event, id: 'b', ...changes });
test('overlapping room reservations conflict regardless of case', () => {
  assert.ok(clash({ room: ' lab   a ' }));
  assert.ok(clash({ start: '09:59', end: '11:00' }));
  assert.ok(clash({ start: '08:00', end: '12:00' }));
});
test('adjacent events, editing and other rooms are allowed', () => {
  for (const changes of [
    { start: '10:00', end: '11:00' },
    { room: 'Lab B' },
    { id: 'a' },
    { day: '2028-02-29' },
  ])
    assert.equal(clash(changes), undefined);
});
test('leap days and year boundaries', () => {
  assert.equal(move(event.day, 1), '2028-02-29');
  assert.equal(move('2027-12-31', 1), '2028-01-01');
});
test('calendar export keeps local time, escapes separators and preserves a stable event ID', () => {
  const ics = calendar([event]);
  assert.ok(ics.includes('SUMMARY:Lab\\, hall\r\n'));
  assert.ok(ics.includes('DESCRIPTION:First\\nSecond'));
  assert.ok(ics.includes('DTSTART:20280228T090000'));
  assert.ok(ics.includes('UID:a@opencampus'));
});
