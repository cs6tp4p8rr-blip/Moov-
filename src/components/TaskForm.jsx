import { useState } from 'react'
import { URGENCY_LEVELS, currentTimeString } from '../utils/time'

export default function TaskForm({ onAdd }) {
  const [title, setTitle] = useState('')
  const [time, setTime] = useState(currentTimeString())
  const [urgency, setUrgency] = useState('moyenne')

  function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) return
    onAdd({
      id: crypto.randomUUID(),
      title: title.trim(),
      time,
      urgency,
      done: false,
    })
    setTitle('')
  }

  return (
    <form className="task-form" onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Nouvelle tâche…"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        required
      />
      <input type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
      <select value={urgency} onChange={(e) => setUrgency(e.target.value)}>
        {Object.entries(URGENCY_LEVELS).map(([key, level]) => (
          <option key={key} value={key}>
            {level.label}
          </option>
        ))}
      </select>
      <button type="submit">Ajouter</button>
    </form>
  )
}
