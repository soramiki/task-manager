import { DO_NOW_LEVELS, formatRemaining, getDoNowTasks } from '../utils/doNow.js'
import { getMissedCountBySubject } from '../utils/missedStats.js'
import { TaskItem } from './TaskItem.jsx'

// 「今やる」の画面：今手をつけられる課題を全部、やる順に番号を付けて並べる
// 上から順に片づけて、チェックを入れる（完了にする）と消えていく
export function DoNowView({ tasks, now, subjectColors, onToggleDone, onEdit }) {
  const groups = getDoNowTasks(tasks, now)
  const missedCounts = getMissedCountBySubject(tasks)
  const total = DO_NOW_LEVELS.reduce((sum, { key }) => sum + groups[key].length, 0)

  if (total === 0) {
    return (
      <section className="home-section">
        <h2 className="home-section__heading">今やる</h2>
        <p className="summary-clear">
          今できる課題は全部終わりました 🎉
          <br />
          まだ始まっていない課題は、タイムラインで見られます。
        </p>
      </section>
    )
  }

  // 番号は段階をまたいで 1, 2, 3… と続ける（各段階の最初の番号を先に数えておく）
  const firstRanks = {}
  let next = 1
  for (const { key } of DO_NOW_LEVELS) {
    firstRanks[key] = next
    next += groups[key].length
  }

  return (
    <section className="home-section">
      <h2 className="home-section__heading">
        今やる <small className="do-now__count">今できる課題 {total}件</small>
      </h2>
      <p className="page-note">上から順に片づけましょう。終わったらチェックを入れると消えます。</p>

      {DO_NOW_LEVELS.filter(({ key }) => groups[key].length > 0).map(({ key, label, note }) => (
        <div key={key} className="summary-group">
          <h3 className={`summary-group__heading do-now__heading--${key}`}>
            {label} <small className="do-now__note">{note}</small>
          </h3>
          <ul className="task-list">
            {groups[key].map((task, index) => (
              <TaskItem
                key={task.id}
                task={task}
                now={now}
                rank={firstRanks[key] + index}
                remaining={formatRemaining(task.dueAt, now)}
                subjectColor={subjectColors?.[task.subject]}
                missedCount={missedCounts[task.subject] ?? 0}
                onToggleDone={onToggleDone}
                onEdit={onEdit}
              />
            ))}
          </ul>
        </div>
      ))}
    </section>
  )
}
