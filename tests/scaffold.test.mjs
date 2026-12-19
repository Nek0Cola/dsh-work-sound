// Public repository tests: only the tracked CC0 canned-laughter pack is required.
import assert from 'node:assert/strict'
import crypto from 'node:crypto'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath, pathToFileURL } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'))
const clientCode = fs.readFileSync(path.join(ROOT, 'client.js'), 'utf8')
const sha256 = data => crypto.createHash('sha256').update(data).digest('hex')

function wavInfo(buf) {
  assert.equal(buf.toString('ascii', 0, 4), 'RIFF')
  assert.equal(buf.readUInt32LE(4), buf.length - 8)
  assert.equal(buf.toString('ascii', 8, 12), 'WAVE')
  assert.equal(buf.toString('ascii', 12, 16), 'fmt ')
  assert.equal(buf.readUInt32LE(16), 16)
  const info = {
    format: buf.readUInt16LE(20), channels: buf.readUInt16LE(22), sampleRate: buf.readUInt32LE(24),
    bits: buf.readUInt16LE(34), blockAlign: buf.readUInt16LE(32),
  }
  assert.equal(buf.toString('ascii', 36, 40), 'data')
  const dataSize = buf.readUInt32LE(40)
  assert.equal(44 + dataSize, buf.length)
  info.seconds = dataSize / buf.readUInt32LE(28)
  return info
}

test('public metadata is clean and ships only the CC0 canned-laughter pack', () => {
  assert.equal(pkg.name, '@local/site-soundscape')
  assert.match(pkg.version, /^\d+\.\d+\.\d+$/)
  assert.equal(pkg.license, 'MIT')
  assert.equal(pkg.exports['./icon'], './icon.svg')
  assert.equal(pkg.dsh.bundle.patch, './cordis.patch.yml')
  for (const rel of ['package.json', 'cordis.patch.yml', 'index.js', 'client.js', 'icon.png', 'icon.svg', 'locale/zh.json', 'locale/en.json', 'README.md', 'AGENT_INSTALL.md', 'NOTICE.md', 'LICENSE', 'packs/index.json', 'tests/scaffold.test.mjs', 'tools/import_cc0_canned_laughter.py']) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `missing ${rel}`)
  }
  const publicIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'packs', 'index.json'), 'utf8'))
  assert.deepEqual(publicIndex.packs, ['canned-laughter'])
  assert.ok(fs.existsSync(path.join(ROOT, 'packs', 'canned-laughter', 'manifest.json')))
  const icon = fs.readFileSync(path.join(ROOT, 'icon.png'))
  assert.ok(icon.length < 256 * 1024)
  assert.deepEqual([...icon.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10])
  assert.equal(icon.readUInt32BE(16), 512)
  assert.equal(icon.readUInt32BE(20), 512)
  const zh = JSON.parse(fs.readFileSync(path.join(ROOT, 'locale', 'zh.json'), 'utf8'))
  const en = JSON.parse(fs.readFileSync(path.join(ROOT, 'locale', 'en.json'), 'utf8'))
  assert.equal(zh.meta.title, 'dsh工作音效')
  assert.equal(en.meta.title, 'dsh工作音效')
  assert.match(zh.meta.description, /罐头笑声|CC0/)
  assert.match(en.meta.description, /CC0|canned laughter/i)
  assert.doesNotMatch(clientCode, /工地器械|工地音效台|最近一声/)
  assert.match(clientCode, /noPacksHint/)
  assert.match(clientCode, /packsLoaded/)
})

test('罐头笑声 pack has 26 complete PCM WAVs, themed pools and verifiable CC0 provenance', () => {
  const dir = path.join(ROOT, 'packs', 'canned-laughter')
  const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'manifest.json'), 'utf8'))
  const build = JSON.parse(fs.readFileSync(path.join(dir, 'BUILD.json'), 'utf8'))
  const evidence = JSON.parse(fs.readFileSync(path.join(dir, 'SOURCE-许可核验.json'), 'utf8'))
  assert.equal(manifest.id, 'canned-laughter')
  assert.equal(manifest.name, '罐头笑声')
  assert.match(manifest.badge, /26 条.*CC0 1\.0/)
  assert.equal(manifest.sounds.length, 26)
  assert.deepEqual(manifest.sounds.map(sound => sound.id), Array.from({ length: 26 }, (_, i) => String(i + 1).padStart(3, '0')))
  assert.equal(new Set(manifest.sounds.map(sound => sound.name)).size, 26)
  assert.deepEqual(manifest.pools.map(pool => [pool.id, pool.sounds.length]), [['audience', 8], ['giggle', 11], ['burst', 10], ['roar', 9], ['fake', 2], ['all', 26]])
  const all = manifest.pools.find(pool => pool.id === 'all')
  assert.equal(all.sounds.length, 26)
  const themed = new Set(manifest.pools.filter(pool => pool.id !== 'all').flatMap(pool => pool.sounds))
  assert.deepEqual([...themed].sort(), [...all.sounds].sort(), 'every cue is reachable through at least one themed pool')
  for (const [eventKey, poolId] of Object.entries(manifest.defaults)) {
    const pool = manifest.pools.find(candidate => candidate.id === poolId)
    assert.ok(pool, `${eventKey} -> ${poolId}`)
    assert.ok(pool.sounds.length >= 2, `${eventKey} default pool must be multi-cue`)
  }
  const files = fs.readdirSync(path.join(dir, 'audio')).filter(name => name.endsWith('.wav')).sort()
  assert.equal(files.length, 26)
  let totalBytes = 0
  const buildById = Object.fromEntries(build.tracks.map(track => [track.cueId, track]))
  for (const sound of manifest.sounds) {
    const buf = fs.readFileSync(path.join(dir, sound.file))
    totalBytes += buf.length
    const info = wavInfo(buf)
    assert.deepEqual({ format: info.format, channels: info.channels, sampleRate: info.sampleRate, bits: info.bits }, { format: 1, channels: 2, sampleRate: 44100, bits: 16 })
    assert.ok(info.seconds > 2 && info.seconds < 15, `${sound.id} duration ${info.seconds}`)
    const tracked = buildById[sound.id]
    assert.ok(tracked, `build metadata for ${sound.id}`)
    assert.equal(tracked.wavSha256, sha256(buf), `WAV hash for ${sound.id}`)
    assert.equal(tracked.license, 'CC0 1.0 Universal')
    assert.match(tracked.pageUrl, /^https:\/\/freesound\.org\/people\/[^/]+\/sounds\/\d+\/$/)
    assert.ok(tracked.peakAfterGainDbfs <= -0.99, `peak ceiling for ${sound.id}`)
    assert.ok(tracked.rmsAfterGainDbfs > -26 && tracked.rmsAfterGainDbfs <= -19.99, `normalised RMS for ${sound.id}`)
  }
  assert.equal(totalBytes, 24583628)
  assert.equal(build.tracks.length, 26)
  assert.equal(evidence.total, 26)
  assert.equal(evidence.verifiedCC0, 26)
  assert.equal(evidence.records.length, 26)
  assert.ok(evidence.records.every(item => item.pageShowsCreativeCommons0 === true && item.license === 'CC0 1.0 Universal'))
  assert.equal(evidence.records.filter(item => item.uploader === 'schroedel').length, 8)
  assert.equal(evidence.records.filter(item => item.uploader === 'ShangusBurger').length, 18)
  assert.ok(fs.existsSync(path.join(dir, 'SOURCE-来源与许可.md')))
  assert.ok(fs.existsSync(path.join(dir, 'SOURCE-素材清单.csv')))
  assert.ok(fs.existsSync(path.join(dir, 'SOURCE-原始manifest.json')))
  assert.ok(fs.existsSync(path.join(ROOT, 'NOTICE.md')))
})

test('Host serves canned laughter publicly and still merges an optional local-only overlay', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-work-sound-scaffold-'))
  try {
    for (const rel of ['package.json', 'index.js', 'icon.png', 'packs/index.json']) {
      fs.mkdirSync(path.dirname(path.join(tmp, rel)), { recursive: true })
      fs.copyFileSync(path.join(ROOT, rel), path.join(tmp, rel))
    }
    fs.cpSync(path.join(ROOT, 'packs', 'canned-laughter'), path.join(tmp, 'packs', 'canned-laughter'), { recursive: true })
    const host = await import(pathToFileURL(path.join(tmp, 'index.js')).href)
    let registry = host.loadRegistry()
    assert.deepEqual(registry.warnings, [])
    assert.deepEqual(registry.packs.map(pack => [pack.id, pack.name, pack.sounds.length]), [['canned-laughter', '罐头笑声', 26]])

    const routes = []
    host.apply({
      effect(cb) { return cb() },
      webServer: { register(route) { routes.push(route); return () => {} } },
    })
    assert.equal(routes.length, 1 + 1 + 26, 'packs.json + icon.png + 26 canned-laughter WAV routes')
    const listRoute = routes.find(route => route.path === '/dsh-site-soundscape/packs.json')
    const listRes = await listRoute.resource()
    const payload = await listRes.json()
    assert.equal(payload.packs.length, 1)
    assert.equal(payload.packs[0].id, 'canned-laughter')
    assert.equal(payload.packs[0].sounds.length, 26)
    const wavRoutes = routes.filter(route => route.path.endsWith('.wav'))
    assert.equal(wavRoutes.length, 26)
    for (const route of wavRoutes) {
      assert.equal(route.kind, 'exact')
      assert.equal(route.auth, undefined)
      const match = /^\/dsh-site-soundscape\/packs\/canned-laughter\/(\d{3})\.wav$/.exec(route.path)
      assert.ok(match, route.path)
      const res = await route.resource()
      assert.equal(res.status, 200)
      assert.equal(res.headers.get('content-type'), 'audio/wav')
      assert.equal(Buffer.from(await res.arrayBuffer()).length, fs.statSync(path.join(tmp, 'packs', 'canned-laughter', 'audio', `${match[1]}.wav`)).size)
    }

    // An optional local overlay is merged after the public index for workspace-specific packs.
    const packDir = path.join(tmp, 'packs', 'local-demo')
    fs.mkdirSync(path.join(packDir, 'audio'), { recursive: true })
    fs.writeFileSync(path.join(packDir, 'audio', 'only.wav'), Buffer.alloc(44, 0))
    fs.writeFileSync(path.join(packDir, 'manifest.json'), JSON.stringify({
      version: 1, id: 'local-demo', name: '本地演示', badge: '1 条', description: '本地覆盖测试',
      sounds: [{ id: 'only', name: '唯一测试音', file: 'audio/only.wav' }],
      pools: [{ id: 'all', name: '全部', sounds: ['only'] }],
      defaults: Object.fromEntries(['taskStart', 'taskEnd', 'tool.shell', 'tool.write', 'tool.read', 'tool.research', 'tool.delegate', 'tool.other'].map(key => [key, 'all'])),
    }))
    fs.writeFileSync(path.join(tmp, 'packs', 'index.local.json'), JSON.stringify({ version: 1, packs: ['local-demo'] }))
    registry = host.loadRegistry()
    assert.deepEqual(registry.warnings, [])
    assert.deepEqual(registry.packs.map(pack => pack.id), ['canned-laughter', 'local-demo'])
    assert.deepEqual(JSON.parse(fs.readFileSync(path.join(ROOT, 'packs', 'index.json'), 'utf8')).packs, ['canned-laughter'], 'public index unchanged by local overlay')
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})
