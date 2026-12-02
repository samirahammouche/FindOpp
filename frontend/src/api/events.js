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