import { test } from 'node:test'
import assert from 'node:assert/strict'
import { download, render } from './captions.js'

const cue = { offset: 3599999, duration: 1001, text: '末班车' }
test('SubRip carries a cue over the hour boundary', () => {
  assert.equal(render([cue], 'srt'), '1\n00:59:59,999 --> 01:00:01,000\n末班车\n')
})
test('WebVTT sorts cues, collapses blank lines and escapes markup', () => {
  const text = render([cue, { offset: 0, duration: 2, text: 'A & B\n\n<test>' }], 'vtt')
  assert.ok(text.startsWith('WEBVTT\n\n1\n00:00:00.000 --> 00:00:00.002\nA &amp; B &lt;test&gt;\n\n2\n'))
})
test('rejects invalid input', () => {
  assert.throws(() => render([], 'srt'))
  assert.throws(() => render([{ ...cue, duration: 0 }], 'srt'))
  assert.throws(() => render([cue], 'txt'))
})
test('requests existing timed captions through the SDK', async () => {
  const url = 'https://example.org/demo'
  class Mock {
    async transcript(params) {
      assert.deepEqual(params, { url, mode: 'native', text: false })
      return { content: [cue] }
    }
  }
  assert.deepEqual(await download(url, 'offline', Mock), [cue])
  await assert.rejects(download(url, ''), /SUPADATA_API_KEY/)
})
