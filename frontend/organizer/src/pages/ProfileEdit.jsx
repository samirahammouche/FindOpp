import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { APIError, getProfile, updateProfile } from "../api";
import ErrorState from "../components/ui/ErrorState";
import Field from "../components/ui/Field";
import Spinner from "../components/ui/Spinner";
import { BASE_PATH } from "../config";
import { useOrganizer } from "../context/OrganizerContext";
import { useToast } from "../context/ToastContext";
import { useAsync } from "../hooks/useAsync";
import { ORG_TYPES } from "../utils/constants";
import { stagger } from "../utils/icons";
import { apiErrorsToFields } from "../utils/publicationForm";

const TEXT_FIELDS = ["name", "org_type", "city", "description", "website", "linkedin", "instagram"];
const isUrl = (value) => !value || /^https?:\/\/\S+\.\S+/.test(value);

export default function ProfileEdit() {
  const { data, error, reload } = useAsync(getProfile, []);
  if (error) return <ErrorState error={error} onRetry={reload} />;
  if (!data) return <Spinner />;
  return <ProfileForm profile={data} />;
}

function ProfileForm({ profile }) {
  const navigate = useNavigate();
  const toast = useToast();
  const { setOrganization } = useOrganizer();
  const [values, setValues] = useState(() => Object.fromEntries(TEXT_FIELDS.map((f) => [f, profile[f] || ""])));
  const [logo, setLogo] = useState(null);
  const [cover, setCover] = useState(null);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const input = (name) => ({ id: name, value: values[name], onChange: (e) => setValues({ ...values, [name]: e.target.value }) });

  async function submit(event) {
    event.preventDefault();
    const problems = {};
    if (!values.name.trim()) problems.name = "This field is required.";
    if (!values.city.trim()) problems.city = "This field is required.";
    ["website", "linkedin", "instagram"].forEach((f) => !isUrl(values[f]) && (problems[f] = "Enter a valid URL."));
    setErrors(problems);
    if (Object.keys(problems).length) return;

    setSaving(true);
    try {
      const saved = await updateProfile(values, { logo, coverImage: cover });
      setOrganization(saved);
      toast.success("Profile updated.");
      navigate(`${BASE_PATH}/profile`);
    } catch (e) {
      setSaving(false);
      if (!(e instanceof APIError) || e.status !== 400) {
        toast.error("The profile could not be saved. Please try again.");
        return;
      }
      setErrors(apiErrorsToFields(e.errors, [...TEXT_FIELDS, "logo", "cover_image"]));
    }
  }

  return (
    <>
      <header className="page-head animate" style={stagger(0)}>
        <h2 className="display">Edit your <em>profile</em></h2>
        <p className="muted">These details come from your account creation. Keep them up to date.</p>
      </header>

      <form onSubmit={submit} className="card form-card form-card--narrow animate" style={stagger(1)} noValidate>
        {errors.__all__ && <div className="notice notice--error">{errors.__all__}</div>}
        <div className="field-row">
          <Field label="Organization name" htmlFor="name" error={errors.name}><input type="text" maxLength={150} {...input("name")} /></Field>
          <Field label="Type" htmlFor="org_type" error={errors.org_type}>
            <select {...input("org_type")}>{ORG_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select>
          </Field>
        </div>
        <Field label="City" htmlFor="city" error={errors.city}><input type="text" maxLength={100} {...input("city")} /></Field>
        <Field label="Description" htmlFor="description" error={errors.description}><textarea rows={4} {...input("description")} /></Field>
        <Field label="Website" htmlFor="website" error={errors.website}><input type="url" {...input("website")} /></Field>
        <div className="field-row">
          <Field label="LinkedIn" htmlFor="linkedin" error={errors.linkedin}><input type="url" {...input("linkedin")} /></Field>
          <Field label="Instagram" htmlFor="instagram" error={errors.instagram}><input type="url" {...input("instagram")} /></Field>
        </div>
        <div className="field-row">
          <Field label="Logo" htmlFor="logo" error={errors.logo}>
            <input id="logo" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setLogo(e.target.files[0] || null)} />
          </Field>
          <Field label="Cover image" htmlFor="cover_image" error={errors.cover_image}>
            <input id="cover_image" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setCover(e.target.files[0] || null)} />
          </Field>
        </div>
        <div className="form-actions form-actions--inline">
          <Link to={`${BASE_PATH}/profile`} className="btn btn--white">Cancel</Link>
          <button type="submit" className="btn btn--primary" disabled={saving}>Save profile</button>
        </div>
      </form>
    </>
  );
}
