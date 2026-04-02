'use client'

import { useState, useEffect } from 'react'
import { Spin, message } from 'antd'
import { ClipboardList, Search, X, Phone, MessageSquare, Clock } from 'lucide-react'
import { visitService } from '@/services/visit.service'

const TABS = ['assigned', 'created']

// Logical status flow for visits
const ALL_STATUSES = [
  'new', 'assigned', 'contacted', 'visit_scheduled', 'on_the_way',
  'in_progress', 'visited', 'interested', 'not_interested',
  'follow_up', 'quotation_sent', 'converted', 'closed', 'cancelled',
]

const STATUS_BADGE: Record<string, string> = {
  new: 'badge-blue', assigned: 'badge-indigo', contacted: 'badge-purple',
  visit_scheduled: 'badge-orange', on_the_way: 'badge-yellow', in_progress: 'badge-yellow',
  visited: 'badge-purple', interested: 'badge-green', not_interested: 'badge-red',
  follow_up: 'badge-orange', quotation_sent: 'badge-indigo',
  converted: 'badge-green', closed: 'badge-gray', cancelled: 'badge-red',
}

const STATUS_LABEL: Record<string, string> = {
  new: 'New', assigned: 'Assigned', contacted: 'Contacted',
  visit_scheduled: 'Visit Scheduled', on_the_way: 'On The Way',
  in_progress: 'In Progress', visited: 'Visited',
  interested: 'Interested', not_interested: 'Not Interested',
  follow_up: 'Follow Up', quotation_sent: 'Quotation Sent',
  converted: 'Converted', closed: 'Closed', cancelled: 'Cancelled',
}

// What next statuses are allowed from current status
const NEXT_STATUSES: Record<string, string[]> = {
  new: ['assigned', 'contacted', 'cancelled'],
  assigned: ['contacted', 'visit_scheduled', 'cancelled'],
  contacted: ['visit_scheduled', 'interested', 'not_interested', 'follow_up', 'cancelled'],
  visit_scheduled: ['on_the_way', 'contacted', 'cancelled'],
  on_the_way: ['in_progress', 'visit_scheduled'],
  in_progress: ['visited'],
  visited: ['interested', 'not_interested', 'follow_up'],
  interested: ['quotation_sent', 'follow_up', 'converted'],
  not_interested: ['follow_up', 'closed'],
  follow_up: ['contacted', 'visit_scheduled', 'interested', 'not_interested', 'closed', 'cancelled'],
  quotation_sent: ['converted', 'follow_up', 'closed'],
  converted: [],
  closed: [],
  cancelled: [],
}

export default function MyVisitsPage() {
  const [visits, setVisits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [tab, setTab] = useState('assigned')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showDetail, setShowDetail] = useState<any>(null)
  const [showStatusUpdate, setShowStatusUpdate] = useState<{ id: string; status: string } | null>(null)
  const [statusNote, setStatusNote] = useState('')
  const [updating, setUpdating] = useState(false)

  useEffect(() => { load() }, [tab])

  const load = async () => {
    try {
      setLoading(true)
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      if (!user.id) return
      const data = tab === 'assigned'
        ? await visitService.getMyVisits(user.id)
        : await visitService.getCreatedByMe(user.id)
      setVisits(data)
    } catch { } finally { setLoading(false) }
  }

  const handleStatusUpdate = async () => {
    if (!showStatusUpdate) return
    try {
      setUpdating(true)
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      await visitService.addStatusNote(
        showStatusUpdate.id,
        showStatusUpdate.status,
        statusNote,
        user.id,
        user.name || 'Unknown',
      )

      // WhatsApp notify customer + creator (fire-and-forget)
      const visit = showDetail
      if (visit) {
        fetch('/api/whatsapp/status-notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            visitNumber: visit.visit_number,
            customerName: visit.customer_name,
            customerMobile: visit.customer_mobile,
            newStatus: showStatusUpdate.status,
            updatedByName: user.name || 'Unknown',
            updatedById: user.id,
            note: statusNote,
            creatorName: visit.created_by_user?.name || '',
            creatorMobile: visit.created_by_user?.phone || '',
            createdById: visit.created_by,
          }),
        }).catch(err => console.error('Status WhatsApp error:', err))
      }

      message.success(`Status → ${STATUS_LABEL[showStatusUpdate.status]}`)
      setShowStatusUpdate(null)
      setStatusNote('')
      setShowDetail(null)
      load()
    } catch { message.error('Failed to update') } finally { setUpdating(false) }
  }

  const filtered = visits.filter(v => {
    if (statusFilter !== 'all' && v.status !== statusFilter) return false
    if (search) {
      const s = search.toLowerCase()
      return v.customer_name?.toLowerCase().includes(s) || v.customer_mobile?.includes(s) || v.visit_number?.toLowerCase().includes(s)
    }
    return true
  })

  return (
    <div>
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 12, background: '#f1f5f9', borderRadius: 12, padding: 3 }}>
        {TABS.map(t => (
          <button key={t} onClick={() => { setTab(t); setStatusFilter('all') }}
            style={{ flex: 1, padding: '10px', borderRadius: 10, border: 'none', fontSize: 13, fontWeight: 600, cursor: 'pointer', background: tab === t ? '#fff' : 'transparent', color: tab === t ? '#6366f1' : '#64748b', boxShadow: tab === t ? '0 1px 3px rgba(0,0,0,0.1)' : 'none' }}>
            {t === 'assigned' ? 'Assigned to Me' : 'Created by Me'}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="app-search">
        <Search size={18} color="#94a3b8" />
        <input placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
        {search && <X size={16} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setSearch('')} />}
      </div>

      {/* Filter */}
      <div className="filter-chips">
        <button className={`filter-chip ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>All</button>
        {ALL_STATUSES.map(s => (
          <button key={s} className={`filter-chip ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {loading ? <div className="app-loading"><Spin size="large" /></div> : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><ClipboardList size={28} /></div>
          <div className="empty-state-text">No visits</div>
          <div className="empty-state-sub">{tab === 'assigned' ? 'No visits assigned to you' : 'You haven\'t created any visits'}</div>
        </div>
      ) : (
        filtered.map(v => (
          <div key={v.id} className="list-card" onClick={() => setShowDetail(v)}>
            <div className="list-card-icon" style={{ background: '#e0e7ff', color: '#6366f1' }}>
              <ClipboardList size={20} />
            </div>
            <div className="list-card-body">
              <div className="list-card-title">{v.customer_name}</div>
              <div className="list-card-sub">
                <span className={`priority-dot priority-${v.priority || 'normal'}`} />
                {v.visit_number} • {v.customer_city || 'N/A'}
              </div>
            </div>
            <span className={`list-card-badge ${STATUS_BADGE[v.status] || 'badge-gray'}`}>
              {STATUS_LABEL[v.status] || v.status?.replace(/_/g, ' ')}
            </span>
          </div>
        ))
      )}

      {/* Detail Sheet */}
      {showDetail && (
        <div className="more-overlay" onClick={() => setShowDetail(null)}>
          <div className="more-sheet" onClick={e => e.stopPropagation()}>
            <div className="more-sheet-header">
              <span className="more-sheet-title">{showDetail.customer_name}</span>
              <button className="more-sheet-close" onClick={() => setShowDetail(null)}><X size={18} /></button>
            </div>
            <div style={{ padding: 16 }}>
              <span className={`list-card-badge ${STATUS_BADGE[showDetail.status] || 'badge-gray'}`}>
                {STATUS_LABEL[showDetail.status] || showDetail.status?.replace(/_/g, ' ')}
              </span>
              <div className="app-divider" />

              {/* Visit Info */}
              <div className="detail-row"><span className="detail-label">Visit #</span><span className="detail-value">{showDetail.visit_number}</span></div>
              <div className="detail-row"><span className="detail-label">Mobile</span><span className="detail-value">
                <a href={`tel:${showDetail.customer_mobile}`} style={{ color: '#6366f1' }}>{showDetail.customer_mobile}</a>
              </span></div>
              <div className="detail-row"><span className="detail-label">Address</span><span className="detail-value">{showDetail.customer_address || '-'}</span></div>
              <div className="detail-row"><span className="detail-label">City</span><span className="detail-value">{showDetail.customer_city || '-'}</span></div>
              <div className="detail-row"><span className="detail-label">Category</span><span className="detail-value">{showDetail.category}</span></div>
              <div className="detail-row"><span className="detail-label">System</span><span className="detail-value">{showDetail.system_type?.replace(/_/g, ' ')}</span></div>
              <div className="detail-row"><span className="detail-label">Size</span><span className="detail-value">{showDetail.system_size_kw ? `${showDetail.system_size_kw} kW` : '-'}</span></div>
              <div className="detail-row"><span className="detail-label">Motor HP</span><span className="detail-value">{showDetail.motor_hp ? `${showDetail.motor_hp} HP` : '-'}</span></div>
              <div className="detail-row"><span className="detail-label">Priority</span><span className="detail-value">{showDetail.priority}</span></div>
              <div className="detail-row"><span className="detail-label">Visit Date</span><span className="detail-value">{showDetail.visit_date || '-'}</span></div>
              <div className="detail-row"><span className="detail-label">Created By</span><span className="detail-value">{showDetail.created_by_user?.name || '-'}</span></div>

              {/* Notes */}
              {(showDetail.visit_notes || showDetail.last_note) && <>
                <div className="app-divider" />
                <div style={{ fontSize: 12, color: 'var(--app-text-secondary)', marginBottom: 4 }}>Notes</div>
                {showDetail.visit_notes && <div style={{ fontSize: 13, marginBottom: 4 }}>{showDetail.visit_notes}</div>}
                {showDetail.last_note && showDetail.last_note !== showDetail.visit_notes && (
                  <div style={{ fontSize: 13, color: '#6366f1' }}>Latest: {showDetail.last_note}</div>
                )}
              </>}

              {/* Status History */}
              {showDetail.status_history?.length > 0 && <>
                <div className="app-divider" />
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Status History</div>
                {showDetail.status_history.slice().reverse().map((h: any, i: number) => (
                  <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8, fontSize: 12 }}>
                    <Clock size={14} color="#94a3b8" style={{ marginTop: 2, flexShrink: 0 }} />
                    <div>
                      <span className={`list-card-badge ${STATUS_BADGE[h.status] || 'badge-gray'}`} style={{ fontSize: 10, marginRight: 6 }}>
                        {STATUS_LABEL[h.status] || h.status}
                      </span>
                      <span style={{ color: '#94a3b8' }}>by {h.by_name} • {new Date(h.at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                      {h.note && <div style={{ marginTop: 2, color: '#475569' }}>{h.note}</div>}
                    </div>
                  </div>
                ))}
              </>}

              {/* Update Status - show only allowed next statuses */}
              {(NEXT_STATUSES[showDetail.status]?.length || 0) > 0 && <>
                <div className="app-divider" />
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Update Status</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(NEXT_STATUSES[showDetail.status] || []).map(s => (
                    <button key={s} onClick={() => setShowStatusUpdate({ id: showDetail.id, status: s })}
                      className={`filter-chip`} style={{ fontSize: 11 }}>
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>
              </>}

              {/* Quick Call */}
              <div className="app-divider" />
              <a href={`tel:${showDetail.customer_mobile}`}
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, borderRadius: 12, background: '#10b981', color: '#fff', fontWeight: 600, fontSize: 14, textDecoration: 'none' }}>
                <Phone size={18} /> Call Customer
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Status Update Sheet with Note */}
      {showStatusUpdate && (
        <div className="more-overlay" style={{ zIndex: 210 }} onClick={() => { setShowStatusUpdate(null); setStatusNote('') }}>
          <div className="more-sheet" onClick={e => e.stopPropagation()} style={{ maxHeight: '50dvh' }}>
            <div className="more-sheet-header">
              <span className="more-sheet-title">
                Update → {STATUS_LABEL[showStatusUpdate.status]}
              </span>
              <button className="more-sheet-close" onClick={() => { setShowStatusUpdate(null); setStatusNote('') }}><X size={18} /></button>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <textarea
                placeholder="Add a note (optional)..."
                value={statusNote}
                onChange={e => setStatusNote(e.target.value)}
                rows={3}
                style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #e2e8f0', fontSize: 16, outline: 'none', resize: 'vertical' }}
              />
              <button onClick={handleStatusUpdate} disabled={updating}
                style={{ padding: 14, borderRadius: 12, border: 'none', background: '#6366f1', color: '#fff', fontWeight: 600, fontSize: 15, cursor: 'pointer', opacity: updating ? 0.6 : 1 }}>
                {updating ? 'Updating...' : `Confirm → ${STATUS_LABEL[showStatusUpdate.status]}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
