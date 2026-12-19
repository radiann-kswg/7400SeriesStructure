import { bit, circuit, simulate } from '@simten/core'
import { And, Xor } from '@simten/core/std'

const HalfAdder = circuit('HalfAdder', {
  inputs: { a: bit, b: bit },
  outputs: { sum: bit, carry: bit },
  nodes: { low: Xor, high: And },
  connect: ({ inputs, nodes, outputs }) => [
    inputs.a.to(nodes.low.a, nodes.high.a),
    inputs.b.to(nodes.low.b, nodes.high.b),
    nodes.low.out.to(outputs.sum),
    nodes.high.out.to(outputs.carry),
  ],
})

const sim = simulate(HalfAdder)
for (const [a, b, sum, carry] of [[0,0,0,0], [0,1,1,0], [1,0,1,0], [1,1,0,1]] as const) {
  sim.set({ a, b })
  const y = sim.read()
  if (y.sum !== sum || y.carry !== carry) throw Error(`A=${a} B=${b} got ${JSON.stringify(y)}`)
}
console.log('half adder: 4/4')
