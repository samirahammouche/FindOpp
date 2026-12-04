import { useEffect, useState } from 'react'
import Button from '../ui/Button.jsx'
import PageTitle from '../ui/PageTitle.jsx'
import './ModerationSettings.css'

const reviewTimeOptions = ['24 h', '48 h', '72 h']

export default function ModerationSettings({ settings, onSave }) {
  const [draftSettings, setDraftSettings] = useState(settings)
  const [savedMessage, setSavedMessage] = useState('')

  useEffect(() => {
    if (!savedMessage) return undefined
    const timeout = window.setTimeout(() => setSavedMessage(''), 3000)
    return () => window.clearTimeout(timeout)
  }, [savedMessage])

  const handleSave = async () => {
    await onSave(draftSettings)
    setSavedMessage('Settings saved.')
  }

  return (
    <section id="settings" className="admin-section settings-section" aria-labelledby="settings-heading">
      <PageTitle className="settings-section__title" text="Moderation" italic="settings" />
      <span id="settings-heading" className="visually-hidden">
        Moderation settings
      </span>

      <div className="settings-card admin-card">
        <div className="settings-row settings-row--first">
          <div>
            <h3 className="settings-row__title">Manual approval</h3>
            <p className="settings-row__description">
              Every organizer and publication is reviewed before it goes live.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={draftSettings.manualApproval}
            aria-label="Manual approval"
            className={`settings-toggle ${draftSettings.manualApproval ? 'settings-toggle--on' : ''}`}
            onClick={() =>
              setDraftSettings((current) => ({ ...current, manualApproval: !current.manualApproval }))
            }
          >
            <span className="settings-toggle__knob" />
          </button>
        </div>

        <div className="settings-divider settings-divider--first" />

        <div className="settings-row settings-row--second">
          <div>
            <h3 className="settings-row__title">Estimated review time</h3>
            <p className="settings-row__description">Shown to organizers after they submit.</p>
          </div>
          <div className="settings-segmented" role="group" aria-label="Estimated review time">
            {reviewTimeOptions.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={draftSettings.reviewTime === option}
                className={`settings-segment ${
                  draftSettings.reviewTime === option ? 'settings-segment--selected' : ''
                }`}
                onClick={() => setDraftSettings((current) => ({ ...current, reviewTime: option }))}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        <div className="settings-divider settings-divider--second" />

        <div className="settings-row settings-row--third">
          <div>
            <h3 className="settings-row__title">Rejection reason</h3>
            <p className="settings-row__description">Every rejection must include a clear reason.</p>
          </div>
          <span className="settings-pill">Always on</span>
        </div>

        <Button variant="primary" className="settings-save" onClick={handleSave}>
          Save settings
        </Button>
        {savedMessage ? (
          <p className="settings-success" role="status">
            {savedMessage}
          </p>
        ) : null}
      </div>

      <p className="settings-footer">FindOpp · Administration — Demo data</p>
    </section>
  )
}
