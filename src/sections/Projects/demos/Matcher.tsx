import { useState } from 'react'
import { motion } from 'motion/react'
import { Check, CircleSlash, Contrast } from 'lucide-react'
import { candidates, grade, jobs } from './matcherData'

const icons = { Match: Check, Partial: Contrast, Gap: CircleSlash }
const R = 52
const ease = [0.16, 1, 0.3, 1] as const

export function Matcher() {
  const [c, setC] = useState(0)
  const [j, setJ] = useState(0)
  const job = jobs[j]
  const rows = job.requirements.map((r) => {
    const [skill, score] = r.closest[c]
    return { ...r, skill, score, grade: grade(score) }
  })
  const match = Math.round((rows.reduce((s, r) => s + r.score, 0) / rows.length) * 100)
  const gaps = rows.filter((r) => r.grade !== 'Match').sort((a, b) => a.score - b.score)

  return (
    <div className="demo matcher">
      <div className="matcher-pick">
        <fieldset>
          <legend className="mono">Sample candidate</legend>
          {candidates.map((x, i) => (
            <label key={x.name} className="choice">
              <input type="radio" name="candidate" checked={i === c} onChange={() => setC(i)} />
              <span>
                <b>{x.name}</b>
                <small>{x.note}</small>
                <small className="choice-skills">{x.skills.join(', ')}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend className="mono">Sample job</legend>
          {jobs.map((x, i) => (
            <label key={x.title} className="choice">
              <input type="radio" name="job" checked={i === j} onChange={() => setJ(i)} />
              <span>
                <b>{x.title}</b>
                <small>{x.place}</small>
              </span>
            </label>
          ))}
        </fieldset>
      </div>

      <div className="matcher-out">
        <div className="matcher-score">
          <svg viewBox="0 0 120 120" aria-hidden="true">
            <circle cx="60" cy="60" r={R} className="ring-track" />
            <motion.circle
              cx="60"
              cy="60"
              r={R}
              className="ring-value"
              transform="rotate(-90 60 60)"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: match / 100 }}
              transition={{ duration: 1.1, ease }}
            />
          </svg>
          <p aria-live="polite">
            <b className="tabular">{match}%</b>
            <span>
              illustrative match
              <span className="sr-only">
                {' '}
                for {candidates[c].name} and {job.title}, {job.place}
              </span>
            </span>
          </p>
        </div>
        <table>
          <caption className="sr-only">
            How each requirement compares with the closest candidate skill
          </caption>
          <thead>
            <tr>
              <th scope="col">Requirement</th>
              <th scope="col">Closest skill</th>
              <th scope="col">Similarity</th>
              <th scope="col">Result</th>
            </tr>
          </thead>
          <tbody key={`${c}-${j}`}>
            {rows.map((r, i) => {
              const Icon = icons[r.grade]
              return (
                <motion.tr
                  key={r.need}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07, duration: 0.5, ease }}
                >
                  <th scope="row">{r.need}</th>
                  <td>{r.skill}</td>
                  <td>
                    <span className="sim">
                      <i aria-hidden="true">
                        <b style={{ transform: `scaleX(${r.score})` }} />
                      </i>
                      <span className="tabular">{r.score.toFixed(2)}</span>
                    </span>
                  </td>
                  <td>
                    <span className={`grade grade-${r.grade.toLowerCase()}`}>
                      <Icon size={13} aria-hidden="true" /> {r.grade}
                    </span>
                  </td>
                </motion.tr>
              )
            })}
          </tbody>
        </table>
        <div className="pathway">
          <h4>Recommended learning pathway</h4>
          {gaps.length ? (
            <ol>
              {gaps.map((g) => (
                <li key={g.need}>
                  <b>{g.need}.</b> {g.learn}.
                </li>
              ))}
            </ol>
          ) : (
            <p>No gaps for this role.</p>
          )}
        </div>
      </div>
    </div>
  )
}
