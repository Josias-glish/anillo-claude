const assert = require('assert');
const { toView } = require('./usage');

const v = toView({ five_hour: { utilization: 64.4, resets_at: 'x' }, seven_day: { utilization: 120 } });
assert.strictEqual(v.five.left, 36);
assert.strictEqual(v.five.resetsAt, 'x');
assert.strictEqual(v.week.left, 0);           // nunca negativo
assert.strictEqual(toView({}).five.left, 100); // sin datos = lleno
console.log('ok');
