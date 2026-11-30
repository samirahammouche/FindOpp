import { useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';
import Icon from './Icon';
import './Site.css';

export default function SiteHeader() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="site-header">
      <div className="site-wrap site-header__row">
        <Link to="/" className="site-header__logo" aria-label="FindOpp home" onClick={close}>
          <img src={logo} alt="FindOpp" height="32" />
        </Link>
        <nav className={`site-header__nav${open ? ' is-open' : ''}`} aria-label="Main">
          <Link to="/#about" onClick={close}>About</Link>
          <Link to="/#categories" onClick={close}>Categories</Link>
          <Link to="/#opportunities" onClick={close}>Opportunities</Link>
          <Link to="/#contact" onClick={close}>Contact</Link>
        </nav>
        <Link to="/login" className="site-header__cta">
          Organizer Space <Icon name="arrow" size={14} />
        </Link>
        <button
          type="button"
          className="site-header__burger"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round">
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </header>
  );
}