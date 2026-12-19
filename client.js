/**
 * Site soundscape — browser half (v2).
 *
 * Data-driven sound packs + random pools + random pitch + per-section/action
 * mute. Host serves validated manifests and same-origin WAV routes; this module
 * never imports Harness Client packages. The audio engine watches the current
 * conversation's committed event feed (turn/start, tool/call, turn/end) and
 * mixes one random cue from the selected pool via Web Audio.
 */
window.__ModuleLoader__.load({
  id: '@local/site-soundscape',
  factory(require) {
    const React = require('react')
    const h = React.createElement

    const NS = 'site-soundscape'
    const TAB_KIND = 'site-soundscape'
    const TAB_ID = '@local/site-soundscape/desk'
    const STORAGE_KEY = 'dsh.site-soundscape.settings.v3'
    const LEGACY_V2_STORAGE_KEY = 'dsh.site-soundscape.settings.v2'
    const PACKS_ENDPOINT = '/dsh-site-soundscape/packs.json'
    const AUDIO_BASE = '/dsh-site-soundscape/packs/'
    const ICON_URL = 'data:image/png;base64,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'
    const MAX_VOICES = 5
    const IDLE_SUSPEND_MS = 60_000
    const PACK_ID_RE = /^[a-z0-9][a-z0-9-]*$/
    const POOL_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9_-]*$/

    // ------------------------------------------------------------------ event model

    /** Every assignable event; `group` is the section owning its one-click mute. */
    const RULES = [
      { key: 'taskStart', group: 'shift', labelKey: 'eventTaskStart', hintKey: 'hintTaskStart' },
      { key: 'taskEnd', group: 'shift', labelKey: 'eventTaskEnd', hintKey: 'hintTaskEnd' },
      { key: 'tool.shell', group: 'tools', labelKey: 'eventShell', hintKey: 'hintShell' },
      { key: 'tool.write', group: 'tools', labelKey: 'eventWrite', hintKey: 'hintWrite' },
      { key: 'tool.read', group: 'tools', labelKey: 'eventRead', hintKey: 'hintRead' },
      { key: 'tool.research', group: 'tools', labelKey: 'eventResearch', hintKey: 'hintResearch' },
      { key: 'tool.delegate', group: 'tools', labelKey: 'eventDelegate', hintKey: 'hintDelegate' },
      { key: 'tool.other', group: 'tools', labelKey: 'eventOther', hintKey: 'hintOther' },
    ]
    const RULE_BY_KEY = Object.fromEntries(RULES.map(rule => [rule.key, rule]))
    const SECTION_KEYS = ['shift', 'tools']

    // ------------------------------------------------------------------ pure helpers

    /** Tool wire-name → action category. Unknown names fall to the other-tools group. */
    function classifyTool(wireName) {
      const lower = String(wireName ?? '').trim().toLowerCase()
      if (lower === '') return 'tool.other'
      const bare = lower.startsWith('mcp__') ? lower.split('__').slice(2).join('__') : lower
      if (/^(subagent|workflow|ralph|send_message|list_agents|wait_agent)(_|$)/.test(lower)) return 'tool.delegate'
      if (/^(pwsh|bash|shell|terminal|exec|cua_run_code|job|bili_transcribe)(_|$)/.test(lower)) return 'tool.shell'
      if (/^(send_meme|ask_user|ask_user_question|visit_page|cordis_define|cordis_run)(_|$)/.test(lower)) return 'tool.other'
      if (/^(web_search|web_fetch|bili_(search|video|comments|subtitle|hot))(_|$)/.test(lower)) return 'tool.research'
      if (/^(read|read_image|glob|grep|skill|load|cordis_inspect|timeline|list|get|lookup|inspect|describe|bili_ping|bili_status)(_|$)/.test(lower)) return 'tool.read'
      if (/^(write|edit|apply_patch)(_|$)/.test(lower)) return 'tool.write'
      if (lower.startsWith('mcp__') || lower.includes('__')) {
        if (/(search|fetch|query|lookup|find)/.test(bare)) return 'tool.research'
        if (/(read|list|get|inspect|status|ping|view|show|describe)/.test(bare)) return 'tool.read'
        if (/(create|update|delete|move|duplicate|restore|resolve|append|write|edit|patch|set|upload|comment|send|remove)/.test(bare)) return 'tool.write'
        return 'tool.other'
      }
      if (/^(notion|bili|office|document)/.test(bare)) {
        if (/(search|fetch|query|list|get|read|lookup|describe|status)/.test(bare)) return 'tool.research'
        if (/(create|update|delete|move|duplicate|restore|resolve|append|write|edit|patch|set|upload|comment|send|remove)/.test(bare)) return 'tool.write'
      }
      if (/(search|fetch|query|lookup|find)/.test(bare)) return 'tool.research'
      if (/(read|list|get|inspect|status|ping|view|show)/.test(bare)) return 'tool.read'
      if (/(create|update|delete|move|edit|write|patch|remove|rename)/.test(bare)) return 'tool.write'
      if (/(run|exec|shell|command|terminal)/.test(bare)) return 'tool.shell'
      return 'tool.other'
    }

    function freshDefaultSettings() {
      return {
        version: 3,
        activePack: 'default',
        enabled: true,
        volume: 65,
        pitchRange: 4,
        mutes: {
          sections: { shift: false, tools: false },
          events: Object.fromEntries(RULES.map(rule => [rule.key, false])),
        },
        choices: {},
      }
    }

    function clampVolume(value) {
      const n = typeof value === 'number' ? value : (typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN)
      return Number.isFinite(n) ? Math.min(100, Math.max(0, Math.round(n))) : 65
    }
    function clampPitch(value) {
      const n = typeof value === 'number' ? value : (typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN)
      return Number.isFinite(n) ? Math.min(12, Math.max(0, Math.round(n))) : 4
    }

    /** Accept only known fields/ids and clamp values; corrupt input never breaks playback. */
    function normalizeSettings(raw) {
      if (raw === null || typeof raw !== 'object' || Array.isArray(raw)) return freshDefaultSettings()
      if (raw.version !== 2 && raw.version !== 3) return freshDefaultSettings()
      const clean = freshDefaultSettings()
      if (typeof raw.enabled === 'boolean') clean.enabled = raw.enabled
      clean.volume = clampVolume(raw.volume)
      clean.pitchRange = clampPitch(raw.pitchRange)
      if (typeof raw.activePack === 'string' && PACK_ID_RE.test(raw.activePack)) {
        // Normalize retired pack ids to the current default pack id.
        clean.activePack = raw.activePack === 'meme-1' || raw.activePack === 'construction' ? 'default' : raw.activePack
      }
      if (raw.mutes !== null && typeof raw.mutes === 'object' && !Array.isArray(raw.mutes)) {
        if (raw.mutes.sections !== null && typeof raw.mutes.sections === 'object') {
          for (const section of SECTION_KEYS) if (typeof raw.mutes.sections[section] === 'boolean') clean.mutes.sections[section] = raw.mutes.sections[section]
        }
        if (raw.mutes.events !== null && typeof raw.mutes.events === 'object') {
          for (const rule of RULES) if (typeof raw.mutes.events[rule.key] === 'boolean') clean.mutes.events[rule.key] = raw.mutes.events[rule.key]
        }
      }
      if (raw.choices !== null && typeof raw.choices === 'object' && !Array.isArray(raw.choices)) {
        for (const [packId, table] of Object.entries(raw.choices)) {
          if (!PACK_ID_RE.test(packId) || table === null || typeof table !== 'object' || Array.isArray(table)) continue
          const valid = {}
          for (const rule of RULES) {
            const poolId = table[rule.key]
            if (typeof poolId === 'string' && POOL_ID_RE.test(poolId)) valid[rule.key] = poolId
          }
          if (Object.keys(valid).length > 0) {
            const normalizedPackId = packId === 'meme-1' ? 'default' : packId
            if (normalizedPackId === 'construction') continue
            clean.choices[normalizedPackId] = { ...valid, ...(clean.choices[normalizedPackId] || {}) }
          }
        }
      }
      return clean
    }

    function errorText(error) {
      if (error instanceof Error) return error.message
      try { return String(error) } catch { return 'Unknown audio error' }
    }

    // ------------------------------------------------------------------ locale dictionaries

    const zh = {
      panelTitle: 'dsh工作音效',
      tagline: '一键换声包，每次动作随机响。',
      guideDescription: '换音效包、随机变调、分板块静音。',
      openPanel: '打开 dsh工作音效',
      panelAria: 'dsh工作音效 — 音效设置',
      packSection: '音效包',
      packMutedNote: '当前仍处于静音：',
      packLoading: '正在读取音效包…',
      noPacks: '尚未安装音效包',
      noPacksHint: '当前目录未包含音效素材。把已获授权的音效包放进 packs/ 并登记到 packs/index.json，再重新加载插件即可开始整活。',
      packRegistryError: '音效包清单读取失败，暂时无法换包或播放。',
      packWarningsPrefix: '以下音效包未通过校验：',
      cueUnit: ' 个音效',
      powerOn: '已开启',
      powerOff: '已静音',
      masterSwitch: '音效总开关',
      masterHint: '关闭后自动音效全部静音；试听仍可单独点播。',
      volume: '总音量',
      randomPitch: '随机变调',
      pitchHint: '每次播放都会在当前幅度内随机移调；拖到 0 即关闭。',
      pitchOff: '原调',
      semitoneUnit: '半音',
      audioReady: '扩声已就绪',
      audioStarting: '正在准备扩声…',
      audioWarming: '正在装载音效…',
      audioIdle: '已就绪 · 空闲省电中，下次播放自动恢复',
      audioBlocked: '声音还在待机',
      wakeAudio: '点此唤醒',
      audioUnsupported: '此环境不支持 Web Audio',
      audioLoadErrorPrefix: '这些音效没装载成功：',
      audioLoadErrorSuffix: '。再点对应「随机试听」可以重试。',
      audioProblemShort: '音频有异常',
      engineInitError: '音频引擎启动失败，暂时无法播放音效。',
      playbackError: '刚才的音效播放失败，点一下随机试听可以重试。',
      sectionShift: '开工 · 收工',
      sectionTools: '工具动静',
      sectionToolsHint: '每个动作选择一个随机池（每次抽 1 个）；▶ 每次随机试听其中一个并应用变调。',
      muteSection: '静音本板块',
      unmuteSection: '取消板块静音',
      muteSectionHint: '静音本板块的自动音效；▶ 试听仍可点播',
      unmuteSectionHint: '恢复本板块的自动音效；▶ 试听仍可点播',
      muteEvent: '静音这个动作',
      unmuteEvent: '取消该动作静音',
      muteScopeHint: '只影响自动播放；▶ 试听仍可点播',
      poolInspectPrefix: '查看池内 ',
      poolInspectSuffix: ' 个音效',
      eventTaskStart: '任务开始',
      hintTaskStart: '每轮开始时，从所选音效池随机抽一个播放。',
      eventTaskEnd: '任务完成',
      hintTaskEnd: '一轮结束时，从所选音效池随机抽一个收工。',
      eventShell: '执行命令',
      hintShell: 'pwsh · bash · terminal · cua_run_code 等',
      eventWrite: '改文件',
      hintWrite: 'apply_patch · write · edit 及写入类工具',
      eventRead: '读取与查询',
      hintRead: 'read · grep · glob · cordis_inspect 等',
      eventResearch: '联网与检索',
      hintResearch: 'web_search · web_fetch · MCP 检索 等',
      eventDelegate: '委派与协作',
      hintDelegate: 'subagent · workflow · send_message 等',
      eventOther: '其他工具',
      hintOther: '没有专属分派的工具，统一交给它。',
      previewAria: '随机试听：',
      previewingAria: '正在随机试听：',
      previewTitle: '随机试听（不受静音影响）',
      volumeZeroHint: '总音量为 0%，自动音效不会响；试听仍可点播。',
      listSeparator: '、',
      watching: '正在监听当前对话',
      waitingSession: '等待当前对话',
      savedLocally: '设置自动保存在本机',
      storageError: '设置可用，但浏览器禁止本机存储，调整不会保存。',
    }
    const en = {
      panelTitle: 'dsh工作音效',
      tagline: 'Swap a pack. Roll a sound. Shift the pitch.',
      guideDescription: 'Swap packs, randomize pitch, mute by section.',
      openPanel: 'Open dsh工作音效',
      panelAria: 'dsh工作音效 — sound settings',
      packSection: 'Sound packs',
      packMutedNote: 'Still muted: ',
      packLoading: 'Loading sound packs…',
      noPacks: 'No sound pack installed',
      noPacksHint: 'This checkout ships without audio assets. Add a licensed pack under packs/, register it in packs/index.json, and reload the plugin.',
      packRegistryError: 'Could not load the sound-pack registry, so packs cannot be switched or played.',
      packWarningsPrefix: 'Some packs were skipped: ',
      cueUnit: ' cues',
      powerOn: 'On',
      powerOff: 'Muted',
      masterSwitch: 'Master sound switch',
      masterHint: 'Muting stops automatic cues; previews still play when you press them.',
      volume: 'Master volume',
      randomPitch: 'Random pitch',
      pitchHint: 'Every playback shifts at random within this range. Drag to 0 to turn it off.',
      pitchOff: 'Original pitch',
      semitoneUnit: 'semitones',
      audioReady: 'Audio ready',
      audioStarting: 'Preparing audio…',
      audioWarming: 'Loading cues…',
      audioIdle: 'Ready · resting to save power; the next cue wakes it',
      audioBlocked: 'Audio is on standby',
      wakeAudio: 'Wake audio',
      audioUnsupported: 'Web Audio is not available here',
      audioLoadErrorPrefix: 'These cues failed to load: ',
      audioLoadErrorSuffix: '. Press ▶ random preview on a row to retry.',
      audioProblemShort: 'Audio problem',
      engineInitError: 'The audio engine could not start, so cues cannot play right now.',
      playbackError: 'The last cue could not play. Press ▶ random preview to try again.',
      sectionShift: 'Shift start & finish',
      sectionTools: 'Tool voices',
      sectionToolsHint: 'Each action picks one random pool (one cue per trigger). ▶ previews a random pick with pitch variation.',
      muteSection: 'Mute section',
      unmuteSection: 'Unmute section',
      muteSectionHint: 'Mute automatic cues in this section; ▶ previews still play',
      unmuteSectionHint: 'Unmute automatic cues in this section; ▶ previews still play',
      muteEvent: 'Mute this action',
      unmuteEvent: 'Unmute this action',
      muteScopeHint: 'automatic playback only; ▶ previews still play',
      poolInspectPrefix: 'Show all ',
      poolInspectSuffix: ' cues in this pool',
      eventTaskStart: 'Task starts',
      hintTaskStart: 'Once at the start of every turn, one cue is picked at random from the chosen pool.',
      eventTaskEnd: 'Task finishes',
      hintTaskEnd: 'Picks a random cue from the chosen pool when a turn ends.',
      eventShell: 'Running commands',
      hintShell: 'pwsh · bash · terminal · cua_run_code, etc.',
      eventWrite: 'Editing files',
      hintWrite: 'apply_patch · write · edit and other writers',
      eventRead: 'Reading & inspecting',
      hintRead: 'read · grep · glob · cordis_inspect, etc.',
      eventResearch: 'Web & lookups',
      hintResearch: 'web_search · web_fetch · MCP lookups, etc.',
      eventDelegate: 'Delegating',
      hintDelegate: 'subagent · workflow · send_message, etc.',
      eventOther: 'Other tools',
      hintOther: 'Anything without a dedicated category lands here.',
      previewAria: 'Random preview: ',
      previewingAria: 'Now previewing a random pick: ',
      previewTitle: 'Random preview (plays even while muted)',
      volumeZeroHint: 'Master volume is 0%: automatic cues stay silent, but previews still play.',
      listSeparator: ', ',
      watching: 'Listening to this conversation',
      waitingSession: 'Waiting for a conversation',
      savedLocally: 'Settings saved in this browser',
      storageError: 'Changes work now, but this browser blocks local storage, so they will not be saved.',
    }

    // ------------------------------------------------------------------ audio engine

    /**
     * Self-contained engine: settings, pack registry, per-sound decode cache,
     * random pool selection, random pitch, Web Audio voice mix and snapshots.
     * `options.idleMs` and `options.random` are injectable for deterministic tests.
     */
    function createEngine(options = {}) {
      const idleMs = typeof options.idleMs === 'number' && options.idleMs > 0 ? options.idleMs : IDLE_SUSPEND_MS
      const random = typeof options.random === 'function' ? options.random : Math.random
      let settings = freshDefaultSettings()
      let storageError = false
      let loadedFromLegacy = false
      try {
        const raw3 = window.localStorage.getItem(STORAGE_KEY)
        if (raw3 !== null && raw3 !== undefined) {
          try { settings = normalizeSettings(JSON.parse(raw3)) } catch { settings = freshDefaultSettings() }
        } else {
          const raw2 = window.localStorage.getItem(LEGACY_V2_STORAGE_KEY)
          if (raw2 !== null && raw2 !== undefined) {
            try { settings = normalizeSettings(JSON.parse(raw2)); loadedFromLegacy = true } catch { settings = freshDefaultSettings() }
          }
        }
      } catch {
        storageError = true
        settings = freshDefaultSettings()
      }

      let packs = []
      let packWarnings = []
      let packError = null
      let packsRequest = null
      let packsLoaded = false
      let phase = 'starting'
      let loadedCount = 0
      let engineError = null
      let playError = null
      let lastEvent = null
      let lastPreview = null
      let watched = false
      let activeVoiceCount = 0
      let context = null
      let masterGain = null
      let disposed = false
      let started = false
      let idleTimer = null
      let idleSuspended = false
      const buffers = new Map()
      const inflight = new Map()
      const failed = new Map()
      const voices = new Set()
      const lastPickedByEvent = new Map()
      const listeners = new Set()
      let snapshot = {
        settings, packs: [], packWarnings: [], packError: null, packsLoaded: false, phase,
        loadedCount: 0, failedSounds: [], engineError: null, playError: null, lastEvent: null,
        lastPreview: null, watched: false, storageError, activeVoiceCount: 0, previewingKeys: [],
      }

      function getSnapshot() { return snapshot }
      function subscribe(listener) {
        listeners.add(listener)
        return () => { listeners.delete(listener) }
      }
      function publish(patch) {
        snapshot = { ...snapshot, ...patch }
        for (const listener of [...listeners]) {
          try { listener() } catch (error) { try { console.error('[site-soundscape] listener', error) } catch { /* ignore */ } }
        }
      }
      function persist() {
        let failedWrite = false
        try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings)) }
        catch { failedWrite = true }
        if (failedWrite !== storageError) {
          storageError = failedWrite
          publish({ storageError })
        }
      }
      function activePack() {
        if (packs.length === 0) return null
        return packs.find(pack => pack.id === settings.activePack) || packs[0] || null
      }
      function keyFor(pack, sound) { return `${pack.id}/${sound.id}` }
      function blockedReason(eventKey) {
        const rule = RULE_BY_KEY[eventKey]
        if (!rule) return 'error'
        if (!settings.enabled) return 'muted'
        if (settings.mutes.sections[rule.group]) return 'sectionMuted'
        if (settings.mutes.events[eventKey]) return 'eventMuted'
        return null
      }
      function selectedPool(pack, eventKey) {
        if (!pack) return null
        const chosen = settings.choices[pack.id] ? settings.choices[pack.id][eventKey] : undefined
        return pack.pools.find(pool => pool.id === chosen)
          || pack.pools.find(pool => pool.id === pack.defaults[eventKey])
          || pack.pools[0] || null
      }
      function clampRandom() {
        const value = Number(random())
        return Number.isFinite(value) ? Math.min(0.999999999, Math.max(0, value)) : 0
      }
      /** Pick a random sound from a pool, avoiding an immediate repeat for the same action. */
      function chooseFromPool(cacheKey, pool) {
        const ids = pool.sounds
        if (ids.length === 1) return ids[0]
        let index = Math.min(ids.length - 1, Math.floor(clampRandom() * ids.length))
        let picked = ids[index]
        if (picked === lastPickedByEvent.get(cacheKey)) {
          index = (index + 1) % ids.length
          picked = ids[index]
        }
        lastPickedByEvent.set(cacheKey, picked)
        return picked
      }
      /** Independent uniform draw in [-range, +range] semitones. */
      function drawPitch() {
        const range = settings.pitchRange
        if (!(range > 0)) return 0
        return (clampRandom() * 2 - 1) * range
      }
      function previewKeys() {
        return [...new Set([...voices].filter(voice => !voice.automatic && voice.previewKey !== null).map(voice => voice.previewKey))]
      }
      function refreshProgress(patch = {}) {
        const pack = activePack()
        let loaded = 0
        const failedIds = []
        if (pack) {
          for (const sound of pack.sounds) {
            const key = keyFor(pack, sound)
            if (buffers.has(key)) loaded += 1
            if (failed.has(key)) failedIds.push(sound.id)
          }
        }
        loadedCount = loaded
        publish({ loadedCount: loaded, failedSounds: failedIds, ...patch })
      }

      // ---- Web Audio lifecycle

      function clearIdle() {
        if (idleTimer !== null) {
          clearTimeout(idleTimer)
          idleTimer = null
        }
      }
      function armIdle() {
        clearIdle()
        if (disposed || context === null) return
        idleTimer = setTimeout(() => {
          idleTimer = null
          if (context !== null && context.state === 'running' && voices.size === 0) {
            try {
              idleSuspended = true
              const suspended = context.suspend()
              if (suspended && typeof suspended.catch === 'function') {
                suspended.catch(() => { idleSuspended = false; reflectContextState() })
              }
            } catch {
              idleSuspended = false
              reflectContextState()
            }
          }
        }, idleMs)
      }
      function reflectContextState() {
        if (disposed || context === null) return
        if (context.state === 'running') {
          idleSuspended = false
          phase = 'running'
          publish({ phase })
          armIdle()
          return
        }
        if (context.state === 'closed') {
          idleSuspended = false
          phase = 'error'
          engineError = 'AudioContext closed'
        } else {
          phase = idleSuspended ? 'idle' : 'blocked'
        }
        publish({ phase })
      }
      function initAudio() {
        if (disposed) return false
        if (context !== null) return true
        const AC = window.AudioContext || window.webkitAudioContext
        if (typeof AC !== 'function') {
          phase = 'unsupported'
          publish({ phase })
          return false
        }
        try {
          context = new AC({ latencyHint: 'interactive' })
          masterGain = context.createGain()
          masterGain.gain.value = 1
          masterGain.connect(context.destination)
          idleSuspended = false
          phase = context.state === 'running' ? 'running' : 'blocked'
          context.addEventListener('statechange', reflectContextState)
          publish({ phase })
          if (phase === 'running') armIdle()
        } catch (error) {
          context = null
          masterGain = null
          phase = 'error'
          engineError = errorText(error)
          publish({ phase, engineError })
          return false
        }
        if (context.state === 'suspended') {
          try {
            const resumed = context.resume()
            if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {})
          } catch { /* stays blocked */ }
        }
        return true
      }
      async function ensureRunning(waitMs = 220) {
        if (disposed || context === null) return false
        if (context.state === 'running') return true
        try {
          const resumed = context.resume()
          if (resumed && typeof resumed.then === 'function') {
            await Promise.race([
              resumed.catch(() => {}),
              new Promise(resolve => setTimeout(resolve, waitMs)),
            ])
          }
        } catch { /* blocked or closed */ }
        const ok = !disposed && context !== null && context.state === 'running'
        if (!ok && !disposed && context !== null && idleSuspended) {
          idleSuspended = false
          if (phase === 'idle') { phase = 'blocked'; publish({ phase }) }
        }
        return ok
      }
      async function unlock() {
        if (disposed) return false
        if (context === null && !initAudio()) return false
        const ok = await ensureRunning(350)
        if (ok) armIdle()
        return ok
      }
      function wakeFromGesture() {
        if (disposed || context === null) return
        if (context.state === 'suspended') {
          try {
            const resumed = context.resume()
            if (resumed && typeof resumed.catch === 'function') resumed.catch(() => {})
          } catch { /* nothing to wake */ }
        }
      }

      // ---- pack registry + decoded buffers

      function reconcileWithPacks() {
        let changed = false
        if (packs.length > 0 && !packs.some(pack => pack.id === settings.activePack)) {
          settings = { ...settings, activePack: packs[0].id }
          changed = true
        }
        const choices = {}
        for (const pack of packs) {
          const source = settings.choices[pack.id]
          if (!source) continue
          const valid = {}
          for (const rule of RULES) {
            const poolId = source[rule.key]
            if (typeof poolId === 'string' && pack.pools.some(pool => pool.id === poolId)) valid[rule.key] = poolId
          }
          if (Object.keys(valid).length > 0) choices[pack.id] = valid
        }
        if (JSON.stringify(choices) !== JSON.stringify(settings.choices)) {
          settings = { ...settings, choices }
          changed = true
        }
        if (changed || loadedFromLegacy) {
          loadedFromLegacy = false
          persist()
        }
      }
      async function loadPacks() {
        if (packsLoaded) return packs
        if (packsRequest !== null) return packsRequest
        packsRequest = (async () => {
          try {
            const response = await window.fetch(PACKS_ENDPOINT, { credentials: 'same-origin' })
            if (!response.ok) throw new Error(`HTTP ${response.status} while loading ${PACKS_ENDPOINT}`)
            const payload = await response.json()
            if (!payload || !Array.isArray(payload.packs)) throw new Error('Malformed sound-pack registry')
            const loaded = payload.packs.filter(pack => (
              pack !== null && typeof pack === 'object' && typeof pack.id === 'string' && PACK_ID_RE.test(pack.id)
              && typeof pack.name === 'string' && Array.isArray(pack.sounds) && pack.sounds.length > 0
              && Array.isArray(pack.pools) && pack.pools.length > 0
              && pack.defaults !== null && typeof pack.defaults === 'object'
            )).map(pack => ({
              ...pack,
              badge: typeof pack.badge === 'string' ? pack.badge : '',
              description: typeof pack.description === 'string' ? pack.description : '',
              sounds: pack.sounds.map(sound => ({ ...sound, gain: typeof sound.gain === 'number' && Number.isFinite(sound.gain) ? sound.gain : 1 })),
            }))
            if (disposed) return loaded
            packs = loaded
            packWarnings = Array.isArray(payload.warnings) ? payload.warnings.filter(item => typeof item === 'string') : []
            packsLoaded = true
            reconcileWithPacks()
            packError = null
            publish({ packs, packWarnings, packError: null, packsLoaded: true, settings })
            refreshProgress()
            return packs
          } catch (error) {
            if (!disposed) {
              packError = errorText(error)
              publish({ packError })
            }
            throw error
          } finally {
            packsRequest = null
          }
        })()
        return packsRequest
      }
      async function loadBuffer(pack, sound) {
        const key = keyFor(pack, sound)
        if (buffers.has(key)) return buffers.get(key)
        const pending = inflight.get(key)
        if (pending !== undefined) return pending
        const promise = (async () => {
          try {
            if (context === null) throw new Error('Audio context is not initialized')
            const url = `${AUDIO_BASE}${encodeURIComponent(pack.id)}/${encodeURIComponent(sound.id)}.wav`
            const response = await window.fetch(url, { credentials: 'same-origin' })
            if (!response.ok) throw new Error(`HTTP ${response.status} while loading ${pack.id}/${sound.id}`)
            const raw = await response.arrayBuffer()
            if (!raw || raw.byteLength < 44) throw new Error(`Empty audio asset: ${pack.id}/${sound.id}`)
            const decoded = await new Promise((resolve, reject) => {
              try { context.decodeAudioData(raw, resolve, reject) }
              catch (error) { reject(error) }
            })
            if (disposed) throw new Error('Engine disposed')
            if (!decoded || decoded.length === 0) throw new Error(`Undecodable audio asset: ${pack.id}/${sound.id}`)
            buffers.set(key, decoded)
            failed.delete(key)
            if (activePack() !== null && activePack().id === pack.id) refreshProgress()
            return decoded
          } catch (error) {
            if (!disposed) {
              failed.set(key, errorText(error))
              if (activePack() !== null && activePack().id === pack.id) refreshProgress()
            }
            throw error
          } finally {
            inflight.delete(key)
          }
        })()
        inflight.set(key, promise)
        return promise
      }
      async function preloadPack(pack) {
        await Promise.all(pack.sounds.map(async sound => {
          try { await loadBuffer(pack, sound) } catch { /* reflected by failedSounds */ }
        }))
      }

      // ---- voice mix

      function stopVoice(voice) {
        try { voice.source.stop() } catch { /* already ended */ }
      }
      function stopAllVoices() {
        const ending = [...voices]
        voices.clear()
        activeVoiceCount = 0
        for (const voice of ending) stopVoice(voice)
        if (!disposed) publish({ activeVoiceCount, previewingKeys: [] })
      }
      function setLast(event) {
        lastEvent = {
          eventKey: event.eventKey,
          tool: typeof event.tool === 'string' && event.tool !== '' ? event.tool : null,
          poolId: event.poolId ?? null,
          soundId: event.soundId ?? null,
          pitchSemitones: typeof event.pitchSemitones === 'number' ? event.pitchSemitones : null,
          audible: Boolean(event.audible),
          reason: event.reason || null,
          at: Date.now(),
        }
        publish({ lastEvent })
      }
      function setLastPreview(event) {
        lastPreview = {
          eventKey: event.eventKey ?? null,
          poolId: event.poolId ?? null,
          soundId: event.soundId ?? null,
          pitchSemitones: typeof event.pitchSemitones === 'number' ? event.pitchSemitones : null,
          audible: Boolean(event.audible),
          reason: event.reason || null,
          at: Date.now(),
        }
        publish({ lastPreview })
      }
      function startVoice(pack, sound, voiceOptions) {
        if (sound === undefined || context === null || masterGain === null) return false
        const automatic = voiceOptions.automatic === true
        const interrupt = voiceOptions.interrupt === true
        const buffer = buffers.get(keyFor(pack, sound))
        if (!buffer) return false
        try {
          if (interrupt) stopAllVoices()
          if (voices.size >= MAX_VOICES) {
            const victim = [...voices].find(voice => !voice.pinned)
            if (victim === undefined) return false
            voices.delete(victim)
            stopVoice(victim)
          }
          const source = context.createBufferSource()
          source.buffer = buffer
          const pitch = Number.isFinite(voiceOptions.pitchSemitones) ? voiceOptions.pitchSemitones : 0
          const rate = Math.pow(2, pitch / 12)
          if (source.playbackRate && typeof source.playbackRate === 'object') source.playbackRate.value = rate
          else source.playbackRate = { value: rate }
          const voiceGain = context.createGain()
          const volume = automatic ? settings.volume / 100 : (settings.volume > 0 ? settings.volume / 100 : 0.45)
          const baseGain = typeof sound.gain === 'number' && Number.isFinite(sound.gain) ? sound.gain : 1
          const targetGain = volume * baseGain
          voiceGain.gain.value = targetGain
          source.connect(voiceGain)
          voiceGain.connect(masterGain)
          const voice = {
            source, gain: voiceGain, packId: pack.id, soundId: sound.id,
            automatic, targetGain, baseGain, startedAt: context.currentTime, pinned: interrupt,
            previewKey: automatic ? null : (voiceOptions.previewKey ?? null), pitchSemitones: pitch, rate,
            eventKey: automatic ? (voiceOptions.eventKey ?? null) : null,
          }
          voices.add(voice)
          activeVoiceCount = voices.size
          source.onended = () => {
            voices.delete(voice)
            activeVoiceCount = voices.size
            try { source.disconnect() } catch { /* ignore */ }
            try { voiceGain.disconnect() } catch { /* ignore */ }
            if (!disposed) publish({ activeVoiceCount, previewingKeys: previewKeys() })
            armIdle()
          }
          source.start()
          if (playError !== null) playError = null
          publish({ activeVoiceCount, playError, previewingKeys: previewKeys() })
          armIdle()
          return true
        } catch (error) {
          playError = errorText(error)
          publish({ playError })
          return false
        }
      }
      async function playSound(pack, sound, playOptions = {}) {
        const automatic = playOptions.automatic === true
        const eventKey = playOptions.eventKey ?? null
        const tool = playOptions.tool ?? null
        const poolId = playOptions.poolId ?? null
        if (disposed) return false
        if (automatic) {
          const reason = blockedReason(eventKey)
          if (reason) {
            setLast({ eventKey, tool, poolId, soundId: null, pitchSemitones: null, audible: false, reason })
            return false
          }
          if (settings.volume <= 0) {
            setLast({ eventKey, tool, poolId, soundId: null, pitchSemitones: null, audible: false, reason: 'volume' })
            return false
          }
        }
        if (context === null && !initAudio()) {
          if (automatic) setLast({ eventKey, tool, poolId, soundId: null, pitchSemitones: null, audible: false, reason: 'error' })
          return false
        }
        const running = await ensureRunning()
        if (disposed) return false
        if (!running) {
          if (automatic) setLast({ eventKey, tool, poolId, soundId: null, pitchSemitones: null, audible: false, reason: 'blocked' })
          return false
        }
        if (automatic) {
          if (settings.activePack !== pack.id) return false
          const reason = blockedReason(eventKey)
          if (reason) {
            setLast({ eventKey, tool, poolId, soundId: null, pitchSemitones: null, audible: false, reason })
            return false
          }
          if (settings.volume <= 0) {
            setLast({ eventKey, tool, poolId, soundId: null, pitchSemitones: null, audible: false, reason: 'volume' })
            return false
          }
          const nowPool = selectedPool(pack, eventKey)
          if (!nowPool || nowPool.id !== poolId) return false
        }
        let buffer
        try { buffer = await loadBuffer(pack, sound) }
        catch {
          if (automatic) setLast({ eventKey, tool, poolId, soundId: null, pitchSemitones: null, audible: false, reason: 'error' })
          return false
        }
        if (disposed || context === null || context.state !== 'running' || !buffer) {
          if (automatic) setLast({ eventKey, tool, poolId, soundId: null, pitchSemitones: null, audible: false, reason: 'blocked' })
          return false
        }
        if (automatic) {
          if (settings.activePack !== pack.id) return false
          const reason = blockedReason(eventKey)
          if (reason) {
            setLast({ eventKey, tool, poolId, soundId: null, pitchSemitones: null, audible: false, reason })
            return false
          }
          const nowPool = selectedPool(pack, eventKey)
          if (!nowPool || nowPool.id !== poolId) return false
        }
        const pitch = drawPitch()
        if (automatic) {
          const interrupt = eventKey === 'taskStart' || eventKey === 'taskEnd'
          const ok = startVoice(pack, sound, { automatic: true, interrupt, pitchSemitones: pitch, eventKey })
          if (ok) setLast({ eventKey, tool, poolId, soundId: sound.id, pitchSemitones: pitch, audible: true, reason: null })
          else setLast({ eventKey, tool, poolId, soundId: sound.id, pitchSemitones: null, audible: false, reason: 'error' })
          return ok
        }
        const previewOk = startVoice(pack, sound, { automatic: false, previewKey: playOptions.previewKey ?? null, pitchSemitones: pitch })
        if (previewOk) {
          setLastPreview({ eventKey, poolId, soundId: sound.id, pitchSemitones: pitch, audible: true, reason: null })
        } else {
          setLastPreview({ eventKey, poolId, soundId: sound.id, pitchSemitones: null, audible: false, reason: 'error' })
        }
        return previewOk
      }

      /** Called by the session watcher for one committed lifecycle/tool event. */
      function fire(eventKey, meta = {}) {
        if (disposed || RULE_BY_KEY[eventKey] === undefined) return
        const pack = activePack()
        if (pack === null) {
          setLast({ eventKey, tool: meta.tool ?? null, poolId: null, soundId: null, pitchSemitones: null, audible: false, reason: 'error' })
          return
        }
        const pool = selectedPool(pack, eventKey)
        const tool = typeof meta.tool === 'string' && meta.tool !== '' ? meta.tool : null
        const reason = blockedReason(eventKey)
        if (reason) {
          setLast({ eventKey, tool, poolId: pool ? pool.id : null, soundId: null, pitchSemitones: null, audible: false, reason })
          return
        }
        if (settings.volume <= 0) {
          setLast({ eventKey, tool, poolId: pool ? pool.id : null, soundId: null, pitchSemitones: null, audible: false, reason: 'volume' })
          return
        }
        if (pool === null) {
          setLast({ eventKey, tool, poolId: null, soundId: null, pitchSemitones: null, audible: false, reason: 'error' })
          return
        }
        const soundId = chooseFromPool(eventKey, pool)
        const sound = pack.sounds.find(candidate => candidate.id === soundId)
        if (sound === undefined) {
          setLast({ eventKey, tool, poolId: pool.id, soundId: null, pitchSemitones: null, audible: false, reason: 'error' })
          return
        }
        void playSound(pack, sound, { automatic: true, eventKey, tool, poolId: pool.id }).catch(() => {})
      }

      /** Explicit preview: random pick from that row's pool, random pitch, never marks lastEvent. */
      function previewPool(eventKey, poolId) {
        if (disposed) return Promise.resolve(false)
        const pack = activePack()
        if (pack === null) return Promise.resolve(false)
        const pool = pack.pools.find(candidate => candidate.id === poolId) || selectedPool(pack, eventKey)
        if (!pool) return Promise.resolve(false)
        const soundId = chooseFromPool(`preview:${eventKey}`, pool)
        const sound = pack.sounds.find(candidate => candidate.id === soundId)
        if (!sound) return Promise.resolve(false)
        if (context === null) initAudio()
        return playSound(pack, sound, { automatic: false, previewKey: eventKey, eventKey, poolId: pool.id }).then(
          ok => {
            if (!ok && !disposed) setLastPreview({ eventKey, poolId: pool.id, soundId: sound.id, pitchSemitones: null, audible: false, reason: 'error' })
            return ok
          },
          () => {
            if (!disposed) setLastPreview({ eventKey, poolId: pool.id, soundId: sound.id, pitchSemitones: null, audible: false, reason: 'error' })
            return false
          },
        )
      }

      // ---- settings operations

      async function setPack(packId) {
        if (disposed) return false
        const id = String(packId ?? '')
        const pack = packs.find(candidate => candidate.id === id)
        if (pack === undefined) {
          packError = `未知音效包：${id}`
          publish({ packError })
          return false
        }
        const changed = settings.activePack !== id
        if (changed) {
          stopAllVoices()
          clearIdle()
          settings = { ...settings, activePack: id }
          lastEvent = null
          lastPreview = null
          playError = null
          packError = null
          publish({ settings, lastEvent: null, lastPreview: null, playError: null, packError: null })
          persist()
        } else if (packError !== null) {
          packError = null
          publish({ packError: null })
        }
        refreshProgress()
        if (context === null) initAudio()
        if (context === null) return false
        await preloadPack(pack)
        return true
      }
      function setEnabled(enabled) {
        const value = Boolean(enabled)
        if (settings.enabled === value) return
        settings = { ...settings, enabled: value }
        publish({ settings })
        persist()
        if (!value) {
          stopAllVoices()
          clearIdle()
        } else if (context === null) {
          initAudio()
        } else if (context.state === 'running') {
          armIdle()
        }
      }
      function setVolume(volume) {
        const value = clampVolume(volume)
        if (settings.volume === value) return
        settings = { ...settings, volume: value }
        if (context !== null) {
          for (const voice of voices) {
            if (!voice.automatic) continue
            voice.targetGain = (value / 100) * voice.baseGain
            try {
              if (typeof voice.gain.gain.setTargetAtTime === 'function') {
                voice.gain.gain.setTargetAtTime(voice.targetGain, context.currentTime, 0.03)
              } else { voice.gain.gain.value = voice.targetGain }
            } catch { /* voice is ending */ }
          }
        }
        publish({ settings })
        persist()
      }
      function setPitch(pitchRange) {
        const value = clampPitch(pitchRange)
        if (settings.pitchRange === value) return
        settings = { ...settings, pitchRange: value }
        publish({ settings })
        persist()
      }
      function setPoolChoice(eventKey, poolId) {
        if (RULE_BY_KEY[eventKey] === undefined) return
        const pack = activePack()
        if (pack === null || !pack.pools.some(pool => pool.id === poolId)) return
        const current = settings.choices[pack.id] || {}
        if (current[eventKey] === poolId) return
        settings = {
          ...settings,
          choices: { ...settings.choices, [pack.id]: { ...current, [eventKey]: poolId } },
        }
        publish({ settings })
        persist()
      }
      function setSectionMuted(section, muted) {
        if (!SECTION_KEYS.includes(section)) return
        const value = Boolean(muted)
        if (settings.mutes.sections[section] === value) return
        settings = { ...settings, mutes: { ...settings.mutes, sections: { ...settings.mutes.sections, [section]: value } } }
        publish({ settings })
        persist()
        if (value) {
          let stopped = false
          for (const voice of [...voices]) {
            const rule = voice.eventKey ? RULE_BY_KEY[voice.eventKey] : null
            if (voice.automatic && rule && rule.group === section) {
              voices.delete(voice)
              stopVoice(voice)
              stopped = true
            }
          }
          if (stopped) publish({ activeVoiceCount: voices.size, previewingKeys: previewKeys() })
        }
      }
      function setEventMuted(eventKey, muted) {
        if (RULE_BY_KEY[eventKey] === undefined) return
        const value = Boolean(muted)
        if (settings.mutes.events[eventKey] === value) return
        settings = { ...settings, mutes: { ...settings.mutes, events: { ...settings.mutes.events, [eventKey]: value } } }
        publish({ settings })
        persist()
        if (value) {
          let stopped = false
          for (const voice of [...voices]) {
            if (voice.automatic && voice.eventKey === eventKey) {
              voices.delete(voice)
              stopVoice(voice)
              stopped = true
            }
          }
          if (stopped) publish({ activeVoiceCount: voices.size, previewingKeys: previewKeys() })
        }
      }
      function setWatched(value) {
        const next = Boolean(value)
        if (watched === next) return
        watched = next
        publish({ watched })
      }
      function start() {
        if (started || disposed) return dispose
        started = true
        window.addEventListener('pointerdown', wakeFromGesture, { capture: true, passive: true })
        window.addEventListener('keydown', wakeFromGesture, { capture: true, passive: true })
        initAudio()
        void loadPacks().then(loaded => {
          const pack = activePack()
          if (!disposed && pack !== null && context !== null) void preloadPack(pack)
          return loaded
        }).catch(() => {})
        return dispose
      }
      function dispose() {
        if (disposed) return
        disposed = true
        clearIdle()
        window.removeEventListener('pointerdown', wakeFromGesture, { capture: true })
        window.removeEventListener('keydown', wakeFromGesture, { capture: true })
        stopAllVoices()
        voices.clear()
        activeVoiceCount = 0
        buffers.clear()
        inflight.clear()
        failed.clear()
        lastPickedByEvent.clear()
        if (context !== null) {
          try { context.removeEventListener('statechange', reflectContextState) } catch { /* ignore */ }
          try {
            const closing = context.close()
            if (closing && typeof closing.catch === 'function') closing.catch(() => {})
          } catch { /* already closed */ }
        }
        context = null
        masterGain = null
        listeners.clear()
      }

      return {
        getSnapshot, subscribe, start, dispose,
        fire, previewPool, unlock, setPack, setEnabled, setVolume, setPitch,
        setPoolChoice, setSectionMuted, setEventMuted, setWatched,
      }
    }

    // ------------------------------------------------------------------ session event bridge

    /**
     * Follow the main-view conversation. Initial history is a baseline, never
     * replayed: only newly appended durable events past the high-water seq ring.
     */
    function createSessionWatcher(ctx, engine) {
      let current = null
      let off = null

      function maxSeq(entries) {
        let max = 0
        if (!Array.isArray(entries)) return max
        for (const entry of entries) {
          if (entry && entry.type === 'event' && entry.event && typeof entry.event.seq === 'number' && entry.event.seq > max) max = entry.event.seq
        }
        return max
      }
      function detach() {
        if (current !== null && typeof current.unsubscribe === 'function') {
          try { current.unsubscribe() } catch { /* binding torn down concurrently */ }
        }
        current = null
      }
      function onEntry(entry) {
        if (!current || !entry || entry.type !== 'event') return
        const event = entry.event
        if (!event || typeof event.type !== 'string') return
        if (typeof event.seq === 'number') {
          if (event.seq <= current.lastSeq) return
          current.lastSeq = event.seq
        }
        if (event.type === 'turn/start') {
          engine.fire('taskStart', { turn: event.data && event.data.turn })
        } else if (event.type === 'turn/end') {
          engine.fire('taskEnd', { turn: event.data && event.data.turn })
        } else if (event.type === 'tool/call') {
          const name = event.data && typeof event.data.name === 'string' ? event.data.name : ''
          engine.fire(classifyTool(name), { tool: name })
        }
      }
      function sync() {
        let id
        try { id = ctx.uiSession.adapter.current.getSnapshot().key } catch { id = undefined }
        let binding
        try { binding = id ? ctx.sessions.binding(id) : undefined } catch { binding = undefined }
        const source = binding && binding.eventSource
        if (current !== null && current.binding === binding && current.source === source) return
        detach()
        if (!source) {
          engine.setWatched(false)
          return
        }
        const initial = source.getSnapshot()
        const state = {
          binding, source, lastSeq: maxSeq(initial && initial.entries), lastRevision: initial && initial.revision,
        }
        state.unsubscribe = source.subscribe(() => {
          if (current !== state) return
          const window = source.getSnapshot()
          if (!window || window.revision === state.lastRevision) return
          state.lastRevision = window.revision
          const change = window.change
          if (!change) return
          if (change.kind === 'replace' || change.kind === 'prepend') {
            state.lastSeq = Math.max(state.lastSeq, maxSeq(window.entries))
            return
          }
          if (change.kind !== 'append' || !Array.isArray(change.entries)) return
          for (const entry of change.entries) onEntry(entry)
        })
        current = state
        engine.setWatched(true)
      }
      off = ctx.uiSession.adapter.current.subscribe(sync)
      sync()
      return function stop() {
        if (typeof off === 'function') off()
        off = null
        detach()
        engine.setWatched(false)
      }
    }

    // ------------------------------------------------------------------ icons

    function SpeakerIcon(props) {
      const size = props && props.size ? props.size : 16
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        className: props && props.className,
      },
        h('path', { d: 'M4 9.5h3.3L12 6v12l-4.7-3.5H4z', fill: 'currentColor', stroke: 'none' }),
        h('path', { d: 'M15 8.6a4.8 4.8 0 0 1 0 6.8' }),
        h('path', { d: 'M17.9 6a8.4 8.4 0 0 1 0 12' }),
      )
    }
    function SpeakerOffIcon(props) {
      const size = props && props.size ? props.size : 16
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
        className: props && props.className,
      },
        h('path', { d: 'M4 9.5h3.3L12 6v12l-4.7-3.5H4z', fill: 'currentColor', stroke: 'none' }),
        h('path', { d: 'm15.5 9.5 5 5' }),
        h('path', { d: 'm20.5 9.5-5 5' }),
      )
    }
    function BrandMark(props) {
      const size = props && props.size ? props.size : 44
      return h('img', {
        src: ICON_URL, width: size, height: size, alt: '', 'aria-hidden': true,
        className: 'sss-brand-img', draggable: false,
      })
    }
    function PlayIcon(props) {
      return h('svg', { width: props && props.size ? props.size : 12, height: props && props.size ? props.size : 12, viewBox: '0 0 12 12', 'aria-hidden': true },
        h('path', { d: 'M3.2 1.6a.7.7 0 0 1 1.06-.6l5.7 3.9a.72.72 0 0 1 0 1.2l-5.7 3.9A.7.7 0 0 1 3.2 9.4z', fill: 'currentColor' }),
      )
    }
    function ChevronIcon() {
      return h('svg', { className: 'sss-select__chevron', width: 12, height: 12, viewBox: '0 0 12 12', 'aria-hidden': true },
        h('path', { d: 'M2.6 4.4 6 7.8l3.4-3.4', fill: 'none', stroke: 'currentColor', strokeWidth: 1.5, strokeLinecap: 'round', strokeLinejoin: 'round' }),
      )
    }
    // ------------------------------------------------------------------ styles (DSH theme tokens only)

    const CSS = `
.sss-header-trigger {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 28px; height: 28px; padding: 0; border: 0; border-radius: 28px;
  background: transparent; color: var(--dsw-alias-label-secondary); cursor: pointer;
  transition: background-color 120ms ease, color 120ms ease;
}
.sss-header-trigger:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent);
}
.sss-header-trigger:active { background: color-mix(in srgb, var(--dsw-alias-label-primary) 12%, transparent); }
.sss-header-trigger:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.sss-panel {
  display: flex; flex-direction: column; gap: 16px;
  flex: 1 1 auto; width: 100%; height: 100%; max-height: 100%; min-height: 0;
  box-sizing: border-box; padding: 16px 14px 22px;
  overflow-y: auto; overscroll-behavior: contain;
  color: var(--dsw-alias-label-primary);
  font-family: inherit; font-size: 13px; line-height: 1.5; text-align: left;
  scrollbar-width: thin;
  scrollbar-color: var(--dsw-alias-border-l2) transparent;
}
.sss-panel *, .sss-panel *::before, .sss-panel *::after { box-sizing: border-box; }
.sss-head { display: flex; align-items: center; gap: 11px; padding: 0 2px; min-width: 0; }
.sss-logo {
  flex: none; width: 46px; height: 46px; overflow: hidden; border-radius: 13px;
  border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-2);
}
.sss-logo img { display: block; width: 100%; height: 100%; object-fit: cover; }
.sss-heading { min-width: 0; flex: 1 1 auto; }
.sss-title { margin: 0; font-size: 18px; line-height: 1.3; font-weight: 650; letter-spacing: 0.01em; color: var(--dsw-alias-label-primary); }
.sss-tagline { margin: 3px 0 0; font-size: 12px; line-height: 1.45; color: var(--dsw-alias-label-secondary); }
.sss-dot { display: inline-block; flex: none; width: 6px; height: 6px; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); }
.sss-status--ready .sss-dot { background: var(--dsw-alias-state-success-primary); }
.sss-packs .sss-section-head { padding-bottom: 5px; }
.sss-pack-select-wrap { position: relative; }
.sss-pack-select { height: 34px; font-weight: 550; background: var(--dsw-alias-bg-layer-1); }
.sss-pack-muted { margin: 6px 2px 0; font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-state-warn-primary); font-weight: 550; overflow-wrap: anywhere; }
.sss-pack-empty { margin: 0 2px; font-size: 12px; line-height: 1.6; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.sss-pack-loading { margin: 0 2px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.sss-console {
  display: flex; flex-direction: column; gap: 13px;
  padding: 14px; border-radius: 15px;
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 6%, var(--dsw-alias-bg-layer-1));
  border: 1px solid var(--dsw-alias-border-l1);
}
.sss-power { display: flex; align-items: center; gap: 10px; }
.sss-power-copy { flex: 1 1 auto; min-width: 0; display: flex; flex-direction: column; gap: 1px; }
.sss-power-state { font-size: 14px; line-height: 1.4; font-weight: 600; color: var(--dsw-alias-label-primary); }
.sss-switch {
  position: relative; flex: none; width: 42px; height: 24px; padding: 0; border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); cursor: pointer;
  transition: background-color 140ms ease, border-color 140ms ease;
}
.sss-switch::after {
  content: ''; position: absolute; top: 2px; left: 2px; width: 18px; height: 18px; border-radius: 50%;
  background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l2);
  transition: transform 140ms ease, border-color 140ms ease;
}
.sss-switch[aria-checked="true"] { background: var(--dsw-alias-state-success-primary); border-color: var(--dsw-alias-state-success-primary); }
.sss-switch[aria-checked="true"]::after { transform: translateX(18px); border-color: transparent; }
.sss-switch:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sss-master-hint { margin: -6px 0 0; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.sss-volume { display: flex; flex-direction: column; gap: 5px; }
.sss-volume-top { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; }
.sss-volume-label { font-size: 12px; font-weight: 500; color: var(--dsw-alias-label-secondary); }
.sss-volume-value { font-size: 12px; font-variant-numeric: tabular-nums; font-weight: 600; color: var(--dsw-alias-label-primary); }
.sss-range {
  display: block; width: 100%; height: 20px; margin: 0; padding: 0; cursor: pointer;
  accent-color: var(--dsw-alias-brand-primary);
}
.sss-range:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; border-radius: 4px; }
.sss-pitch-hint { margin: -7px 0 0; font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.sss-status-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-height: 24px; }
.sss-status { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--dsw-alias-label-secondary); }
.sss-status--blocked .sss-dot { background: var(--dsw-alias-state-warn-primary); }
.sss-status--error .sss-dot { background: var(--dsw-alias-state-error-primary); }
.sss-status--ready .sss-dot { box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary) 14%, transparent); }
.sss-wake {
  display: inline-flex; align-items: center; gap: 5px; min-height: 24px; padding: 3px 9px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 12px; line-height: 1.4; cursor: pointer;
}
.sss-wake:hover { border-color: var(--dsw-alias-brand-primary); }
.sss-wake:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sss-banner {
  display: flex; align-items: flex-start; gap: 7px; margin: 0; padding: 9px 10px; border-radius: 10px;
  font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, var(--dsw-alias-bg-layer-2));
  border: 1px solid color-mix(in srgb, var(--dsw-alias-state-error-primary) 28%, var(--dsw-alias-border-l1));
  overflow-wrap: anywhere;
}
.sss-banner .sss-dot { margin-top: 5px; background: var(--dsw-alias-state-error-primary); }
.sss-banner[data-kind="warn"] {
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 10%, var(--dsw-alias-bg-layer-2));
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 28%, var(--dsw-alias-border-l1));
}
.sss-banner[data-kind="warn"] .sss-dot { background: var(--dsw-alias-state-warn-primary); }
.sss-section { display: flex; flex-direction: column; min-width: 0; }
.sss-section-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 2px 7px; }
.sss-section-title { margin: 0; font-size: 12px; line-height: 1.5; font-weight: 650; letter-spacing: 0.045em; color: var(--dsw-alias-label-secondary); }
.sss-section-note { margin: 0 0 6px; padding: 0 2px; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.sss-section-mute {
  display: inline-flex; align-items: center; gap: 5px; flex: none; min-height: 26px; padding: 3px 8px;
  border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px;
  background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary);
  font: inherit; font-size: 11.5px; font-weight: 550; line-height: 1.4; white-space: nowrap; cursor: pointer;
}
.sss-section-mute:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-state-warn-primary); }
.sss-section-mute[aria-pressed="true"] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, var(--dsw-alias-bg-layer-2));
  color: var(--dsw-alias-label-primary);
}
.sss-section-mute:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sss-events { display: flex; flex-direction: column; border-radius: 12px; background: var(--dsw-alias-bg-layer-1); border: 1px solid var(--dsw-alias-border-l1); overflow: hidden; }
.sss-events[data-section-muted="true"] .sss-event-copy { opacity: 0.55; }
.sss-event[data-muted="true"] .sss-event-copy { opacity: 0.55; }
.sss-event { display: flex; flex-direction: column; gap: 7px; padding: 10px 11px 11px; }
.sss-event + .sss-event { border-top: 1px solid var(--dsw-alias-border-l1); }
.sss-event-copy { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.sss-event-label { display: block; font-size: 13px; line-height: 1.5; font-weight: 550; color: var(--dsw-alias-label-primary); }
.sss-event-hint { display: block; font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.sss-pool-details { margin: 0; font-size: 11.5px; line-height: 1.5; color: var(--dsw-alias-label-secondary); }
.sss-pool-details > summary {
  width: fit-content; padding: 1px 2px; border-radius: 4px; cursor: pointer; user-select: none;
  color: var(--dsw-alias-label-secondary); font-size: 11.5px;
}
.sss-pool-details > summary:hover { color: var(--dsw-alias-label-primary); }
.sss-pool-details > summary:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sss-pool-roster {
  display: flex; flex-direction: column; gap: 2px; margin: 5px 0 0; padding: 6px 9px 6px 24px;
  max-height: 132px; overflow-y: auto; border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: color-mix(in srgb, var(--dsw-alias-bg-base) 55%, transparent);
  color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 1.5;
}
.sss-event-control { display: flex; align-items: center; gap: 6px; }
.sss-select-wrap { position: relative; flex: 1 1 auto; min-width: 0; }
.sss-select {
  appearance: none; -webkit-appearance: none; display: block; width: 100%; height: 32px;
  padding: 0 28px 0 10px; margin: 0; border-radius: 8px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary);
  font: inherit; font-size: 12px; line-height: 1.4; cursor: pointer;
  text-overflow: ellipsis;
  transition: border-color 120ms ease, background-color 120ms ease;
}
.sss-select:hover { border-color: var(--dsw-alias-brand-primary); }
.sss-select:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 1px; }
.sss-select option { background: var(--dsw-alias-bg-overlay); color: var(--dsw-alias-label-primary); }
.sss-select__chevron { position: absolute; right: 9px; top: 50%; margin-top: -6px; pointer-events: none; color: var(--dsw-alias-label-secondary); }
.sss-play, .sss-event-mute {
  display: inline-flex; align-items: center; justify-content: center; flex: none;
  width: 32px; height: 32px; padding: 0; border-radius: 8px; cursor: pointer;
  transition: background-color 120ms ease, transform 100ms ease, border-color 120ms ease;
}
.sss-play {
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 28%, var(--dsw-alias-border-l1));
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, transparent);
  color: var(--dsw-alias-brand-primary);
}
.sss-play:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-brand-primary) 19%, transparent); }
.sss-play:active:not(:disabled) { transform: scale(0.94); }
.sss-play:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sss-play[data-playing="true"] {
  border-color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 23%, transparent);
}
.sss-play[data-playing="true"] svg { animation: sss-preview-pulse 900ms ease-in-out infinite; }
@keyframes sss-preview-pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.5; transform: scale(0.88); }
}
.sss-event-mute {
  border: 1px solid var(--dsw-alias-border-l2);
  background: transparent; color: var(--dsw-alias-label-secondary);
}
.sss-event-mute:hover {
  color: var(--dsw-alias-label-primary);
  background: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
}
.sss-event-mute[aria-pressed="true"] {
  border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 55%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 16%, transparent);
  color: var(--dsw-alias-state-warn-primary);
}
.sss-event-mute:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 2px; }
.sss-footer { display: flex; flex-direction: column; gap: 9px; padding: 11px 2px 0; border-top: 1px solid var(--dsw-alias-border-l1); margin-top: 1px; }
.sss-foot-meta { display: flex; flex-direction: column; gap: 2px; font-size: 12px; line-height: 1.55; color: var(--dsw-alias-label-secondary); }
.sss-foot-meta > span { display: inline-flex; align-items: center; gap: 5px; }
@media (prefers-reduced-motion: reduce) {
  .sss-header-trigger, .sss-switch, .sss-switch::after, .sss-select, .sss-play, .sss-event-mute { transition: none; }
  .sss-play[data-playing="true"] svg { animation: none; }
}
`

    // ------------------------------------------------------------------ React UI

    function useEngineSnapshot(engine) {
      return React.useSyncExternalStore(engine.subscribe, engine.getSnapshot, engine.getSnapshot)
    }
    function useLocaleRevision(ctx) {
      const [, setRevision] = React.useState(0)
      React.useEffect(() => ctx.locale.subscribe(() => setRevision(value => value + 1)), [ctx])
    }
    function HeaderButton({ ctx, engine, t }) {
      useLocaleRevision(ctx)
      return h('button', {
        type: 'button', className: 'sss-header-trigger', title: t('openPanel'), 'aria-label': t('openPanel'),
        'data-site-soundscape-trigger': '',
        onClick: () => {
          try { ctx.sidebarRight.openTab(TAB_KIND) }
          catch (error) { try { console.error('[site-soundscape] could not open the desk:', error) } catch { /* ignore */ } }
        },
      }, h(SpeakerIcon, { size: 16 }))
    }

    function SectionHeader({ title, muted, engine, section, t }) {
      const label = muted ? t('unmuteSection') : t('muteSection')
      const hint = muted ? t('unmuteSectionHint') : t('muteSectionHint')
      return h('div', { className: 'sss-section-head' },
        h('h3', { className: 'sss-section-title' }, title),
        h('button', {
          type: 'button', className: 'sss-section-mute', 'aria-pressed': muted,
          'aria-label': `${label}：${title} · ${hint}`,
          title: hint,
          'data-sound-section-mute': section,
          onClick: () => engine.setSectionMuted(section, !muted),
        }, muted ? h(SpeakerOffIcon, { size: 13 }) : h(SpeakerIcon, { size: 13 }), label),
      )
    }

    function EventRow({ rule, pack, pool, value, muted, sectionMuted, previewing, engine, t }) {
      const id = React.useId()
      const label = t(rule.labelKey)
      // Explicit previews bypass mutes, so they must still show their playing state
      // even while the row or its section is muted.
      const playing = previewing === true
      const soundNames = pool.sounds.map(soundId => {
        const sound = pack.sounds.find(candidate => candidate.id === soundId)
        return sound ? sound.name : soundId
      })
      const poolTitle = `${pool.description || pool.name}\n${soundNames.join(' / ')}`
      const muteLabel = muted ? t('unmuteEvent') : t('muteEvent')
      const muteHint = t('muteScopeHint')
      return h('div', { className: 'sss-event', 'data-event': rule.key, 'data-muted': (muted || sectionMuted) ? 'true' : 'false' },
        h('div', { className: 'sss-event-copy' },
          h('label', { className: 'sss-event-label', htmlFor: id }, label),
          h('span', { className: 'sss-event-hint', id: `${id}-hint` }, t(rule.hintKey)),
        ),
        h('div', { className: 'sss-event-control' },
          h('div', { className: 'sss-select-wrap', title: poolTitle },
            h('select', {
              id, className: 'sss-select', value,
              'aria-label': `${label} · ${pool.name}`,
              'aria-describedby': `${id}-hint`,
              'data-sound-select': rule.key,
              onChange: event => engine.setPoolChoice(rule.key, event.target.value),
            },
              pack.pools.map(candidate => h('option', { key: candidate.id, value: candidate.id }, candidate.name)),
            ),
            h(ChevronIcon),
          ),
          h('button', {
            type: 'button', className: 'sss-event-mute', 'aria-pressed': muted,
            title: `${muteLabel} · ${muteHint}`,
            'aria-label': `${muteLabel}：${label} · ${muteHint}`,
            'data-sound-mute': rule.key,
            onClick: () => engine.setEventMuted(rule.key, !muted),
          }, muted ? h(SpeakerOffIcon, { size: 15 }) : h(SpeakerIcon, { size: 15 })),
          h('button', {
            type: 'button', className: 'sss-play', title: t('previewTitle'),
            'aria-label': `${playing ? t('previewingAria') : t('previewAria')}${label} · ${pool.name}`,
            'data-playing': playing ? 'true' : 'false',
            'data-sound-preview': rule.key,
            onClick: () => { void engine.previewPool(rule.key, pool.id) },
          }, playing ? h(SpeakerIcon, { size: 15 }) : h(PlayIcon)),
        ),
        h('details', { className: 'sss-pool-details', 'data-sound-pool-details': rule.key },
          h('summary', null, `${t('poolInspectPrefix')}${pool.sounds.length}${t('poolInspectSuffix')}`),
          h('ul', { className: 'sss-pool-roster' },
            soundNames.map((name, index) => h('li', { key: `${pool.sounds[index]}:${index}` }, name)),
          ),
        ),
      )
    }

    function SoundDesk({ ctx, engine, t }) {
      useLocaleRevision(ctx)
      const state = useEngineSnapshot(engine)
      const settings = state.settings
      const activePack = state.packs.find(pack => pack.id === settings.activePack) || state.packs[0] || null
      const activeId = activePack ? activePack.id : null
      const total = activePack ? activePack.sounds.length : 0
      const engineFailure = state.phase === 'error'
      const packFailure = state.packError !== null
      const registryLoaded = state.packsLoaded === true
      const hasLoadFailure = state.failedSounds.length > 0
      const playbackFailure = state.playError !== null
      const hasAudioFailure = engineFailure || hasLoadFailure || playbackFailure
      const ready = state.phase === 'running' && activePack !== null && state.loadedCount >= total && !hasAudioFailure
      const warming = state.phase === 'running' && activePack !== null && state.loadedCount < total && !hasAudioFailure
      const problems = []
      if (engineFailure) problems.push({ key: 'engine', text: t('engineInitError'), title: state.engineError || undefined })
      if (hasLoadFailure && activePack !== null) {
        const names = state.failedSounds.map(soundId => {
          const sound = activePack.sounds.find(candidate => candidate.id === soundId)
          return sound ? sound.name : soundId
        }).join(t('listSeparator'))
        problems.push({ key: 'load', text: `${t('audioLoadErrorPrefix')}${names}${t('audioLoadErrorSuffix')}`, title: undefined })
      }
      if (playbackFailure) problems.push({ key: 'play', text: t('playbackError'), title: state.playError || undefined })

      let audioStatus
      if (state.phase === 'unsupported') {
        audioStatus = h('span', { className: 'sss-status sss-status--error', role: 'status' }, h('span', { className: 'sss-dot' }), t('audioUnsupported'))
      } else if (engineFailure || packFailure || (state.phase === 'running' && hasAudioFailure)) {
        audioStatus = h('span', { className: 'sss-status sss-status--error', role: 'status' }, h('span', { className: 'sss-dot' }), t('audioProblemShort'))
      } else if (activePack === null) {
        audioStatus = h('span', { className: 'sss-status', role: 'status' }, h('span', { className: 'sss-dot' }), packFailure ? t('audioProblemShort') : registryLoaded ? t('noPacks') : t('packLoading'))
      } else if (state.phase === 'blocked') {
        audioStatus = h('button', {
          type: 'button', className: 'sss-wake', 'data-sound-wake': '', title: t('masterHint'),
          onClick: () => { void engine.unlock() },
        }, h(SpeakerIcon, { size: 13 }), `${t('audioBlocked')} · ${t('wakeAudio')}`)
      } else if (state.phase === 'idle') {
        audioStatus = h('span', { className: 'sss-status', role: 'status' }, h('span', { className: 'sss-dot' }), t('audioIdle'))
      } else if (state.phase === 'running' && ready) {
        audioStatus = h('span', { className: 'sss-status sss-status--ready', role: 'status' }, h('span', { className: 'sss-dot' }), t('audioReady'))
      } else if (state.phase === 'running' && warming) {
        audioStatus = h('span', { className: 'sss-status', role: 'status' }, h('span', { className: 'sss-dot' }), `${t('audioWarming')} ${state.loadedCount}/${total}`)
      } else {
        audioStatus = h('span', { className: 'sss-status', role: 'status' }, h('span', { className: 'sss-dot' }), t('audioStarting'))
      }

      const listeners = state.watched
      const volume = settings.volume
      const pitch = settings.pitchRange
      const sectionMuted = settings.mutes.sections
      const eventMuted = settings.mutes.events

      const mutedParts = []
      for (const [section, titleKey] of [['shift', 'sectionShift'], ['tools', 'sectionTools']]) {
        if (sectionMuted[section]) mutedParts.push(t(titleKey))
        else {
          for (const rule of RULES.filter(candidate => candidate.group === section)) {
            if (eventMuted[rule.key]) mutedParts.push(t(rule.labelKey))
          }
        }
      }
      const mutedSummary = mutedParts.join(t('listSeparator'))

      const packSection = h('section', { className: 'sss-section sss-packs', 'aria-label': t('packSection'), 'data-sound-packs': '' },
        h('div', { className: 'sss-section-head' }, h('label', { className: 'sss-section-title', htmlFor: 'sss-pack-select' }, t('packSection'))),
        state.packs.length > 0
          ? h(React.Fragment, null,
            h('div', { className: 'sss-select-wrap sss-pack-select-wrap' },
              h('select', {
                id: 'sss-pack-select', className: 'sss-select sss-pack-select', value: activeId || '',
                'aria-label': t('packSection'), 'data-sound-pack-select': '',
                onChange: event => { void engine.setPack(event.target.value) },
              },
                state.packs.map(pack => h('option', { key: pack.id, value: pack.id }, pack.name)),
              ),
              h(ChevronIcon),
            ),
            mutedSummary !== '' ? h('p', { className: 'sss-pack-muted', 'data-sound-muted-summary': '' }, `${t('packMutedNote')}${mutedSummary}`) : null,
          )
          : (packFailure ? null : registryLoaded
            ? h('p', { className: 'sss-pack-empty', 'data-sound-packs-empty': '' }, t('noPacksHint'))
            : h('p', { className: 'sss-pack-loading' }, t('packLoading'))),
        packFailure ? h('p', { className: 'sss-banner', role: 'alert', title: state.packError || undefined, 'data-sound-pack-error': '' }, h('span', { className: 'sss-dot' }), t('packRegistryError')) : null,
        state.packWarnings.length > 0 ? h('p', { className: 'sss-banner', 'data-kind': 'warn', role: 'status', title: state.packWarnings.join('\n') }, h('span', { className: 'sss-dot' }), `${t('packWarningsPrefix')}${state.packWarnings.join(t('listSeparator'))}`) : null,
      )

      return h('div', {
        className: 'sss-panel', role: 'region', 'aria-label': t('panelAria'),
        'data-site-soundscape': '', 'data-phase': state.phase, 'data-watched': listeners ? 'true' : 'false',
        'data-active-pack': activeId || '',
      },
        h('header', { className: 'sss-head' },
          h('div', { className: 'sss-logo' }, h(BrandMark, { size: 46 })),
          h('div', { className: 'sss-heading' },
            h('h2', { className: 'sss-title' }, t('panelTitle')),
            h('p', { className: 'sss-tagline' }, t('tagline')),
          ),
        ),
        packSection,
        activePack === null ? null : h(React.Fragment, null,
          h('section', { className: 'sss-console', 'aria-label': t('masterSwitch') },
            h('div', { className: 'sss-power' },
              h('div', { className: 'sss-power-copy' },
                h('span', { className: 'sss-power-state', 'data-master-state': settings.enabled ? 'on' : 'off' }, settings.enabled ? t('powerOn') : t('powerOff')),
              ),
              h('button', {
                type: 'button', role: 'switch', className: 'sss-switch',
                'aria-checked': settings.enabled, 'aria-label': t('masterSwitch'), title: t('masterSwitch'),
                'data-sound-master': '', onClick: () => engine.setEnabled(!settings.enabled),
              }),
            ),
            h('p', { className: 'sss-master-hint' }, t('masterHint')),
            h('label', { className: 'sss-volume' },
              h('span', { className: 'sss-volume-top' },
                h('span', { className: 'sss-volume-label' }, t('volume')),
                h('output', { className: 'sss-volume-value', htmlFor: 'sss-master-volume' }, `${volume}%`),
              ),
              h('input', {
                id: 'sss-master-volume', className: 'sss-range', type: 'range', min: 0, max: 100, step: 5,
                value: volume, 'aria-label': t('volume'), 'aria-valuetext': `${volume}%`, 'data-sound-volume': '',
                onChange: event => engine.setVolume(event.target.value),
              }),
            ),
            h('label', { className: 'sss-volume' },
              h('span', { className: 'sss-volume-top' },
                h('span', { className: 'sss-volume-label' }, t('randomPitch')),
                h('output', { className: 'sss-volume-value', htmlFor: 'sss-pitch-range' }, pitch === 0 ? t('pitchOff') : `±${pitch} ${t('semitoneUnit')}`),
              ),
              h('input', {
                id: 'sss-pitch-range', className: 'sss-range', type: 'range', min: 0, max: 12, step: 1,
                value: pitch, 'aria-label': t('randomPitch'), 'aria-valuetext': pitch === 0 ? t('pitchOff') : `±${pitch} ${t('semitoneUnit')}`,
                'data-sound-pitch': '',
                onChange: event => engine.setPitch(event.target.value),
              }),
            ),
            h('p', { className: 'sss-pitch-hint' }, t('pitchHint')),
            h('div', { className: 'sss-status-row' }, audioStatus),
            volume === 0 ? h('p', { className: 'sss-banner', 'data-sound-volume-zero': '' }, h('span', { className: 'sss-dot' }), t('volumeZeroHint')) : null,
            state.storageError ? h('p', { className: 'sss-banner', role: 'alert', 'data-sound-storage-error': '' }, h('span', { className: 'sss-dot' }), t('storageError')) : null,
            problems.map(problem => h('p', { key: problem.key, className: 'sss-banner', role: 'alert', title: problem.title, 'data-sound-audio-error': problem.key }, h('span', { className: 'sss-dot' }), problem.text)),
          ),
          h('section', { className: 'sss-section', 'aria-label': t('sectionShift'), 'data-sound-section': 'shift', 'data-muted': sectionMuted.shift ? 'true' : 'false' },
            h(SectionHeader, { title: t('sectionShift'), muted: sectionMuted.shift, engine, section: 'shift', t }),
            h('div', { className: 'sss-events', 'data-section-muted': sectionMuted.shift ? 'true' : 'false' },
              RULES.filter(rule => rule.group === 'shift').map(rule => {
                const pool = activePack.pools.find(candidate => candidate.id === settings.choices[activeId]?.[rule.key])
                  || activePack.pools.find(candidate => candidate.id === activePack.defaults[rule.key])
                  || activePack.pools[0]
                return h(EventRow, {
                  key: rule.key, rule, pack: activePack, pool, value: pool.id,
                  muted: eventMuted[rule.key], sectionMuted: sectionMuted.shift,
                  previewing: state.previewingKeys.includes(rule.key), engine, t,
                })
              }),
            ),
          ),
          h('section', { className: 'sss-section', 'aria-label': t('sectionTools'), 'data-sound-section': 'tools', 'data-muted': sectionMuted.tools ? 'true' : 'false' },
            h(SectionHeader, { title: t('sectionTools'), muted: sectionMuted.tools, engine, section: 'tools', t }),
            h('p', { className: 'sss-section-note' }, t('sectionToolsHint')),
            h('div', { className: 'sss-events', 'data-section-muted': sectionMuted.tools ? 'true' : 'false' },
              RULES.filter(rule => rule.group === 'tools').map(rule => {
                const pool = activePack.pools.find(candidate => candidate.id === settings.choices[activeId]?.[rule.key])
                  || activePack.pools.find(candidate => candidate.id === activePack.defaults[rule.key])
                  || activePack.pools[0]
                return h(EventRow, {
                  key: rule.key, rule, pack: activePack, pool, value: pool.id,
                  muted: eventMuted[rule.key], sectionMuted: sectionMuted.tools,
                  previewing: state.previewingKeys.includes(rule.key), engine, t,
                })
              }),
            ),
          ),
        ),
        h('footer', { className: 'sss-footer' },
          h('div', { className: 'sss-foot-meta' },
            h('span', null, h('span', { className: 'sss-dot' }), listeners ? t('watching') : t('waitingSession')),
            state.storageError ? null : h('span', null, t('savedLocally')),
          ),
        ),
      )
    }

    // ------------------------------------------------------------------ plugin body

    const inject = ['slots', 'locale', 'sessions', 'uiSession', 'sidebarRight', 'sidebarRightTabs']

    function apply(ctx) {
      ctx.effect(() => ctx.locale.register(NS, { zh, en }), 'site-soundscape: dictionaries')
      ctx.effect(() => {
        const style = document.createElement('style')
        style.setAttribute('data-dsh-site-soundscape-style', '')
        style.textContent = CSS
        document.head.appendChild(style)
        return () => { style.remove() }
      }, 'site-soundscape: styles')

      const engine = createEngine()
      ctx.effect(() => engine.start(), 'site-soundscape: audio engine')
      ctx.effect(() => createSessionWatcher(ctx, engine), 'site-soundscape: current conversation events')

      const t = ctx.locale.bind(NS)
      function GuideIcon(props) {
        return h(SpeakerIcon, { size: props && props.size ? props.size : 20, className: props && props.className })
      }
      ctx.effect(() => ctx.sidebarRightTabs.register({
        id: TAB_ID,
        kind: TAB_KIND,
        priority: 'extension',
        title: () => t('panelTitle'),
        guide: [{
          id: 'site-soundscape-guide',
          order: 40,
          title: () => t('panelTitle'),
          description: () => t('guideDescription'),
          icon: GuideIcon,
        }],
      }), 'site-soundscape: right-sidebar tab')

      ctx.slots.inject('sidebar.right.pane.tab', () => ctx.slots.register({
        name: 'sidebar.right.pane.tab', key: TAB_ID, locale: NS,
      }, () => h(SoundDesk, { ctx, engine, t })))
      ctx.slots.inject('conversation.session.header.utilities', () => ctx.slots.register({
        name: 'conversation.session.header.utilities', id: 'site-soundscape', order: 60, label: () => t('openPanel'), locale: NS,
      }, () => h(HeaderButton, { ctx, engine, t })))
    }

    const __test = {
      RULES, STORAGE_KEY, LEGACY_V2_STORAGE_KEY, TAB_KIND, TAB_ID, PACKS_ENDPOINT, AUDIO_BASE,
      classifyTool, freshDefaultSettings, normalizeSettings,
      createEngine, createSessionWatcher,
    }
    return { inject, apply, __test }
  },
})
