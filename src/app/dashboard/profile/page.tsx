'use client'

import { useState, useEffect } from 'react'
import { Spin, message } from 'antd'
import { User, Phone, Mail, Building2, Shield, LogOut } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { authProvider } from '@/lib/authProvider'

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const u = JSON.parse(localStorage.getItem('user') || '{}')
    if (u.id) setUser(u)
    setLoading(false)
  }, [])

  const handleLogout = async () => {
    await authProvider.logout()
    router.push('/login')
  }

  if (loading) return <div className="app-loading"><Spin size="large" /></div>

  if (!user) return (
    <div className="empty-state">
      <div className="empty-state-icon"><User size={28} /></div>
      <div className="empty-state-text">Not logged in</div>
    </div>
  )

  return (
    <div>
      {/* Profile Card */}
      <div style={{ background: 'linear-gradient(135deg, #6366f1, #818cf8)', borderRadius: 16, padding: 24, textAlign: 'center', color: '#fff', marginBottom: 16 }}>
        <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
          <User size={36} />
        </div>
        <div style={{ fontSize: 20, fontWeight: 700 }}>{user.name}</div>
        <div style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>{user.role?.replace(/_/g, ' ')}</div>
      </div>

      {/* Info */}
      <div style={{ background: '#fff', borderRadius: 14, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <ProfileRow icon={<Mail size={18} />} label="Email" value={user.email || '-'} />
        <ProfileRow icon={<Phone size={18} />} label="Phone" value={user.phone || '-'} />
        <ProfileRow icon={<Shield size={18} />} label="Role" value={user.role?.replace(/_/g, ' ') || '-'} />
        <ProfileRow icon={<Building2 size={18} />} label="Branch" value={user.branch_name || user.branch_id || '-'} />
        <ProfileRow icon={<User size={18} />} label="Status" value={user.is_active ? 'Active' : 'Inactive'} last />
      </div>

      {/* Logout */}
      <button onClick={handleLogout} style={{ width: '100%', marginTop: 24, padding: 14, borderRadius: 12, border: '1px solid #fee2e2', background: '#fff', color: '#ef4444', fontWeight: 600, fontSize: 15, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <LogOut size={18} /> Logout
      </button>
    </div>
  )
}

function ProfileRow({ icon, label, value, last }: { icon: React.ReactNode; label: string; value: string; last?: boolean }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', borderBottom: last ? 'none' : '1px solid #f1f5f9' }}>
      <div style={{ color: '#6366f1' }}>{icon}</div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 11, color: '#94a3b8' }}>{label}</div>
        <div style={{ fontSize: 14, fontWeight: 500, color: '#1e293b' }}>{value}</div>
      </div>
    </div>
  )
}
