import { useState } from "react";
import { APIError, AuthServiceError, changePassword, getSettings, updateSettings } from "../api";
import ErrorState from "../components/ui/ErrorState";
import Field from "../components/ui/Field";
import Spinner from "../components/ui/Spinner";
import { useToast } from "../context/ToastContext";
import { useAsync } from "../hooks/useAsync";
import { stagger } from "../utils/icons";
import { apiErrorsToFields } from "../utils/publicationForm";

/** Space settings (contact details + password), on their own page. */
export default function Settings() {
  const toast = useToast();
  const { data: settings, error, reload } = useAsync(() => getSettings(), []);

  const [contact, setContact] = useState(null);
  const [contactErrors, setContactErrors] = useState({});
  const [password, setPassword] = useState({ old_password: "", new_password: "", confirm_password: "" });
  const [passwordErrors, setPasswordErrors] = useState({});

  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!settings) return <Spinner />;
  const contactValues = contact || { contact_email: settings.contact_email, phone: settings.phone || "" };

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
    } catch (e) {
      if (!(e instanceof AuthServiceError)) throw e;
      setPasswordErrors(apiErrorsToFields(e.errors, ["old_password", "new_password"]));
    }
  }

  return (
    <>
      <header className="page-head animate" style={stagger(0)}>
        <h2 className="display">Space <em>settings</em></h2>
        <p className="muted">Your contact details and your password.</p>
      </header>

      <div className="settings-grid">
        <section className="card setting animate" style={stagger(1)}>
          <header><h3 className="h4">Contact details</h3></header>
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
        </section>

        <section className="card setting animate" style={stagger(2)}>
          <header><h3 className="h4">Change password</h3></header>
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
        </section>
      </div>
    </>
  );
}
