import { useEffect, useMemo, useRef, useState } from 'react'
import './App.css'

const clamp = (n, min, max) => Math.min(max, Math.max(min, n))

const formatClock = (seconds) => {
  const s = Math.max(0, Math.floor(seconds))
  const mm = String(Math.floor(s / 60)).padStart(2, '0')
  const ss = String(s % 60).padStart(2, '0')
  return `${mm}:${ss}`
}

function App() {
  const [focusMinutes, setFocusMinutes] = useState(25)
  const [breakMinutes, setBreakMinutes] = useState(5)
  const [mode, setMode] = useState('focus')
  const [running, setRunning] = useState(false)
  const [secondsLeft, setSecondsLeft] = useState(focusMinutes * 60)
  const [announcement, setAnnouncement] = useState('Ready.')
  const titleRef = useRef(null)

  const totalSeconds = mode === 'focus' ? focusMinutes * 60 : breakMinutes * 60
  const percent = totalSeconds ? Math.round((secondsLeft / totalSeconds) * 100) : 0

  useEffect(() => {
    if (running) return
    setSecondsLeft((prev) => {
      const nextTotal = mode === 'focus' ? focusMinutes * 60 : breakMinutes * 60
      if (prev > nextTotal) return nextTotal
      if (prev === 0) return nextTotal
      return prev
    })
  }, [focusMinutes, breakMinutes, mode, running])

  useEffect(() => {
    if (!running) return undefined
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) return 0
        return prev - 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [running])

  useEffect(() => {
    if (!running || secondsLeft !== 0) return
    const nextMode = mode === 'focus' ? 'break' : 'focus'
    setMode(nextMode)
    setRunning(false)
    const nextTotal = nextMode === 'focus' ? focusMinutes * 60 : breakMinutes * 60
    setSecondsLeft(nextTotal)
    setAnnouncement(nextMode === 'focus' ? 'Focus complete. Break time.' : 'Break complete. Back to focus.')
    if (titleRef.current) titleRef.current.focus()
  }, [secondsLeft, running, mode, focusMinutes, breakMinutes])

  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = (e.target && e.target.tagName) || ''
      const isTypingTarget = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT'
      if (isTypingTarget) return

      if (e.code === 'Space') {
        e.preventDefault()
        toggleRun()
      } else if (e.key.toLowerCase() === 'r') {
        e.preventDefault()
        reset()
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault()
        switchMode()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  const toggleRun = () => {
    setRunning((v) => {
      const next = !v
      setAnnouncement(next ? 'Timer started.' : 'Timer paused.')
      return next
    })
  }

  const reset = () => {
    setRunning(false)
    setSecondsLeft(totalSeconds)
    setAnnouncement('Timer reset.')
    if (titleRef.current) titleRef.current.focus()
  }

  const switchMode = () => {
    setRunning(false)
    setMode((m) => {
      const next = m === 'focus' ? 'break' : 'focus'
      setAnnouncement(next === 'focus' ? 'Switched to focus.' : 'Switched to break.')
      return next
    })
  }

  const title = mode === 'focus' ? 'Focus' : 'Break'
  const clock = formatClock(secondsLeft)
  const pageTitle = useMemo(() => `${clock} • ${title} • A11y Pomodoro`, [clock, title])

  useEffect(() => {
    document.title = pageTitle
  }, [pageTitle])

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to timer
      </a>
      <header className="header">
        <h1 className="brand" tabIndex={-1} ref={titleRef}>
          A11y Pomodoro
        </h1>
        <p className="sub">
          Space: start/pause • R: reset • M: switch mode
        </p>
      </header>

      <main id="main" className="main">
        <section className="card" aria-labelledby="timer-title">
          <div className="card-header">
            <h2 id="timer-title">{title}</h2>
            <div className="status">
              <span className="pill" aria-label="Run status">
                {running ? 'Running' : 'Paused'}
              </span>
              <span className="pill" aria-label="Time remaining">
                {clock}
              </span>
            </div>
          </div>

          <div className="progress" role="group" aria-label="Progress">
            <div className="progress-track" aria-hidden="true">
              <div className="progress-bar" style={{ width: `${clamp(percent, 0, 100)}%` }} />
            </div>
            <div className="progress-meta" aria-hidden="true">
              {clamp(percent, 0, 100)}%
            </div>
          </div>

          <div className="controls" role="group" aria-label="Timer controls">
            <button type="button" className="primary" onClick={toggleRun}>
              {running ? 'Pause' : 'Start'}
            </button>
            <button type="button" onClick={reset}>
              Reset
            </button>
            <button type="button" onClick={switchMode}>
              Switch Mode
            </button>
          </div>

          <p className="sr-only" aria-live="polite" aria-atomic="true">
            {announcement}
          </p>
        </section>

        <section className="card" aria-labelledby="settings-title">
          <h2 id="settings-title">Settings</h2>
          <fieldset className="fieldset" disabled={running}>
            <legend className="legend">Durations (minutes)</legend>
            <div className="settings-grid">
              <label className="field">
                <span>Focus</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={5}
                  max={90}
                  value={focusMinutes}
                  onChange={(e) => setFocusMinutes(clamp(Number(e.target.value || 0), 5, 90))}
                />
              </label>
              <label className="field">
                <span>Break</span>
                <input
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={30}
                  value={breakMinutes}
                  onChange={(e) => setBreakMinutes(clamp(Number(e.target.value || 0), 1, 30))}
                />
              </label>
            </div>
            <p className="hint" id="settings-hint">
              Settings are locked while the timer is running.
            </p>
          </fieldset>
        </section>
      </main>

      <footer className="footer">
        <a href="https://github.com/TechYadd" target="_blank" rel="noreferrer">
          TechYadd
        </a>
      </footer>
    </div>
  )
}

export default App
