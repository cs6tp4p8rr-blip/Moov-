// Helpers pour placer les tâches sur l'arc de 24h et gérer les quarts de travail.

export const URGENCY_LEVELS = {
  haute: { label: 'Urgente', weight: 3, color: '#e5484d' },
  moyenne: { label: 'Moyenne', weight: 2, color: '#f5a524' },
  basse: { label: 'Basse', weight: 1, color: '#2dd4bf' },
}

export const SHIFT_PRESETS = {
  jour: { label: 'Jour (06 h – 14 h)', start: '06:00', end: '14:00' },
  soir: { label: 'Soir (14 h – 22 h)', start: '14:00', end: '22:00' },
  nuit: { label: 'Nuit (22 h – 06 h)', start: '22:00', end: '06:00' },
  personnalise: { label: 'Personnalisé', start: '08:00', end: '16:00' },
}

export function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number)
  return h * 60 + (m || 0)
}

export function minutesToTime(minutes) {
  const m = ((minutes % 1440) + 1440) % 1440
  const h = Math.floor(m / 60)
  const mm = m % 60
  return `${String(h).padStart(2, '0')}:${String(mm).padStart(2, '0')}`
}

// 00:00 -> 0deg (haut du cadran), le temps avance dans le sens horaire.
export function timeToAngle(time) {
  return (timeToMinutes(time) / 1440) * 360
}

export function polarToCartesian(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

// Construit un chemin SVG pour un arc entre deux angles (en degrés), dans le sens horaire.
// Gère le passage par minuit (endAngle < startAngle).
export function describeArc(cx, cy, r, startAngle, endAngle) {
  let sweep = endAngle - startAngle
  if (sweep < 0) sweep += 360
  if (sweep <= 0) sweep = 0.001
  const start = polarToCartesian(cx, cy, r, startAngle)
  const end = polarToCartesian(cx, cy, r, startAngle + sweep)
  const largeArcFlag = sweep > 180 ? 1 : 0
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArcFlag} 1 ${end.x} ${end.y}`
}

// Un quart peut chevaucher minuit (ex: 22:00 -> 06:00).
export function isWithinShift(time, shiftStart, shiftEnd) {
  const t = timeToMinutes(time)
  const s = timeToMinutes(shiftStart)
  const e = timeToMinutes(shiftEnd)
  if (s === e) return true
  if (s < e) return t >= s && t < e
  return t >= s || t < e
}

export function shiftDurationHours(shiftStart, shiftEnd) {
  const s = timeToMinutes(shiftStart)
  const e = timeToMinutes(shiftEnd)
  const diff = e > s ? e - s : 1440 - s + e
  return Math.round((diff / 60) * 10) / 10
}

// Tri par urgence décroissante, puis par heure croissante.
export function sortTasks(tasks) {
  return [...tasks].sort((a, b) => {
    const w = URGENCY_LEVELS[b.urgency].weight - URGENCY_LEVELS[a.urgency].weight
    if (w !== 0) return w
    return timeToMinutes(a.time) - timeToMinutes(b.time)
  })
}

export function currentTimeString(date = new Date()) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}
