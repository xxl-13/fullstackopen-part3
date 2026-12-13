import { Supadata } from '@supadata/js'

function timestamp(ms, separator) {
  const parts = [Math.floor(ms / 3600000), Math.floor(ms / 60000) % 60, Math.floor(ms / 1000) % 60]
  return parts.map(n => String(n).padStart(2, '0')).join(':') + separator + String(ms % 1000).padStart(3, '0')
}

export function render(rows, format) {
  if (!['srt', 'vtt'].includes(format)) throw Error('Choose srt or vtt.')
  if (!Array.isArray(rows)) throw Error('Expected timed captions.')
  const vtt = format === 'vtt'
  const time = ms => timestamp(ms, vtt ? '.' : ',')
  const cues = rows.filter(row => typeof row?.text === 'string' && row.text.trim())
    .sort((a, b) => a.offset - b.offset)
    .map(({ text, offset, duration }, i) => {
      if (!Number.isFinite(offset) || offset < 0 || !Number.isFinite(duration) || duration <= 0)
        throw Error('Invalid timing in cue ' + (i + 1))
      const start = Math.round(offset)
      const end = Math.max(start + 1, Math.round(offset + duration))
      const line = text.trim().replace(/\s+/gu, ' ')
        .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
      return [i + 1, time(start) + ' --> ' + time(end), line].join('\n')
    })
  if (!cues.length) throw Error('No usable captions.')
  return (vtt ? 'WEBVTT\n\n' : '') + cues.join('\n\n') + '\n'
}

export async function download(source, apiKey, Client = Supadata) {
  const url = new URL(source)
  if (url.protocol !== 'https:' || url.username || url.password) throw Error('Provide a public HTTPS video URL.')
  if (!apiKey) throw Error('Set SUPADATA_API_KEY in your environment.')
  const client = new Client({ apiKey })
  const result = await client.transcript({ url: url.href, mode: 'native', text: false })
    .catch(() => { throw Error('Caption request failed. Check your API key and existing caption availability.') })
  return result.content
}
