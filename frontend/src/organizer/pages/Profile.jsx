import { useEffect } from "react";
import { Link } from "react-router-dom";
import { getProfile } from "../api";
import Doodle from "../components/ui/Doodle";
import ErrorState from "../components/ui/ErrorState";
import Spinner from "../components/ui/Spinner";
import { BASE_PATH } from "../config";
import { useOrganizer } from "../context/OrganizerContext";
import { useAsync } from "../hooks/useAsync";
import { media } from "../utils/format";
import { stagger } from "../utils/icons";

const VERIFICATION = {
  verified: <span className="status status--approved">✓ Verified</span>,
  rejected: <span className="status status--rejected">Verification refused</span>,
};

/** Organization profile (public identity). The settings have their own page (Settings.jsx). */
export default function Profile() {
  const { setOrganization } = useOrganizer();
  const { data, error, reload } = useAsync(() => getProfile(), []);

  // keep the name and logo of the sidebar up to date
  useEffect(() => {
    if (data) setOrganization(data);
  }, [data, setOrganization]);

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  const profile = data;

  return (
    <>
      <header className="page-head page-head--row animate" style={stagger(0)}>
        <div>
          <h2 className="display">Organization <em>profile</em></h2>
          <p className="muted">Your organization’s public identity on FindOpp.</p>
        </div>
        <Link to={`${BASE_PATH}/profile/edit`} className="btn btn--primary">Edit profile</Link>
      </header>

      <article className="card profile animate" style={stagger(1)}>
        <div className="profile__cover" style={profile.cover_image_url ? { backgroundImage: `url('${media(profile.cover_image_url)}')` } : undefined} />
        <div className="profile__body">
          <div className="profile__identity">
            <div className="profile__logo">
              {profile.logo_url ? <img src={media(profile.logo_url)} alt={`Logo of ${profile.name}`} /> : <Doodle name="puzzle" color="pink" size={64} />}
            </div>
            <div className="profile__head">
              <div>
                <h3 className="h2">{profile.name}</h3>
                <p className="muted small">{profile.org_type_label} · {profile.city}</p>
              </div>
              {VERIFICATION[profile.verification_status] || <span className="status status--pending">Verification pending</span>}
            </div>
          </div>
          <p className="profile__text" style={{ whiteSpace: "pre-line" }}>
            {profile.description || "Add a description so students know who you are."}
          </p>
          <ul className="profile__links">
            {profile.website && <li><a href={profile.website} target="_blank" rel="noopener noreferrer">{profile.website.replace(/^https?:\/\//, "")} ↗</a></li>}
            <li><a href={`mailto:${profile.contact_email}`}>{profile.contact_email}</a></li>
            {profile.linkedin && <li><a href={profile.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></li>}
            {profile.instagram && <li><a href={profile.instagram} target="_blank" rel="noopener noreferrer">Instagram ↗</a></li>}
          </ul>
        </div>
      </article>
    </>
  );
}
