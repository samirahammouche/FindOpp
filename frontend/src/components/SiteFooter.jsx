import { Link } from 'react-router-dom';
import './Site.css';

const COLUMNS = [
  { title: 'Explore', links: ['Opportunities', 'Hackathons', 'Scholarships'] },
  { title: 'Categories', links: ['Hackathon', 'Scholarship', 'Event', 'Student Club'] },
  { title: 'Company', links: ['About', 'Contact', 'Organizer Space'] },
  { title: 'Legal', links: ['Privacy', 'Terms'] },
];

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-wrap site-footer__cols">
        {COLUMNS.map((col) => (
          <div key={col.title}>
            <h4>{col.title}</h4>
            <ul>
              {col.links.map((label) => (
                <li key={label}>
                  <Link to="/">{label}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="site-wrap site-footer__bar">
        <p>© 2026 FindOpp. All rights reserved.</p>
        <p>Every student opportunity, in one place.</p>
      </div>
    </footer>
  );
}