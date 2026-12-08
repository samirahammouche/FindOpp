import { useEffect, useMemo, useState } from 'react'
import { initialActivity, initialCategories, initialReports, NAV_ITEMS } from '../data/mock.js'
import * as api from '../services/api.js'
import Button from '../components/ui/Button.jsx'
import { IconBlob } from '../components/ui/Icon.jsx'
import { useAuth } from '../../../context/AuthContext'
import Modal from '../components/ui/Modal.jsx'
import { SearchField, TextArea } from '../components/ui/Input.jsx'
import Overview from '../components/admin/Overview.jsx'
import OrganizersToVerify from '../components/admin/OrganizersToVerify.jsx'
import PublicationsToReview from '../components/admin/PublicationsToReview.jsx'
import AllPublications from '../components/admin/AllPublications.jsx'
import OrganizerAccounts from '../components/admin/OrganizerAccounts.jsx'
import Reports from '../components/admin/Reports.jsx'
import Categories from '../components/admin/Categories.jsx'
import ModerationSettings from '../components/admin/ModerationSettings.jsx'
import './AdminLayout.css'
import '../styles/admin-base.css'
import logo from '../../../assets/logo.svg'

function useFitScale(designWidth = 1440) {
  useEffect(() => {
    const apply = () => {
      const scale = Math.min(1, window.innerWidth / designWidth)
      document.documentElement.style.zoom = scale
    }
    apply()
    window.addEventListener('resize', apply)
    return () => {
      window.removeEventListener('resize', apply)
      document.documentElement.style.zoom = ''
    }
  }, [designWidth])
}

const baseCategoryCounts = { Hackathons: 32, Scholarships: 26, Events: 54, Clubs: 16 }
const baseBarHeights = { Hackathons: 89, Scholarships: 72, Events: 150, Clubs: 44 }
const chartKeyByCategory = {
  Hackathon: 'Hackathons',
  Scholarship: 'Scholarships',
  Event: 'Events',
  Club: 'Clubs',
}

function matchesSearch(item, query) {
  const term = query.trim().toLowerCase()
  if (!term) return true
  return [item.title, item.name, item.organizer, item.email, item.city]
    .filter(Boolean)
    .some((value) => value.toLowerCase().includes(term))
}

export default function AdminLayout() {
  useFitScale(1440)
  
  const { user: authUser, signOut } = useAuth()
  const user = {
    name: authUser?.email ? authUser.email.split('@')[0] : 'Admin',
    role: 'Administrator',
  }
  
  // --- REAL DATA FETCHING SETUP ---
  const [organizers, setOrganizers] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  
  // Keeping publications as mock data for now, since your urls.py only shows organizers
  const snapshot = useMemo(() => api.getAdminSnapshot(), [])
  const [publications, setPublications] = useState(snapshot.publications)
  const [settings, setSettings] = useState(snapshot.settings)
  
  const [activity, setActivity] = useState(initialActivity)
  const [globalSearch, setGlobalSearch] = useState('')
  const [activeSection, setActiveSection] = useState(NAV_ITEMS[0].id)
  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [detailItem, setDetailItem] = useState(null)

  // 1. FETCH REAL ORGANIZERS ON LOAD
  useEffect(() => {
    const fetchOrganizers = async () => {
      const token = localStorage.getItem('access_token') 
      
      try {
        // ⚠️ NOTE: This URL is an assumption. 
        // You need to ask your teammate for the exact URL to GET organizers from auth-service or organizer-service.
        const response = await fetch('http://localhost/api/auth/organizers/', {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        })
        
        if (response.ok) {
          const data = await response.json()
          
          // Map backend database fields to match what your UI component expects
          const formattedOrganizers = data.map(org => ({
            id: org.id,
            name: org.organization_name || org.name || 'Unknown Organizer',
            type: org.organization_type || org.type || 'Company',
            city: org.city || 'Unknown',
            email: org.email,
            submittedOn: new Date(org.created_at || Date.now()).toLocaleDateString(),
            documentUrl: org.document || org.document_url || '#',
            // Ensure it matches 'pending', 'approved', or 'rejected'
            decision: (org.status || 'pending').toLowerCase(), 
            icon: 'building', 
            blob: 'blue'      
          }))
          
          setOrganizers(formattedOrganizers)
        } else {
          console.error("Failed to fetch organizers. Status:", response.status)
          // Fallback to mock data if endpoint fails so you can still test the UI
          setOrganizers([
            { id: 1, name: "Mock Organizer", email: "mock@test.com", city: "Algiers", type: "Company", submittedOn: "Today", decision: "pending", icon: "building", blob: "blue", documentUrl: "#" }
          ])
        }
      } catch (error) {
        console.error("Network error fetching organizers:", error)
      } finally {
        setIsLoading(false)
      }
    }

    fetchOrganizers()
  }, [])

  useEffect(() => {
    const sectionIds = NAV_ITEMS.map((item) => item.id)
    const updateActiveSection = () => {
      let current = sectionIds[0]
      sectionIds.forEach((id) => {
        const element = document.getElementById(id)
        if (element && element.getBoundingClientRect().top <= 160) current = id
      })
      setActiveSection(current)
    }
    updateActiveSection()
    window.addEventListener('scroll', updateActiveSection, { passive: true })
    return () => window.removeEventListener('scroll', updateActiveSection)
  }, [])

  const goToSection = (id) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.history.replaceState({}, '', `/admin#${id}`)
  }

  const pendingOrganizers = organizers.filter((organizer) => organizer.decision === 'pending')
  const pendingPublications = publications.filter((publication) => publication.reviewStatus === 'pending')
  
  const approvedOrganizerCount = organizers.filter(
    (organizer) => organizer.decision === 'approved',
  ).length
  
  const approvedPublicationList = publications.filter(
    (publication) =>
      publication.reviewStatus === 'approved',
  )
  const approvedPublicationCount = approvedPublicationList.length

  const metrics = useMemo(() => {
    const categoryCounts = { ...baseCategoryCounts }
    const barHeights = { ...baseBarHeights }
    approvedPublicationList.forEach((publication) => {
      const key = chartKeyByCategory[publication.category]
      categoryCounts[key] += 1
      barHeights[key] = Math.round(baseBarHeights[key] + (categoryCounts[key] - baseCategoryCounts[key]) * 2.78)
    })

    return {
      livePublications: 128 + approvedPublicationCount,
      pendingPublications: pendingPublications.length,
      verifiedOrganizers: 24 + approvedOrganizerCount,
      pendingOrganizers: pendingOrganizers.length,
      categoryCounts,
      barHeights,
      weeklyValues: [14, 18, 21, 25, 28 + approvedPublicationCount],
      activity,
    }
  }, [approvedOrganizerCount, approvedPublicationCount, approvedPublicationList, pendingOrganizers.length, pendingPublications.length, activity])

  const categories = initialCategories.map((category) => ({
    ...category,
    count: metrics.categoryCounts[chartKeyByCategory[category.name]],
  }))

  const addActivity = (text, icon, blob) => {
    setActivity((current) => [
      { id: `act-${Date.now()}-${Math.random()}`, text, time: 'Just now', icon, blob },
      ...current,
    ])
  }

  // 2. REAL APPROVE FUNCTION (Using your exact urls.py path)
  const handleApproveOrganizer = async (organizer) => {
    const token = localStorage.getItem('access_token')
    
    try {
      // ⚠️ Notice the /validate/ at the end instead of /approve/
      const response = await fetch(`http://localhost/api/admin/moderation/organizers/${organizer.id}/validate/`, {
        method: 'POST',
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (response.ok) {
        setOrganizers((current) => current.map((item) => 
          item.id === organizer.id ? { ...item, decision: 'approved' } : item
        ))
        addActivity(`${organizer.name} was verified.`, 'medal', 'mint')
        alert(`Success! ${organizer.name} approved. Check RabbitMQ!`)
      } else {
        alert("Backend failed to approve. Check your admin-service logs.")
      }
    } catch (error) {
      console.error("Error approving:", error)
    }
  }

  const handleApprovePublication = async (publication) => {
    const updated = await api.approvePublication(publication.id)
    setPublications((current) => current.map((item) => (item.id === updated.id ? updated : item)))
    addActivity(`${publication.title} was approved and is now live.`, 'book', 'blue')
  }

  const openRejectDialog = (item, kind) => {
    setRejectTarget({ item, kind })
    setRejectReason('')
  }

  // 3. REAL REJECT FUNCTION (Using your exact urls.py path)
  const handleConfirmReject = async () => {
    if (!rejectTarget || !rejectReason.trim()) return
    const { item, kind } = rejectTarget
    
    if (kind === 'organizer') {
      const token = localStorage.getItem('access_token')
      try {
        // ⚠️ Notice the /reject/ at the end
        const response = await fetch(`http://localhost/api/admin/moderation/organizers/${item.id}/reject/`, {
          method: 'POST',
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ reason: rejectReason.trim() })
        })

        if (response.ok) {
          setOrganizers((current) => current.map((entry) => 
            entry.id === item.id ? { ...entry, decision: 'rejected' } : entry
          ))
          addActivity(`${item.name} verification was rejected.`, 'medal', 'mint')
        } else {
          alert("Backend failed to reject. Check your admin-service logs.")
        }
      } catch (error) {
        console.error("Error rejecting:", error)
      }
    } else {
      // Publication reject (still mock for now)
      const updated = await api.rejectPublication(item.id, rejectReason.trim())
      setPublications((current) => current.map((entry) => (entry.id === updated.id ? updated : entry)))
      addActivity(`${item.title} was rejected.`, 'book', 'blue')
    }
    
    setRejectTarget(null)
    setRejectReason('')
  }

  const openDetails = (title, fields) => setDetailItem({ title, fields })

  const openPublicationDetails = (publication) =>
    openDetails(publication.title, [
      ['Organizer', publication.organizer],
      ['Category', publication.category],
      ['Location', publication.location],
      ['Deadline', publication.deadline],
      ['Submitted on', publication.submittedOn],
      ['Status', publication.status],
    ])

  const openOrganizerDetails = (organizer) =>
    openDetails(organizer.name, [
      ['Type', organizer.type],
      ['City', organizer.city],
      ['Email', organizer.email],
      ['Submitted on', organizer.submittedOn],
      ['Status', organizer.decision],
    ])

  const openReportDetails = (report) =>
    openDetails(report.title, [
      ['Reported by', report.organizer],
      ['Type', 'Publication report'],
      ['Status', 'Open'],
    ])

  const handleSaveSettings = async (nextSettings) => {
    const saved = await api.saveSettings(nextSettings)
    setSettings(saved)
  }

  const rejectTitle = rejectTarget?.item?.title ?? rejectTarget?.item?.name ?? ''

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-logo">
          <img src={logo} alt="FindOpp" />
        </div>        
        <span className="sidebar-pill">Admin</span>

        <nav className="sidebar-nav" aria-label="Administration sections">
          {NAV_ITEMS.map((item, index) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`sidebar-nav__item ${activeSection === item.id ? 'sidebar-nav__item--active' : ''}`}
              style={{ top: `${142 + index * 57}px` }}
              aria-current={activeSection === item.id ? 'location' : undefined}
              onClick={(event) => {
                event.preventDefault()
                goToSection(item.id)
              }}
            >
              <IconBlob icon={item.icon} color={item.blob} size={25} iconSize={14} onDark />
              <span className="sidebar-nav__label">{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="sidebar-profile">
          <span className="sidebar-avatar" aria-hidden="true">
             {user.name[0].toUpperCase()}
          </span>
          <div className="sidebar-profile__text">
          <strong>{user.name}</strong>
          <span>{user.role}</span>
        </div>
        </div>

        <button type="button" className="sidebar-signout" onClick={signOut}>
          Sign out
        </button>
      </aside>

      <div className="admin-content">
        <header className="admin-topbar">
          <h1 className="admin-topbar__title">Administration</h1>
          <SearchField
            className="ui-search--topbar"
            label="Search publications and organizers"
            placeholder="Search publications, organizers…"
            value={globalSearch}
            onChange={(event) => setGlobalSearch(event.target.value)}
          />
        </header>

        <main>
          <Overview
            user={user}
            metrics={metrics}
            onVerifyOrganizers={() => goToSection('verify-organizers')}
            onReviewPublications={() => goToSection('review-publications')}
          />

          {isLoading ? (
             <div style={{ padding: '2rem', textAlign: 'center' }}>Loading real organizers...</div>
          ) : (
            <OrganizersToVerify
              organizers={pendingOrganizers.filter((organizer) => matchesSearch(organizer, globalSearch))}
              onApprove={handleApproveOrganizer}
              onReject={(organizer) => openRejectDialog(organizer, 'organizer')}
            />
          )}

          <PublicationsToReview
            publications={pendingPublications.filter((publication) =>
              matchesSearch(publication, globalSearch),
            )}
            onApprove={handleApprovePublication}
            onReject={(publication) => openRejectDialog(publication, 'publication')}
            onViewDetails={openPublicationDetails}
          />

          <AllPublications
            publications={publications.filter(
              (publication) => publication.showInAll && matchesSearch(publication, globalSearch),
            )}
            onDetails={openPublicationDetails}
          />

          <OrganizerAccounts
            organizers={organizers.filter((organizer) => matchesSearch(organizer, globalSearch))}
            onOpen={openOrganizerDetails}
          />

          <Reports reports={initialReports} onReview={openReportDetails} />

          <Categories categories={categories} />

          <ModerationSettings settings={settings} onSave={handleSaveSettings} />
        </main>
      </div>

      {rejectTarget ? (
        <Modal
          title={`Reject ${rejectTarget.kind}`}
          onClose={() => setRejectTarget(null)}
          footer={
            <>
              <Button variant="soft" onClick={() => setRejectTarget(null)}>
                Cancel
              </Button>
              <Button
                variant="reject"
                disabled={!rejectReason.trim()}
                onClick={handleConfirmReject}
              >
                Confirm rejection
              </Button>
            </>
          }
        >
          <p>
            A reason is required before rejecting <strong>{rejectTitle}</strong>.
          </p>
          <TextArea
            label="Reason"
            placeholder="Explain why this submission was rejected…"
            value={rejectReason}
            onChange={(event) => setRejectReason(event.target.value)}
          />
        </Modal>
      ) : null}

      {detailItem ? (
        <Modal
          title={detailItem.title}
          onClose={() => setDetailItem(null)}
          footer={
            <Button variant="soft" onClick={() => setDetailItem(null)}>
              Close
            </Button>
          }
        >
          <dl className="modal-detail-list">
            {detailItem.fields.map(([label, value]) => (
              <div className="modal-detail-pair" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Modal>
      ) : null}
    </div>
  )
}