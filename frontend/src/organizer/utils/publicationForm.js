// "Create a publication" form: initial values, check before sending, conversion to/from the API.

export const EMPTY_PUBLICATION = {
  category: "hackathon",
  title: "",
  image_url: "",
  short_description: "",
  full_description: "",
  location: "",
  is_remote: false,
  application_link: "",
  study_levels: [],
  fields_of_study: [],
  eligible_region: "",
  open_to_all_nationalities: false,
  funding_type: "",
  amount: "",
  currency: "DZD",
  start_date: "",
  end_date: "",
  application_deadline: "",
};

/** Publication from the API -> values of the form (edit page). */
export function fromApi(publication) {
  const values = {};
  Object.keys(EMPTY_PUBLICATION).forEach((key) => {
    const value = publication[key];
    values[key] = value === null || value === undefined ? EMPTY_PUBLICATION[key] : value;
  });
  if (publication.amount) values.amount = String(publication.amount).replace(/\.00$/, "");   // "150000.00" -> "150000"
  return values;
}

/** Values of the form -> JSON for the API (the cover image is sent separately). */
export function toApi(values) {
  return {
    ...values,
    title: values.title.trim(),
    start_date: values.start_date || null,
    end_date: values.end_date || null,
    application_deadline: values.application_deadline || null,
    amount: values.amount === "" ? null : String(values.amount),
  };
}

/** Quick checks before sending (the API checks everything again). Returns {field: message}. */
export function validate(values) {
  const errors = {};
  if (!values.title.trim()) errors.title = "This field is required.";
  else if (values.title.length > 200) errors.title = "Ensure this field has no more than 200 characters.";
    if (!values.full_description.trim()) errors.full_description = "This field is required.";
  if (!values.application_deadline) errors.application_deadline = "This field is required.";
  if (values.short_description.length > 300) errors.short_description = "Ensure this field has no more than 300 characters.";
  if (values.application_link && !/^https?:\/\/\S+\.\S+/.test(values.application_link)) {
    errors.application_link = "Enter a valid URL.";
  }
  if (values.amount !== "" && Number(values.amount) < 0) errors.amount = "Ensure this value is greater than or equal to 0.";
  const { start_date: start, end_date: end, application_deadline: deadline } = values;
  if (start && end && end < start) errors.end_date = "The end date must be after the start date.";
  if (deadline && start && deadline > start) errors.application_deadline = "The deadline must be before the start date.";
  return errors;
}

/** Errors of the API ({field: [messages]}) -> {field: message}; unknown fields go to "__all__". */
export function apiErrorsToFields(errors, knownFields) {
  const result = {};
  Object.entries(errors).forEach(([field, messages]) => {
    const key = knownFields.includes(field) ? field : "__all__";
    const text = messages.join(" ");
    result[key] = result[key] ? `${result[key]} ${text}` : text;
  });
  return result;
}
