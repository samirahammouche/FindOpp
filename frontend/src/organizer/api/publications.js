// Adapter: the organizer screens keep their "publication" shape,
// but the data now lives in event-service (/api/events/mine/...).
import { APIError, request } from "./client";

const EVENTS = "/api/events";
const PAGE_SIZE = 10;

const STATUS = {
  BROUILLON: ["draft", "Draft"],
  EN_ATTENTE: ["pending", "Pending"],
  APPROUVEE: ["approved", "Approved"],
  REJETEE: ["rejected", "Rejected"],
};

// event-service field -> form field (to show API errors under the right input)
const FIELD_MAP = {
  titre: "title", description: "full_description", image: "image_url",
  dateLimite: "application_deadline", categorie: "category", lieu: "location",
  montant: "amount", devise: "currency", dateDebut: "start_date",
  dateFin: "end_date", lienCandidature: "application_link",
};

async function call(method, path, json) {
  try {
    return await request(method, `${EVENTS}${path}`, json === undefined ? {} : { json });
  } catch (error) {
    if (error instanceof APIError) {
      const data = error.data;
      if (error.status === 409) {
        throw new APIError(400, { detail: data?.detail || "This action is not allowed in the current status." });
      }
      if (data && typeof data === "object" && !Array.isArray(data)) {
        throw new APIError(error.status, Object.fromEntries(
          Object.entries(data).map(([key, value]) => [FIELD_MAP[key] || key, value])));
      }
    }
    throw error;
  }
}

const slug = (name) => String(name || "").trim().toLowerCase();

let categoriesCache = null;
async function categories() {
  if (!categoriesCache) {
    const data = await request("GET", `${EVENTS}/categories/`);
    categoriesCache = Array.isArray(data) ? data : data?.results || [];
  }
  return categoriesCache;
}

function toPublication(e, cats) {
  const nested = e.categorie && typeof e.categorie === "object";
  const catId = nested ? e.categorie.id : e.categorie;
  const catName = (nested ? e.categorie.nom : null) || e.categorie_nom || cats.find((c) => c.id === catId)?.nom;
  const today = new Date().toISOString().slice(0, 10);
  let [status, label] = STATUS[e.statut] || ["draft", "Draft"];
  if (status === "approved" && e.dateLimite && e.dateLimite < today) [status, label] = ["expired", "Expired"];
  return {
    id: e.id,
    title: e.titre,
    status,
    status_label: label,
    category: slug(catName),
    category_label: catName || "",
    short_description: (e.description || "").slice(0, 300),
    full_description: e.description || "",
    image_url: e.image || "",
    cover_image_url: e.image || "",
    location: e.lieu || "",
    is_remote: false,
    application_link: e.lienCandidature || "",
    study_levels: [],
    fields_of_study: [],
    eligible_region: "",
    open_to_all_nationalities: false,
    funding_type: "",
    amount: e.montant ?? "",
    currency: e.devise || "DZD",
    start_date: e.dateDebut,
    end_date: e.dateFin,
    application_deadline: e.dateLimite,
    deadline: e.dateLimite,
    created_at: e.dateCreation,
    rejection_reason: "",
    views: 0,
    views_count: 0,
  };
}

async function toWrite(data) {
  const cats = await categories();
  const cat = cats.find((c) => slug(c.nom) === data.category);
  if (!cat) throw new APIError(400, { detail: `The category “${data.category}” does not exist yet.` });
  const empty = (v) => v === null || v === undefined || v === "";
  return {
    titre: data.title,
    description: data.full_description,
    image: data.image_url || "",
    dateLimite: data.application_deadline,
    categorie: cat.id,
    lieu: data.location || "",
    montant: empty(data.amount) ? null : data.amount,
    devise: data.currency || "",
    dateDebut: data.start_date || null,
    dateFin: data.end_date || null,
    lienCandidature: data.application_link || "",
  };
}

const reload = async (id, cats) => toPublication(await call("GET", `/mine/${id}/`), cats);

/** All my events, converted. (Few events per organizer: filtering is done here.) */
export async function loadMyPublications() {
  const cats = await categories();
  let items = [];
  let page = 1;
  for (;;) {
    const data = await call("GET", `/mine/?page=${page}`);
    items = items.concat(Array.isArray(data) ? data : data.results || []);
    if (Array.isArray(data) || !data.next) break;
    page += 1;
  }
  return items.map((e) => toPublication(e, cats));
}

/** Paginated list: {count, next, previous, results}. */
export async function listPublications(params = {}) {
  const { status, search, category, ordering, page } = params;
  let items = await loadMyPublications();
  if (status) items = items.filter((p) => p.status === status);
  if (category) items = items.filter((p) => p.category === category);
  if (search) items = items.filter((p) => p.title.toLowerCase().includes(String(search).toLowerCase()));

  const byDate = (a, b) => String(b.created_at).localeCompare(String(a.created_at)) || b.id - a.id;
  if (ordering === "oldest") items.sort((a, b) => -byDate(a, b));
  else if (ordering === "deadline") items.sort((a, b) => String(a.deadline).localeCompare(String(b.deadline)));
  else items.sort(byDate);

  const current = Number(page) || 1;
  const count = items.length;
  return {
    count,
    next: current * PAGE_SIZE < count ? current + 1 : null,
    previous: current > 1 ? current - 1 : null,
    results: items.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE),
  };
}

export async function getCounts() {
  const items = await loadMyPublications();
  const counts = { all: items.length, total: items.length, draft: 0, pending: 0, approved: 0, rejected: 0, expired: 0 };
  items.forEach((p) => { counts[p.status] += 1; });
  return counts;
}

export async function getPublication(id) {
  return reload(id, await categories());
}

export async function createPublication(data /* , cover ignored */) {
  const cats = await categories();
  const created = await call("POST", "/mine/", await toWrite(data));
  return reload(created.id, cats);
}

export async function updatePublication(id, data /* , cover ignored */) {
  const cats = await categories();
  await call("PATCH", `/mine/${id}/`, await toWrite(data));
  return reload(id, cats);
}

export const deletePublication = (id) => call("DELETE", `/mine/${id}/`);

export async function submitPublication(id) {
  const cats = await categories();
  return toPublication(await call("POST", `/mine/${id}/submit/`), cats);
}

export async function duplicatePublication(id) {
  const cats = await categories();
  const src = await call("GET", `/mine/${id}/`);
  const copy = await call("POST", "/mine/", {
    titre: `Copy of ${src.titre}`.slice(0, 200),
    description: src.description,
    image: src.image || "",
    dateLimite: src.dateLimite,
    categorie: src.categorie && typeof src.categorie === "object" ? src.categorie.id : src.categorie,
    lieu: src.lieu || "",
    montant: src.montant ?? null,
    devise: src.devise || "",
    dateDebut: src.dateDebut || null,
    dateFin: src.dateFin || null,
    lienCandidature: src.lienCandidature || "",
  });
  return reload(copy.id, cats);
}