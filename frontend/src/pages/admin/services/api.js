import {
  initialOrganizers,
  initialPublications,
  initialSettings,
} from '../data/mock.js'

const database = {
  organizers: structuredClone(initialOrganizers),
  publications: structuredClone(initialPublications),
  settings: structuredClone(initialSettings),
}

const respond = (value) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(value)), 80))

export function getAdminSnapshot() {
  return structuredClone(database)
}

export async function approveOrganizer(id) {
  const organizer = database.organizers.find((item) => item.id === id)
  if (organizer) organizer.decision = 'approved'
  return respond(organizer)
}

export async function rejectOrganizer(id, reason) {
  const organizer = database.organizers.find((item) => item.id === id)
  if (organizer) {
    organizer.decision = 'rejected'
    organizer.reason = reason
  }
  return respond(organizer)
}

export async function approvePublication(id) {
  const publication = database.publications.find((item) => item.id === id)
  if (publication) {
    publication.reviewStatus = 'approved'
    publication.status = 'Approved'
    publication.showInAll = true
  }
  return respond(publication)
}

export async function rejectPublication(id, reason) {
  const publication = database.publications.find((item) => item.id === id)
  if (publication) {
    publication.reviewStatus = 'rejected'
    publication.status = 'Rejected'
    publication.reason = reason
  }
  return respond(publication)
}

export async function saveSettings(settings) {
  database.settings = structuredClone(settings)
  return respond(database.settings)
}

export function getCurrentUser() {
  // Mock. Plus tard: fetch('/api/me') men backend
  return { name: 'Sara', role: 'Administrator' }
}
