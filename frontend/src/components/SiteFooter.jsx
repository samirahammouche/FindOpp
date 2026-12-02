import { Link } from 'react-router-dom';
import './Site.css';

const COLUMNS = [
  { title: 'Explore', links: ['All Opportunities', 'Featured', 'Student Events', 'Upcoming Events'] },
  { title: 'Categories', links: ['Hackathons', 'Scholarships', 'Events', 'Student Clubs'] },
  { title: 'Company', links: ['About Us', 'Partner With Us', 'Careers', 'Press'] },
  { title: 'Legal', links: ['Privacy Policy', 'Terms of Service', 'Security'] },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-wrap site-footer__cols">
        <p className="site-footer__about">
          Empowering university students to discover curated hackathons, scholarships, events and student clubs in Algeria and worldwide.
        </p>
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4>{col.title}</h4>
            <ul>
              {col.links.map((label) => (
                <li key={label}><Link to="/">{label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="site-wrap site-footer__bar">
        <p>© {new Date().getFullYear()} FindOpp Inc. Built for ambitious university talent.</p>
        <p className="site-footer__tag">Curated opportunities worldwide • Algeria &amp; Global</p>
      </div>
    </footer>
  );
}