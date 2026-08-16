import { useMemo, useState } from 'react'
import {
  URGENCY_LEVELS,
  describeArc,
  isWithinShift,
  polarToCartesian,
  timeToAngle,
} from '../utils/time'

const SIZE = 420
const CENTER = SIZE / 2
const OUTER_R = 180
const TASK_R = 150
const HOUR_LABEL_R = 196

const HOUR_LABELS = [0, 3, 6, 9, 12, 15, 18, 21]

export default function ClockArc({ tasks, shift, now }) {
  const [hovered, setHovered] = useState(null)

  const shiftArcPath = useMemo(
    () => describeArc(CENTER, CENTER, OUTER_R, timeToAngle(shift.start), timeToAngle(shift.end)),
    [shift.start, shift.end],
  )

  const nowAngle = timeToAngle(now)
  const nowPoint = polarToCartesian(CENTER, CENTER, OUTER_R + 6, nowAngle)

  const ticks = useMemo(() => {
    const list = []
    for (let h = 0; h < 24; h++) {
      const angle = (h / 24) * 360
      const isMajor = h % 3 === 0
      const inner = polarToCartesian(CENTER, CENTER, OUTER_R - (isMajor ? 12 : 6), angle)
      const outer = polarToCartesian(CENTER, CENTER, OUTER_R, angle)
      list.push({ h, inner, outer, isMajor })
    }
    return list
  }, [])

  return (
    <div className="clock-wrap">
      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="clock-svg" role="img" aria-label="Arc des 24 heures">
        <circle cx={CENTER} cy={CENTER} r={OUTER_R} className="clock-face" />

        <path d={shiftArcPath} className="shift-band" fill="none" strokeLinecap="round" />

        {ticks.map((t) => (
          <line
            key={t.h}
            x1={t.inner.x}
            y1={t.inner.y}
            x2={t.outer.x}
            y2={t.outer.y}
            className={t.isMajor ? 'tick tick-major' : 'tick'}
          />
        ))}

        {HOUR_LABELS.map((h) => {
          const p = polarToCartesian(CENTER, CENTER, HOUR_LABEL_R, (h / 24) * 360)
          return (
            <text key={h} x={p.x} y={p.y} className="hour-label" textAnchor="middle" dominantBaseline="middle">
              {String(h).padStart(2, '0')}
            </text>
          )
        })}

        {tasks.map((task) => {
          const angle = timeToAngle(task.time)
          const point = polarToCartesian(CENTER, CENTER, TASK_R, angle)
          const center = polarToCartesian(CENTER, CENTER, 0, angle)
          const level = URGENCY_LEVELS[task.urgency]
          const inShift = isWithinShift(task.time, shift.start, shift.end)
          const isHovered = hovered === task.id
          return (
            <g key={task.id} className={`task-marker ${task.done ? 'is-done' : ''}`}>
              <line
                x1={CENTER}
                y1={CENTER}
                x2={point.x}
                y2={point.y}
                stroke={level.color}
                strokeOpacity={inShift ? 0.35 : 0.12}
                strokeWidth={1}
              />
              <circle
                cx={point.x}
                cy={point.y}
                r={isHovered ? 10 : level.weight === 3 ? 8 : level.weight === 2 ? 6.5 : 5.5}
                fill={level.color}
                fillOpacity={inShift ? 1 : 0.35}
                stroke="#0f1424"
                strokeWidth={1.5}
                onMouseEnter={() => setHovered(task.id)}
                onMouseLeave={() => setHovered(null)}
              >
                <title>
                  {task.time} · {level.label} · {task.title}
                  {inShift ? '' : ' (hors quart)'}
                </title>
              </circle>
            </g>
          )
        })}

        <line
          x1={CENTER}
          y1={CENTER}
          x2={nowPoint.x}
          y2={nowPoint.y}
          className="now-needle"
          strokeLinecap="round"
        />
        <circle cx={CENTER} cy={CENTER} r={4} className="now-hub" />

        <text x={CENTER} y={CENTER - 10} textAnchor="middle" className="now-label">
          {now}
        </text>
        <text x={CENTER} y={CENTER + 12} textAnchor="middle" className="now-sublabel">
          maintenant
        </text>
      </svg>

      {hovered && (
        <div className="hover-detail">
          {(() => {
            const t = tasks.find((x) => x.id === hovered)
            if (!t) return null
            return (
              <>
                <strong>{t.time}</strong> — {t.title}{' '}
                <span className="badge" style={{ background: URGENCY_LEVELS[t.urgency].color }}>
                  {URGENCY_LEVELS[t.urgency].label}
                </span>
              </>
            )
          })()}
        </div>
      )}
    </div>
  )
}
