import { supabase } from '@/lib/supabaseClient'

export const visitService = {
  async getAll() {
    const { data, error } = await supabase
      .from('visits')
      .select('*, created_by_user:created_by(name, phone), assigned_to_user:assigned_to(name, phone), branch:branch_id(name)')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async getMyVisits(userId: string) {
    // Get visits where user is in assigned_to_ids array OR is the primary assigned_to
    const { data, error } = await supabase
      .from('visits')
      .select('*, created_by_user:created_by(name, phone), assigned_to_user:assigned_to(name, phone), branch:branch_id(name)')
      .or(`assigned_to.eq.${userId},assigned_to_ids.cs.["${userId}"]`)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async getCreatedByMe(userId: string) {
    const { data, error } = await supabase
      .from('visits')
      .select('*, created_by_user:created_by(name, phone), assigned_to_user:assigned_to(name, phone), branch:branch_id(name)')
      .eq('created_by', userId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async create(visit: Record<string, any>) {
    const ts = Date.now().toString().slice(-6)
    const { data, error } = await supabase
      .from('visits')
      .insert({
        visit_number: `VIS-${ts}`,
        customer_name: visit.customer_name,
        customer_mobile: visit.customer_mobile,
        customer_address: visit.customer_address || null,
        customer_city: visit.customer_city || null,
        customer_state: visit.customer_state || null,
        customer_pincode: visit.customer_pincode || null,
        category: visit.category || 'residential',
        system_type: visit.system_type || 'on_grid',
        system_size_kw: visit.system_size_kw ? parseFloat(visit.system_size_kw) : null,
        motor_hp: visit.motor_hp ? parseFloat(visit.motor_hp) : null,
        project_type: visit.project_type || null,
        visit_date: visit.visit_date || null,
        visit_time: visit.visit_time || null,
        visit_notes: visit.visit_notes || null,
        priority: visit.priority || 'normal',
        source: visit.source || 'walk_in',
        source_name: visit.source_name || null,
        created_by: visit.created_by,
        assigned_to: visit.assigned_to || null,
        assigned_to_ids: visit.assigned_to_ids || [],
        branch_id: visit.branch_id || null,
        status: 'new',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      })
      .select()
      .single()
    if (error) throw error
    return data
  },

  async update(id: string, updates: Record<string, any>) {
    const { data, error } = await supabase
      .from('visits')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async updateStatus(id: string, status: string, extras?: Record<string, any>) {
    const updates: Record<string, any> = { status, updated_at: new Date().toISOString() }
    if (status === 'visited') updates.visited_at = new Date().toISOString()
    if (status === 'converted' || status === 'closed') updates.completed_at = new Date().toISOString()
    if (extras) Object.assign(updates, extras)

    const { data, error } = await supabase
      .from('visits')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async addStatusNote(id: string, status: string, note: string, userId: string, userName: string) {
    // First get current visit to append to history
    const { data: visit } = await supabase.from('visits').select('status_history').eq('id', id).single()
    const history = visit?.status_history || []
    history.push({
      status,
      note,
      by: userId,
      by_name: userName,
      at: new Date().toISOString(),
    })

    const updates: Record<string, any> = {
      status,
      status_history: history,
      updated_at: new Date().toISOString(),
    }
    if (note) updates.last_note = note
    if (status === 'visited') updates.visited_at = new Date().toISOString()
    if (status === 'converted' || status === 'closed') updates.completed_at = new Date().toISOString()

    const { data, error } = await supabase
      .from('visits')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    if (error) throw error
    return data
  },

  async delete(id: string) {
    const { error } = await supabase.from('visits').delete().eq('id', id)
    if (error) throw error
  },

  async getUsers() {
    const { data, error } = await supabase
      .from('users')
      .select('id, name, phone, role, branch_id, is_active')
      .eq('is_active', true)
      .order('name')
    if (error) throw error
    return data || []
  },

  async getBranches() {
    const { data, error } = await supabase
      .from('branches')
      .select('id, name, city')
      .eq('is_active', true)
      .order('name')
    if (error) throw error
    return data || []
  },

  async getStats() {
    const { data, error } = await supabase.from('visits').select('*')
    if (error) throw error
    const visits = data || []
    const now = new Date()
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString()
    const thisMonth = visits.filter(v => v.created_at >= monthStart)

    return {
      total: visits.length,
      new: visits.filter(v => v.status === 'new').length,
      assigned: visits.filter(v => v.status === 'assigned').length,
      contacted: visits.filter(v => v.status === 'contacted').length,
      visit_scheduled: visits.filter(v => v.status === 'visit_scheduled').length,
      in_progress: visits.filter(v => ['on_the_way', 'in_progress'].includes(v.status)).length,
      visited: visits.filter(v => v.status === 'visited').length,
      interested: visits.filter(v => v.status === 'interested' || v.visit_outcome === 'interested').length,
      not_interested: visits.filter(v => v.status === 'not_interested' || v.visit_outcome === 'not_interested').length,
      follow_up: visits.filter(v => v.status === 'follow_up').length,
      quotation_sent: visits.filter(v => v.status === 'quotation_sent').length,
      converted: visits.filter(v => v.status === 'converted').length,
      closed: visits.filter(v => v.status === 'closed').length,
      cancelled: visits.filter(v => v.status === 'cancelled').length,
      thisMonth: thisMonth.length,
    }
  },
}
