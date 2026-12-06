import { getMissedCountBySubject } from './missedStats.js'
import { getStartAt } from './startAt.js'

// 「今やる」の画面：今手をつけられる課題を全部、やる順に並べる
//
// 今できる課題：まだ終わっていない（完了・未達成でない）／締切を過ぎていない／
//              LETUSの開始日時があれば、もう開始している
//
// やる順（3段階。同じ段階の中は締切が近い順、同じ締切なら未提出の回数が多い科目を先に）
//   最優先：締切まで24時間以内
//   急ぐ：「始める日時」をもう過ぎている（＝ホームの「今すぐ始める」）
//   余裕あり：それ以外（締切未定も含む。いつでも進められる）
export const DO_NOW_LEVELS = [
  { key: 'urgent', label: '最優先', note: '締切まで24時間以内' },
  { key: 'hurry', label: '急ぐ', note: '始める時間を過ぎています' },
  { key: 'later', label: '余裕あり', note: '今のうちに進めておける' },
]

const DAY_MS = 24 * 60 * 60 * 1000

// 戻り値：{ urgent: [...], hurry: [...], later: [...] }
export function getDoNowTasks(tasks, now = new Date()) {
  const missedCounts = getMissedCountBySubject(tasks)
  const groups = { urgent: [], hurry: [], later: [] }

  for (const task of tasks) {
    if (task.done || task.missed) continue
    if (task.startAt && new Date(task.startAt) > now) continue
    const due = task.dueAt ? new Date(task.dueAt) : null
    if (due && due <= now) continue

    if (due && due - now <= DAY_MS) groups.urgent.push(task)
    else if (getStartAt(task, now)?.isNow) groups.hurry.push(task)
    else groups.later.push(task)
  }

  const order = (a, b) => {
    if (a.dueAt !== b.dueAt) {
      if (!a.dueAt) return 1
      if (!b.dueAt) return -1
      return a.dueAt < b.dueAt ? -1 : 1
    }
    return (missedCounts[b.subject] ?? 0) - (missedCounts[a.subject] ?? 0)
  }
  for (const key of Object.keys(groups)) groups[key].sort(order)
  return groups
}

// 締切までの残り時間を短く表す（例：「あと45分」「あと5時間」「あと1日18時間」「あと5日」）
export function formatRemaining(dueAt, now = new Date()) {
  if (!dueAt) return null
  const minutes = Math.max(0, Math.floor((new Date(dueAt) - now) / 60000))
  if (minutes < 60) return `あと${minutes}分`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `あと${hours}時間`
  const days = Math.floor(hours / 24)
  if (days < 3) return `あと${days}日${hours % 24 ? `${hours % 24}時間` : ''}`
  return `あと${days}日`
}
