import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import brandLogo from "../assets/logo.svg";
import heroImage from "../assets/screen.png";
import aboutImage from "../assets/image 1.png";
import scholarshipListingImage from "../assets/scholarship-grad.jpg";
import hackathonImage from "../assets/Vector (3).svg";
import clubImage from "../assets/Background+Border.svg";
import scholarshipImage from "../assets/Vector (1).svg";
import eventImage from "../assets/Vector.svg";
import hackathonListingImage from "../assets/image 2.png";
import eventListingImage from "../assets/Real event photograph (3).png";
import clubListingImage from "../assets/Frame (1).png";
import "./Home.css";

const IMG = {
  hero: heroImage,
  about: aboutImage,
};

/* Decorative background icon shapes used for the falling animation layers */
const DECOR_SHAPES = {
  cap: (
    <>
      <path d="M12 4 2 9l10 5 10-5-10-5Z" />
      <path d="M6 11.5V16c0 1.3 2.7 2.6 6 2.6s6-1.3 6-2.6v-4.5M22 9v5.5" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6.8v10.4M9.4 9.7c0-1.1 1.1-1.9 2.6-1.9s2.6.8 2.6 1.9-1.1 1.6-2.6 1.8-2.6.8-2.6 1.9 1.1 1.9 2.6 1.9 2.6-.8 2.6-1.9" />
    </>
  ),
  envelope: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <path d="m4 7 8 6 8-6" />
    </>
  ),
  search: (
    <>
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 4.8 4.8M19 4v3M17.5 5.5h3" />
    </>
  ),
  document: (
    <>
      <path d="M7 3h7l5 5v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
      <path d="M14 3v5h5M8.5 13h7M8.5 16.8h5" />
    </>
  ),
};

const HERO_FALLING_ICONS = [
  { shape: "cap", left: "6%", size: 78, dur: "18s", delay: "-4s", rot: "-12deg", sway: "18px", alpha: 0.24, tone: "lilac" },
  { shape: "document", left: "16%", size: 62, dur: "22s", delay: "-13s", rot: "8deg", sway: "-14px", alpha: 0.16, tone: "white" },
  { shape: "coin", left: "4%", size: 70, dur: "20s", delay: "-11s", rot: "-14deg", sway: "14px", alpha: 0.2, tone: "lilac" },
  { shape: "search", left: "26%", size: 54, dur: "25s", delay: "-17s", rot: "14deg", sway: "-16px", alpha: 0.14, tone: "white" },
  { shape: "envelope", left: "74%", size: 60, dur: "23s", delay: "-9s", rot: "-8deg", sway: "16px", alpha: 0.18, tone: "lilac" },
  { shape: "cap", left: "84%", size: 74, dur: "19s", delay: "-15s", rot: "10deg", sway: "-18px", alpha: 0.22, tone: "white" },
  { shape: "envelope", left: "92%", size: 68, dur: "17s", delay: "-6s", rot: "9deg", sway: "-14px", alpha: 0.24, tone: "lilac" },
  { shape: "document", left: "89%", size: 72, dur: "21s", delay: "-12s", rot: "-10deg", sway: "15px", alpha: 0.18, tone: "white" },
];

const OFFER_FALLING_ICONS = [
  { shape: "search", left: "5%", size: 68, dur: "22s", delay: "-7s", rot: "-12deg", sway: "16px", alpha: 0.13, tone: "soft" },
  { shape: "cap", left: "14%", size: 54, dur: "26s", delay: "-18s", rot: "10deg", sway: "-12px", alpha: 0.1, tone: "soft" },
  { shape: "envelope", left: "88%", size: 66, dur: "20s", delay: "-5s", rot: "12deg", sway: "-16px", alpha: 0.14, tone: "soft" },
  { shape: "coin", left: "93%", size: 60, dur: "24s", delay: "-14s", rot: "-14deg", sway: "14px", alpha: 0.11, tone: "soft" },
  { shape: "document", left: "78%", size: 52, dur: "27s", delay: "-20s", rot: "8deg", sway: "-14px", alpha: 0.09, tone: "soft" },
];

const CTA_FALLING_ICONS = [
  { shape: "cap", left: "6%", size: 84, dur: "17s", delay: "-4s", rot: "-12deg", sway: "18px", alpha: 0.22, tone: "lilac" },
  { shape: "coin", left: "34%", size: 74, dur: "21s", delay: "-12s", rot: "-15deg", sway: "-16px", alpha: 0.18, tone: "lilac" },
  { shape: "search", left: "78%", size: 72, dur: "19s", delay: "-8s", rot: "14deg", sway: "14px", alpha: 0.2, tone: "white" },
  { shape: "envelope", left: "92%", size: 76, dur: "16s", delay: "-11s", rot: "-10deg", sway: "-18px", alpha: 0.22, tone: "white" },
  { shape: "document", left: "18%", size: 58, dur: "23s", delay: "-16s", rot: "9deg", sway: "14px", alpha: 0.14, tone: "white" },
];

function FallingDecor({ items, className = "" }) {
  return (
    <div className={`hm-decor ${className}`} aria-hidden="true">
      {items.map((item, idx) => (
        <span
          key={`${item.shape}-${idx}`}
          className={`hm-decor__item hm-decor__item--${item.tone}`}
          style={{
            "--left": item.left,
            "--size": `${item.size}px`,
            "--dur": item.dur,
            "--delay": item.delay,
            "--rot": item.rot,
            "--sway": item.sway,
            "--alpha": item.alpha,
          }}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {DECOR_SHAPES[item.shape]}
          </svg>
        </span>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Static sample data. Replace with calls to /api/events when the     */
/* event service is ready (see the note at the bottom of the file).   */
/* ------------------------------------------------------------------ */
const CATEGORIES = [
  { key: "all", label: "All", icon: "bolt" },
  { key: "hackathon", label: "Hackathons", icon: "code" },
  { key: "scholarship", label: "Scholarships", icon: "cap" },
  { key: "event", label: "Events", icon: "flask" },
  { key: "club", label: "Clubs", icon: "users" },
];
const COUNTS = { all: 2820, hackathon: 840, scholarship: 1020, event: 680, club: 400 };
const TAG = { hackathon: "Hackathon", scholarship: "Scholarship", event: "Event", club: "Student Club" };

const LEVELS = ["Bachelor", "Master", "PhD"];
const FUNDING = [["Full tuition", 180], ["Monthly stipend", 320], ["Partial Grant", 190]];
const REGIONS = [["France", 210], ["Canada", 180], ["United States", 360], ["Remote / Worldwide", 420]];

const LISTINGS = [
  {
    id: 1, category: "hackathon", featured: true, org: "MIT Innovation Labs",
    title: "Annual AI & Robotics Global Hackathon 2025",
    place: "Virtual & Cambridge, MA", reward: "$50,000 Pool", date: "Nov 15 – 17, 2025",
    open: false, levels: ["Bachelor", "Master", "PhD"], funding: null, region: "United States",
    image: hackathonListingImage,
  },
  {
    id: 2, category: "scholarship", org: "Sorbonne & Paris Tech Foundation",
    title: "Applied AI & Sciences Academic Excellence Grant",
    place: "Paris, France", reward: "Full Tuition + $2,000/mo", date: "Oct 20, 2025",
    open: false, levels: ["Master", "PhD"], funding: "Full tuition", region: "France",
    image: scholarshipListingImage,
  },
  {
    id: 3, category: "event", org: "Paris Research Institute",
    title: "Women in Data Science Summit 2026",
    place: "Berlin, Germany", reward: "Free + travel grants", date: "Jan 14, 2027",
    open: true, levels: ["Bachelor", "Master"], funding: "Partial Grant", region: "Germany",
    image: eventListingImage,
  },
  {
    id: 4, category: "club", org: "Global Tech Leadership Council",
    title: "Executive Student Board & Fellowship 2025–2026",
    place: "Worldwide (Remote)", reward: "$4,000 Project Budget", date: "Oct 03, 2025",
    open: false, levels: ["Bachelor"], funding: "Monthly stipend", region: "Remote / Worldwide",
    image: clubListingImage,
  },
];

const OFFERS = [
  { image: hackathonImage, title: "Hackathons", cat: "hackathon", link: "Explore Events",
    text: "Build projects in 48-hour sprints, collaborate with multidisciplinary peers, and win grand cash prizes." },
  { image: clubImage, isClubBadge: true, title: "Student Clubs", cat: "club", link: "Explore Clubs",
    text: "Find executive boards, special interest societies, and student associations across campus chapters." },
  { image: scholarshipImage, title: "Scholarships & Grants", cat: "scholarship", link: "Explore Grants",
    text: "Access merit and need-based financial aid, academic stipends, and foundational corporate grants." },
  { image: eventImage, title: "Events & Conferences", cat: "event", link: "Explore Internships",
    text: "Gain practical industry work experience, research fellowships, and mentorship from lead scientists." },
];

const FEATURES = [
  { icon: "shield", tone: "mint", title: "Direct Access to Verified Portals",
    text: "Skip out-of-date job boards. Every listing is verified directly by universities and partnering companies." },
  { icon: "bell", tone: "periwinkle", title: "Personalized Tracking & Alerts",
    text: "Receive reminders for upcoming application deadlines, scholarship rounds, and club recruitments." },
  { icon: "bolt", tone: "amber", title: "One-Click Applications",
    text: "Apply seamlessly with pre-filled profiles crafted for students and emerging professionals." },
];

const FOOTER_COLS = [
  ["Explore", ["All Opportunities", "Featured", "Student Events", "Upcoming Events"]],
  ["Categories", ["Hackathons", "Scholarships", "Events", "Student Clubs"]],
  ["Company", ["About Us", "Partner With Us", "Careers", "Press"]],
  ["Legal", ["Privacy Policy", "Terms of Service", "Security"]],
];

/* ------------------------------ icons ------------------------------ */
const PATHS = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  out: <path d="M7 17 17 7M8 7h9v9" />,
  bookmark: <path d="M6 4h12v17l-6-4-6 4V4Z" />,
  check: <path d="m5 12 5 5 9-10" />,
  pin: <><path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z" /><circle cx="12" cy="10" r="2.5" /></>,
  calendar: <><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M4 10h16M9 3v4M15 3v4" /></>,
  coin: <><circle cx="12" cy="12" r="8" /><path d="M12 7.5v9M9.5 10.2c0-1 1-1.7 2.5-1.7s2.5.7 2.5 1.7-1 1.4-2.5 1.6-2.5.7-2.5 1.7 1 1.7 2.5 1.7 2.5-.7 2.5-1.7" /></>,
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  cap: <><path d="M12 4 2 9l10 5 10-5-10-5Z" /><path d="M6 11.5V16c0 1.2 2.7 2.5 6 2.5s6-1.3 6-2.5v-4.5M22 9v5" /></>,
  users: <><circle cx="9" cy="8" r="3" /><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .6 3 2.4 3 6" /></>,
  flask: <path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3" />,
  shield: <><path d="M12 3 4 6v6c0 4.5 3.2 7.5 8 9 4.8-1.5 8-4.5 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-4" /></>,
  bell: <path d="M6 16v-5a6 6 0 1 1 12 0v5l2 2H4l2-2ZM10 21h4" />,
  bolt: <path d="M13 3 5 14h6l-1 7 8-11h-6l1-7Z" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" /></>,
  star: <path d="m12 3 2.3 5.2 5.7.6-4.2 3.8 1.2 5.6L12 15.3 7 18.2l1.2-5.6L4 8.8l5.7-.6L12 3Z" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  chevron: <path d="m6 9 6 6 6-6" />,
};
function Ico({ n, size = 16 }) {
  return (
    <svg className="hm-ico" width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {PATHS[n]}
    </svg>
  );
}

const toggle = (setter, value) =>
  setter((cur) => (cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value]));
const scrollToList = () =>
  document.getElementById("opportunities")?.scrollIntoView({ behavior: "smooth" });

export default function Home() {
  const [heroQuery, setHeroQuery] = useState("");
  const [heroType, setHeroType] = useState("all");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [levels, setLevels] = useState([]);
  const [funding, setFunding] = useState([]);
  const [regions, setRegions] = useState([]);
  const [saved, setSaved] = useState([]);
  const [page, setPage] = useState(1);

  const TOTAL_PAGES = 69; // from the API later

  function explore(e) {
    e.preventDefault();
    setQuery(heroQuery);
    setCategory(heroType);
    setPage(1);
    scrollToList();
  }
  function pickCategory(key) {
    setCategory(key);
    setPage(1);
    scrollToList();
  }

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LISTINGS.filter(
      (l) =>
        (category === "all" || l.category === category) &&
        (!q || `${l.title} ${l.org}`.toLowerCase().includes(q)) &&
        (!levels.length || l.levels.some((x) => levels.includes(x))) &&
        (!funding.length || funding.includes(l.funding)) &&
        (!regions.length || regions.includes(l.region))
    );
  }, [query, category, levels, funding, regions]);

  const activeFilters = [
    ...levels.map((v) => ({ label: v, remove: () => toggle(setLevels, v) })),
    ...funding.map((v) => ({ label: v, remove: () => toggle(setFunding, v) })),
    ...regions.map((v) => ({ label: v, remove: () => toggle(setRegions, v) })),
  ];
  const clearAll = () => { setLevels([]); setFunding([]); setRegions([]); setQuery(""); setCategory("all"); };

  return (
    <div className="home">
      {/* ---------- Navbar ---------- */}
      <header className="hm-nav">
        <div className="hm-wrap hm-nav__in">
          <Link to="/" className="hm-brand">
            <img className="hm-brand__logo" src={brandLogo} alt="FindOpp" />
          </Link>
          <nav className="hm-nav__links" aria-label="Main">
            <a href="#about">About</a>
            <a href="#categories">Categories</a>
            <a href="#opportunities">Opportunities</a>
            <a href="#contact">Contact</a>
          </nav>
          <Link to="/register" className="hm-btn hm-btn--navy hm-nav__cta">
            Organizer Space <Ico n="arrow" size={13} />
          </Link>
        </div>
      </header>

      {/* ---------- Hero ---------- */}
      <section className="hm-hero" style={{ "--img": `url(${IMG.hero})` }}>
        <FallingDecor items={HERO_FALLING_ICONS} className="hm-hero__decor" />
        <div className="hm-wrap hm-hero__in">
          <h1>Discover Your Next <br />Opportunity</h1>
          <p>Explore top hackathons, campus clubs, exclusive scholarships, research internships, and career programs all in one unified ecosystem.</p>

          <form className="hm-search" onSubmit={explore}>
            <Ico n="search" size={18} />
            <input
              value={heroQuery}
              onChange={(e) => setHeroQuery(e.target.value)}
              placeholder="Search events, clubs, scholarships, internships..."
              aria-label="Search opportunities"
            />
            <span className="hm-search__sep" />
            <label className="hm-select">
              <select value={heroType} onChange={(e) => setHeroType(e.target.value)} aria-label="Type">
                <option value="all">All Types</option>
                {CATEGORIES.slice(1).map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
              </select>
              <Ico n="chevron" size={12} />
            </label>
            <button className="hm-btn hm-btn--lilac" type="submit">Explore <Ico n="arrow" size={13} /></button>
          </form>

          <div className="hm-chips">
            {[["code", "Hackathons", "hackathon"], ["cap", "Scholarships & Grants", "scholarship"],
              ["flask", "Events & Conferences", "event"], ["users", "Student Clubs", "club"]].map(([icon, label, key]) => (
              <button key={key} type="button" className="hm-chip" onClick={() => pickCategory(key)}>
                <Ico n={icon} size={13} /> {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- About ---------- */}
      <section className="hm-about" id="about">
        <div className="hm-wrap hm-about__grid">
          <div>
            <span className="hm-tag hm-tag--about"><Ico n="cap" size={13} /> ABOUT FINDOPP</span>
            <h2 className="hm-h2 hm-h2--about">We bridge the gap to <br /><em>your future.</em></h2>
            <p className="hm-lead">Life-changing opportunities, brought closer.</p>
            <p className="hm-muted">FindOpp was built on a simple premise: life-changing opportunities shouldn’t be scattered, opaque, or locked away. We bring on-campus organizations, cutting-edge hackathons, and high-impact fellowships into one seamless experience.</p>
            <ul className="hm-features">
              {FEATURES.map((f) => (
                <li key={f.title}>
                  <span className={`hm-feat__ico hm-feat__ico--${f.tone}`}><Ico n={f.icon} size={18} /></span>
                  <div><strong>{f.title}</strong><p>{f.text}</p></div>
                </li>
              ))}
            </ul>
          </div>

          <div className="hm-about__media">
            <span className="hm-orb" aria-hidden="true"><Ico n="globe" size={18} /></span>
            <div className="hm-about__img" style={{ backgroundImage: `url("${IMG.about}")` }} role="img" aria-label="Students studying together" />
            <div className="hm-float hm-float--top">
              <span className="hm-float__check"><Ico n="check" size={14} /></span>
              <div><strong>98% verified</strong><small>Find your next with confidence</small></div>
            </div>
            <div className="hm-float hm-float--join">
              <span className="hm-float__ico"><Ico n="cap" size={18} /></span>
              <div><strong>Join 45k+ Active Students</strong><small>Connecting from over 120+ partnered colleges worldwide.</small></div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- What we offer ---------- */}
      <section className="hm-offer" id="categories">
        <FallingDecor items={OFFER_FALLING_ICONS} className="hm-offer__decor" />
        <div className="hm-wrap hm-offer__in">
          <h2 className="hm-center">What We Offer</h2>
          <p className="hm-center hm-muted">Tailored pathways for every phase of your university and post-graduate journey.</p>
          <div className="hm-offer__grid">
            {OFFERS.map((o) => (
              <article key={o.title} className="hm-offer__card">
                <span className="hm-offer__ring">
                  <img
                    className={`hm-offer__art ${o.isClubBadge ? "hm-offer__art--club" : ""}`}
                    src={o.image}
                    alt=""
                  />
                </span>
                <h3>{o.title}</h3>
                <p>{o.text}</p>
                <button type="button" className="hm-link" onClick={() => pickCategory(o.cat)}>
                  {o.link} <Ico n="arrow" size={13} />
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- Latest opportunities ---------- */}
      <section className="hm-latest" id="opportunities">
        <div className="hm-wrap">
          <div className="hm-latest__head">
            <div>
              <span className="hm-tag hm-tag--latest">
                <span className="hm-tag__dot"><Ico n="cap" size={10} /></span>
                FIND YOUR NEXT
              </span>
              <h2 className="hm-h2">Latest <em>Opportunities</em></h2>
              <p className="hm-muted">Explore {COUNTS.all.toLocaleString()} verified hackathons, scholarships, events and student clubs.</p>
            </div>
            <label className="hm-field">
              <Ico n="search" size={15} />
              <input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }}
                placeholder="Search by keyword or organization..." />
            </label>
          </div>

          <div className="hm-tabs" role="tablist">
            {CATEGORIES.map((c) => (
              <button key={c.key} role="tab" aria-selected={category === c.key}
                className={`hm-tab hm-tab--${c.key} ${category === c.key ? "is-on" : ""}`}
                onClick={() => { setCategory(c.key); setPage(1); }}>
                <span className="hm-tab__ico"><Ico n={c.icon} size={13} /></span>
                {c.label} <b>{COUNTS[c.key].toLocaleString()}</b>
              </button>
            ))}
          </div>

          <div className="hm-active">
            <span>Active filters:</span>
            {levels.length === 0 && (
              <span className="hm-pill hm-pill--default">All study levels <Ico n="chevron" size={10} /></span>
            )}
            {regions.length === 0 && (
              <span className="hm-pill hm-pill--default">Worldwide <Ico n="chevron" size={10} /></span>
            )}
            {activeFilters.map((f) => (
              <button key={f.label} className="hm-pill" onClick={f.remove}>{f.label} <Ico n="close" size={10} /></button>
            ))}
            <button className="hm-clear" onClick={clearAll}>Clear all</button>
            <small>Archived listings · original dates retained</small>
          </div>

          <div className="hm-latest__grid">
            <aside className="hm-side">
              <div className="hm-side__box">
                <h4>Refine your search</h4>

                <p className="hm-side__label">Study level</p>
                <div className="hm-side__chips">
                  {LEVELS.map((l) => (
                    <button key={l} className={`hm-pill hm-pill--study ${levels.includes(l) ? "is-on" : ""}`}
                      onClick={() => toggle(setLevels, l)}>{l}</button>
                  ))}
                </div>

                <p className="hm-side__label">Funding</p>
                {FUNDING.map(([name, n]) => (
                  <label key={name} className="hm-check">
                    <input type="checkbox" checked={funding.includes(name)} onChange={() => toggle(setFunding, name)} />
                    <span>{name}</span><small>{n}</small>
                  </label>
                ))}

                <p className="hm-side__label">Region</p>
                {REGIONS.map(([name, n]) => (
                  <label key={name} className="hm-check">
                    <input type="checkbox" checked={regions.includes(name)} onChange={() => toggle(setRegions, name)} />
                    <span>{name}</span><small>{n}</small>
                  </label>
                ))}
              </div>

              <div className="hm-alert">
                <small><Ico n="bolt" size={11} /> STAY ONE STEP AHEAD</small>
                <h4>Create an alert</h4>
                <p>Your next opportunity, straight to your inbox.</p>
                <Link to="/register" className="hm-btn hm-btn--lilac">Create an alert <Ico n="out" size={12} /></Link>
              </div>
            </aside>

            <div>
              <div className="hm-list">
                {visible.length === 0 && <p className="hm-empty">No opportunities match your search yet.</p>}
                {visible.map((l) => (
                  <article key={l.id} className={`hm-card ${l.featured ? "hm-card--featured" : ""}`}>
                    {l.featured && (
                      <div className="hm-card__badge">
                        <span className="hm-card__badge-ico"><Ico n="star" size={10} /></span>
                        FEATURED
                      </div>
                    )}
                    <div className="hm-card__row">
                      <div className="hm-card__thumbWrap">
                        <div className="hm-card__thumb" style={{ backgroundImage: `url("${l.image}")` }} />
                      </div>
                      <div className="hm-card__main">
                        <div className="hm-card__top">
                          <span className={`hm-kind hm-kind--${l.category}`}>{TAG[l.category]}</span>
                          <span className="hm-org">{l.org} <Ico n="check" size={11} /></span>
                        </div>
                        <h3><Link to={`/events/${l.id}`} className="hm-card__titleLink">{l.title}</Link></h3>
                        <div className="hm-meta">
                          <span><Ico n="pin" size={12} /> {l.place}</span>
                          <span className="hm-meta--money"><Ico n="coin" size={12} /> {l.reward}</span>
                          <span><Ico n="calendar" size={12} /> {l.date}</span>
                        </div>
                      </div>
                      <div className="hm-card__side">
                        <button className={`hm-save ${saved.includes(l.id) ? "is-on" : ""}`}
                          aria-label="Save" aria-pressed={saved.includes(l.id)}
                          onClick={() => toggle(setSaved, l.id)}><Ico n="bookmark" size={15} /></button>
                        <div className="hm-card__status">
                          {l.open
                            ? <><strong>Applications open</strong><small className="hm-open-date">{l.date}</small></>
                            : <><strong className="hm-late">0 days left</strong><small>Applications closed</small></>}
                        </div>
                        <Link to={`/events/${l.id}`} className="hm-btn hm-btn--navy hm-card__cta">
                          View opportunity <Ico n="out" size={12} />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>

              <div className="hm-pager">
                <small>Showing 1–{visible.length} of {COUNTS.all.toLocaleString()} opportunities</small>
                <div>
                  <button className="hm-pager__nav" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
                  {[1, 2, 3].map((n) => (
                    <button key={n} className={page === n ? "is-on" : ""} onClick={() => setPage(n)}>{n}</button>
                  ))}
                  <span>…</span>
                  <button className={page === TOTAL_PAGES ? "is-on" : ""} onClick={() => setPage(TOTAL_PAGES)}>{TOTAL_PAGES}</button>
                  <button className="hm-pager__nav" disabled={page === TOTAL_PAGES} onClick={() => setPage(page + 1)}>Next</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Call to action ---------- */}
      <section className="hm-cta">
        <FallingDecor items={CTA_FALLING_ICONS} className="hm-cta__decor" />
        <div className="hm-wrap">
          <h2>Make your next move count.</h2>
          <p>Your next life-changing conference keynote, inspiring hackathon, or fully-funded global scholarship is just one discovery away.</p>
          <div className="hm-cta__btns">
            <button className="hm-btn hm-btn--white" onClick={scrollToList}>START EXPLORING NOW <Ico n="out" size={12} /></button>
            <Link to="/register" className="hm-btn hm-btn--ghost">POST AN OPPORTUNITY <Ico n="out" size={12} /></Link>
          </div>
        </div>
      </section>

      {/* ---------- Footer ---------- */}
      <footer className="hm-footer" id="contact">
        <div className="hm-wrap hm-footer__grid">
          <div>
            <Link to="/" className="hm-brand hm-brand--light">
              <img className="hm-brand__logo" src={brandLogo} alt="FindOpp" />
            </Link>
            <p>Empowering university students to discover curated hackathons, scholarships, events and student clubs in Algeria and worldwide.</p>
          </div>
          {FOOTER_COLS.map(([title, links]) => (
            <div key={title}>
              <h5>{title}</h5>
              <ul>{links.map((l) => <li key={l}><a href="#opportunities">{l}</a></li>)}</ul>
            </div>
          ))}
        </div>
        <div className="hm-wrap hm-footer__bar">
          <small>© 2026 FindOpp Inc. Built for ambitious university talent.</small>
          <small>CURATED OPPORTUNITIES WORLDWIDE · ALGERIA &amp; GLOBAL</small>
        </div>
      </footer>
    </div>
  );
}

/*
  Connecting to the event service later:
  - fetch `/api/events?search=&category=&page=` with api() from "../api/client"
    inside a useEffect, and replace LISTINGS / COUNTS / TOTAL_PAGES with the response.
  - The "View opportunity" button already links to /events/:id.
*/
