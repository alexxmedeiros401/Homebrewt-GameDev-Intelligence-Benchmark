'use strict'
// Compare the actual exported pixels with the archived opening-frame counts.
// Limited to the non-interlaced RGBA8 images from the pinned browser.
const assert = require('node:assert/strict')
const fs = require('node:fs'), path = require('node:path'), zlib = require('node:zlib')
const { measure } = require('../yard/test-plan.js')
function pixels(data) {
  assert.equal(data.subarray(0, 16).toString('hex'), '89504e470d0a1a0a0000000d49484452')
  assert.equal(data.subarray(16, 29).toString('hex'), '00000240000001c00806000000')
  let pos = 8
  const chunks = []
  while (pos < data.length) {
    const size = data.readUInt32BE(pos)
    const type = data.toString('ascii', pos + 4, pos + 8)
    const end = pos + 8 + size
    assert(end + 4 <= data.length)
    assert.equal(data.readUInt32BE(end), zlib.crc32(data.subarray(pos + 4, end)))
    if (type === 'IDAT') chunks.push(data.subarray(pos + 8, end))
    pos = end + 4
    if (type === 'IEND') break
  }
  assert.equal(pos, data.length)
  const stride = 576 * 4
  const stream = zlib.inflateSync(Buffer.concat(chunks), { maxOutputLength: 448 * (stride + 1) })
  assert.equal(stream.length, 448 * (stride + 1))
  const raw = Buffer.alloc(448 * stride)
  let i = 0, p = 0
  for (let y = 0; y < 448; y++) {
    const mode = stream[i++]
    assert(mode <= 4)
    for (let x = 0; x < stride; x++, p++) {
      const a = x >= 4 ? raw[p - 4] : 0, b = y ? raw[p - stride] : 0
      const c = x >= 4 && y ? raw[p - stride - 4] : 0
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c)
      const predictor = pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      const correction = [0, a, b, Math.floor((a + b) / 2), predictor][mode]
      raw[p] = stream[i++] + correction
    }
  }
  return raw
}
function verify(folder = path.join(__dirname, 'frames')) {
  for (const m of ['astra', 'opus', 'neon']) for (const rev of [1, 2]) {
    const t = require('./traces/' + m + '/Y' + rev + '-1.json')
    const name = m + '-' + rev + '.png'
    const image = pixels(fs.readFileSync(path.join(folder, name)))
    const codes = []
    for (const [k, counts] of measure(image).entries()) {
      for (const [tile, n] of counts.entries()) {
        if (n > 0) codes.push(k * 1000000 + tile * 10000 + n)
      }
    }
    assert.deepEqual([t.start, codes], t.frames[0], name + ' opening frame')
    console.log(name, 'slot', t.chosen, 'palette counts match')
  }
}
if (require.main === module) verify(process.argv[2])
