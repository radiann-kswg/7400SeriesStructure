// 素子図の索引 families/r48.json を、ファイル・回路図・カタログ・実行系と突き合わせる。
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { definitions } from '../js/catalog.generated.mjs';
import { Circuit } from '../js/index.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const { virtualCatalog, families, patterns } = JSON.parse(read('families/r48.json'));

assert(read(virtualCatalog).includes('export const definitions'));

// families/ の図は、すべて 1 回以上索引にある。索引にない図も、図のない索引も認めない。
const figures = value => typeof value === 'string' ? value.endsWith('.kicad_sch') ? [value] : []
  : value && typeof value === 'object' ? Object.values(value).flatMap(figures) : [];
for (const [name, family] of Object.entries(families)) {
  const drawn = readdirSync(new URL(`families/${name}/`, root)).filter(file => file.endsWith('.kicad_sch'));
  assert.deepEqual([...new Set(figures(family))].sort(), drawn.map(file => `families/${name}/${file}`).sort());
}
const directories = readdirSync(new URL('families/', root), { withFileTypes: true }).filter(entry => entry.isDirectory());
assert.deepEqual(Object.keys(families).sort(), directories.map(entry => entry.name).sort());

// 演算子と入力数は、図の型番のカタログ（74LS02 → 74x02）にある組と一致する。
const gatesOf = id => definitions.find(([key]) => key === id)[3].map(row => row.split('|'));
const has = (id, operator, inputs) => gatesOf(id).some(([op, , nets]) =>
  op === operator && (inputs === undefined || nets.split(' ').length === inputs));
const operators = new Set(definitions.flatMap(([, , , gates]) => gates.map(row => row.split('|')[0])));
const id = example => example.replace(/^74[A-Z]*/, '74x');
for (const family of Object.values(families)) {
  for (const group of [family.gates, family.schmitt, family.outputs]) {
    for (const [operator, { inputs, logic, example }] of Object.entries(group ?? {})) {
      assert(operators.has(operator), operator);
      if (example) assert(has(id(example), operator, inputs), example);
      if (example && logic) assert(logic === 'BUF' || has(id(example), logic), example);
    }
  }
}

// 構造の型の部品数は回路図の記号と一致する。
for (const { components, figure } of Object.values(patterns)) {
  const counted = {};
  for (const [, symbol] of read(figure).matchAll(/\(lib_id "structures:([A-Z]+)\d*"\)/g)) {
    counted[symbol] = (counted[symbol] ?? 0) + 1;
  }
  assert.deepEqual(components, counted, figure);
}

// 型番の 1 回路と構造の型に同じ信号を順に与え、出力が一致するかを返す。
const parts = {
  AND: ['74x08', { 1: 'A', 2: 'B', 3: 'Y' }], OR: ['74x32', { 1: 'A', 2: 'B', 3: 'Y' }],
  XOR: ['74x86', { 1: 'A', 2: 'B', 3: 'Y' }], MUX: ['74x157', { 1: 'S', 2: 'A', 3: 'B', 4: 'Y', 15: 'LOW' }],
  LATCH: ['74x75', { 2: 'D', 13: 'EN', 16: 'Q' }],
  RISE: ['74x74', { 1: 'HIGH', 2: 'D', 3: 'CLK', 4: 'HIGH', 5: 'Q' }],
};
function same(operator, pattern, steps) {
  const [part, pins] = parts[operator];
  const output = Object.values(pins).includes('Q') ? 'Q' : 'Y';
  const run = (model, connections) => {
    const circuit = new Circuit();
    circuit.add('U', model, connections);
    for (const [net, value] of [['LOW', 0], ['HIGH', 1]]) {
      if (Object.values(connections).includes(net)) circuit.drive(net, value);
    }
    for (const step of steps) {
      for (const [net, value] of Object.entries(step)) circuit.drive(net, value);
      try { circuit.step(); } catch { return 'unsettled'; }
    }
    return circuit.read(output);
  };
  const nets = Object.values(pins).filter(net => !['LOW', 'HIGH'].includes(net));
  return run(part, pins) === run('pattern/' + pattern, Object.fromEntries(nets.map(net => [net, net])));
}
function words(nets, values) {
  return nets.reduce((all, net) => all.flatMap(step => values.map(value => ({ ...step, [net]: value }))), [{}]);
}
for (const [name, { operator, fourState }] of Object.entries(patterns)) {
  const nets = Object.values(parts[operator][1]).filter(net => !['Y', 'Q', 'LOW', 'HIGH'].includes(net));
  const clock = nets.find(net => net === 'EN' || net === 'CLK');
  // 記憶する型は、D を取り込んでから次の入力を与える。
  const starts = clock ? [0, 1].map(D => [{ D, [clock]: 0 }, { D, [clock]: 1 }, { D, [clock]: 0 }]) : [[]];
  const agree = values => starts.every(start => words(nets, values).every(step => same(operator, name, [...start, step])));
  if (!clock) assert(agree([0, 1]), name);
  assert.equal(agree([0, 1, 2, 3]), fourState, name);
}
console.log(`${Object.keys(families).length} families, ${Object.keys(patterns).length} patterns`);
