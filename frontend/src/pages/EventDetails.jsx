import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getEvent, getSuggestions } from '../api/events';
import Icon from '../components/Icon';
import SiteFooter from '../components/SiteFooter';
import SiteHeader from '../components/SiteHeader';
import './EventDetails.css';

const SAVED_KEY = 'findopp.saved';

/* ---------- helpers ---------- */
const parseDate = (iso) => {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d); // local midnight, avoids timezone shifts
};
const fmt = (iso, opts = { month: 'short', day: 'numeric', year: 'numeric' }) => {
  const d = parseDate(iso);
  return d ? new Intl.DateTimeFormat('en-US', opts).format(d) : '';
};
const daysLeft = (iso) => {
  const d = parseDate(iso);
  if (!d) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);
};
const readSaved = () => {
  try { return JSON.parse(localStorage.getItem(SAVED_KEY)) || []; } catch { return []; }
};
const dateRange = (start, end) => {
  if (start && end) return `${fmt(start, { month: 'short', day: 'numeric' })} – ${fmt(end)}`;
  return fmt(start || end);
};
const money = (amount, currency) => {
  if (amount == null || amount === '') return '';
  return `${Number(amount).toLocaleString('en-US')} ${currency || ''}`.trim();
};

// Italic serif on the word that matches the category (as in the design),
// otherwise on the last word.
function Title({ text, category }) {
  const words = text.trim().split(' ');
  if (words.length < 2) return <>{text}</>;
  const key = (category || '').toLowerCase().replace(/s$/, '');
  let index = key
    ? words.findIndex((w) => w.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '').startsWith(key))
    : -1;
  if (index === -1) index = words.length - 1;
  return (
    <>
      {words.map((w, i) => (
        <span key={i}>
          {i === index ? <em>{w}</em> : w}
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </>
  );
}

/* ---------- page ---------- */
export default function EventDetails() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [status, setStatus] = useState('loading'); // loading | ok | missing | error
  const [similar, setSimilar] = useState([]);
  const [saved, setSaved] = useState(false);
  const [toast, setToast] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    setEvent(null);
    getEvent(id, { signal: controller.signal })
      .then((data) => {
        setEvent(data);
        setSaved(readSaved().includes(data.id));
        setStatus('ok');
        document.title = `${data.titre} · FindOpp`;
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        setStatus(err.status === 404 ? 'missing' : 'error');
      });
    getSuggestions({ signal: controller.signal })
      .then((list) => setSimilar(list.filter((e) => String(e.id) !== String(id)).slice(0, 3)))
      .catch(() => setSimilar([]));
    return () => controller.abort();
  }, [id]);

  const flash = (message) => {
    setToast(message);
    setTimeout(() => setToast(''), 2000);
  };

  const toggleSave = () => {
    const list = readSaved();
    const next = list.includes(event.id) ? list.filter((x) => x !== event.id) : [...list, event.id];
    localStorage.setItem(SAVED_KEY, JSON.stringify(next));
    setSaved(next.includes(event.id));
    flash(next.includes(event.id) ? 'Saved' : 'Removed from saved');
  };

  const share = async () => {
    const data = { title: event.titre, url: window.location.href };
    if (navigator.share) {
      try { await navigator.share(data); } catch { /* user cancelled */ }
      return;
    }
    try { await navigator.clipboard.writeText(data.url); flash('Link copied'); }
    catch { flash('Could not copy the link'); }
  };

  if (status !== 'ok') {
    return (
      <div className="ed">
        <SiteHeader />
        <main className="site-wrap ed-state">
          {status === 'loading' && <p>Loading…</p>}
          {status === 'missing' && (
            <>
              <h1>This opportunity is unavailable</h1>
              <p>It may have been removed or is not published yet.</p>
            </>
          )}
          {status === 'error' && (
            <>
              <h1>Something went wrong</h1>
              <p>We could not load this opportunity. Please try again later.</p>
            </>
          )}
          {status !== 'loading' && <Link to="/" className="ed-btn ed-btn--primary">← Back to opportunities</Link>}
        </main>
        <SiteFooter />
      </div>
    );
  }

  const left = daysLeft(event.dateLimite);
  const closed = left !== null && left < 0;
  const applyUrl = /^https?:\/\//.test(event.lienCandidature || '') ? event.lienCandidature : '';
  const daysLabel = closed ? 'Closed' : left === 0 ? 'Last day' : `${left} day${left === 1 ? '' : 's'} left`;
  const eventDates = dateRange(event.dateDebut, event.dateFin);
  const prize = money(event.montant, event.devise);

  const keyDates = [
    { label: 'Published', value: fmt(event.dateCreation) },
    { label: 'Event starts', value: fmt(event.dateDebut) },
    { label: 'Event ends', value: fmt(event.dateFin) },
    { label: 'Application deadline', value: fmt(event.dateLimite) },
  ].filter((d) => d.value);

  const ApplyButton = ({ className = '' }) =>
    applyUrl && !closed ? (
      <a className={`ed-btn ed-btn--primary ${className}`} href={applyUrl} target="_blank" rel="noopener noreferrer">
        Apply on official website <Icon name="arrow" size={16} />
      </a>
    ) : (
      <button className={`ed-btn ed-btn--primary ${className}`} disabled>
        {closed ? 'Applications closed' : 'Apply link coming soon'}
      </button>
    );

  return (
    <div className="ed">
      <SiteHeader />

      <main className="site-wrap">
        <nav className="ed-crumbs" aria-label="Breadcrumb">
          <Link to="/">Home</Link> › <Link to="/">Opportunities</Link> › <span>{event.categorie.nom}</span> › <span>{event.titre}</span>
        </nav>
        <Link to="/" className="ed-back"><Icon name="back" size={16} /> Back to opportunities</Link>

        {/* Hero */}
        <section className="ed-hero">
          <div className="ed-hero__text">
            <span className="ed-badge">{event.categorie.nom}</span>
            <h1 className="ed-title"><Title text={event.titre} category={event.categorie.nom} /></h1>
            <p className="ed-lead">{event.description}</p>

            <ul className="ed-pills">
              {event.lieu && <li><Icon name="pin" /> {event.lieu}</li>}
              {prize && <li className="ed-pill--money"><Icon name="money" /> {prize}</li>}
              {eventDates && <li><Icon name="calendar" /> {eventDates}</li>}
              <li><Icon name="calendar" /> Deadline {fmt(event.dateLimite)}</li>
            </ul>
          </div>

          <figure className="ed-hero__image">
            {event.image ? <img src={event.image} alt={event.titre} /> : <div className="ed-hero__placeholder" />}
            <figcaption>{event.titre}</figcaption>
          </figure>
        </section>

        {/* Body */}
        <div className="ed-layout">
          <div className="ed-main">
            <section className="ed-section">
              <h2>About this <em>opportunity</em></h2>
              <p>{event.description}</p>
            </section>

            <section className="ed-section">
              <h2>How to apply</h2>
              <ol className="ed-steps">
                <li><span>01</span><div><h3>Read the details</h3><p>Check the description and the deadline above.</p></div></li>
                <li><span>02</span><div><h3>Go to the official website</h3><p>Use the apply button to open the organizer’s page.</p></div></li>
                <li><span>03</span><div><h3>Submit before the deadline</h3><p>Applications close on {fmt(event.dateLimite)}.</p></div></li>
              </ol>
            </section>

            <section className="ed-section">
              <h2>Key dates</h2>
              <ul className="ed-dates">
                {keyDates.map((d) => (
                  <li key={d.label}><i className="ed-dates__dot" /><strong>{d.value}</strong><small>{d.label}</small></li>
                ))}
              </ul>
            </section>

            {similar.length > 0 && (
              <section className="ed-section">
                <h2>Similar <em>opportunities</em></h2>
<p className="ed-sub">Keep exploring. Your next chapter might be right here.</p>
                <div className="ed-cards">
                  {similar.map((s) => (
                    <Link key={s.id} to={`/events/${s.id}`} className="ed-card">
                      <div className="ed-card__img">{s.image && <img src={s.image} alt="" />}</div>
                      <div className="ed-card__body">
                        <span className="ed-badge">{s.categorie.nom}</span>
                        <h3>{s.titre}</h3>
                        <small>Deadline {fmt(s.dateLimite)}</small>
                          <div className="ed-card__foot">
                            <span className="ed-card__open">Applications open</span>
                            <span className="ed-btn ed-btn--primary ed-btn--sm">View opportunity <Icon name="arrow" size={14} /></span>
                          </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="ed-side">
            <div className="ed-box">
              <p className={`ed-days ${closed ? 'is-closed' : ''}`}>{daysLabel}</p>
              <p className="ed-eyebrow">{closed ? 'APPLICATIONS CLOSED' : 'APPLICATION DEADLINE'}</p>
              <p className="ed-deadline">{fmt(event.dateLimite, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
              <p className="ed-open">
                <span className={`ed-dot ${closed ? 'is-closed' : ''}`} />
                {closed ? 'Applications closed' : 'Applications open'}
              </p>

              <ApplyButton className="ed-btn--block" />

              <div className="ed-actions">
                <button className={`ed-btn ed-btn--ghost ${saved ? 'is-on' : ''}`} onClick={toggleSave} aria-pressed={saved}>
                  <Icon name="bookmark" size={16} /> {saved ? 'Saved' : 'Save'}
                </button>
                <button className="ed-btn ed-btn--ghost" onClick={share}>
                  <Icon name="share" size={16} /> Share
                </button>
              </div>
              <p className="ed-note">
                You will apply on the organizer’s own website. FindOpp does not handle applications.
              </p>
            </div>
            {/* TODO "Meet the organizer" card: needs a public organizer endpoint (name, logo, description, verified). */}
          </aside>
        </div>
      </main>

      {/* Mobile sticky bar */}
      <div className="ed-sticky">
        <div>
          <strong>{daysLabel}</strong>
          <small>Deadline {fmt(event.dateLimite)}</small>
        </div>
        {applyUrl && !closed ? (
          <a className="ed-btn ed-btn--primary" href={applyUrl} target="_blank" rel="noopener noreferrer">
            Apply <Icon name="arrow" size={16} />
          </a>
        ) : (
          <button className="ed-btn ed-btn--primary" disabled>Apply</button>
        )}
      </div>

      {toast && <div className="ed-toast" role="status">{toast}</div>}
      <SiteFooter />
    </div>
  );
}