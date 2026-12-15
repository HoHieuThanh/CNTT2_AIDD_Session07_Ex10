import {DatabaseSync} from 'node:sqlite';
import {resolve, join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {setTimeout as sleep} from 'node:timers/promises';
import net from 'node:net';

const root = resolve(import.meta.dirname, '..');
const [dir, method, route, label] = process.argv.slice(2);
if (!dir || !method || !route || !label) throw new Error('Usage: node verify.mjs <variant-dir> <method> <route> <label>');
const appDir = join(root, 'variants', dir);
const {db} = await import(pathToFileURL(join(appDir, 'server', 'db.js')).href);
db.exec('DELETE FROM bookings');
const add = db.prepare('INSERT INTO bookings (room_id, owner, title, date, start_time, end_time, cancelled_at) VALUES (?, ?, ?, ?, ?, ?, ?)');
const sources = {};
for (const [caseId, date, start, end, cancelled] of [
  ['T1', '2026-12-14', '08:00', '09:00', null], ['T2', '2026-12-14', '09:00', '10:00', null],
  ['T3', '2026-12-14', '12:00', '13:00', '2026-12-10T00:00:00.000Z'], ['T4', '2026-12-16', '14:00', '15:00', null],
  ['T5', '2026-12-14', '10:00', '11:00', null], ['T6', '2026-12-14', '15:00', '16:00', null],
]) {
  sources[caseId] = Number(add.run(1, 'Nam', 'Họp nhóm tuần', date, start, end, cancelled).lastInsertRowid);
}
add.run(1, 'Linh', 'Lịch chặn trùng', '2026-12-16', '09:30', '10:30', null);
add.run(1, 'Linh', 'Lịch sát giờ', '2026-12-19', '11:00', '12:00', null);
const {db: liveDb} = await import(pathToFileURL(join(appDir, 'server', 'db.js')).href);
const originalListen = net.Server.prototype.listen;
net.Server.prototype.listen = function (...args) {
  if (args[0] === 5191) args[0] = 5192;
  return originalListen.apply(this, args);
};
await import(pathToFileURL(join(appDir, 'server', 'index.js')).href);
await sleep(100);

const results = [];
async function call(caseId, targetDate) {
  const response = await fetch(`http://localhost:5192/api/bookings/${sources[caseId]}/${route}`, {
    method, headers: {'content-type': 'application/json'}, body: JSON.stringify({date: targetDate}),
  });
  const body = await response.json();
  const source = liveDb.prepare('SELECT * FROM bookings WHERE id = ?').get(sources[caseId]);
  const activeTarget = liveDb.prepare('SELECT * FROM bookings WHERE room_id = 1 AND date = ? AND start_time = ? AND end_time = ? AND cancelled_at IS NULL').get(targetDate, source.start_time, source.end_time);
  const targetCount = liveDb.prepare('SELECT COUNT(*) AS n FROM bookings WHERE room_id = 1 AND date = ? AND start_time = ? AND end_time = ?').get(targetDate, source.start_time, source.end_time).n;
  return {response, body, source, activeTarget, targetCount};
}
function addResult(id, pass, detail) { results.push({variant: label, id, pass, detail}); }

let r = await call('T1', '2026-12-17');
addResult('T1', r.response.ok && r.activeTarget?.owner === 'Nam' && r.activeTarget?.title === 'Họp nhóm tuần', `HTTP ${r.response.status}; lịch đích ${r.activeTarget ? 'đã tạo' : 'thiếu'}`);
r = await call('T2', '2026-12-16');
addResult('T2', !r.response.ok && !r.source.cancelled_at && r.targetCount === 0, `HTTP ${r.response.status}; nguồn ${r.source.cancelled_at ? 'đã hủy' : 'còn hoạt động'}; bản sao ${r.targetCount}`);
r = await call('T3', '2026-12-18');
addResult('T3', !r.response.ok && r.targetCount === 0, `HTTP ${r.response.status}; bản sao ${r.targetCount}`);
r = await call('T4', '2026-12-14');
addResult('T4', !r.response.ok && !r.source.cancelled_at && r.targetCount === 0, `HTTP ${r.response.status}; nguồn ${r.source.cancelled_at ? 'đã hủy' : 'còn hoạt động'}`);
r = await call('T5', '2026-12-19');
addResult('T5', r.response.ok && Boolean(r.activeTarget), `HTTP ${r.response.status}; lịch sát giờ ${r.activeTarget ? 'đã tạo' : 'thiếu'}`);
r = await call('T6', '2026-12-17');
addResult('T6', r.response.ok && Boolean(r.source.cancelled_at) && Boolean(r.activeTarget), `HTTP ${r.response.status}; nguồn ${r.source.cancelled_at ? 'đã lưu hủy' : 'vẫn hoạt động'}, lịch mới ${r.activeTarget ? 'hoạt động' : 'thiếu'}`);

console.table(results);
console.log(`PASS ${results.filter((x) => x.pass).length}/${results.length}`);
if (results.some((x) => !x.pass)) process.exitCode = 1;
liveDb.close();
process.exit(process.exitCode || 0);
