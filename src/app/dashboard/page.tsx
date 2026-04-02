'use client'

import { useState, useEffect } from 'react'
import { Spin } from 'antd'
import { ClipboardList, Clock, UserCheck, CheckCircle, TrendingUp, AlertCircle } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { visitService } from '@/services/visit.service'

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [recentVisits, setRecentVisits] = useState<any[]>([])
  const router = useRouter()

  useEffect(() => { load() }, [])

  const load = async () => {
    try {
      setLoading(true)
      const [s, visits] = await Promise.all([visitService.getStats(), visitService.getAll()])
      setStats(s)
      setRecentVisits(visits.slice(0, 5))
    } catch { } finally { setLoading(false) }
  }

  if (loading) return <div className="app-loading"><Spin size="large" /></div>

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

  return (
    <div>
      {/* Stats */}
      <div className="stat-grid">
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)', border: 0, color: '#fff' }}>
          <div className="stat-card-value" style={{ color: '#fff' }}>{stats?.total || 0}</div>
          <div className="stat-card-label" style={{ color: 'rgba(255,255,255,0.8)' }}>Total Visits</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: '#3b82f6' }}>{stats?.new || 0}</div>
          <div className="stat-card-label">New</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: '#8b5cf6' }}>{stats?.contacted || 0}</div>
          <div className="stat-card-label">Contacted</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: '#f59e0b' }}>{stats?.visit_scheduled || 0}</div>
          <div className="stat-card-label">Scheduled</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: '#8b5cf6' }}>{stats?.visited || 0}</div>
          <div className="stat-card-label">Visited</div>
        </div>
        <div className="stat-card">
          <div className="stat-card-value" style={{ color: '#f97316' }}>{stats?.follow_up || 0}</div>
          <div className="stat-card-label">Follow Up</div>
        </div>
      </div>

      {/* Quick Stats */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <div style={{ flex: 1, background: '#dcfce7', borderRadius: 12, padding: '10px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#166534' }}>{stats?.converted || 0}</div>
          <div style={{ fontSize: 10, color: '#15803d' }}>Converted</div>
        </div>
        <div style={{ flex: 1, background: '#fef3c7', borderRadius: 12, padding: '10px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#92400e' }}>{stats?.quotation_sent || 0}</div>
          <div style={{ fontSize: 10, color: '#b45309' }}>Quotation Sent</div>
        </div>
        <div style={{ flex: 1, background: '#fee2e2', borderRadius: 12, padding: '10px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#991b1b' }}>{(stats?.closed || 0) + (stats?.cancelled || 0)}</div>
          <div style={{ fontSize: 10, color: '#b91c1c' }}>Closed</div>
        </div>
        <div style={{ flex: 1, background: '#e0e7ff', borderRadius: 12, padding: '10px 14px', textAlign: 'center' }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: '#3730a3' }}>{stats?.thisMonth || 0}</div>
          <div style={{ fontSize: 10, color: '#4338ca' }}>This Month</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <button onClick={() => router.push('/dashboard/visits')} style={{ flex: 1, padding: '12px', borderRadius: 12, border: 'none', background: '#6366f1', color: '#fff', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
          + New Visit
        </button>
        <button onClick={() => router.push('/dashboard/my-visits')} style={{ flex: 1, padding: '12px', borderRadius: 12, border: '1px solid #e2e8f0', background: '#fff', color: '#6366f1', fontWeight: 600, fontSize: 13, cursor: 'pointer' }}>
          My Visits
        </button>
      </div>

      {/* Recent Visits */}
      <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--app-text)', marginBottom: 8 }}>Recent Visits</div>
      {recentVisits.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><ClipboardList size={28} /></div>
          <div className="empty-state-text">No visits yet</div>
          <div className="empty-state-sub">Create your first visit enquiry</div>
        </div>
      ) : (
        recentVisits.map(v => (
          <div key={v.id} className="list-card" onClick={() => router.push('/dashboard/visits')}>
            <div className="list-card-icon" style={{ background: '#e0e7ff', color: '#6366f1' }}>
              <ClipboardList size={20} />
            </div>
            <div className="list-card-body">
              <div className="list-card-title">{v.customer_name}</div>
              <div className="list-card-sub">
                {v.customer_city || 'N/A'} • {v.category} • {v.system_type?.replace(/_/g, ' ')}
              </div>
            </div>
            <span className={`list-card-badge ${STATUS_BADGE[v.status] || 'badge-gray'}`}>
              {STATUS_LABEL[v.status] || v.status?.replace(/_/g, ' ')}
            </span>
          </div>
        ))
      )}
    </div>
  )
}
