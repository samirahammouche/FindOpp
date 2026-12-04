import { useEffect, useState } from "react";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { APIError, APIUnavailable, createPublication, submitPublication, updatePublication } from "../../api";
import { BASE_PATH } from "../../config";
import { useOrganizer } from "../../context/OrganizerContext";
import { useToast } from "../../context/ToastContext";
import { CATEGORIES, CURRENCIES, FUNDING, LEVELS, REGIONS } from "../../utils/constants";
import { media } from "../../utils/format";
import { stagger } from "../../utils/icons";
import { EMPTY_PUBLICATION, apiErrorsToFields, fromApi, toApi, validate } from "../../utils/publicationForm";
import Doodle, { CategoryDoodle } from "../ui/Doodle";
import Field from "../ui/Field";
import { StatusBadge } from "../ui/Badges";
import CoverUpload from "./CoverUpload";
import DescriptionEditor from "./DescriptionEditor";
import PublicationPreview from "./PublicationPreview";
import TagsInput from "./TagsInput";

const FIELDS = Object.keys(EMPTY_PUBLICATION).concat("cover_image");

/** "Create a publication" / "Edit a publication": the form, the live preview and the buttons. */
export default function PublicationEditor({ publication }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [params] = useSearchParams();
  const toast = useToast();
  const { organization } = useOrganizer();

  const [values, setValues] = useState(() => {
    if (publication) return fromApi(publication);
    const category = params.get("category");
    return { ...EMPTY_PUBLICATION, category: CATEGORIES.some((c) => c.value === category) ? category : "hackathon" };
  });
  const [errors, setErrors] = useState(location.state?.errors || {});
  const [cover, setCover] = useState(null);
  const [coverPreview, setCoverPreview] = useState("");
  const [saving, setSaving] = useState(false);
  const [flash, setFlash] = useState(false);

  const set = (name, value) => setValues((v) => ({ ...v, [name]: value }));
  const text = (name) => ({ id: `pub-${name}`, value: values[name], onChange: (e) => set(name, e.target.value) });
  const toggle = (name, value) =>
    set(name, values[name].includes(value) ? values[name].filter((v) => v !== value) : [...values[name], value]);

  // the preview flashes softly each time something changes
  useEffect(() => {
    setFlash(true);
    const timer = setTimeout(() => setFlash(false), 300);
    return () => clearTimeout(timer);
  }, [values]);

  // thumbnail of the image just chosen
  useEffect(() => {
    if (!cover) {
      setCoverPreview("");
      return undefined;
    }
    const url = URL.createObjectURL(cover);
    setCoverPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [cover]);

  const coverUrl = coverPreview || media(publication?.cover_image_url);
  const status = publication?.status;
  const canSubmit = !publication || status === "draft" || status === "rejected";

  async function run(action) {
    const problems = validate(values);
    if (Object.keys(problems).length) {
      setErrors(problems);
      toast.error("Please fix the highlighted fields.");
      return;
    }
    setSaving(true);
    setErrors({});
    try {
      let saved = publication
        ? await updatePublication(publication.id, toApi(values), cover)
        : await createPublication(toApi(values), cover);

      if (action === "submit" && (saved.status === "draft" || saved.status === "rejected")) {
        try {
          saved = await submitPublication(saved.id);
          toast.success(`“${saved.title}” was submitted for review.`);
        } catch (error) {
          if (!(error instanceof APIError) || error.status !== 400) throw error;
          toast.warning("Saved as a draft. Complete the highlighted fields to submit it.");
          const fieldErrors = apiErrorsToFields(error.errors, FIELDS);
          if (publication) {
            setErrors(fieldErrors);
            setSaving(false);
          } else {
            // saved as a draft: continue on its edit page
            navigate(`${BASE_PATH}/publications/${saved.id}/edit`, { replace: true, state: { errors: fieldErrors } });
          }
          return;
        }
      } else {
        toast.success(`“${saved.title}” was saved.`);
      }
      navigate(`${BASE_PATH}/publications`);
    } catch (error) {
      setSaving(false);
      if (error instanceof APIError && error.status === 400) {
        setErrors(apiErrorsToFields(error.errors, FIELDS));
        toast.error("Please fix the highlighted fields.");
      } else if (error instanceof APIUnavailable) {
        toast.error(error.message);
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  }

  const err = (name) => errors[name];

  return (
    <form className="publication-form" noValidate onSubmit={(e) => e.preventDefault()}>
      <header className="page-head page-head--row animate" style={stagger(0)}>
        <div>
          <h2 className="display">{publication ? <>Edit a <em>publication</em></> : <>Create a <em>publication</em></>}</h2>
          <p className="muted">All the details in one place before you submit for review.</p>
        </div>
        <StatusBadge status={status || "draft"} label={publication?.status_label || "Draft"} />
      </header>

      {status === "rejected" && publication.rejection_reason && (
        <div className="notice notice--error"><strong>Rejected:</strong> {publication.rejection_reason}</div>
      )}
      {errors.__all__ && <div className="notice notice--error">{errors.__all__}</div>}

      <fieldset className="type-cards">
        <legend className="sr-only">Type of opportunity</legend>
        {CATEGORIES.map((c, index) => (
          <label key={c.value} className={`type-card type-card--${c.value} animate`} style={stagger(index + 1)}>
            <input type="radio" name="category" value={c.value} checked={values.category === c.value} onChange={() => set("category", c.value)} />
            <CategoryDoodle category={c.value} size={52} />
            <strong>{c.label}</strong>
            <small className="muted">Select this type</small>
          </label>
        ))}
      </fieldset>

      <div className="form-grid">
        <div className="card form-card">
          <h3 className="h3 form-card__title">Opportunity details</h3>
          <Field label="Publication title" htmlFor="pub-title" error={err("title")}>
            <input type="text" maxLength={200} {...text("title")} />
          </Field>
          <Field label="Short description" htmlFor="pub-short_description" error={err("short_description")}>
            <textarea rows={2} maxLength={300} {...text("short_description")} />
          </Field>
          <Field label="Full description" htmlFor="pub-full_description" error={err("full_description")}>
            <DescriptionEditor id="pub-full_description" value={values.full_description} onChange={(v) => set("full_description", v)} />
          </Field>

          <div className={`field ${err("cover_image") ? "has-error" : ""}`}>
            <label>Cover image</label>
            <CoverUpload id="pub-cover_image" previewUrl={coverUrl} file={cover} hasSaved={Boolean(publication?.cover_image_url)}
              error={err("cover_image")} onPick={setCover} />
          </div>

          <div className="field-row field-row--location">
            <Field label="Location" htmlFor="pub-location" error={err("location")}>
              <input type="text" placeholder="Alger · Campus" {...text("location")} />
            </Field>
            <label className="switch">
              <input type="checkbox" checked={values.is_remote} onChange={(e) => set("is_remote", e.target.checked)} />
              <span className="switch__track" /> Remote
            </label>
          </div>
          <small className="muted hint">Hybrid format: give the place and turn on “Remote”.</small>
          <Field label="External application link" htmlFor="pub-application_link" error={err("application_link")}>
            <input type="url" placeholder="https://" {...text("application_link")} />
          </Field>

          <h3 className="h3 form-card__title form-card__title--sep">Eligibility</h3>
          <div className="pills">
            {LEVELS.map((l) => (
              <label className="pill" key={l.value}>
                <input type="checkbox" checked={values.study_levels.includes(l.value)} onChange={() => toggle("study_levels", l.value)} />
                <span>{l.label}</span>
              </label>
            ))}
          </div>
          {err("study_levels") && <small className="field__error">{err("study_levels")}</small>}

          <Field label="Fields of study" htmlFor="pub-tags" error={err("fields_of_study")}>
            <TagsInput id="pub-tags" tags={values.fields_of_study} onChange={(tags) => set("fields_of_study", tags)} />
          </Field>
          <Field label="Eligible country or region" htmlFor="pub-eligible_region" error={err("eligible_region")}>
            <select {...text("eligible_region")}>
              {REGIONS.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </Field>
          <label className="check">
            <input type="checkbox" checked={values.open_to_all_nationalities} onChange={(e) => set("open_to_all_nationalities", e.target.checked)} />
            Open to all nationalities
          </label>

          <h3 className="h3 form-card__title form-card__title--sep">Funding and dates</h3>
          <div className="pills pills--4">
            {FUNDING.map((f) => (
              <label className="pill pill--soft" key={f.value}>
                <input type="radio" name="funding_type" value={f.value} checked={values.funding_type === f.value} onChange={() => set("funding_type", f.value)} />
                <span>{f.label}</span>
              </label>
            ))}
          </div>
          {err("funding_type") && <small className="field__error">{err("funding_type")}</small>}
          <div className="field-row field-row--amount">
            <Field label="Amount" htmlFor="pub-amount" error={err("amount")}>
              <input type="number" min="0" step="any" placeholder="150000" {...text("amount")} />
            </Field>
            <Field label="Currency" htmlFor="pub-currency" error={err("currency")}>
              <select {...text("currency")}>{CURRENCIES.map((c) => <option key={c} value={c}>{c}</option>)}</select>
            </Field>
          </div>
          <div className="field-row">
            <Field label="Start date" htmlFor="pub-start_date" error={err("start_date")}><input type="date" {...text("start_date")} /></Field>
            <Field label="End date" htmlFor="pub-end_date" error={err("end_date")}><input type="date" {...text("end_date")} /></Field>
          </div>
          <Field label="Application deadline" htmlFor="pub-application_deadline" error={err("application_deadline")}>
            <input type="date" {...text("application_deadline")} />
          </Field>
        </div>

        <PublicationPreview values={values} coverUrl={coverUrl} organization={organization} flash={flash} />
      </div>

      <div className="form-actions">
        <p className="muted small">The draft stays private until it is reviewed.</p>
        <button type="button" className="btn btn--white" disabled={saving} onClick={() => run("draft")}>Save draft</button>
        {canSubmit ? (
          <button type="button" className="btn btn--primary" disabled={saving} onClick={() => run("submit")}>Submit</button>
        ) : (
          <button type="button" className="btn btn--primary" disabled={saving} title="Your changes will be reviewed again" onClick={() => run("draft")}>
            Save and send for review
          </button>
        )}
      </div>

      <div className="notice notice--lavender">
        <Doodle name="cap" color="lavender" size={36} />
        <div>
          <strong>One final check before your opportunity goes live.</strong>
          <p className="muted small">Our team checks every publication for clarity, authenticity and accurate dates.</p>
        </div>
      </div>
    </form>
  );
}
