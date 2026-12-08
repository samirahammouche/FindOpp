import { api } from './client';

// Public endpoints of the event service (no login needed).
// `options` can carry an AbortController signal.
export const getEvents = ({ search = '', categorie, page = 1 } = {}, options) => {
  const params = new URLSearchParams({ page: String(page) });
  if (search) params.set('search', search);
  if (categorie) params.set('categorie', String(categorie));
  return api(`/api/events/?${params}`, options);
};

export const getCategories = (options) => api('/api/events/categories/', options);

export const getEvent = (id, options) => api(`/api/events/${id}/`, options);

// Plain array (not paginated): the 6 events with the nearest deadline.
export const getSuggestions = (options) => api('/api/events/suggestions/', options);

// Admin: pending events (paginated: use .results)
export const getPendingEvents = (page = 1) =>
  api(`/api/events/moderation/?statut=EN_ATTENTE&page=${page}`);

// Admin: decisions go through admin-service -> RabbitMQ -> event-service (async, returns 202)
export const approveEvent = (id) =>
  api(`/api/admin/moderation/events/${id}/approve/`, { method: "POST" });
export const rejectEvent = (id) =>
  api(`/api/admin/moderation/events/${id}/reject/`, { method: "POST" });

// Organizer (event-service)
export const getMyEvents = (page = 1) => api(`/api/events/mine/?page=${page}`);
export const createEvent = (data) => api("/api/events/mine/", { method: "POST", body: data });
export const submitEvent = (id) => api(`/api/events/mine/${id}/submit/`, { method: "POST" });