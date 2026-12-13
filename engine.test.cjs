'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
require('./engine.js');
const { evaluate, plans } = globalThis.OpenTaskEngine;

// 固定验收样例，避免用引擎的计分公式反推期望值。
const cases = [
  // mask, 报价, 工期, 得分, 收款人
  [0, 5000, 5, 60, []],
  [1, 4400, 5, 63, ['林舟']],
  [2, 4400, 5, 63, ['初七']],
  [3, 3800, 4, 69, ['林舟', '初七']],
  [4, 4400, 5, 63, ['阿禾']],
  [5, 3800, 4, 69, ['林舟', '阿禾']],
  [6, 3800, 4, 69, ['初七', '阿禾']],
  [7, 3200, 3, 75, ['林舟', '初七', '阿禾']],
];

const expectedRows = [
  ['OT-01', '3.3 V', '0.05 mA', 2],
  ['OT-02', '1.8 V', '0.3 mA', 4],
  ['OT-03', '5 V', '1.25 mA', 8],
  ['OT-04', '2.5 V', '0.08 mA', 6],
  ['OT-05', '1.2 V', '2 mA', 3],
].flatMap(([part, voltage, current, page]) => [
  { part, field: '供电电压', value: voltage, page, expectedPage: page, ok: true },
  { part, field: '静态电流', value: current, page, expectedPage: page, ok: true },
]);

for (const [fault, label] of [['', '正常'], ['wrong', '错误页码'], ['unlicensed', '定位模块未授权']]) {
  test(label + ' | 组合完整、降序排名与首选方案', () => {
    const list = plans(fault);
    assert.deepEqual(list.map(p => p.mask).sort((a, b) => a - b), cases.map(c => c[0]));
    assert.ok(list.every((p, i) => !i || list[i - 1].score >= p.score));
    const eligible = list.filter(p => p.passed);
    if (fault === 'wrong') {
      assert.equal(eligible.length, 0);
    } else {
      assert.equal(eligible.length, fault === 'unlicensed' ? 4 : 8);
      assert.equal(list[0].mask, fault === 'unlicensed' ? 6 : 7);
      assert.equal(list[0].passed, true);
    }
    for (const reuse of [false, true]) {
      assert.deepEqual(evaluate(reuse, fault), list.find(p => p.mask === (reuse ? 7 : 0)));
    }
  });

  for (const [mask, cost, days, score, names] of cases) {
    test(label + ' | mask=' + mask, () => {
      const p = plans(fault).find(plan => plan.mask === mask);
      assert.ok(p);
      assert.equal(p.cost, cost);
      assert.equal(p.days, days);
      assert.equal(p.cost + p.saved, 5000);
      assert.deepEqual(p.splits, names.map(name => ({ name, amount: 200 })));
      assert.equal(p.splits.reduce((sum, s) => sum + s.amount, 0), p.license);
      assert.equal(p.cost, 2100 + 300 + 200 + (3 - names.length) * 800 + p.license);

      const wrong = fault === 'wrong';
      const authorized = fault !== 'unlicensed' || !names.includes('林舟');
      const rows = structuredClone(expectedRows);
      if (wrong) Object.assign(rows[0], { page: 3, ok: false });
      assert.deepEqual(p.rows, rows);
      assert.equal(p.total, 10);
      assert.equal(p.correct, wrong ? 9 : 10);
      // 9/10 仍满足准确率门槛，但页码不一致会单独否决方案。
      assert.deepEqual(p.checks.map(c => c.ok), [true, !wrong, authorized, true, true]);
      assert.equal(p.passed, !wrong && authorized);
      assert.equal(p.score, !wrong && authorized ? score : 0);
    });
  }

  test(label + ' | 重复运行、切换故障与结果隔离', () => {
    const first = plans(fault);
    const snapshot = structuredClone(first);
    for (const other of ['', 'wrong', 'unlicensed']) plans(other);
    assert.deepEqual(first, snapshot);
    assert.deepEqual(plans(fault), snapshot);
    for (const p of first) {
      p.rows[0].page = -1;
      p.checks[0].ok = false;
      p.splits.length = 0;
    }
    assert.deepEqual(plans(fault), snapshot);
    assert.deepEqual(evaluate(), plans()[0]);
  });
}
