import { readFile, writeFile, lstat } from 'node:fs/promises'
import { extname } from 'node:path'
import { download, render } from './captions.js'

const [source, output] = process.argv.slice(2)
const format = extname(output || '').slice(1).toLowerCase()
try {
  if (!source || !['srt', 'vtt'].includes(format))
    throw Error('Usage: node cli.js <https-video-url|local.json> <output.srt|output.vtt>')
  const exists = await lstat(output).catch(error => {
    if (error.code !== 'ENOENT') throw error
  })
  if (exists) throw Error('Output already exists. Pick another filename.')
  const rows = /^https?:/i.test(source)
    ? await download(source, process.env.SUPADATA_API_KEY)
    : JSON.parse(await readFile(source, 'utf8'))
  await writeFile(output, render(rows?.content ?? rows, format), { flag: 'wx' })
  console.log('Saved ' + output)
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
}
