import Button from '../ui/Button.jsx'
import { IconBlob } from '../ui/Icon.jsx'
import './Overview.css'
import { ADMIN } from '../../data/mock.js'

const kpiDefinitions = [
  {
    key: 'livePublications',
    label: 'Live publications',
    note: '+8 this week',
    noteTone: 'green',
    icon: 'book',
    blob: 'blue',
  },
  {
    key: 'pendingPublications',
    label: 'Pending publications',
    note: '2 new applications',
    noteTone: 'amber',
    icon: 'calendar',
    blob: 'yellow',
  },
  {
    key: 'verifiedOrganizers',
    label: 'Verified organizers',
    note: '+3 this month',
    noteTone: 'green',
    icon: 'medal',
    blob: 'mint',
  },
  {
    key: 'pendingOrganizers',
    label: 'Pending organizers',
    note: 'Applications to review',
    noteTone: 'amber',
    icon: 'cap',
    blob: 'purple',
  },
]

const chartColors = {
  Hackathons: 'var(--royal)',
  Scholarships: 'var(--green)',
  Events: 'var(--amber)',
  Clubs: 'var(--rose)',
}

export default function Overview({
  user,
  metrics,
  onVerifyOrganizers,
  onReviewPublications,
}) {
  const bars = [
    { label: 'Hackathons', value: metrics.categoryCounts.Hackathons, height: metrics.barHeights.Hackathons },
    { label: 'Scholarships', value: metrics.categoryCounts.Scholarships, height: metrics.barHeights.Scholarships },
    { label: 'Events', value: metrics.categoryCounts.Events, height: metrics.barHeights.Events },
    { label: 'Clubs', value: metrics.categoryCounts.Clubs, height: metrics.barHeights.Clubs },
  ]

  const weeklyPoints = metrics.weeklyValues
    .map((value, index) => {
      const x = (index * 442) / (metrics.weeklyValues.length - 1)
      const y = 141 - (value / 30) * 141
      return `${x},${y}`
    })
    .join(' ')

  return (
    <section id="overview" className="admin-section overview-section" aria-labelledby="overview-heading">
      <div className="overview-block overview-block--intro">
        <p className="overview-greeting">Hello, {user.name} 👋</p>
        <h1 id="overview-heading" className="overview-headline">
          Here's what needs your
          <br />
          attention <em>today</em>
        </h1>
        <div className="overview-actions">
          <Button variant="outline" className="overview-actions__button" onClick={onVerifyOrganizers}>
            Verify organizers
          </Button>
          <Button variant="primary" className="overview-actions__button" onClick={onReviewPublications}>
            Review publications
          </Button>
        </div>
        <div className="overview-kpis">
          {kpiDefinitions.map((kpi) => (
            <article className="kpi-card admin-card" key={kpi.key}>
              <p className="kpi-card__label">{kpi.label}</p>
              <p className="kpi-card__value">{metrics[kpi.key]}</p>
              <p className={`kpi-card__note kpi-card__note--${kpi.noteTone}`}>{kpi.note}</p>
              <IconBlob icon={kpi.icon} color={kpi.blob} size={32} iconSize={17} className="kpi-card__icon" />
            </article>
          ))}
        </div>
      </div>

      <div className="overview-block overview-block--charts">
        <div className="overview-charts">
          <article className="chart-card admin-card">
            <h2 className="chart-card__title">Publications by category</h2>
            <p className="chart-card__subtitle">128 live opportunities</p>
            <div className="bar-chart" role="img" aria-label="Publications by category">
              <div className="bar-chart__bars">
                {bars.map((bar) => (
                  <div className="bar-chart__item" key={bar.label}>
                    <span className="bar-chart__value" style={{ color: chartColors[bar.label] }}>
                      {bar.value}
                    </span>
                    <span
                      className="bar-chart__bar"
                      style={{ height: `${bar.height}px`, background: chartColors[bar.label] }}
                    />
                    <span className="bar-chart__label">{bar.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </article>

          <article className="chart-card admin-card">
            <h2 className="chart-card__title">New publications per week</h2>
            <p className="chart-card__subtitle">
              {metrics.weeklyValues[metrics.weeklyValues.length - 1]} new publications this week
            </p>
            <div className="line-chart" role="img" aria-label={`Weekly publications: ${metrics.weeklyValues.join(', ')}`}>
              <div className="line-chart__ticks" aria-hidden="true">
                <span>30</span>
                <span>20</span>
                <span>10</span>
                <span>0</span>
              </div>
              <svg className="line-chart__svg" viewBox="0 0 442 141" preserveAspectRatio="none" aria-hidden="true">
                <line className="line-chart__grid" x1="0" y1="0" x2="442" y2="0" />
                <line className="line-chart__grid" x1="0" y1="47" x2="442" y2="47" />
                <line className="line-chart__grid" x1="0" y1="94" x2="442" y2="94" />
                <line className="line-chart__grid" x1="0" y1="141" x2="442" y2="141" />
                <polyline className="line-chart__line" points={weeklyPoints} />
              </svg>
              <div className="line-chart__labels">
                <span>W42</span>
                <span>W43</span>
                <span>W44</span>
                <span>W45</span>
                <span>W46</span>
              </div>
            </div>
          </article>
        </div>
      </div>

      <div className="overview-block overview-block--activity">
        <div className="activity-card admin-card">
          <h2 className="activity-card__title">Recent activity</h2>
          <ul className="activity-list">
            {metrics.activity.map((item) => (
              <li className="activity-row" key={item.id}>
                <IconBlob icon={item.icon} color={item.blob} size={24} iconSize={13} />
                <p className="activity-row__text">{item.text}</p>
                <time className="activity-row__time">{item.time}</time>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
