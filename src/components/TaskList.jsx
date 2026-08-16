import { URGENCY_LEVELS, isWithinShift, sortTasks } from '../utils/time'

export default function TaskList({ tasks, shift, onToggleDone, onDelete }) {
  const sorted = sortTasks(tasks)

  if (sorted.length === 0) {
    return <p className="empty-state">Aucune tâche pour aujourd'hui. Ajoutez-en une ci-dessus.</p>
  }

  return (
    <ul className="task-list">
      {sorted.map((task) => {
        const level = URGENCY_LEVELS[task.urgency]
        const inShift = isWithinShift(task.time, shift.start, shift.end)
        return (
          <li key={task.id} className={`task-row ${task.done ? 'is-done' : ''}`}>
            <input
              type="checkbox"
              checked={task.done}
              onChange={() => onToggleDone(task.id)}
              aria-label="Tâche terminée"
            />
            <span className="task-time">{task.time}</span>
            <span className="urgency-dot" style={{ background: level.color }} />
            <span className="task-title">{task.title}</span>
            {!inShift && <span className="out-of-shift">hors quart</span>}
            <button type="button" className="delete-btn" onClick={() => onDelete(task.id)} aria-label="Supprimer">
              ✕
            </button>
          </li>
        )
      })}
    </ul>
  )
}
