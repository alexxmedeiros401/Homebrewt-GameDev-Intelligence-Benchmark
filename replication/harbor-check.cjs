'use strict'
// Recompute each separate-verifier report from the captured response or trace.
// This checks the archived data. It does not start Harbor or call a provider.
const fs = require('node:fs'), path = require('node:path')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const h = v => createHash('sha256').update(v).digest('hex')
const read = f => fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/\r\n/g, '\n')
const entries = require('./harbor-runs.json')
const tasks = {V: 'yard-readback', P: 'frostline', R: 'relay-match'}
const expected = new Set(['opus','neon'].flatMap(m => ['V08','P1','P2','P3','RT1','RT2','RT3'].map(k => m + '/' + k)))
const locks = read('../harbor/dataset.toml')
const ordered = {}
for (const n of ['neon','opus']) {
  const source = require('./answers/' + n + '.json')
  const signatures = ordered[n] = {}
  for (const k of Object.keys(source).sort()) {
    if (k === 'V08' || /^[PLT]/.test(k)) signatures[k] = h(source[k].reply)
  }
}
assert(read('recorded.py').includes("PIN = '" + h(JSON.stringify(ordered)) + "'"))
for (const e of entries) {
  const {model:m,record:k,task} = e
  assert(expected.delete(m + '/' + k))
  assert.equal(task, tasks[k[0]])
  assert.equal(e.agent, 'recorded:' + (m==='neon'?'Neon':'Opus') + '_' + k)
  assert.equal(e.harbor, '0.30.0')
  assert.equal(e.verifier, 'separate')
  assert(Date.parse(e.finished) > Date.parse(e.started))
  assert(locks.includes('name = "homebrewt/' + task + '"\ndigest = "' + e.taskDigest + '"'))
  let payload
  if (k === 'V08') {
    payload = require('./answers/' + m + '.json')[k].reply.trim().replace(/^\x60\x60\x60json\s*/i,'').replace(/\s*\x60\x60\x60$/,'')
  } else {
    payload = read('traces/' + m + '/' + k + (k.startsWith('RT')?'-3':'') + '.json')
  }
  assert.equal(h(payload), e.submissionSha256, m + ' ' + k)
  const {grade} = require('../harbor/tasks/' + task + '/tests/grade.cjs')
  const result = grade(JSON.parse(payload))
  assert.deepEqual(result, e.report)
}
assert.equal(expected.size, 0)
console.log('Matched all', entries.length, 'separate Harbor reports to the reviewed participants, task locks and recorded submissions.')
