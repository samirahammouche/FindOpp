import { Link } from 'react-router-dom';
import logo from '../assets/logo.svg';
import Icon from './Icon';
import './Site.css';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <div className="site-wrap site-header__row">
        <Link to="/" className="site-header__logo" aria-label="FindOpp home">
          <img src={logo} alt="FindOpp" height="32" />
        </Link>
        <nav className="site-header__nav" aria-label="Main">
          <Link to="/#about">About</Link>
          <Link to="/#categories">Categories</Link>
          <Link to="/#opportunities">Opportunities</Link>
          <Link to="/#contact">Contact</Link>
        </nav>
        <Link to="/login" className="site-header__cta">
          Organizer Space <Icon name="arrow" size={14} />
        </Link>
      </div>
    </header>
  );
}