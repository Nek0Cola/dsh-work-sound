/**
 * Site soundscape — Host half (v2, multi-pack).
 *
 * Reads packs/index.json and each pack's manifest.json, validates the static
 * manifest, and exposes three read-only surfaces on the authenticated
 * DSH Web origin:
 *   GET /dsh-site-soundscape/packs.json
 *   GET /dsh-site-soundscape/icon.png
 *   GET /dsh-site-soundscape/packs/<packId>/<soundId>.wav
 *
 * The pack interface is data-driven: drop a directory under packs/, add its id
 * to packs/index.json, and no client code changes are needed. No request path
 * becomes a filesystem path; routes exist only for validated manifest entries.
 * An optional `packs/index.local.json` can list local-only packs; its ids are
 * merged after index.json for workspace-specific additions.
 */
import { existsSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/** The Web profile's server; without it this bundle stays inactive. */
export const inject = ['webServer']

const PACK_ROOT = path.resolve(fileURLToPath(new URL('./packs/', import.meta.url)))
const ICON_PATH = path.resolve(fileURLToPath(new URL('./icon.png', import.meta.url)))
const PACK_ID = /^[a-z0-9][a-z0-9-]*$/
const SOUND_ID = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/
const SAFE_RELATIVE = /^audio\/[a-zA-Z0-9][a-zA-Z0-9._-]*\.wav$/
const EVENT_KEYS = ['taskStart', 'taskEnd', 'tool.shell', 'tool.write', 'tool.read', 'tool.research', 'tool.delegate', 'tool.other']
const MAX_TEXT = 400

function text(value, fallback = '') {
  return typeof value === 'string' && value.trim() !== '' ? value.trim().slice(0, MAX_TEXT) : fallback
}

/** Resolve a manifest-relative WAV and refuse anything outside that pack's directory. */
function resolveAudio(packDir, file) {
  if (typeof file !== 'string' || !SAFE_RELATIVE.test(file)) throw new Error(`unsafe audio file path: ${JSON.stringify(file)}`)
  const absolute = path.resolve(packDir, file)
  if (!absolute.startsWith(packDir + path.sep)) throw new Error(`audio file escapes pack directory: ${file}`)
  if (!existsSync(absolute) || !statSync(absolute).isFile()) throw new Error(`missing audio file: ${file}`)
  if (statSync(absolute).size < 44) throw new Error(`empty audio file: ${file}`)
  return absolute
}

function validatePack(raw, expectedId, packDir) {
  if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('manifest is not an object')
  if (raw.id !== expectedId) throw new Error(`manifest id ${JSON.stringify(raw.id)} does not match directory ${expectedId}`)
  if (!Array.isArray(raw.sounds) || raw.sounds.length === 0) throw new Error('sounds must be a non-empty array')
  const soundIds = new Set()
  const sounds = []
  for (const sound of raw.sounds) {
    if (sound === null || typeof sound !== 'object') throw new Error('sound entry is not an object')
    const id = String(sound.id ?? '')
    if (!SOUND_ID.test(id)) throw new Error(`invalid sound id: ${JSON.stringify(sound.id)}`)
    if (soundIds.has(id)) throw new Error(`duplicate sound id: ${id}`)
    resolveAudio(packDir, sound.file)
    soundIds.add(id)
    const gain = typeof sound.gain === 'number' && Number.isFinite(sound.gain) ? Math.min(2, Math.max(0.05, sound.gain)) : 1
    sounds.push({ id, name: text(sound.name, id), file: sound.file, gain })
  }
  if (!Array.isArray(raw.pools) || raw.pools.length === 0) throw new Error('pools must be a non-empty array')
  const poolIds = new Set()
  const pools = []
  for (const pool of raw.pools) {
    if (pool === null || typeof pool !== 'object') throw new Error('pool entry is not an object')
    const id = String(pool.id ?? '')
    if (!SOUND_ID.test(id)) throw new Error(`invalid pool id: ${JSON.stringify(pool.id)}`)
    if (poolIds.has(id)) throw new Error(`duplicate pool id: ${id}`)
    if (!Array.isArray(pool.sounds) || pool.sounds.length === 0) throw new Error(`pool ${id} has no sounds`)
    for (const soundId of pool.sounds) {
      if (!soundIds.has(soundId)) throw new Error(`pool ${id} references unknown sound ${soundId}`)
    }
    poolIds.add(id)
    pools.push({
      id,
      name: text(pool.name, id),
      description: text(pool.description, ''),
      sounds: [...pool.sounds],
    })
  }
  if (raw.defaults === null || typeof raw.defaults !== 'object' || Array.isArray(raw.defaults)) throw new Error('defaults must be an object')
  const defaults = {}
  for (const eventKey of EVENT_KEYS) {
    const poolId = raw.defaults[eventKey]
    if (typeof poolId !== 'string' || !poolIds.has(poolId)) throw new Error(`defaults.${eventKey} must name an existing pool`)
    defaults[eventKey] = poolId
  }
  return {
    version: 1,
    id: expectedId,
    name: text(raw.name, expectedId),
    badge: text(raw.badge, `${sounds.length} 个音效`),
    description: text(raw.description, ''),
    sounds,
    pools,
    defaults,
  }
}

/**
 * Load the data-driven registry once at plugin activation. One malformed pack
 * is skipped with a warning instead of taking the whole plugin down.
 */
export function loadRegistry() {
  const warnings = []
  const packs = []
  let index
  try {
    index = JSON.parse(readFileSync(path.join(PACK_ROOT, 'index.json'), 'utf8'))
  } catch (error) {
    return { version: 1, packs, warnings: [`packs/index.json: ${error instanceof Error ? error.message : String(error)}`] }
  }
  const entries = Array.isArray(index.packs) ? [...index.packs] : []
  const localIndexPath = path.join(PACK_ROOT, 'index.local.json')
  if (existsSync(localIndexPath)) {
    try {
      const localIndex = JSON.parse(readFileSync(localIndexPath, 'utf8'))
      if (!Array.isArray(localIndex.packs)) throw new Error('packs must be an array')
      entries.push(...localIndex.packs)
    } catch (error) {
      warnings.push(`packs/index.local.json: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  const seenIds = new Set()
  for (const rawId of entries) {
    if (seenIds.has(String(rawId))) continue
    seenIds.add(String(rawId))
    let id = ''
    try {
      id = String(rawId)
      if (!PACK_ID.test(id)) throw new Error('invalid pack id')
      const packDir = path.resolve(PACK_ROOT, id)
      if (!packDir.startsWith(PACK_ROOT + path.sep)) throw new Error('pack path escapes packs directory')
      const manifestPath = path.join(packDir, 'manifest.json')
      if (!existsSync(manifestPath)) throw new Error('missing manifest.json')
      const raw = JSON.parse(readFileSync(manifestPath, 'utf8'))
      packs.push(validatePack(raw, id, packDir))
    } catch (error) {
      warnings.push(`${id || String(rawId)}: ${error instanceof Error ? error.message : String(error)}`)
    }
  }
  return { version: 1, packs, warnings }
}

/**
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  const registry = loadRegistry()
  const json = Buffer.from(JSON.stringify(registry), 'utf8')
  const icon = readFileSync(ICON_PATH)
  const audioFiles = new Map()
  for (const pack of registry.packs) {
    const packDir = path.resolve(PACK_ROOT, pack.id)
    for (const sound of pack.sounds) audioFiles.set(`${pack.id}/${sound.id}`, resolveAudio(packDir, sound.file))
  }
  const decoded = new Map()
  ctx.effect(() => {
    const disposers = [
      ctx.webServer.register({
        kind: 'exact',
        path: '/dsh-site-soundscape/packs.json',
        resource: async () => new Response(json, {
          status: 200,
          headers: {
            'content-type': 'application/json; charset=utf-8',
            'content-length': String(json.byteLength),
            'cache-control': 'no-store',
            'x-content-type-options': 'nosniff',
          },
        }),
      }),
      ctx.webServer.register({
        kind: 'exact',
        path: '/dsh-site-soundscape/icon.png',
        resource: async () => new Response(icon, {
          status: 200,
          headers: {
            'content-type': 'image/png',
            'content-length': String(icon.byteLength),
            'cache-control': 'public, max-age=3600, immutable',
            'x-content-type-options': 'nosniff',
          },
        }),
      }),
    ]
    for (const [key, absolute] of audioFiles) {
      const pathName = `/dsh-site-soundscape/packs/${key}.wav`
      disposers.push(ctx.webServer.register({
        kind: 'exact',
        path: pathName,
        // Default `required` auth: same-origin browser requests carry the live
        // DSH session cookie. The bytes are static and non-secret.
        resource: async () => {
          let bytes = decoded.get(key)
          if (bytes === undefined) {
            bytes = readFileSync(absolute)
            decoded.set(key, bytes)
          }
          return new Response(bytes, {
            status: 200,
            headers: {
              'content-type': 'audio/wav',
              'content-length': String(bytes.byteLength),
              'cache-control': 'public, max-age=3600, immutable',
              'x-content-type-options': 'nosniff',
            },
          })
        },
      }))
    }
    return () => {
      for (const dispose of disposers) {
        try { dispose() } catch { /* already released with the server */ }
      }
      decoded.clear()
    }
  }, 'site-soundscape: pack registry + audio routes')
}
