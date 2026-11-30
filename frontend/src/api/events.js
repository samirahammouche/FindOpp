import { api } from './client';

// Public endpoints of the event service (no login needed).
// `options` can carry an AbortController signal.
export const getEvent = (id, options) => api(`/api/events/${id}/`, options);

// Plain array (not paginated): the 6 events with the nearest deadline.
export const getSuggestions = (options) => api('/api/events/suggestions/', options);