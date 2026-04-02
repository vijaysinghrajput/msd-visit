'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Form, Input, Button, message, Spin } from 'antd'
import { MailOutlined, LockOutlined } from '@ant-design/icons'
import { authProvider } from '../../lib/authProvider'

export default function LoginPage() {
  const [form] = Form.useForm()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [checking, setChecking] = useState(true)
  const router = useRouter()

  useEffect(() => {
    authProvider.check().then((r: any) => {
      if (r.authenticated) router.push('/dashboard')
      else setChecking(false)
    }).catch(() => setChecking(false))
  }, [router])

  const handleLogin = async (values: { email: string; password: string }) => {
    setLoading(true)
    setError(null)
    try {
      const result = await authProvider.login(values)
      if (result.success) {
        setTimeout(() => router.push('/dashboard'), 100)
      } else {
        setError(result.error?.message || 'Login failed')
      }
    } catch (err: any) {
      setError(err.message || 'Login error')
    } finally {
      setLoading(false)
    }
  }

  if (checking) return <div className="app-loading"><Spin size="large" /></div>

  return (
    <div style={{ minHeight: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a78bfa 100%)', padding: 16 }}>
      <div style={{ width: '100%', maxWidth: 400, background: '#fff', borderRadius: 20, overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', padding: '32px 24px', textAlign: 'center', color: '#fff' }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>📋</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>Visit CRM</div>
          <div style={{ fontSize: 13, opacity: 0.85, marginTop: 4 }}>Visit Enquiry Management</div>
        </div>

        <div style={{ padding: '24px 20px 28px' }}>
          {error && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 10, fontSize: 13, marginBottom: 16 }}>
              {error}
            </div>
          )}

          <Form form={form} layout="vertical" onFinish={handleLogin} size="large">
            <Form.Item name="email" rules={[{ required: true, message: 'Enter email' }, { type: 'email' }]}>
              <Input prefix={<MailOutlined style={{ color: '#9ca3af' }} />} placeholder="Email" style={{ borderRadius: 12, height: 48 }} />
            </Form.Item>
            <Form.Item name="password" rules={[{ required: true, message: 'Enter password' }]}>
              <Input.Password prefix={<LockOutlined style={{ color: '#9ca3af' }} />} placeholder="Password" style={{ borderRadius: 12, height: 48 }} />
            </Form.Item>
            <Button type="primary" htmlType="submit" loading={loading} block
              style={{ height: 48, borderRadius: 12, background: '#6366f1', borderColor: '#6366f1', fontWeight: 600, fontSize: 15 }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </Form>

          <div style={{ textAlign: 'center', marginTop: 20, fontSize: 11, color: '#9ca3af' }}>
            © 2026 Mudrabase Visit CRM
          </div>
        </div>
      </div>
    </div>
  )
}
