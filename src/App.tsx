import { useRef, useState } from 'react'
import { useTimezones } from './hooks/useTimezones'
import ClockPanel from './components/ClockPanel'
import { detectBrowserTimezone } from './data/timezones'
import { COUNTRIES, detectDefaultCountryCode, findCountry } from './data/countries'

interface Clock {
  id: number
  timezone: string
}

const ROOT_CLOCK_ID = 0
const MAX_CLOCKS = 10

export default function App() {
  const [clocks, setClocks] = useState<Clock[]>(() => {
    // Prefer a curated country's timezone so the country picker starts in
    // sync; only fall back to the raw browser zone if none matched.
    const country = findCountry(detectDefaultCountryCode())
    return [{ id: ROOT_CLOCK_ID, timezone: country?.timezone ?? detectBrowserTimezone() }]
  })
  const nextIdRef = useRef(ROOT_CLOCK_ID + 1)
  const timezones = useTimezones()

  const canAddClock = clocks.length < MAX_CLOCKS

  const addClock = () => {
    if (!canAddClock) return
    // Start the new clock on a country not already shown, so it's
    // immediately useful for comparison instead of duplicating one.
    const shown = new Set(clocks.map((clock) => clock.timezone))
    const timezone = COUNTRIES.find((country) => !shown.has(country.timezone))?.timezone ?? 'UTC'
    setClocks((current) => [...current, { id: nextIdRef.current++, timezone }])
  }

  const setClockTimezone = (id: number, timezone: string) =>
    setClocks((current) => current.map((clock) => (clock.id === id ? { ...clock, timezone } : clock)))

  const closeClock = (id: number) => setClocks((current) => current.filter((clock) => clock.id !== id))

  return (
    <div className="app">
      <header className="app__header">
        <a className="app__brand" href={import.meta.env.BASE_URL}>
          {/* BASE_URL is kept bare (e.g. "/123"), so add the separator ourselves. */}
          <img
            src={`${import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL}/favicon.svg`}
            alt=""
            width={28}
            height={28}
          />
          <span>Current Time</span>
        </a>
        {/* Served under a sub-path, so offer a way back to the site root. */}
        {import.meta.env.BASE_URL !== '/' && (
          <a className="app__header-link" href="/">
            Home
          </a>
        )}
      </header>

      <main className={`app__main${clocks.length > 1 ? ' app__main--multi' : ''}`}>
        <div className="clock-list">
          {clocks.map((clock) => (
            <ClockPanel
              key={clock.id}
              timezone={clock.timezone}
              onTimezoneChange={(timezone) => setClockTimezone(clock.id, timezone)}
              timezones={timezones}
              onClose={clock.id === ROOT_CLOCK_ID ? undefined : () => closeClock(clock.id)}
            />
          ))}
        </div>

        <button
          type="button"
          className="add-clock-button"
          onClick={addClock}
          disabled={!canAddClock}
          title={canAddClock ? 'Add clock' : `Up to ${MAX_CLOCKS} clocks`}
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor" aria-hidden="true">
            <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
          </svg>
          <span>{canAddClock ? 'Add clock' : `Maximum ${MAX_CLOCKS} clocks`}</span>
        </button>
      </main>

      <footer className="app__footer">
        Copyright © 2026 · MIT ·{' '}
        <a href="https://github.com/utilspot/epochly-wla" target="_blank" rel="noopener noreferrer">
          GitHub
        </a>
      </footer>
    </div>
  )
}
