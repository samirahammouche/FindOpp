import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { APIError, AuthServiceError, changePassword, getProfile, getSettings, updateSettings } from "../api";
import Doodle from "../components/ui/Doodle";
import ErrorState from "../components/ui/ErrorState";
import Field from "../components/ui/Field";
import Spinner from "../components/ui/Spinner";
import { BASE_PATH } from "../config";
import { useOrganizer } from "../context/OrganizerContext";
import { useToast } from "../context/ToastContext";
import { useAsync } from "../hooks/useAsync";
import { media } from "../utils/format";
import { stagger } from "../utils/icons";
import { apiErrorsToFields } from "../utils/publicationForm";

const VERIFICATION = {
  verified: <span className="status status--approved">✓ Verified</span>,
  rejected: <span className="status status--rejected">Verification refused</span>,
};

/** Organization profile (public identity) + space settings, on one page like the design. */
export default function Profile() {
  const { hash } = useLocation();
  const toast = useToast();
  const { setOrganization } = useOrganizer();
  const { data, error, reload } = useAsync(async () => {
    const [profile, settings] = await Promise.all([getProfile(), getSettings()]);
    return { profile, settings };
  }, []);

  // keep the name and logo of the sidebar up to date
  useEffect(() => {
    if (data) setOrganization(data.profile);
  }, [data, setOrganization]);

  // "Settings" link of the sidebar: scroll to the section
  useEffect(() => {
    if (data && hash === "#settings") document.getElementById("settings")?.scrollIntoView({ behavior: "smooth" });
  }, [data, hash]);

  const [open, setOpen] = useState("");
  const [contact, setContact] = useState(null);
  const [contactErrors, setContactErrors] = useState({});
  const [password, setPassword] = useState({ old_password: "", new_password: "", confirm_password: "" });
  const [passwordErrors, setPasswordErrors] = useState({});

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  const { profile, settings } = data;
  const contactValues = contact || { contact_email: settings.contact_email, phone: settings.phone || "" };

  async function toggleNotifications() {
    await updateSettings({ notify_status_changes: !settings.notify_status_changes });
    toast.success("Notification preference saved.");
    reload();
  }

  async function saveContact(event) {
    event.preventDefault();
    const problems = {};
    if (!/^\S+@\S+\.\S+$/.test(contactValues.contact_email)) problems.contact_email = "Enter a valid email address.";
    setContactErrors(problems);
    if (Object.keys(problems).length) return;
    try {
      await updateSettings(contactValues);
      toast.success("Contact details saved.");
      setContact(null);
      setOpen("");
      reload();
    } catch (e) {
      if (!(e instanceof APIError) || e.status !== 400) throw e;
      setContactErrors(apiErrorsToFields(e.errors, ["contact_email", "phone"]));
    }
  }

  async function savePassword(event) {
    event.preventDefault();
    const problems = {};
    if (!password.old_password) problems.old_password = "This field is required.";
    if (password.new_password.length < 8) problems.new_password = "Ensure this field has at least 8 characters.";
    if (password.new_password !== password.confirm_password) problems.confirm_password = "The two passwords are different.";
    setPasswordErrors(problems);
    if (Object.keys(problems).length) return;
    try {
      await changePassword(password.old_password, password.new_password);   // the password belongs to the Auth service
      toast.success("Password changed.");
      setPassword({ old_password: "", new_password: "", confirm_password: "" });
      setOpen("");
    } catch (e) {
      if (!(e instanceof AuthServiceError)) throw e;
      setPasswordErrors(apiErrorsToFields(e.errors, ["old_password", "new_password"]));
    }
  }

  const panel = (name) => ({
    open: open === name,
    onToggle: (e) => setOpen((current) => (e.target.open ? name : current === name ? "" : current)),
  });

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

      <section className="section">
        <header className="page-head" id="settings">
          <h2 className="display">Space <em>settings</em></h2>
        </header>

        <div className="settings-grid">
          <section className="card setting animate" style={stagger(2)}>
            <header><Doodle name="bell" color="blue" size={40} /><h3 className="h4">Publication notifications</h3></header>
            <p className="muted small">Receive an email when a publication’s status changes.</p>
            <div>
              {settings.notify_status_changes
                ? <button type="button" className="chip chip--on" onClick={toggleNotifications}>✓ Enabled</button>
                : <button type="button" className="chip chip--off" onClick={toggleNotifications}>Disabled</button>}
            </div>
          </section>

          <section className="card setting animate" style={stagger(3)}>
            <header><Doodle name="book" color="blue" size={40} /><h3 className="h4">Contact details and password</h3></header>
            <p className="muted small">{settings.contact_email}{settings.phone ? ` · ${settings.phone}` : ""}</p>

            <details className="setting__panel" {...panel("contact")}>
              <summary className="chip">Edit contact details</summary>
              <form onSubmit={saveContact} noValidate>
                <Field label="Contact email" htmlFor="contact_email" error={contactErrors.contact_email}>
                  <input id="contact_email" type="email" value={contactValues.contact_email}
                    onChange={(e) => setContact({ ...contactValues, contact_email: e.target.value })} />
                </Field>
                <Field label="Phone" htmlFor="phone" error={contactErrors.phone}>
                  <input id="phone" type="text" maxLength={30} value={contactValues.phone}
                    onChange={(e) => setContact({ ...contactValues, phone: e.target.value })} />
                </Field>
                <button type="submit" className="btn btn--primary btn--sm">Save</button>
              </form>
            </details>

            <details className="setting__panel" {...panel("password")}>
              <summary className="chip">Change password</summary>
              <form onSubmit={savePassword} noValidate>
                {passwordErrors.__all__ && <div className="notice notice--error">{passwordErrors.__all__}</div>}
                {[["old_password", "Current password"], ["new_password", "New password"], ["confirm_password", "Confirm the new password"]].map(([name, label]) => (
                  <Field key={name} label={label} htmlFor={name} error={passwordErrors[name]}>
                    <input id={name} type="password" autoComplete={name === "old_password" ? "current-password" : "new-password"}
                      value={password[name]} onChange={(e) => setPassword({ ...password, [name]: e.target.value })} />
                  </Field>
                ))}
                <button type="submit" className="btn btn--primary btn--sm">Change password</button>
              </form>
            </details>
          </section>
        </div>
      </section>
    </>
  );
}
