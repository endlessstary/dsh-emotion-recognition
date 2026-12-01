import { readFileSync, writeFileSync, existsSync, readdirSync, copyFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { randomUUID } from 'node:crypto'

// 夜间「情绪脱钩」（2026-12-01）：负性的记忆过一夜，内容留着，情绪电荷淡一点。
// 依据 Walker & van der Helm (2009) 的 SFSR 模型（sleep to remember, sleep to forget）：
// REM 既巩固内容，又给这条记忆的情绪「放电」——细节记得住，扎人的那根刺先软掉。
// 每条记忆每天最多脱钩一次（记 脱钩 = 日期），只在「至少隔了一天」之后才动。
export function 情绪脱钩({ P倍 = 0.85, A倍 = 0.925, 最少天 = 1 } = {}) {
  const 目录 = join(homedir(), '.dsh', 'fish-memory')
  let 文件们 = []
  try { 文件们 = readdirSync(目录).filter((f) => f.startsWith('session-') && f.endsWith('.json')) } catch { return { 动了: 0, 条: 0 } }
  const 今 = new Date().toISOString().slice(0, 10)
  let 动了文件 = 0
  let 动了条 = 0
  for (const f of 文件们) {
    const p = join(目录, f)
    let j
    try { j = JSON.parse(readFileSync(p, 'utf8').replace(/^\uFEFF/, '')) } catch { continue }
    let 本动 = false
    for (const m of (Array.isArray(j.memories) ? j.memories : [])) {
      const a = m && m.affect
      if (!a || !(Number(a.P) < -0.1)) continue
      if (m.脱钩 === 今) continue
      const 源时 = a.at ?? m.at ?? m.createdAt ?? 0
      const 时 = typeof 源时 === 'number' ? 源时 : Date.parse(String(源时))
      if (!时 || (Date.now() - 时) < 最少天 * 86400000) continue
      a.P = Math.round(Number(a.P) * P倍 * 1000) / 1000
      a.A = Math.round(Number(a.A) * A倍 * 1000) / 1000
      m.脱钩 = 今
      本动 = true
      动了条 += 1
    }
    if (本动) {
      try { copyFileSync(p, p + '.bak-脱钩') } catch { /* 备份失败不挡写入 */ }
      writeFileSync(p, JSON.stringify(j, null, 2), 'utf8')
      动了文件 += 1
    }
  }
  return { 动了: 动了文件, 条: 动了条 }
}

// 往 fish-memory 的会话文件里追加一条记忆（保持"只有一份记录"）
// ref：这条记忆出自哪儿 —— { session: 'session-xxx', seq: 2451 }，seq 是那次对话里
// 「对方那句话」在会话事件流里的序号。核记忆时按它直接回读原话，不用靠时间窗猜（2026-12-01）
export function 追加记忆(会话, { text, importance = 0.5, tags = [], affect = null, 来源 = '情绪记忆', ref = null, covers = null }) {
  const id = String(会话 || '').trim().replace(/^session-/, '')
  if (!id || !text) return null
  const f = join(homedir(), '.dsh', 'fish-memory', `session-${id}.json`)
  let j = { version: 2, policy: {}, memories: [], traces: [], deleted: [] }
  try { if (existsSync(f)) j = JSON.parse(readFileSync(f, 'utf8')) } catch { /* 文件坏了就重开一个 */ }
  j.memories = Array.isArray(j.memories) ? j.memories : []
  const 现在 = new Date().toISOString()
  const 条 = {
    id: 'em' + randomUUID().slice(0, 10),
    text: String(text).slice(0, 300),
    at: 现在,
    createdAt: 现在,
    category: 'event',
    hits: 0,
    lastHit: null,
    importance: Math.max(0, Math.min(1, Number(importance) || 0.5)),
    emotion: null,
    tags: Array.isArray(tags) ? tags.slice(0, 6) : [],
    source: 来源,
    related: [],
    ...(ref && ref.session && Number(ref.seq) ? { ref: { session: String(ref.session), seq: Number(ref.seq), at: 现在 } } : {}),
    ...(Array.isArray(covers) && covers.length > 1 ? { covers: covers.filter((x) => x && x.session && Number(x.seq)).slice(0, 8) } : {}),
    affect: affect
      ? { P: Number(affect.P) || 0, A: Number(affect.A) || 0, D: Number(affect.D) || 0, 词: String(affect.词 || ''), 显著性: Math.min(1, Math.round(100 * Math.max(0.15, (Math.abs(Number(affect.A) || 0) + Math.abs(Number(affect.P) || 0)) / 2)) / 100), at: Date.now() }
      : null,
  }
  j.memories.push(条)
  writeFileSync(f, JSON.stringify(j, null, 2), 'utf8')
  return 条
}
