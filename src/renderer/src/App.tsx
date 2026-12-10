import Timer from './components/Timer'
import Statistics from './components/Statistics'
import ScreenOcr from './components/ScreenOcr'
import AudioDetection from './components/AudioDetection'
import Settings from './components/Settings'
import ProfileSelect from './components/ProfileSelect'
import AddTime from './components/AddTime'
import { useEffect, useState } from 'react'

type Tab = 'study' | 'statistics' | 'screen-ocr' | 'audio' | 'settings'

function App(): React.JSX.Element {
  const [activeTab, setActiveTab] = useState<Tab>('study')
  const [isRunning, setIsRunning] = useState(false)

  useEffect(() => {
    let receivedStateEvent = false
    const unsubscribe = window.api.onTimerState((running) => {
      receivedStateEvent = true
      setIsRunning(running)
    })
    window.api
      .isTimerRunning()
      .then((running) => {
        if (!receivedStateEvent) setIsRunning(running)
      })
      .catch((error: unknown) => console.error('Unable to get timer state:', error))
    return unsubscribe
  }, [])

  const [seconds, setSeconds] = useState(0)

  useEffect(() => {
    const fetchSeconds = async () => {
      const time = await getSeconds()
      setSeconds(time)
    }
    fetchSeconds()
  }, [])

  const startTimer = async (): Promise<void> => {
    await window.api.startTimer()
  }

  const stopTimer = async (): Promise<void> => {
    await window.api.stopTimer()
  }

  const resetTimer = async (): Promise<void> => {
    await window.api.resetTimer()
  }

  const getSeconds = async (): Promise<number> => {
    return await window.api.getSeconds()
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <ProfileSelect refreshKey={activeTab} />
        </div>
        <nav className="primary-nav" aria-label="Main navigation">
          <button
            className={activeTab === 'study' ? 'nav-tab is-active' : 'nav-tab'}
            onClick={() => setActiveTab('study')}
            type="button"
          >
            Study
          </button>
          <button
            className={activeTab === 'statistics' ? 'nav-tab is-active' : 'nav-tab'}
            onClick={() => setActiveTab('statistics')}
            type="button"
          >
            Statistics
          </button>
          <button
            className={activeTab === 'screen-ocr' ? 'nav-tab is-active' : 'nav-tab'}
            onClick={() => setActiveTab('screen-ocr')}
            type="button"
          >
            Screen OCR
          </button>
          <button
            className={activeTab === 'audio' ? 'nav-tab is-active' : 'nav-tab'}
            onClick={() => setActiveTab('audio')}
            type="button"
          >
            Audio
          </button>
          <button
            className={activeTab === 'settings' ? 'nav-tab is-active' : 'nav-tab'}
            onClick={() => setActiveTab('settings')}
            type="button"
          >
            Settings
          </button>
        </nav>
      </header>

      <main
        className={activeTab === 'screen-ocr' ? 'main-content screen-ocr-content' : 'main-content'}
      >
        {activeTab === 'study' && (
          <section className="study-view" aria-labelledby="study-title">
            <div className="timer-panel">
              <div className="timer-reading">
                <Timer />
              </div>
              <div className="timer-actions">
                <button
                  className="button button-primary"
                  disabled={isRunning}
                  onClick={() => void startTimer()}
                  type="button"
                >
                  Start session
                </button>
                <button
                  className="button button-secondary"
                  disabled={!isRunning}
                  onClick={() => void stopTimer()}
                  type="button"
                >
                  Stop and save
                </button>
              </div>
              <div className="timer-stop" style={{ margin: '6px' }}>
                <button
                  className="button button-secondary"
                  disabled={seconds != 0}
                  onClick={() => void resetTimer()}
                  type="button"
                >
                  Reset
                </button>
              </div>
            </div>
            <AddTime />
          </section>
        )}
        {activeTab === 'statistics' && <Statistics />}
        <ScreenOcr active={activeTab === 'screen-ocr'} />
        <AudioDetection active={activeTab === 'audio'} />
        {activeTab === 'settings' && <Settings />}
      </main>
    </div>
  )
}

export default App
