import { useEffect, useState } from 'react'

type LanguageOption = Awaited<ReturnType<Window['api']['getSupportedOcrLanguages']>>[number]

const toDateInput = (date: Date): string =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

// Manually add study time (e.g. time you studied away from the computer). It is saved as its own
// session for the chosen language and date, and added to the timer reading.
function AddTime(): React.JSX.Element {
  const [hours, setHours] = useState('0')
  const [minutes, setMinutes] = useState('30')
  const [language, setLanguage] = useState('unknown')
  const [date, setDate] = useState(() => toDateInput(new Date()))
  const [languages, setLanguages] = useState<LanguageOption[]>([])
  const [message, setMessage] = useState<{ text: string; isError: boolean } | null>(null)

  useEffect(() => {
    Promise.all([
      window.api.getSupportedOcrLanguages(),
      window.api.getOcrLanguages(),
      window.api.getActiveProfile()
    ])
      .then(([options, selected, profile]) => {
        const available = options.filter((option) => selected.includes(option.code))
        setLanguages(available)
        setLanguage(profile !== 'all' ? profile : (available[0]?.code ?? 'unknown'))
      })
      .catch(() => undefined)
  }, [])

  const add = async (): Promise<void> => {
    const totalSeconds = Math.round(Number(hours || 0) * 3600 + Number(minutes || 0) * 60)
    try {
      await window.api.addTime(totalSeconds, language, date)
      setMessage({ text: 'Time added.', isError: false })
    } catch (error) {
      setMessage({
        text:
          error instanceof Error && error.message.includes('Error:')
            ? error.message.split('Error:').pop()!.trim()
            : 'Enter an amount between 1 second and 24 hours.',
        isError: true
      })
    }
  }

  return (
    <section className="add-time" aria-labelledby="add-time-title">
      <div className="add-time-fields">
        <label>
          Hours
          <input
            min={0}
            onChange={(event) => setHours(event.target.value)}
            type="number"
            value={hours}
          />
        </label>
        <label>
          Minutes
          <input
            min={0}
            onChange={(event) => setMinutes(event.target.value)}
            type="number"
            value={minutes}
          />
        </label>
        <label>
          Language
          <select onChange={(event) => setLanguage(event.target.value)} value={language}>
            {languages.map((option) => (
              <option key={option.code} value={option.code}>
                {option.name}
              </option>
            ))}
            <option value="unknown">Unspecified</option>
          </select>
        </label>
        <label>
          Date
          <input
            max={toDateInput(new Date())}
            onChange={(event) => setDate(event.target.value)}
            type="date"
            value={date}
          />
        </label>
        <button className="button button-secondary" onClick={() => void add()} type="button">
          Add time
        </button>
      </div>
      {message && (
        <p
          className={message.isError ? 'add-time-message is-error' : 'add-time-message'}
          role="status"
        >
          {message.text}
        </p>
      )}
    </section>
  )
}

export default AddTime
