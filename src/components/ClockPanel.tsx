import { useMemo, useState } from 'react'
import { useCurrentTime } from '../hooks/useCurrentTime'
import TimeCard from './TimeCard'
import TimezoneSelect from './TimezoneSelect'
import CountrySelect from './CountrySelect'
import type { TimezoneOption } from '../data/timezones'
import { COUNTRIES, findCountry } from '../data/countries'

type PickerMode = 'country' | 'timezone'

interface ClockPanelProps {
  timezone: string
  onTimezoneChange: (timezone: string) => void
  timezones: TimezoneOption[]
  /** Omitted for the root clock, which can't be closed. */
  onClose?: () => void
}

/** One independent clock form: its own picker, polling and ticking. */
export default function ClockPanel({ timezone, onTimezoneChange, timezones, onClose }: ClockPanelProps) {
  const [pickerMode, setPickerMode] = useState<PickerMode>('country')
  const { data, error, isLoading, refresh } = useCurrentTime(timezone)

  // Derived, not separate state, so the two pickers can never drift apart -
  // whichever one last changed `timezone` wins, the other just reflects it.
  const selectedCountryCode = useMemo(
    () => COUNTRIES.find((country) => country.timezone === timezone)?.code ?? '',
    [timezone],
  )

  return (
    <TimeCard
      picker={
        <div className="location-picker">
          {pickerMode === 'country' ? (
            <CountrySelect
              countries={COUNTRIES}
              value={selectedCountryCode}
              onChange={(code) => {
                const country = findCountry(code)
                if (country) onTimezoneChange(country.timezone)
              }}
            />
          ) : (
            <TimezoneSelect timezones={timezones} value={timezone} onChange={onTimezoneChange} />
          )}
        </div>
      }
      pickerModeToggle={
        <label className="location-picker__checkbox">
          <input
            type="checkbox"
            checked={pickerMode === 'timezone'}
            onChange={(event) => setPickerMode(event.target.checked ? 'timezone' : 'country')}
          />
          Timezone
        </label>
      }
      data={data}
      isLoading={isLoading}
      onRefresh={refresh}
      isRefreshing={isLoading}
      isOffline={error !== null}
      onClose={onClose}
    />
  )
}
