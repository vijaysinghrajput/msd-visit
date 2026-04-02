'use client'

import { useState, useEffect, useRef } from 'react'
import { Spin, message } from 'antd'
import { ClipboardList, Search, Plus, X, Phone, MapPin, Calendar, Clock, ChevronDown, Check } from 'lucide-react'
import { visitService } from '@/services/visit.service'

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
const PRIORITIES = ['low', 'normal', 'high', 'urgent']
const CATEGORIES = ['residential', 'commercial', 'industrial', 'government']
const SYSTEM_TYPES = ['on_grid', 'off_grid', 'hybrid', 'atta_chakki']
const SOURCES = ['walk_in', 'referral', 'online', 'phone', 'social_media', 'other']
const PROJECT_TYPES = ['new_installation', 'upgrade', 'maintenance', 'repair', 'consultation', 'survey']

function SearchableSelect({ label, value, options, onChange }: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (val: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = options.filter(o =>
    o.label.toLowerCase().includes(q.toLowerCase())
  )
  const selected = options.find(o => o.value === value)

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100)
  }, [open])

  return (
    <>
      <button type="button" onClick={() => { setOpen(true); setQ('') }} style={{ ...inputStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', textAlign: 'left', color: selected ? '#1e293b' : '#94a3b8' }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{selected ? selected.label : label}</span>
        <ChevronDown size={18} color="#94a3b8" style={{ flexShrink: 0 }} />
      </button>
      {open && (
        <div className="more-overlay" style={{ zIndex: 200 }} onClick={() => setOpen(false)}>
          <div className="more-sheet" onClick={e => e.stopPropagation()} style={{ maxHeight: '70dvh' }}>
            <div className="more-sheet-header">
              <span className="more-sheet-title">{label}</span>
              <button className="more-sheet-close" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>
            <div style={{ padding: '8px 16px 0' }}>
              <div className="app-search" style={{ marginBottom: 8 }}>
                <Search size={18} color="#94a3b8" />
                <input ref={inputRef} placeholder={`Search ${label.toLowerCase()}...`} value={q} onChange={e => setQ(e.target.value)} />
                {q && <X size={16} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setQ('')} />}
              </div>
            </div>
            <div style={{ overflowY: 'auto', maxHeight: 'calc(70dvh - 120px)' }}>
              {/* Clear option */}
              <button type="button" onClick={() => { onChange(''); setOpen(false) }}
                style={{ width: '100%', padding: '14px 16px', border: 'none', borderBottom: '1px solid #f1f5f9', background: !value ? '#f0f0ff' : '#fff', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 15, color: '#94a3b8', textAlign: 'left' }}>
                <span style={{ width: 20 }}>{!value && <Check size={18} color="#6366f1" />}</span>
                None
              </button>
              {filtered.map(o => (
                <button type="button" key={o.value} onClick={() => { onChange(o.value); setOpen(false) }}
                  style={{ width: '100%', padding: '14px 16px', border: 'none', borderBottom: '1px solid #f1f5f9', background: value === o.value ? '#f0f0ff' : '#fff', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 15, color: '#1e293b', textAlign: 'left' }}>
                  <span style={{ width: 20 }}>{value === o.value && <Check size={18} color="#6366f1" />}</span>
                  {o.label}
                </button>
              ))}
              {filtered.length === 0 && (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>No results found</div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  )
}

function SearchableMultiSelect({ label, values, options, onChange }: {
  label: string
  values: string[]
  options: { value: string; label: string }[]
  onChange: (vals: string[]) => void
}) {
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const filtered = options.filter(o =>
    o.label.toLowerCase().includes(q.toLowerCase())
  )
  const selectedLabels = values.map(v => options.find(o => o.value === v)?.label).filter(Boolean)

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100)
  }, [open])

  const toggle = (val: string) => {
    onChange(values.includes(val) ? values.filter(v => v !== val) : [...values, val])
  }

  return (
    <>
      <button type="button" onClick={() => { setOpen(true); setQ('') }} style={{ ...inputStyle, display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', textAlign: 'left', color: values.length > 0 ? '#1e293b' : '#94a3b8' }}>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {values.length > 0 ? `${selectedLabels.slice(0, 2).join(', ')}${values.length > 2 ? ` +${values.length - 2}` : ''}` : label}
        </span>
        <ChevronDown size={18} color="#94a3b8" style={{ flexShrink: 0 }} />
      </button>
      {open && (
        <div className="more-overlay" style={{ zIndex: 200 }} onClick={() => setOpen(false)}>
          <div className="more-sheet" onClick={e => e.stopPropagation()} style={{ maxHeight: '70dvh' }}>
            <div className="more-sheet-header">
              <span className="more-sheet-title">{label} ({values.length} selected)</span>
              <button className="more-sheet-close" onClick={() => setOpen(false)}><X size={18} /></button>
            </div>
            <div style={{ padding: '8px 16px 0' }}>
              <div className="app-search" style={{ marginBottom: 8 }}>
                <Search size={18} color="#94a3b8" />
                <input ref={inputRef} placeholder={`Search ${label.toLowerCase()}...`} value={q} onChange={e => setQ(e.target.value)} />
                {q && <X size={16} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setQ('')} />}
              </div>
            </div>
            {/* Selected chips */}
            {values.length > 0 && (
              <div style={{ padding: '0 16px 8px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {values.map(v => {
                  const opt = options.find(o => o.value === v)
                  return opt ? (
                    <span key={v} style={{ display: 'inline-flex', alignItems: 'center', gap: 4, background: '#e0e7ff', color: '#4338ca', fontSize: 12, fontWeight: 500, padding: '4px 10px', borderRadius: 16 }}>
                      {opt.label.split(' (')[0]}
                      <X size={14} style={{ cursor: 'pointer' }} onClick={() => toggle(v)} />
                    </span>
                  ) : null
                })}
              </div>
            )}
            <div style={{ overflowY: 'auto', maxHeight: 'calc(70dvh - 140px)' }}>
              {/* Clear all */}
              {values.length > 0 && (
                <button type="button" onClick={() => onChange([])}
                  style={{ width: '100%', padding: '12px 16px', border: 'none', borderBottom: '1px solid #f1f5f9', background: '#fff', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 14, color: '#ef4444', textAlign: 'left' }}>
                  <X size={16} /> Clear All
                </button>
              )}
              {filtered.map(o => {
                const isSelected = values.includes(o.value)
                return (
                  <button type="button" key={o.value} onClick={() => toggle(o.value)}
                    style={{ width: '100%', padding: '14px 16px', border: 'none', borderBottom: '1px solid #f1f5f9', background: isSelected ? '#f0f0ff' : '#fff', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: 15, color: '#1e293b', textAlign: 'left' }}>
                    <span style={{ width: 22, height: 22, borderRadius: 6, border: isSelected ? '2px solid #6366f1' : '2px solid #d1d5db', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, background: isSelected ? '#6366f1' : '#fff' }}>
                      {isSelected && <Check size={14} color="#fff" />}
                    </span>
                    {o.label}
                  </button>
                )
              })}
              {filtered.length === 0 && (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: '#94a3b8', fontSize: 14 }}>No results found</div>
              )}
            </div>
            <div style={{ padding: '12px 16px', borderTop: '1px solid #e2e8f0' }}>
              <button type="button" onClick={() => setOpen(false)}
                style={{ width: '100%', padding: 12, borderRadius: 12, border: 'none', background: '#6366f1', color: '#fff', fontWeight: 600, fontSize: 15, cursor: 'pointer' }}>
                Done ({values.length} selected)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default function VisitsPage() {
  const [visits, setVisits] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [showCreate, setShowCreate] = useState(false)
  const [showDetail, setShowDetail] = useState<any>(null)
  const [showStatusUpdate, setShowStatusUpdate] = useState<{ id: string; status: string } | null>(null)
  const [statusNote, setStatusNote] = useState('')
  const [creating, setCreating] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [users, setUsers] = useState<any[]>([])
  const [branches, setBranches] = useState<any[]>([])
  const [form, setForm] = useState<Record<string, any>>({})

  useEffect(() => { load() }, [])

  const load = async () => {
    try {
      setLoading(true)
      const [v, u, b] = await Promise.all([visitService.getAll(), visitService.getUsers(), visitService.getBranches()])
      setVisits(v)
      setUsers(u)
      setBranches(b)
    } catch { } finally { setLoading(false) }
  }

  const handleCreate = async () => {
    if (!form.customer_name || !form.customer_mobile) { message.error('Name and mobile required'); return }
    try {
      setCreating(true)
      const user = JSON.parse(localStorage.getItem('user') || '{}')
      const assignedIds: string[] = form.assigned_to_ids || []
      const visit = await visitService.create({
        ...form,
        created_by: user.id,
        branch_id: user.branch_id,
        assigned_to: assignedIds[0] || null,
        assigned_to_ids: assignedIds,
      })
      message.success('Visit created')

      // Send WhatsApp notifications (fire-and-forget)
      const assignedUsers = assignedIds.map(id => users.find(u => u.id === id)).filter(Boolean)
      const assignedNames = assignedUsers.map(u => u.name).join(', ') || 'Mudrabase Team'

      // Send to customer
      fetch('/api/whatsapp/visit-notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: form.customer_name,
          customerMobile: form.customer_mobile,
          visitNumber: visit?.visit_number || '',
          category: form.category || '',
          systemType: form.system_type || '',
          systemSizeKw: form.system_size_kw || '',
          visitDate: form.visit_date || '',
          city: form.customer_city || '',
          priority: form.priority || 'normal',
          assignedToName: assignedNames,
          assignedPersons: assignedUsers.map(u => ({ name: u.name, phone: u.phone })),
        }),
      }).catch(err => console.error('WhatsApp notify error:', err))

      setShowCreate(false)
      setForm({})
      load()
    } catch (e: any) { message.error(e.message || 'Failed') } finally { setCreating(false) }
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

  if (loading) return <div className="app-loading"><Spin size="large" /></div>

  return (
    <div>
      {/* Search */}
      <div className="app-search">
        <Search size={18} color="#94a3b8" />
        <input placeholder="Search visits..." value={search} onChange={e => setSearch(e.target.value)} />
        {search && <X size={16} color="#94a3b8" style={{ cursor: 'pointer' }} onClick={() => setSearch('')} />}
      </div>

      {/* Filter Chips */}
      <div className="filter-chips">
        <button className={`filter-chip ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>All</button>
        {ALL_STATUSES.map(s => (
          <button key={s} className={`filter-chip ${statusFilter === s ? 'active' : ''}`} onClick={() => setStatusFilter(s)}>
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><ClipboardList size={28} /></div>
          <div className="empty-state-text">No visits found</div>
          <div className="empty-state-sub">{search || statusFilter !== 'all' ? 'Try different filters' : 'Create your first visit'}</div>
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
                {v.visit_number} • {v.customer_city || 'N/A'} • {v.category}
              </div>
            </div>
            <span className={`list-card-badge ${STATUS_BADGE[v.status] || 'badge-gray'}`}>
              {STATUS_LABEL[v.status] || v.status?.replace(/_/g, ' ')}
            </span>
          </div>
        ))
      )}

      {/* FAB */}
      <button className="fab" onClick={() => setShowCreate(true)}>
        <Plus size={26} />
      </button>

      {/* Create Sheet */}
      {showCreate && (
        <div className="more-overlay" onClick={() => setShowCreate(false)}>
          <div className="more-sheet" onClick={e => e.stopPropagation()}>
            <div className="more-sheet-header">
              <span className="more-sheet-title">New Visit</span>
              <button className="more-sheet-close" onClick={() => setShowCreate(false)}><X size={18} /></button>
            </div>
            <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
              <input placeholder="Customer Name *" value={form.customer_name || ''} onChange={e => setForm({ ...form, customer_name: e.target.value })} style={inputStyle} />
              <input placeholder="Mobile Number *" value={form.customer_mobile || ''} onChange={e => setForm({ ...form, customer_mobile: e.target.value })} style={inputStyle} />
              <input placeholder="Address" value={form.customer_address || ''} onChange={e => setForm({ ...form, customer_address: e.target.value })} style={inputStyle} />
              <input placeholder="City" value={form.customer_city || ''} onChange={e => setForm({ ...form, customer_city: e.target.value })} style={inputStyle} />
              <SearchableSelect label="Category" value={form.category || ''} onChange={v => setForm({ ...form, category: v })}
                options={CATEGORIES.map(c => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))} />
              <SearchableSelect label="System Type" value={form.system_type || ''} onChange={v => setForm({ ...form, system_type: v })}
                options={SYSTEM_TYPES.map(c => ({ value: c, label: c.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }))} />
              <div style={{ display: 'flex', gap: 8 }}>
                <input placeholder="System Size (kW)" type="number" inputMode="decimal" value={form.system_size_kw || ''} onChange={e => setForm({ ...form, system_size_kw: e.target.value })} style={{ ...inputStyle, flex: 1 }} />
                <input placeholder="Motor HP" type="number" inputMode="decimal" value={form.motor_hp || ''} onChange={e => setForm({ ...form, motor_hp: e.target.value })} style={{ ...inputStyle, flex: 1 }} />
              </div>
              <SearchableSelect label="Project Type" value={form.project_type || ''} onChange={v => setForm({ ...form, project_type: v })}
                options={PROJECT_TYPES.map(c => ({ value: c, label: c.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }))} />
              <SearchableSelect label="Priority" value={form.priority || ''} onChange={v => setForm({ ...form, priority: v })}
                options={PRIORITIES.map(c => ({ value: c, label: c.charAt(0).toUpperCase() + c.slice(1) }))} />
              <SearchableSelect label="Source" value={form.source || ''} onChange={v => setForm({ ...form, source: v })}
                options={SOURCES.map(c => ({ value: c, label: c.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()) }))} />
              <div style={{ display: 'flex', gap: 8 }}>
                <input type="date" value={form.visit_date || ''} onChange={e => setForm({ ...form, visit_date: e.target.value })} style={{ ...inputStyle, flex: 1 }} />
                <input type="time" value={form.visit_time || ''} onChange={e => setForm({ ...form, visit_time: e.target.value })} style={{ ...inputStyle, flex: 1 }} />
              </div>
              <SearchableMultiSelect label="Assign To" values={form.assigned_to_ids || []} onChange={v => setForm({ ...form, assigned_to_ids: v })}
                options={users.map(u => ({ value: u.id, label: `${u.name} (${u.role?.replace(/_/g, ' ')})` }))} />
              <textarea placeholder="Notes" value={form.visit_notes || ''} onChange={e => setForm({ ...form, visit_notes: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
              <button onClick={handleCreate} disabled={creating} style={{ padding: 14, borderRadius: 12, border: 'none', background: '#6366f1', color: '#fff', fontWeight: 600, fontSize: 15, cursor: 'pointer', opacity: creating ? 0.6 : 1 }}>
                {creating ? 'Creating...' : 'Create Visit'}
              </button>
            </div>
          </div>
        </div>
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
              <div className="detail-row"><span className="detail-label">Visit #</span><span className="detail-value">{showDetail.visit_number}</span></div>
              <div className="detail-row"><span className="detail-label">Mobile</span><span className="detail-value"><a href={`tel:${showDetail.customer_mobile}`} style={{ color: '#6366f1' }}>{showDetail.customer_mobile}</a></span></div>
              <div className="detail-row"><span className="detail-label">Address</span><span className="detail-value">{showDetail.customer_address || '-'}</span></div>
              <div className="detail-row"><span className="detail-label">City</span><span className="detail-value">{showDetail.customer_city || '-'}</span></div>
              <div className="detail-row"><span className="detail-label">Category</span><span className="detail-value">{showDetail.category}</span></div>
              <div className="detail-row"><span className="detail-label">System</span><span className="detail-value">{showDetail.system_type?.replace(/_/g, ' ')}</span></div>
              <div className="detail-row"><span className="detail-label">System Size</span><span className="detail-value">{showDetail.system_size_kw ? `${showDetail.system_size_kw} kW` : '-'}</span></div>
              <div className="detail-row"><span className="detail-label">Motor HP</span><span className="detail-value">{showDetail.motor_hp ? `${showDetail.motor_hp} HP` : '-'}</span></div>
              <div className="detail-row"><span className="detail-label">Project Type</span><span className="detail-value">{showDetail.project_type?.replace(/_/g, ' ') || '-'}</span></div>
              <div className="detail-row"><span className="detail-label">Priority</span><span className="detail-value">{showDetail.priority}</span></div>
              <div className="detail-row"><span className="detail-label">Source</span><span className="detail-value">{showDetail.source?.replace(/_/g, ' ')}</span></div>
              <div className="detail-row"><span className="detail-label">Visit Date</span><span className="detail-value">{showDetail.visit_date || '-'}</span></div>
              <div className="detail-row"><span className="detail-label">Assigned To</span><span className="detail-value">
                {showDetail.assigned_to_ids?.length > 0
                  ? showDetail.assigned_to_ids.map((id: string) => users.find(u => u.id === id)?.name || id).join(', ')
                  : showDetail.assigned_to_user?.name || '-'}
              </span></div>
              <div className="detail-row"><span className="detail-label">Created By</span><span className="detail-value">{showDetail.created_by_user?.name || '-'}</span></div>
              {showDetail.visit_notes && <>
                <div className="app-divider" />
                <div style={{ fontSize: 12, color: 'var(--app-text-secondary)' }}>Notes</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{showDetail.visit_notes}</div>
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

              {/* Update Status - only allowed transitions */}
              {(NEXT_STATUSES[showDetail.status]?.length || 0) > 0 && <>
                <div className="app-divider" />
                <div style={{ fontSize: 12, fontWeight: 600, marginBottom: 8 }}>Update Status</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(NEXT_STATUSES[showDetail.status] || []).map(s => (
                    <button key={s} onClick={() => setShowStatusUpdate({ id: showDetail.id, status: s })} className={`filter-chip`} style={{ fontSize: 11 }}>
                      {STATUS_LABEL[s]}
                    </button>
                  ))}
                </div>
              </>}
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

const inputStyle: React.CSSProperties = {
  width: '100%', padding: '12px 14px', borderRadius: 12, border: '1px solid #e2e8f0',
  fontSize: 16, outline: 'none', background: '#fff', color: '#1e293b',
  WebkitAppearance: 'none', appearance: 'none', minHeight: 48,
}
