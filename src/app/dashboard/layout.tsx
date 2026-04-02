'use client'

import { useEffect, useState } from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { Spin } from 'antd'
import { authProvider } from '../../lib/authProvider'
import { LayoutDashboard, ClipboardList, UserCheck, User, LogOut } from 'lucide-react'

const NAV_ITEMS = [
  { key: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { key: '/dashboard/visits', label: 'Visits', icon: ClipboardList },
  { key: '/dashboard/my-visits', label: 'My Visits', icon: UserCheck },
  { key: '/dashboard/profile', label: 'Profile', icon: User },
]

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    authProvider.check().then((r: any) => {
      if (!r.authenticated) { router.push('/login'); return }
      const u = JSON.parse(localStorage.getItem('user') || '{}')
      if (!u.id) { router.push('/login'); return }
      setUser(u)
      setLoading(false)
    }).catch(() => router.push('/login'))
  }, [router])

  const handleLogout = async () => {
    await authProvider.logout()
    router.push('/login')
  }

  if (loading) return <div className="app-loading"><Spin size="large" /></div>

  return (
    <div className="app-shell">
      {/* Header */}
      <div className="app-header">
        <div>
          <div className="app-header-title">📋 Visit CRM</div>
          <div className="app-header-sub">{user?.name || 'User'} • {user?.role?.replace(/_/g, ' ')}</div>
        </div>
        <button onClick={handleLogout} style={{ background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 10, padding: '8px 12px', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12 }}>
          <LogOut size={16} /> Logout
        </button>
      </div>

      {/* Page Content */}
      <div className="app-page">
        {children}
      </div>

      {/* Bottom Navigation */}
      <div className="bottom-nav">
        {NAV_ITEMS.map(item => {
          const Icon = item.icon
          const isActive = pathname === item.key
          return (
            <button key={item.key} className={`bottom-nav-item ${isActive ? 'active' : ''}`} onClick={() => router.push(item.key)}>
              <Icon size={22} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
