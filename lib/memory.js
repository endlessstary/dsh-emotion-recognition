// memory.js —— 铸心的存储层（2026-11-03，铸心模型 0.1）
//
// 目标：一份记录里既有"说了什么"，也有"说的时候心里什么状态"。
// 记忆条目 = { id, text, tags, at, 类别, 重要度, 情感指纹 {P,A,D,词}, 显著性 }
//
// 存储直接落在 fish-memory 的会话 JSON 里（那里已经有 40 条真记忆），
// 我们不复制一份，只在每条上补一个 affect 字段 —— 这样"记忆只有一份"。

import { readFileSync, writeFileSync, existsSync, copyFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'

// 2026-12-03（A：数据层合并）：存储读写都走 dsh-fish-memory 的库 API。
// 以前自己拼 ~/.dsh/fish-memory/session-<id>.json —— 那份路径不认识工作区模式、
// 也不认识以后的三层（长期 / 区域 / 会话），还会和它的原子写互相覆盖。
// 现在路径、合并、备份、原子写都在 fish-memory 一处；记忆仍然只有一份。
// 没装 fish-memory（单独安装这个插件）时退回直读文件，行为跟以前一样。
let 外部库 = null
try { 外部库 = await import('./记忆后端.js') } catch { try { 外部库 = await import('dsh-fish-memory') } catch { 外部库 = null } }

const 根 = join(homedir(), '.dsh', 'fish-memory')

/** 会话 → fish-memory 的库键（它的库文件名是 session-<id>.json） */
const 库键 = (会话) => {
  const id = String(会话 || '').trim().replace(/^session-/, '')
  return id ? 'session-' + id : ''
}

function 文件(会话) {
  const k = 库键(会话)
  if (!k) return null
  return join(根, k + '.json')
}

/** 库文件路径：装了 fish-memory 就问它（工作区模式会算），没装就按老路径 */
function 库路径(k) {
  try { if (外部库 && typeof 外部库.库路径 === 'function') return 外部库.库路径(k) } catch { /* ignore */ }
  return join(根, k + '.json')
}

/** 写回：走 saveStore（按 id 合并 + 原子写 + 备份）；它失败就报失败，不拿旧快照硬写 */
function 存库(会话, 原始) {
  const k = 库键(会话)
  if (!k) return false
  if (外部库 && typeof 外部库.saveStore === 'function') {
    try { 外部库.saveStore(k, 原始); return true } catch { return false }
  }
  try { writeFileSync(库路径(k), JSON.stringify(原始, null, 2), 'utf8'); return true } catch { return false }
}

/**
 * 这条的指纹能不能当「当时的心情」用（2026-12-05）。
 * 补盖（affect.补盖）的不算 —— 那是后来某一轮拿当时的心情补的，不是这条记忆「当时」的心境。
 * 看见补盖的指纹：检索不加心境一致分、余波不拉、联想情绪桥不走、再巩固不动它。
 */
export const 指纹可用 = (m) => Boolean(m && m.affect && !m.affect.补盖)

export function 读记忆(会话) {
  const k = 库键(会话)
  if (!k) return { 条目: [], 原始: null, 路径: null }
  if (外部库 && typeof 外部库.loadStore === 'function') {
    try {
      const 原始 = 外部库.loadStore(k)
      return { 条目: Array.isArray(原始.memories) ? 原始.memories : [], 原始, 路径: 库路径(k) }
    } catch { /* 掉回直读 */ }
  }
  const f = 文件(会话)
  if (!f || !existsSync(f)) return { 条目: [], 原始: null, 路径: f }
  try {
    const j = JSON.parse(readFileSync(f, 'utf8'))
    return { 条目: Array.isArray(j.memories) ? j.memories : [], 原始: j, 路径: f }
  } catch (e) {
    return { 条目: [], 原始: null, 路径: f, 错: e.message }
  }
}

// 这个会话还没有记忆文件时，建一份空库（导入到新会话时用）
export function 建记忆文件(会话) {
  const k = 库键(会话)
  if (!k) return null
  const 空 = (外部库 && typeof 外部库.blank === 'function')
    ? 外部库.blank()
    : { version: 2, policy: {}, memories: [], traces: [], deleted: [] }
  if (!存库(会话, 空)) return null
  return { 原始: 空, 路径: 库路径(k) }
}

// 给一条记忆盖情感指纹（写的时候顺手记下当时的 PAD + 词 + 显著性）
// 选.补盖 = true 时留痕：这条的指纹**不是写的时候**记的，是后来某一轮拿当时的心情补上的（2026-12-05）。
//   补盖的指纹照样能算（心境一致、余波），但面板和注入不能再自称「当时心里」——那是假的。
export function 盖章(会话, id, 指纹, 选 = {}) {
  const { 原始, 路径 } = 读记忆(会话)
  if (!原始) return false
  const 条 = (原始.memories || []).find((m) => m.id === id)
  if (!条) return false
  条.affect = {
    P: Number(指纹.P) || 0,
    A: Number(指纹.A) || 0,
    D: Number(指纹.D) || 0,
    词: String(指纹.词 || ''),
    显著性: Math.min(1, Math.round(100 * Math.max(0.15, (Math.abs(Number(指纹.A) || 0) + Math.abs(Number(指纹.P) || 0)) / 2)) / 100),
    at: Date.now(),
    ...(选.补盖 ? { 补盖: true, 补盖于: Date.now() } : {}),
  }
  try { if (路径) copyFileSync(路径, 路径 + '.bak-affect') } catch { /* 备份失败不挡路 */ }
  if (!存库(会话, 原始)) return false
  return true
}

// 检索：先看相关，再看新鲜、重要、心境。
// 之前只按新鲜/重要/心情打分，结果不管聊什么都想起"重庆人"那种最"重"的旧事 —— 跑了偏。
//   分 = 0.20×新鲜 + 0.15×重要 + 0.60×相关 + 0.05×心境一致（相关为主，心情只微调）
// 相关用中文字二元组重合（够土，但稳）：一句话里没一个共同的词，就不该硬想起来。
// 切词：中文按二元组（滤掉虚词），英文按整个词 —— 英文不能切两字母，
// 否则 "word" 和 "workspace" 的 "wo"、"or" 会算成一回事。
const 虚字 = new Set('的了是我你他她它在有和就也都这那不一个上下来去说要会能对得着过还如果因为所以但是很太没无与把被给让从到于其之而且或如若则以为所等吧呢啊吗嘛呀哦嗯')

function 中文二元组(t) {
  const out = new Set()
  for (let i = 0; i < t.length - 1; i++) {
    const a = t[i]
    const b = t[i + 1]
    if (虚字.has(a) || 虚字.has(b)) continue
    out.add(a + b)
  }
  return out
}

// 自家词典（昵称、外号、圈内黑话）：整词也当一个 token，别被二元组切碎
let 词典 = []
export function 设词典(词们 = []) {
  词典 = [...new Set((词们 || []).map((w) => String(w || '').trim()).filter((w) => w.length >= 2))].slice(0, 800)
}
export function 取词典() {
  return 词典
}

export function 切词(t) {
  const 原 = String(t || '')
  const 中文段 = 原.replace(/[^\u4e00-\u9fa5]/g, ' ')
  const 词 = new Set()
  for (const 段 of 中文段.split(/\s+/)) {
    if (!段) continue
    for (const g of 中文二元组(段)) 词.add(g)
  }
  for (const w of 原.toLowerCase().match(/[a-z0-9]{3,}/g) || []) 词.add('w:' + w)
  // 自家词典：出现的整词也当一个 token（大小写不敏感）
  try {
    for (const w of 词典) if (w && 原.includes(w)) 词.add(w)
  } catch { /* 词典坏了就当没有 */ }
  return 词
}

export function 检索(会话, {
  词 = '', P = 0, A = 0, 上限 = 3, 现在 = Date.now(), 半衰天 = 14,
  权重 = {}, 门槛 = 2,
} = {}) {
  const w新 = Number.isFinite(Number(权重.新鲜)) ? Number(权重.新鲜) : 0.20
  const w重 = Number.isFinite(Number(权重.重要)) ? Number(权重.重要) : 0.15
  const w关 = Number.isFinite(Number(权重.相关)) ? Number(权重.相关) : 0.60
  const w心 = Number.isFinite(Number(权重.心境)) ? Number(权重.心境) : 0.05
  const 访问加成系数 = Number.isFinite(Number(权重.访问加成)) ? Number(权重.访问加成) : 0.08
  const { 条目 } = 读记忆(会话)
  if (!条目.length) return []
  const 话 = 切词(词)
  const 命中 = []
  for (const m of 条目) {
    const 文 = String(m.text || '')
    const 条 = 切词(文)
    let 共 = 0
    for (const g of 话) if (条.has(g)) 共++
    let 相关 = 话.size ? Math.min(1, 共 / Math.max(3, 话.size * 0.35)) : 0
    if (共 < Number(门槛 || 2)) 相关 = 0   // 门槛可调：1=宽（召回高、误伤多），2=严（默认）

    const at = Date.parse(m.at || m.createdAt || 0) || 0
    const 天 = Math.max(0, (现在 - at) / 86400000)
    const 半衰 = Math.max(1, Number(半衰天) || 14)
    const 新鲜 = Math.exp(-天 / 半衰)
    // 重要 = 基础重要 + 访问加成（ACT-R 那套"越常被想起越重要"），不改存量值
    const 基础重要 = Math.max(0, Math.min(1, Number(m.importance) || 0.4))
    const 访问加成 = Math.log1p(Number(m.hits || 0)) * 访问加成系数
    const 重要 = Math.min(1, 基础重要 + 访问加成)

    let 一致 = 0
    if (指纹可用(m)) {
      if (Math.sign(m.affect.P) === Math.sign(P) && Math.abs(P) > 0.15) 一致 += 0.7
      if (Math.sign(m.affect.A) === Math.sign(A) && Math.abs(A) > 0.2) 一致 += 0.3
    }

    // 硬规矩：这一句和这条记忆没一点共同语言，就别想起来
    if (相关 <= 0) continue   // 完全没共同语言就不想起来（心情像也不行）
    const 分 = w新 * 新鲜 + w重 * 重要 + w关 * 相关 + w心 * 一致
    if (分 > 0.2) 命中.push({
      分: Math.round(分 * 100) / 100,
      相关: Math.round(相关 * 100) / 100,
      条: m, text: 文,
      // 分项：给「为什么想起这条」用（2026-11-26）
      项: {
        新鲜: Math.round(新鲜 * 100) / 100,
        重要: Math.round(重要 * 100) / 100,
        相关: Math.round(相关 * 100) / 100,
        一致: Math.round(一致 * 100) / 100,
        访问加成: Math.round(访问加成 * 100) / 100,
        权: { 新鲜: w新, 重要: w重, 相关: w关, 心境: w心 },
        合计: Math.round(分 * 100) / 100,
      },
    })
  }
  命中.sort((a, b) => b.分 - a.分)
  return 命中.slice(0, 上限)
}

// 被想起来一次：记一笔（遗忘时看这个数）
export function 记命中(会话, id) {
  if (!id) return
  const { 原始, 路径 } = 读记忆(会话)
  if (!原始) return
  const 条 = (原始.memories || []).find((m) => m.id === id)
  if (!条) return
  条.hits = Number(条.hits || 0) + 1
  条.lastHit = Date.now()
  存库(会话, 原始)
}

// 再巩固：一条记忆被想起时，用当前状态微调它的指纹。
// 不是覆盖 —— 编码时的词保留（那是"当时"），另记 lastMood（"最近想起时"）。
export function 再巩固(会话, id, 当前, { 系数 = 0.15 } = {}) {
  if (!id) return false
  const { 原始, 路径 } = 读记忆(会话)
  if (!原始) return false
  const 条 = (原始.memories || []).find((m) => m.id === id)
  if (!指纹可用(条)) return false
  const a = 条.affect
  const 混 = (旧, 新) => {
    const o = Number(旧) || 0
    const n = Number(新) || 0
    return Math.round((o + (n - o) * 系数) * 1000) / 1000
  }
  条.affect = {
    ...a,
    P: 混(a.P, 当前 && 当前.P),
    A: 混(a.A, 当前 && 当前.A),
    D: 混(a.D, 当前 && 当前.D),
    显著性: Math.min(1, Math.max(0.15, (Math.abs(混(a.A, 当前 && 当前.A)) + Math.abs(混(a.P, 当前 && 当前.P))) / 2)),
    lastMood: String((当前 && 当前.词) || a.词 || ''),
    lastRecallAt: Date.now(),
  }
  if (!存库(会话, 原始)) return false
  return true
}

// 遗忘：把很久没被想起、又不重要的条挪到 deleted（可恢复，不物理删）
// 规则：超过 保留天 天 且 从没被想起 且 重要度 < 阈值
export function 遗忘(会话, { 保留天 = 180, 重要阈值 = 0.6 } = {}) {
  const { 原始, 路径 } = 读记忆(会话)
  if (!原始 || !Array.isArray(原始.memories)) return { 移走: 0 }
  原始.deleted = Array.isArray(原始.deleted) ? 原始.deleted : []
  const 现在 = Date.now()
  const 留下 = []
  let 移走 = 0
  for (const m of 原始.memories) {
    const at = Date.parse(m.at || m.createdAt || 0) || 0
    const 天 = Math.max(0, (现在 - at) / 86400000)
    const 想起过 = Number(m.hits || 0) > 0
    const 重要 = Number(m.importance) || 0
    if (天 >= 保留天 && !想起过 && 重要 < 重要阈值) {
      原始.deleted.push({ id: m.id, text: m.text, at: m.at, importance: 重要, deletedAt: 现在, 原因: '长期没被想起且不重要' })
      移走++
    } else 留下.push(m)
  }
  if (移走) {
    原始.memories = 留下
    存库(会话, 原始)
  }
  return { 移走 }
}

// 一条记忆 → 注入用的一行（带当时心里的底色）
// 2026-12-01：从「该自己冒出来」的候选里挑一条 —— 先被话头勾住（共同二元组 ≥2），
// 其次看心情同不同调，都没有才随机。（Berntsen：不自主记忆多由线索触发）
export function 挑自发(候, 话 = '', 此刻P = 0) {
  if (!Array.isArray(候) || !候.length) return null
  const 二元 = (t) => {
    const s = String(t || '').replace(/[\s，。、！？,.!?；;：:""''（）()【】\[\]]/g, '')
    const 出 = new Set()
    for (let i = 0; i + 1 < s.length; i += 1) 出.add(s.slice(i, i + 2))
    return 出
  }
  const 话二元 = 二元(话)
  const 共词 = (m) => { let 交 = 0; for (const x of 二元(m && m.text)) if (话二元.has(x)) 交 += 1; return 交 }
  const P = Number(此刻P) || 0
  const 同调 = (m) => {
    if (!指纹可用(m)) return false
    const p = Number(m.affect.P) || 0
    return Math.abs(p) >= 0.15 && Math.abs(P) >= 0.15 && p * P > 0
  }
  const 勾中 = 候.filter((m) => 共词(m) >= 2)
  const 同调们 = 候.filter(同调)
  const 池 = 勾中.length ? 勾中 : (同调们.length ? 同调们 : 候)
  return 池[Math.floor(Math.random() * 池.length)]
}

// 保留率 R 与「注入时有多具体」（2026-12-01）
export function 渐忘(条, 参 = {}) {
  const 半 = Math.max(1, Number(参.半衰期天) || 14)
  const I = Math.max(0, Math.min(1, Number(条 && 条.importance) || 0.5))
  const 次 = Math.max(0, Number(条 && 条.hits) || 0)
  // 2026-12-01：重要的事更耐用 —— 除了 (1+2I) 的基础加成，再乘 (1 + 4I²)。
  // 依据：情绪显著性 / 事件重要性会加强巩固（McGaugh 的唤醒-巩固；Verduyn 2015：
  // 重要性 + 反刍是时长的主因）。I=1 时稳约 70 天（一年后还有四成），I=0.5 约 19 天。
  const 稳 = (半 * (1 + 2 * I)) / 3 * (1 + 4 * I * I) * Math.min(6, 1 + 0.15 * 次)
  const 锚时 = 条 && (条.at || 条.createdAt || 条.updatedAt)
  const 时 = 锚时 ? Date.parse(锚时) : NaN
  const 天 = Number.isFinite(时) ? Math.max(0, (Date.now() - 时) / 86400000) : 0
  const R = Math.pow(1 + 天 / 稳, -0.5)
  const 文 = String((条 && 条.text) || '').replace(/\s+/g, ' ').trim()
  if (R >= 0.6) return { 文, 糊: '' }
  if (R >= 0.3) return { 文: 文.slice(0, 120), 糊: '（细节有点糊了）' }
  if (R >= 0.12) {
    const 首句 = (文.split(/[。；;！!？?]/)[0] || 文).trim()
    return { 文: 首句.slice(0, 40), 糊: '（具体记不清了）' }
  }
  return { 文: 文.slice(0, 12), 糊: '（只记得有这么件事，细节想不起来了）' }
}

export function 成句(命中, 参 = {}) {
  const m = 命中.条
  const a = m.affect
  // 补盖的指纹不是「当时」的心情，别在注入里冒充它（2026-12-05）
  const 底 = a && a.词 && !a.补盖 ? `（当时心里：${a.词}）` : ''
  // 同一件事的前后段（2026-12-05 B）：一件事被切成两场时，想起一条就把相邻那段也带上
  const 兄弟 = Array.isArray(命中.同场) ? 命中.同场 : []
  const 兄弟句 = 兄弟.length
    ? `（这件事前后还记着：${兄弟.map((x) => String((x && x.text) || '').replace(/\s+/g, ' ').slice(0, 60)).filter(Boolean).join('；')}）`
    : ''
  const 文 = String(m.text || '').replace(/\s+/g, ' ').slice(0, 90)
  const 桥 = 命中.桥文 ? '（' + 命中.桥文 + '）' : ''
  const 记 = 渐忘(m, 参)
  return '想起一件事：' + 记.文 + 记.糊 + 底 + 桥 + 兄弟句
}

// ── 语义这一路（2026-11-05 加）────────────────────────────────
// 本地小模型 bge-small-zh（量化版 24MB，CPU 跑），装不上就退回纯字面。
// 评测：20 道换说法的问题，字面召回@3 30%，字面+向量+RRF 80%。

const 模型目录 = join(homedir(), '.dsh', 'emotion-memory', 'models', 'bge-small-zh')
let 提P = null
async function 取提() {
  if (!提P) {
    // 动态引入：依赖没装时插件照常跑，只是没有语义那一路
    提P = (async () => {
      const mod = await import('@huggingface/transformers')
      return mod.pipeline('feature-extraction', 模型目录, { dtype: 'q8' })
    })().catch((e) => {
      提P = undefined
      throw e
    })
  }
  return 提P
}

export async function 向量(文本) {
  try {
    const 提 = await 取提()
    const r = await 提(String(文本 || '').slice(0, 500), { pooling: 'mean', normalize: true })
    return Array.from(r.data)
  } catch { return null }
}

export function 余弦(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return 0
  let n = 0
  for (let i = 0; i < a.length; i++) n += a[i] * b[i]
  return n
}

// 后台给缺向量的条目补上，不阻塞对话
export async function 补向量(会话, 限 = 30) {
  const { 条目, 原始, 路径 } = 读记忆(会话)
  if (!原始) return 0
  let 补了 = 0
  for (const m of 条目) {
    if (补了 >= 限) break
    if (Array.isArray(m.vec) && m.vec.length) continue
    const v = await 向量(m.text)
    if (v) { m.vec = v.map((x) => Math.round(x * 1000) / 1000); 补了++ }
  }
  if (补了) 存库(会话, 原始)
  return 补了
}

// 字面 + 向量，RRF 融合。问向量为 null 时就是纯字面。
export function 检索融合(会话, 选项 = {}, 问向量 = null) {
  const 字面 = 检索(会话, 选项)
  if (!问向量 || !Array.isArray(问向量)) return 字面
  const { 条目 } = 读记忆(会话)
  if (!条目.length) return 字面
  const 语义 = 条目
    .map((m) => ({ m, 分: 余弦(问向量, m.vec) }))
    .filter((x) => x.分 > 0.35)
    .sort((a, b) => b.分 - a.分)
    .slice(0, 10)
  const 都 = new Map()
  const 拿 = (m) => {
    const id = m.id || String(m.text || '').slice(0, 20)
    if (!都.has(id)) 都.set(id, { 条: m, rrf: 0, 分: 0, text: String(m.text || ''), 项: null, 语义: 0, 来源: [] })
    return 都.get(id)
  }
  字面.forEach((x, i) => {
    const 现 = 拿(x.条)
    现.rrf += 1 / (60 + i + 1)
    现.分 = Math.max(现.分, Number(x.分) || 0)
    现.项 = x.项 || null
    现.来源.push('字面')
  })
  语义.forEach((x, i) => {
    const 现 = 拿(x.m)
    现.rrf += 1 / (60 + i + 1)
    现.语义 = Math.max(现.语义, Number(x.分) || 0)
    现.来源.push('向量')
  })
  return [...都.values()].sort((a, b) => b.rrf - a.rrf).map((x) => ({
    分: x.分,
    相关: (x.项 && x.项.相关) || 0,
    条: x.条, text: x.text,
    项: x.项,
    语义: Math.round(x.语义 * 100) / 100,
    rrf: Math.round(x.rrf * 10000) / 10000,
    来源: x.来源.join('+'),
  }))
}
