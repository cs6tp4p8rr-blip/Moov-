import { useEffect, useMemo, useState } from 'react'
import ClockArc from './components/ClockArc'
import TaskForm from './components/TaskForm'
import TaskList from './components/TaskList'
import ShiftSelector from './components/ShiftSelector'
import { SHIFT_PRESETS, currentTimeString, isWithinShift } from './utils/time'

const TASKS_KEY = 'agenda24h.tasks'
const SHIFT_KEY_STORAGE = 'agenda24h.shift'

const DEFAULT_TASKS = [
  { id: 'seed-1', title: 'Réunion équipe', time: '09:00', urgency: 'moyenne', done: false },
  { id: 'seed-2', title: 'Livrer le rapport', time: '11:30', urgency: 'haute', done: false },
  { id: 'seed-3', title: 'Pause déjeuner', time: '12:30', urgency: 'basse', done: false },
  { id: 'seed-4', title: 'Appel client', time: '15:00', urgency: 'haute', done: false },
  { id: 'seed-5', title: 'Ranger les mails', time: '20:00', urgency: 'basse', done: false },
]

function loadTasks() {
  try {
    const raw = localStorage.getItem(TASKS_KEY)
    return raw ? JSON.parse(raw) : DEFAULT_TASKS
  } catch {
    return DEFAULT_TASKS
  }
}

function loadShiftState() {
  try {
    const raw = localStorage.getItem(SHIFT_KEY_STORAGE)
    if (raw) return JSON.parse(raw)
  } catch {
    // ignore, fall back to default
  }
  return { key: 'jour', start: SHIFT_PRESETS.jour.start, end: SHIFT_PRESETS.jour.end }
}

export default function App() {
  const [tasks, setTasks] = useState(loadTasks)
  const [shiftState, setShiftState] = useState(loadShiftState)
  const [now, setNow] = useState(currentTimeString())
  const [onlyShift, setOnlyShift] = useState(false)

  useEffect(() => {
    localStorage.setItem(TASKS_KEY, JSON.stringify(tasks))
  }, [tasks])

  useEffect(() => {
    localStorage.setItem(SHIFT_KEY_STORAGE, JSON.stringify(shiftState))
  }, [shiftState])

  useEffect(() => {
    const id = setInterval(() => setNow(currentTimeString()), 30_000)
    return () => clearInterval(id)
  }, [])

  const shift = { start: shiftState.start, end: shiftState.end }

  function handleSelectPreset(key) {
    const preset = SHIFT_PRESETS[key]
    setShiftState({ key, start: preset.start, end: preset.end })
  }

  function handleCustomChange(next) {
    setShiftState({ key: 'personnalise', start: next.start, end: next.end })
  }

  function addTask(task) {
    setTasks((prev) => [...prev, task])
  }

  function toggleDone(id) {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)))
  }

  function deleteTask(id) {
    setTasks((prev) => prev.filter((t) => t.id !== id))
  }

  const visibleTasks = useMemo(() => {
    if (!onlyShift) return tasks
    return tasks.filter((t) => isWithinShift(t.time, shift.start, shift.end))
  }, [tasks, onlyShift, shift.start, shift.end])

  const today = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })

  return (
    <div className="app">
      <header className="app-header">
        <h1>Agenda du jour</h1>
        <p className="today">{today}</p>
      </header>

      <main className="app-main">
        <section className="panel clock-panel">
          <ClockArc tasks={visibleTasks} shift={shift} now={now} />
          <ShiftSelector
            shiftKey={shiftState.key}
            shift={shift}
            onSelectPreset={handleSelectPreset}
            onCustomChange={handleCustomChange}
          />
          <label className="filter-toggle">
            <input
              type="checkbox"
              checked={onlyShift}
              onChange={(e) => setOnlyShift(e.target.checked)}
            />
            N'afficher que les tâches de mon quart
          </label>
        </section>

        <section className="panel list-panel">
          <TaskForm onAdd={addTask} />
          <TaskList tasks={visibleTasks} shift={shift} onToggleDone={toggleDone} onDelete={deleteTask} />
        </section>
      </main>
    </div>
  )
}
