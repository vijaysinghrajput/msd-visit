# Mobile App Architecture Analysis & Documentation

## Overview
This document provides a comprehensive analysis of the **mudrabase-branch-expense** and **mudrabase-opration-app** mobile applications, detailing their architecture, patterns, data flows, and business logic to guide the development of **mudrabase-finance-portal**.

---

## Table of Contents
1. [Technology Stack](#technology-stack)
2. [Architecture Patterns](#architecture-patterns)
3. [Folder Structure](#folder-structure)
4. [State Management](#state-management)
5. [Service Layer Architecture](#service-layer-architecture)
6. [Type System](#type-system)
7. [Dashboard Architecture](#dashboard-architecture)
8. [Business Logic Patterns](#business-logic-patterns)
9. [Finance Portal Implementation Guide](#finance-portal-implementation-guide)

---

## 1. Technology Stack

### Common Dependencies (Both Apps)
```json
{
  "react-native": "0.81.5",
  "react": "19.1.0",
  "@supabase/supabase-js": "^2.80.0",
  "@tanstack/react-query": "^5.90.7",
  "zustand": "^5.0.1",
  "react-native-paper": "^5.14.5",
  "@react-navigation/native": "^7.1.8",
  "@aws-sdk/client-s3": "^3.930.0",
  "date-fns": "^4.1.0",
  "expo": "~54.0.x"
}
```

### Key Technologies
- **Frontend**: React Native with Expo
- **State Management**: Zustand (lightweight, hooks-based)
- **Data Fetching**: TanStack Query (React Query)
- **Database**: Supabase (PostgreSQL)
- **File Storage**: AWS S3
- **UI Components**: React Native Paper (Material Design)
- **Navigation**: React Navigation v7
- **Date Handling**: date-fns

---

## 2. Architecture Patterns

### 2.1 Service Layer Pattern
Both apps use a **service layer** to encapsulate all business logic and API calls:

```typescript
// Service Structure
class ServiceName {
  async getAll(filters?: FilterType): Promise<EntityType[]>
  async getById(id: string): Promise<EntityType | null>
  async create(data: CreateType): Promise<EntityType>
  async update(id: string, updates: UpdateType): Promise<EntityType>
  async delete(id: string): Promise<void>
  // Business-specific methods
  async submitForApproval(id: string): Promise<EntityType>
  async approve(id: string): Promise<EntityType>
  async reject(id: string, reason: string): Promise<EntityType>
}
```

### 2.2 State Management Strategy
**Zustand** for global auth state:
```typescript
// auth.store.ts
type AuthState = {
  session: Session | null
  status: 'idle' | 'checking' | 'authenticated' | 'unauthenticated'
  setSession: (session: Session | null) => void
  setStatus: (status: AuthStatus) => void
  reset: () => void
}
```

**React Query** for server state:
- Automatic caching
- Background refetching
- Optimistic updates
- Stale-while-revalidate

### 2.3 Component Architecture
```
Screen Components (Smart)
  ├── Dashboard Components (Presentational)
  ├── Form Components (Controlled)
  ├── List Components (Data Display)
  └── Common Components (Reusable)
```

---

## 3. Folder Structure

Both apps follow identical structure:

```
src/
├── app/
│   ├── App.tsx              # Root app component
│   └── navigation/          # Navigation configuration
├── components/
│   ├── common/              # Reusable UI components
│   ├── dashboard/           # Dashboard-specific components
│   └── forms/               # Form components
├── config/
│   └── roles.ts             # Role-based access control
├── hooks/
│   ├── useAuth.ts           # Authentication hook
│   └── useProfile.ts        # User profile hook
├── screens/
│   ├── auth/                # Login, signup screens
│   ├── expenses/            # Branch expense screens
│   ├── operations/          # Operations screens
│   └── profile/             # Profile management
├── services/
│   ├── api/                 # API endpoints
│   ├── *.service.ts         # Domain services
│   └── supabase.ts          # Supabase client
├── store/
│   ├── auth.store.ts        # Auth state (Zustand)
│   └── notification.store.ts
├── types/
│   └── *.types.ts           # TypeScript type definitions
└── utils/
    └── helpers.ts           # Utility functions
```

---

## 4. State Management

### 4.1 Zustand Store (Auth)
```typescript
// Minimal global state - only auth
export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  status: 'checking',
  setSession: (session) => set({ 
    session, 
    status: session ? 'authenticated' : 'unauthenticated' 
  }),
  setStatus: (status) => set({ status }),
  reset: () => set({ session: null, status: 'unauthenticated' }),
}))
```

### 4.2 React Query for Server State
```typescript
// Example usage in services
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'

// Query
const { data, isLoading, error } = useQuery({
  queryKey: ['expenses', branchId],
  queryFn: () => expenseService.getBranchExpenses(branchId),
  staleTime: 1000 * 60, // 1 minute
})

// Mutation
const { mutate, isPending } = useMutation({
  mutationFn: expenseService.createExpense,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['expenses'] })
  },
})
```

---

## 5. Service Layer Architecture

### 5.1 Branch Expense Service
**File**: `branch-expense.service.ts`

#### Core Methods
1. **CRUD Operations**
   ```typescript
   getExpenseCategories(): Promise<ExpenseCategory[]>
   getBranchExpenses(branchId, filters?): Promise<BranchExpense[]>
   getAllExpenses(filters?): Promise<BranchExpense[]>
   getExpenseById(expenseId): Promise<BranchExpense | null>
   createExpense(expense): Promise<BranchExpense>
   updateExpense(expenseId, updates): Promise<BranchExpense>
   ```

2. **Workflow Methods**
   ```typescript
   submitExpense(expenseId): Promise<BranchExpense>
   approveExpense(expenseId): Promise<BranchExpense>
   rejectExpense(expenseId, reason): Promise<BranchExpense>
   markAsPaid(expenseId, paymentDetails): Promise<BranchExpense>
   ```

3. **Analytics Methods**
   ```typescript
   getMonthlyLimitStatus(branchId): Promise<LimitStatus>
   getCategorySpending(branchId): Promise<CategorySpending[]>
   getExpenseSummary(branchId, period): Promise<ExpenseSummary>
   ```

#### Key Patterns
- **Auto-populate creator info** from Supabase auth
- **Status transitions** with validation
- **Filter building** with query chaining
- **Error handling** at service level

### 5.2 Operations Service
**File**: `operations.service.ts`

Organized as **multiple service objects** by domain:

```typescript
export const purchaseOrderService = {
  getAll(filters?): Promise<PurchaseOrder[]>,
  getById(id): Promise<PurchaseOrder>,
  getItems(purchaseOrderId): Promise<PurchaseOrderItem[]>,
  updateStatus(id, status): Promise<PurchaseOrder>,
  updatePaymentStatus(id, payment_status, amount_paid?): Promise<PurchaseOrder>,
  getStatistics(): Promise<Stats>,
}

export const shipmentService = {
  getAll(filters?): Promise<Shipment[]>,
  getById(id): Promise<Shipment>,
  updateStatus(id, status): Promise<Shipment>,
  updateLocation(id, lat, lng): Promise<Shipment>,
  getActiveShipments(): Promise<Shipment[]>,
}

export const installationService = {
  getAll(filters?): Promise<Installation[]>,
  getById(id): Promise<Installation>,
  getMaterials(installationId): Promise<InstallationMaterial[]>,
  updateStatus(id, status): Promise<Installation>,
  addPhotos(installationId, photos): Promise<void>,
}
```

---

## 6. Type System

### 6.1 Branch Expense Types
```typescript
// Status enums
type ExpenseStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'paid'
type PaymentStatus = 'Pending' | 'Paid' | 'Failed' | 'Cancelled'
type PaymentMode = 'Cash' | 'Bank Transfer' | 'Cheque' | 'UPI' | 'Card' | 'Petty Cash' | 'Other'

// Expense categories (branch-only expenses)
type ExpenseType = 
  | 'rent' | 'electricity' | 'water' | 'internet'
  | 'food_canteen' | 'stationery' | 'printing' | 'office_supplies'
  | 'cleaning' | 'maintenance' | 'transportation_local'
  | 'telephone' | 'courier' | 'other'

// Main entity
interface BranchExpense {
  id: string
  expense_number: string
  branch_id: string
  expense_date: string
  category_id: string | null
  expense_type: ExpenseType
  sub_category?: string
  amount: number
  description: string
  notes?: string
  
  // Vendor
  vendor_id?: string
  
  // Payment
  payment_mode?: PaymentMode
  payment_reference?: string
  payment_date?: string
  payment_status?: PaymentStatus
  
  // Attachments
  receipt_url?: string
  attachment_urls?: string[]
  
  // Workflow
  status: ExpenseStatus
  submitted_at?: string
  approved_by?: string
  approved_at?: string
  rejection_reason?: string
  
  // Audit
  created_by: string
  created_by_name?: string
  created_at: string
  updated_at: string
}

// DTOs
interface CreateBranchExpense { /* subset of fields */ }
interface UpdateBranchExpense { /* partial fields */ }
interface ExpenseFilters { /* filter criteria */ }
```

### 6.2 Operations Types
```typescript
interface PurchaseOrder {
  id: string
  po_number: string
  po_date: string
  distributor_id: string
  distributor_name: string
  to_warehouse_id?: string
  bill_number?: string
  bill_date?: string
  bill_amount?: number
  payment_status: 'pending' | 'partial' | 'paid' | 'overdue'
  status: 'draft' | 'ordered' | 'confirmed' | 'in_transit' | 'received' | 'completed' | 'cancelled'
  total_items: number
  total_quantity: number
  subtotal: number
  gst_amount: number
  total_amount: number
  expected_delivery_date?: string
  actual_delivery_date?: string
  created_by?: string
  created_by_name?: string
  notes?: string
  created_at: string
  updated_at: string
}

interface Shipment {
  id: string
  shipment_number: string
  shipment_type: 'distributor_to_warehouse' | 'distributor_to_site' | 'warehouse_to_site' | 'warehouse_to_warehouse'
  from_type: 'distributor' | 'warehouse'
  from_id: string
  from_name?: string
  to_type: 'warehouse' | 'site'
  to_id: string
  to_name?: string
  to_address?: string
  vehicle_id?: string
  total_cost?: number
  payment_status?: 'pending' | 'paid' | 'cancelled'
  status: 'scheduled' | 'in_transit' | 'completed' | 'delivered' | 'cancelled'
  dispatch_date?: string
  expected_delivery_date?: string
  actual_delivery_date?: string
  notes?: string
  created_at: string
  updated_at: string
}

interface Installation {
  id: string
  installation_number?: string
  lead_id?: string
  customer_name: string
  customer_phone?: string
  customer_address?: string
  system_capacity?: number
  installation_team_id?: string
  team_name?: string
  status: 'scheduled' | 'in_progress' | 'completed' | 'on_hold' | 'cancelled'
  scheduled_date?: string
  start_date?: string
  completion_date?: string
  branch_id?: string
  notes?: string
  created_at: string
  updated_at: string
}
```

---

## 7. Dashboard Architecture

### 7.1 Branch Expense Dashboard Pattern

**Components Used**:
```typescript
// ExpenseDashboardScreen.tsx
├── ExpenseStatCard           // Metric cards (total, approved, pending)
├── DateFilterTabs            // Today, Week, Month, All filters
├── MonthlyLimitCard          // Budget tracking
├── CategoryBreakdown         // Pie chart / bar chart by category
├── VendorStats               // Top vendors analysis
├── RecentExpensesList        // Latest 10 expenses
├── QuickActionsBar           // Quick create buttons
└── CategoryLimitAlerts       // Budget alerts
```

**Data Loading Strategy**:
```typescript
const loadDashboardData = async () => {
  // 1. Load all data in PARALLEL
  const [limitData, categoryData, allExpenses, vendors] = await Promise.all([
    branchExpenseService.getMonthlyLimitStatus(branchId),
    branchExpenseService.getCategorySpending(branchId),
    branchExpenseService.getBranchExpenses(branchId),
    branchVendorService.getBranchVendors(branchId),
  ])
  
  // 2. Filter client-side by date range
  const filteredExpenses = allExpenses.filter(exp => {
    const expDate = new Date(exp.expense_date)
    return expDate >= startDate && expDate <= endDate
  })
  
  // 3. Process data for visualization
  const breakdown = processCategoryBreakdown(filteredExpenses, categoryData)
  const vendorStats = processVendorStats(filteredExpenses, vendors)
  const recentExpenses = filteredExpenses
    .sort((a, b) => new Date(b.expense_date) - new Date(a.expense_date))
    .slice(0, 10)
  
  // 4. Calculate aggregate stats
  const stats = {
    total_count: filteredExpenses.length,
    total_amount: sum(filteredExpenses.map(e => e.amount)),
    approved_count: filteredExpenses.filter(e => e.status === 'approved').length,
    // ... more calculations
  }
}
```

**Date Filter Pattern**:
```typescript
const getDateRange = () => {
  const now = new Date()
  switch (dateFilter) {
    case 'today': return { start: startOfDay(now), end: now }
    case 'week': return { start: startOfWeek(now), end: now }
    case 'month': return { start: startOfMonth(now), end: now }
    case 'all': return { start: new Date('2020-01-01'), end: now }
  }
}
```

### 7.2 Operations Dashboard Pattern

**Simpler Structure**:
```typescript
// DashboardScreen.tsx
├── DashboardHeader           // Title and subtitle
├── QuickActionsGrid          // 6-8 action buttons
├── StatsCard (multiple)      // Individual metric cards
└── RefreshControl            // Pull-to-refresh
```

**Data Loading**:
```typescript
const loadDashboardData = async () => {
  // Load from MULTIPLE tables
  const { data: shipments } = await supabase
    .from('solar_shipments')
    .select('status')
  
  const { data: installations } = await supabase
    .from('installations')
    .select('status')
  
  const { data: netMetering } = await supabase
    .from('net_metering')
    .select('id, lead_id, electricity_agreement_date, net_metering_date, net_meter_installation_date')
  
  // Calculate stats by filtering arrays
  const shipmentStats = {
    total: shipments?.length || 0,
    scheduled: shipments?.filter(s => s.status === 'scheduled').length || 0,
    in_transit: shipments?.filter(s => s.status === 'in_transit').length || 0,
    delivered: shipments?.filter(s => s.status === 'delivered').length || 0,
  }
  
  // Store in state
  setStats({ shipments: shipmentStats, ... })
}
```

---

## 8. Business Logic Patterns

### 8.1 Approval Workflow

**3-Stage Process**:
1. **Draft** → User creates expense
2. **Pending** → User submits for approval
3. **Approved/Rejected** → Manager reviews
4. **Paid** → Finance marks as paid

**Implementation**:
```typescript
// Submit for approval
async submitExpense(expenseId: string): Promise<BranchExpense> {
  return this.updateExpense(expenseId, { status: 'pending' })
}

// Approve
async approveExpense(expenseId: string): Promise<BranchExpense> {
  const { data: userData } = await supabase.auth.getUser()
  
  const { data, error } = await supabase
    .from('branch_expenses')
    .update({
      status: 'approved',
      approved_by: userData.user?.id,
      approved_at: new Date().toISOString(),
      payment_status: 'Pending',  // Auto-set payment status
    })
    .eq('id', expenseId)
    .select()
    .single()
  
  if (error) throw error
  return data
}

// Reject
async rejectExpense(expenseId: string, reason: string): Promise<BranchExpense> {
  const { data: userData } = await supabase.auth.getUser()
  
  return this.updateExpense(expenseId, {
    status: 'rejected',
    approved_by: userData.user?.id,
    approved_at: new Date().toISOString(),
    rejection_reason: reason,
  })
}

// Mark as paid
async markAsPaid(expenseId: string, paymentDetails?): Promise<BranchExpense> {
  return this.updateExpense(expenseId, {
    status: 'paid',
    payment_status: 'Paid',
    payment_date: paymentDetails?.payment_date || new Date().toISOString(),
    payment_mode: paymentDetails?.payment_mode,
    payment_reference: paymentDetails?.payment_reference,
  })
}
```

### 8.2 Filter Pattern

**Flexible Query Building**:
```typescript
async getBranchExpenses(branchId: string, filters?: ExpenseFilters) {
  let query = supabase
    .from('branch_expenses')
    .select('*')
    .eq('branch_id', branchId)
    .order('expense_date', { ascending: false })
  
  // Apply filters conditionally
  if (filters?.status) {
    query = query.eq('status', filters.status)
  }
  if (filters?.expense_type) {
    query = query.eq('expense_type', filters.expense_type)
  }
  if (filters?.date_from) {
    query = query.gte('expense_date', filters.date_from)
  }
  if (filters?.date_to) {
    query = query.lte('expense_date', filters.date_to)
  }
  if (filters?.min_amount) {
    query = query.gte('amount', filters.min_amount)
  }
  if (filters?.max_amount) {
    query = query.lte('amount', filters.max_amount)
  }
  if (filters?.vendor_id) {
    query = query.eq('vendor_id', filters.vendor_id)
  }
  
  const { data, error } = await query
  if (error) throw error
  return data || []
}
```

### 8.3 Auto-populate Pattern

**Creator Information**:
```typescript
async createExpense(expense: CreateBranchExpense): Promise<BranchExpense> {
  const { data: userData } = await supabase.auth.getUser()
  
  const expenseData = {
    ...expense,
    created_by: userData.user?.id,
    created_by_name: userData.user?.user_metadata?.full_name || userData.user?.email,
    status: expense.status || 'draft',  // Default status
  }
  
  const { data, error } = await supabase
    .from('branch_expenses')
    .insert(expenseData)
    .select()
    .single()
  
  if (error) throw error
  return data
}
```

---

## 9. Finance Portal Implementation Guide

### 9.1 Recommended Architecture

Apply mobile app patterns to web (Next.js):

```
src/
├── app/
│   ├── dashboard/
│   │   ├── page.tsx                      # Dashboard with stats
│   │   └── finance/
│   │       ├── leads/
│   │       │   ├── page.tsx              # List view
│   │       │   ├── [id]/page.tsx         # Detail view
│   │       │   └── new/page.tsx          # Create form
│   │       ├── applications/
│   │       │   ├── page.tsx              # List view
│   │       │   ├── [id]/page.tsx         # Detail view
│   │       │   └── new/page.tsx          # Create form
│   │       ├── products/
│   │       ├── partners/
│   │       └── accounting/
│   └── api/                              # API routes (if needed)
├── components/
│   ├── dashboard/                        # Dashboard components
│   ├── finance/                          # Finance-specific components
│   └── ui/                               # Reusable UI components
├── lib/
│   ├── supabaseClient.ts                 # Supabase client
│   └── utils.ts                          # Utilities
├── services/
│   ├── finance-lead.service.ts
│   ├── finance-application.service.ts
│   ├── finance-product.service.ts
│   └── finance-partner.service.ts
├── types/
│   ├── finance-lead.types.ts
│   ├── finance-application.types.ts
│   └── common.types.ts
├── hooks/
│   ├── useAuth.ts
│   └── useFinanceData.ts
└── config/
    ├── roles.ts
    └── menuConfig.ts
```

### 9.2 Service Implementation

Create services following mobile app patterns:

**`finance-lead.service.ts`**:
```typescript
import { supabase } from '@/lib/supabaseClient'
import type { 
  FinanceLead, 
  CreateFinanceLead, 
  UpdateFinanceLead,
  LeadFilters 
} from '@/types/finance-lead.types'

class FinanceLeadService {
  async getAll(filters?: LeadFilters): Promise<FinanceLead[]> {
    let query = supabase
      .from('finance_leads')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (filters?.status) {
      query = query.eq('status', filters.status)
    }
    if (filters?.product_category_id) {
      query = query.eq('product_category_id', filters.product_category_id)
    }
    if (filters?.date_from) {
      query = query.gte('created_at', filters.date_from)
    }
    
    const { data, error } = await query
    if (error) throw error
    return data || []
  }
  
  async getById(id: string): Promise<FinanceLead | null> {
    const { data, error } = await supabase
      .from('finance_leads')
      .select('*')
      .eq('id', id)
      .single()
    
    if (error) throw error
    return data
  }
  
  async create(lead: CreateFinanceLead): Promise<FinanceLead> {
    const { data, error } = await supabase
      .from('finance_leads')
      .insert(lead)
      .select()
      .single()
    
    if (error) throw error
    return data
  }
  
  async update(id: string, updates: UpdateFinanceLead): Promise<FinanceLead> {
    const { data, error } = await supabase
      .from('finance_leads')
      .update(updates)
      .eq('id', id)
      .select()
      .single()
    
    if (error) throw error
    return data
  }
  
  async getStatistics() {
    const { data, error } = await supabase.rpc('get_finance_lead_stats')
    if (error) throw error
    return data
  }
}

export const financeLeadService = new FinanceLeadService()
```

### 9.3 Type Definitions

**`finance-lead.types.ts`**:
```typescript
export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'rejected'

export interface FinanceLead {
  id: string
  lead_number: string
  customer_name: string
  mobile: string
  email?: string
  address?: string
  city?: string
  state?: string
  pincode?: string
  product_category_id?: string
  product_id?: string
  loan_amount?: number
  tenure_months?: number
  status: LeadStatus
  source?: string
  assigned_to?: string
  branch_id?: string
  notes?: string
  created_by: string
  created_at: string
  updated_at: string
}

export interface CreateFinanceLead {
  customer_name: string
  mobile: string
  email?: string
  address?: string
  city?: string
  state?: string
  pincode?: string
  product_category_id?: string
  product_id?: string
  loan_amount?: number
  tenure_months?: number
  source?: string
  assigned_to?: string
  branch_id?: string
  notes?: string
}

export interface UpdateFinanceLead extends Partial<CreateFinanceLead> {
  status?: LeadStatus
}

export interface LeadFilters {
  status?: LeadStatus
  product_category_id?: string
  date_from?: string
  date_to?: string
  branch_id?: string
  assigned_to?: string
}
```

### 9.4 Dashboard Implementation

**Pattern from Mobile Apps**:
```typescript
// app/dashboard/page.tsx
'use client'

import { useState, useEffect } from 'react'
import { Card, Row, Col, Statistic, Table } from 'antd'
import { financeLeadService } from '@/services/finance-lead.service'
import { financeApplicationService } from '@/services/finance-application.service'

interface DashboardStats {
  total_leads: number
  active_leads: number
  converted_leads: number
  total_applications: number
  pending_applications: number
  approved_applications: number
  rejected_applications: number
  total_approved_amount: number
}

export default function FinanceDashboard() {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState<DashboardStats>({
    total_leads: 0,
    active_leads: 0,
    converted_leads: 0,
    total_applications: 0,
    pending_applications: 0,
    approved_applications: 0,
    rejected_applications: 0,
    total_approved_amount: 0,
  })
  const [recentApplications, setRecentApplications] = useState([])
  
  useEffect(() => {
    loadDashboardData()
  }, [])
  
  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // Load in parallel (mobile app pattern)
      const [leads, applications] = await Promise.all([
        financeLeadService.getAll(),
        financeApplicationService.getAll(),
      ])
      
      // Calculate stats
      const approved = applications.filter(a => a.status === 'approved' || a.status === 'disbursed')
      const pending = applications.filter(a => a.status === 'pending' || a.status === 'submitted')
      
      setStats({
        total_leads: leads.length,
        active_leads: leads.filter(l => ['new', 'contacted', 'qualified'].includes(l.status)).length,
        converted_leads: leads.filter(l => l.status === 'converted').length,
        total_applications: applications.length,
        pending_applications: pending.length,
        approved_applications: approved.length,
        rejected_applications: applications.filter(a => a.status === 'rejected').length,
        total_approved_amount: approved.reduce((sum, a) => sum + (a.loan_amount || 0), 0),
      })
      
      // Recent applications
      setRecentApplications(
        applications
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 10)
      )
    } catch (error) {
      console.error('Dashboard error:', error)
    } finally {
      setLoading(false)
    }
  }
  
  return (
    <div style={{ padding: 24 }}>
      <h2>Finance Dashboard</h2>
      
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic 
              title="Total Leads" 
              value={stats.total_leads} 
              valueStyle={{ color: '#1890ff' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic 
              title="Pending Applications" 
              value={stats.pending_applications} 
              valueStyle={{ color: '#faad14' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic 
              title="Approved Applications" 
              value={stats.approved_applications} 
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
        
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic 
              title="Total Approved Amount" 
              value={stats.total_approved_amount} 
              prefix="₹"
              valueStyle={{ color: '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>
      
      <Card title="Recent Applications" style={{ marginTop: 24 }}>
        <Table 
          dataSource={recentApplications}
          columns={[
            { title: 'Application #', dataIndex: 'application_number' },
            { title: 'Customer', dataIndex: 'customer_name' },
            { title: 'Amount', dataIndex: 'loan_amount', render: (v) => `₹${v?.toLocaleString()}` },
            { title: 'Status', dataIndex: 'status' },
          ]}
          rowKey="id"
          pagination={{ pageSize: 10 }}
        />
      </Card>
    </div>
  )
}
```

---

## Key Takeaways

### ✅ Do's (From Mobile Apps)
1. **Use service layer** for all business logic
2. **Parallel data loading** with Promise.all()
3. **Filter building** with conditional query chaining
4. **Auto-populate** creator info from auth
5. **Status workflows** with dedicated methods
6. **Client-side filtering** for date ranges
7. **Calculate stats** from filtered data
8. **Type everything** with TypeScript
9. **Consistent naming** (get/create/update/delete)
10. **Error handling** at service level

### ❌ Don'ts
1. Don't mix business logic in components
2. Don't load data sequentially (use Promise.all)
3. Don't hardcode filters (build dynamically)
4. Don't forget audit fields (created_by, created_at)
5. Don't skip error handling
6. Don't use global state for server data (use React Query/SWR)

### 🎯 Finance Portal Next Steps
1. Create service files for all finance domains
2. Define TypeScript types for all entities
3. Implement dashboard with parallel loading
4. Build list/detail/form screens per domain
5. Add approval workflows
6. Implement filters and search
7. Add data visualization components
8. Configure role-based access control

---

**Document Version**: 1.0  
**Last Updated**: December 29, 2025  
**Author**: Architecture Analysis Team
