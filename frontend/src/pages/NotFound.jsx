import { Link } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';
import SiteHeader from '../components/SiteHeader';
import '../pages/EventDetails.css';

export default function NotFound() {
  return (
    <div className="ed">
      <SiteHeader />
      <main className="site-wrap ed-state">
        <h1>Page not found</h1>
        <p>The page you are looking for does not exist.</p>
        <Link to="/" className="ed-btn ed-btn--primary">Back to home</Link>
      </main>
      <SiteFooter />
    </div>
  );
}