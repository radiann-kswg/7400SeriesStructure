// 素子図の索引 families/r48.json を、ファイル・回路図・カタログ・実行系と突き合わせる。
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { definitions } from '../js/catalog.generated.mjs';
import { Circuit } from '../js/index.mjs';

const root = new URL('../', import.meta.url);
const read = path => readFileSync(new URL(path, root), 'utf8');
const { virtualCatalog, families, patterns } = JSON.parse(read('families/r48.json'));

assert(read(virtualCatalog).includes('export const definitions'));

// The simplified TTL circuit floats when OE is low. HC244 has an active-low input.
const ttl = families.ttl_std.outputs.TRI;
assert.equal(ttl.enable, 'H');
assert.equal(read(ttl.figure).match(/\(label "OE"/g)?.length, 2);
assert.equal(families.cmos_hc.outputs.TRI.enable, 'L');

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
// 鍵は演算子と入力数。/D は D の反転で、JK の K に与えて D 形として使う。
const parts = {
  'AND/2': ['74x08', { 1: 'A', 2: 'B', 3: 'Y' }], 'OR/2': ['74x32', { 1: 'A', 2: 'B', 3: 'Y' }],
  'XOR/2': ['74x86', { 1: 'A', 2: 'B', 3: 'Y' }], 'MUX/3': ['74x157', { 1: 'S', 2: 'A', 3: 'B', 4: 'Y', 15: 'LOW' }],
  'LATCH/2': ['74x75', { 2: 'D', 13: 'EN', 16: 'Q' }],
  'RISE/2': ['74x74', { 1: 'HIGH', 2: 'D', 3: 'CLK', 4: 'HIGH', 5: 'Q' }],
  'RISE/4': ['74x74', { 1: '~{CLR}', 2: 'D', 3: 'CLK', 4: '~{PRE}', 5: 'Q' }],
  'FALL/4': ['74x112', { 1: 'CLK', 2: '/D', 3: 'D', 4: '~{PRE}', 5: 'Q', 15: '~{CLR}' }],
};
const inputsOf = pins => Object.values(pins).filter(net => !['Y', 'Q', 'LOW', 'HIGH', '/D'].includes(net));
function same([part, pins], pattern, steps) {
  const output = Object.values(pins).includes('Q') ? 'Q' : 'Y';
  const run = (model, connections) => {
    const circuit = new Circuit();
    circuit.add('U', model, connections);
    for (const [net, value] of [['LOW', 0], ['HIGH', 1]]) {
      if (Object.values(connections).includes(net)) circuit.drive(net, value);
    }
    for (const step of steps) {
      for (const [net, value] of Object.entries(step)) {
        circuit.drive(net, value);
        if (net === 'D' && Object.values(connections).includes('/D')) circuit.drive('/D', value < 2 ? 1 - value : 2);
      }
      try { circuit.step(); } catch (err) {
        if (err.message !== 'Combinational circuit did not settle') throw err;
        return 'unsettled';
      }
    }
    return circuit.read(output);
  };
  const nets = [...inputsOf(pins), output];
  const actual = run(part, pins);
  assert.notEqual(actual, 'unsettled', part);
  return actual === run('pattern/' + pattern, Object.fromEntries(nets.map(net => [net, net])));
}
function words(nets, values) {
  return nets.reduce((all, net) => all.flatMap(step => values.map(value => ({ ...step, [net]: value }))), [{}]);
}
for (const [name, { operator, inputs, fourState }] of Object.entries(patterns)) {
  const reference = parts[`${operator}/${inputs}`];
  const nets = inputsOf(reference[1]);
  const clock = nets.find(net => net === 'EN' || net === 'CLK');
  // 記憶する型は、D を取り込んでから次の入力を与える。
  const idle = Object.fromEntries(nets.map(net => [net, 1]));
  const starts = clock ? [0, 1].flatMap(D => [0, 1].map(level =>
    [{ ...idle, D, [clock]: 0 }, { [clock]: 1 }, { [clock]: 0 }, { [clock]: level }])) : [[]];
  const agree = (values, split) => starts.every(start => words(nets, values).every(step =>
    same(reference, name, [...start, ...split(step)])));
  // 2 値では、入力を 1 本ずつ（クロックは最後に）変えれば、どの型も型番の演算子と一致する。
  const last = net => net === clock;
  assert(agree([0, 1], step => Object.entries(step).sort(([a], [b]) => last(a) - last(b)).map(([net, value]) => ({ [net]: value }))), name);
  // fourState は、X・Z を含む値を同時に与えても一致すること。
  assert.equal(agree([0, 1, 2, 3], step => [step]), fourState, name);
}
// An example can explain a circuit even when its internal signals cannot be overlaid.
for (const S of [2, 3]) {
  assert(!same(parts['MUX/3'], 'mux_2to1', [{ S, A: 1, B: 1 }]));
}
for (const EN of [2, 3]) {
  assert(!same(parts['LATCH/2'], 'd_latch', [{ D: 1, EN: 1 }, { D: 0, EN: 0 }, { D: 1, EN }]));
}
const held = [{ D: 1, CLK: 0 }, { CLK: 1 }, { CLK: 0 }];
assert(!same(parts['RISE/2'], 'd_flipflop_edge', [...held, { D: 0, CLK: 1 }]));
assert(same(parts['RISE/2'], 'd_flipflop_edge', [...held, { D: 0 }, { CLK: 1 }]));
console.log(`${Object.keys(families).length} families, ${Object.keys(patterns).length} patterns`);
