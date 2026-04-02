# Solar CRM - 42 Status Workflow System

## Overview

This document describes the comprehensive 42-status workflow system for managing solar leads from initial contact through project completion, including subsidy processing.

## Business Rules

### Subsidy Eligibility
A lead is eligible for subsidy when:
- **Category**: Residential
- **System Type**: On-Grid OR Hybrid

If either condition is not met, the lead follows the **Non-Subsidy Workflow**.

## Workflow Stages

### 1. Initial Stage (6 Statuses)
Common to all leads regardless of subsidy eligibility.

| Status | Description | Next Possible Status |
|--------|-------------|---------------------|
| `new` | Lead created in system | `contacted` |
| `contacted` | Initial customer contact made | `site_survey_scheduled`, `on_hold`, `cancelled` |
| `site_survey_scheduled` | Site visit scheduled | `site_survey_completed`, `cancelled` |
| `site_survey_completed` | Site survey done, details recorded | `quotation_sent` |
| `quotation_sent` | Quotation shared with customer | `quotation_approved`, `rejected` |
| `quotation_approved` | Customer approved quotation | **See branch below** |

**After Quotation Approved:**
- **If Subsidy Eligible**: → `pm_portal_login_pending`
- **If NOT Subsidy Eligible**: → `finance_required` OR `cash_payment_pending`

---

### 2. PM Surya Ghar Portal (4 Statuses)
**Only for Subsidy Eligible Leads** (Residential + On-Grid/Hybrid)

| Status | Description | Database Table | Next Status |
|--------|-------------|----------------|-------------|
| `pm_portal_login_pending` | Awaiting PM Surya portal registration | `lead_pm_suryaghar` | `pm_portal_registered` |
| `pm_portal_registered` | Registered on PM Surya portal | `lead_pm_suryaghar` | `pm_feasibility_pending` |
| `pm_feasibility_pending` | Feasibility report submitted, awaiting approval | `lead_pm_suryaghar` | `pm_feasibility_approved`, `rejected` |
| `pm_feasibility_approved` | Feasibility approved by authorities | `lead_pm_suryaghar` | `finance_required` OR `cash_payment_pending` |

**Data Captured:**
- Portal login ID and password hint
- Consumer number
- DISCOM name
- Application number
- Feasibility status and dates
- Sanction load (kW)

---

### 3. Finance Route (5 Statuses)
Used when customer opts for bank/NBFC financing.

| Status | Description | Database Table | Next Status |
|--------|-------------|----------------|-------------|
| `finance_required` | Customer needs financing | - | `finance_application_submitted` |
| `finance_application_submitted` | Applications submitted to banks/NBFCs | `lead_payments` | `finance_under_review` |
| `finance_under_review` | Bank reviewing application | `lead_payments` | `finance_approved`, `rejected` |
| `finance_approved` | Loan approved by bank | `lead_payments` | `finance_disbursed` |
| `finance_disbursed` | Funds disbursed to vendor/customer | `lead_payments` | `installation_scheduled` |

**Multiple Bank Applications:**
- One lead can have multiple finance applications
- Each bank application is a separate row in `lead_payments`
- Track: Bank name, IFSC, sanctioned amount, disbursed amount, pending amount, account details

**Data Captured per Bank:**
```typescript
{
  payment_type: 'finance',
  bank_name: string,
  ifsc_code: string,
  sanctioned_amount: number,
  disbursed_amount: number,
  pending_amount: number,
  disbursement_date: Date,
  account_number: string,
  vendor_name: string,
  approval_status: 'pending' | 'approved' | 'rejected'
}
```

---

### 4. Cash Payment Route (3 Statuses)
Alternative to finance - customer pays directly.

| Status | Description | Database Table | Next Status |
|--------|-------------|----------------|-------------|
| `cash_payment_pending` | Awaiting payment from customer | `lead_payments` | `cash_advance_received` |
| `cash_advance_received` | Partial payment received | `lead_payments` | `cash_full_payment_received`, `installation_scheduled` |
| `cash_full_payment_received` | Full payment received | `lead_payments` | `installation_scheduled` |

**Payment Modes:**
- Cash
- Cheque
- Online Transfer
- UPI

**Data Captured:**
```typescript
{
  payment_type: 'cash',
  total_amount: number,
  paid_amount: number,
  pending_cash_amount: number,
  payment_mode: 'cash' | 'cheque' | 'online' | 'upi',
  payment_date: Date,
  payment_reference: string
}
```

---

### 5. Installation (3 Statuses)
Common to all leads after payment/finance.

| Status | Description | Next Status |
|--------|-------------|-------------|
| `installation_scheduled` | Installation team assigned, date set | `installation_in_progress` |
| `installation_in_progress` | Installation work ongoing | `installation_completed` |
| `installation_completed` | Solar system installed | **See branch below** |

**After Installation:**
- **If Subsidy Eligible**: → `net_meter_application_submitted`
- **If NOT Subsidy Eligible**: → `payout_pending`

---

### 6. Net Meter (4 Statuses)
**Only for Subsidy Eligible Leads**

| Status | Description | Database Table | Next Status |
|--------|-------------|----------------|-------------|
| `net_meter_application_submitted` | Application submitted to DISCOM | `lead_net_meter` | `net_meter_approved` |
| `net_meter_approved` | DISCOM approved net meter | `lead_net_meter` | `net_meter_installed` |
| `net_meter_installed` | Net meter physically installed | `lead_net_meter` | `system_commissioned` |
| `system_commissioned` | System generating electricity | `lead_net_meter` | `subsidy_application_pending` |

**Data Captured:**
- Application number and dates
- Meter number and type
- DISCOM name
- Agreement status and date
- Commissioning date
- First generation date
- Monthly generation (kWh)

---

### 7. Subsidy (5 Statuses)
**Only for Subsidy Eligible Leads after system is commissioned**

| Status | Description | Next Status |
|--------|-------------|-------------|
| `subsidy_application_pending` | Ready to apply for subsidy | `subsidy_documents_submitted` |
| `subsidy_documents_submitted` | All documents submitted | `subsidy_under_review` |
| `subsidy_under_review` | Government reviewing application | `subsidy_approved`, `rejected` |
| `subsidy_approved` | Subsidy sanctioned | `subsidy_disbursed` |
| `subsidy_disbursed` | Subsidy amount received | `payout_pending` |

**Integrated with existing `subsidy_claims` table**

---

### 8. Completion (3 Statuses)
Final stages common to all leads.

| Status | Description | Next Status |
|--------|-------------|-------------|
| `payout_pending` | Vendor/partner payment pending | `payout_completed` |
| `payout_completed` | All payments settled | `project_completed` |
| `project_completed` | Project closed successfully | - |

---

### 9. Other States (3 Statuses)
Status for exception cases.

| Status | Description | Can Move To |
|--------|-------------|-------------|
| `on_hold` | Lead temporarily paused | `contacted`, `cancelled` |
| `cancelled` | Lead cancelled by customer/company | - |
| `rejected` | Lead rejected (finance, subsidy, etc.) | - |

---

## Database Tables

### 1. `lead_status_history`
Tracks every status change with complete audit trail.

**Columns:**
- `id` - UUID primary key
- `lead_id` - Reference to leads table
- `old_status` - Previous status
- `new_status` - New status
- `changed_by` - User who made the change
- `changed_by_name` - Name for quick reference
- `changed_at` - Timestamp
- `notes` - Reason/comments
- `metadata` - Additional JSON data

**Purpose:** Complete audit trail of all status transitions.

---

### 2. `lead_payments`
Tracks both finance and cash payments. **Multiple records per lead allowed.**

**Columns:**
- `id` - UUID primary key
- `lead_id` - Reference to leads table
- `payment_type` - 'cash' or 'finance'

**Finance Fields:**
- `finance_application_id`
- `bank_name`
- `ifsc_code`
- `sanctioned_amount`
- `disbursed_amount`
- `disbursement_date`
- `pending_amount`
- `account_number`
- `vendor_name`
- `approval_status` - 'pending', 'approved', 'rejected'

**Cash Fields:**
- `total_amount`
- `paid_amount`
- `pending_cash_amount`
- `payment_mode` - 'cash', 'cheque', 'online', 'upi'
- `payment_date`
- `payment_reference`

**Purpose:** Track all payment transactions - both bank loans and cash payments.

---

### 3. `lead_pm_suryaghar`
PM Surya Ghar portal tracking. **One record per lead.**

**Columns:**
- `id` - UUID primary key
- `lead_id` - Reference to leads table (UNIQUE)
- `portal_login_id` - Login ID for PM portal
- `portal_password_hint` - Password hint
- `registration_date`
- `application_number`
- `consumer_number`
- `discom_name`
- `sanction_load_kw`
- `feasibility_status` - 'pending', 'approved', 'rejected'
- `feasibility_approval_date`
- `rejection_reason`
- `portal_status`
- `notes`

**Purpose:** Track PM Surya Ghar portal registration and feasibility approval.

---

### 4. `lead_net_meter`
Net meter application and installation tracking. **One record per lead.**

**Columns:**
- `id` - UUID primary key
- `lead_id` - Reference to leads table (UNIQUE)
- `application_number`
- `application_date`
- `approval_date`
- `installation_date`
- `meter_number`
- `meter_type`
- `discom_name`
- `agreement_signed` - Boolean
- `agreement_date`
- `commissioning_date`
- `first_generation_date`
- `monthly_generation_kwh`
- `notes`

**Purpose:** Track net meter application, approval, installation, and system commissioning.

---

## Workflow Diagrams

### Subsidy Eligible Flow (Residential + On-Grid/Hybrid)

```
New Lead
  ↓
Contacted
  ↓
Site Survey Scheduled
  ↓
Site Survey Completed
  ↓
Quotation Sent
  ↓
Quotation Approved
  ↓
PM Portal Login Pending ← PM SURYA STARTS
  ↓
PM Portal Registered
  ↓
PM Feasibility Pending
  ↓
PM Feasibility Approved ← PM SURYA ENDS
  ↓
┌─────────────────┬─────────────────┐
│                 │                 │
Finance Route     OR    Cash Route
│                 │                 │
Finance Required       Cash Payment Pending
│                 │                 │
Finance App       │    Cash Advance Received
Submitted         │                 │
│                 │    Cash Full Payment
Finance Under     │    Received
Review            │                 │
│                 │                 │
Finance Approved  │                 │
│                 │                 │
Finance Disbursed │                 │
│                 │                 │
└─────────────────┴─────────────────┘
          ↓
Installation Scheduled
          ↓
Installation In Progress
          ↓
Installation Completed
          ↓
Net Meter Application ← NET METER STARTS
Submitted
          ↓
Net Meter Approved
          ↓
Net Meter Installed
          ↓
System Commissioned ← NET METER ENDS
          ↓
Subsidy Application ← SUBSIDY STARTS
Pending
          ↓
Subsidy Documents
Submitted
          ↓
Subsidy Under Review
          ↓
Subsidy Approved
          ↓
Subsidy Disbursed ← SUBSIDY ENDS
          ↓
Payout Pending
          ↓
Payout Completed
          ↓
Project Completed
```

### Non-Subsidy Eligible Flow (Commercial OR Off-Grid)

```
New Lead
  ↓
Contacted
  ↓
Site Survey Scheduled
  ↓
Site Survey Completed
  ↓
Quotation Sent
  ↓
Quotation Approved
  ↓
┌─────────────────┬─────────────────┐
│                 │                 │
Finance Route     OR    Cash Route
│                 │                 │
(Same as above)   │   (Same as above)
│                 │                 │
└─────────────────┴─────────────────┘
          ↓
Installation Scheduled
          ↓
Installation In Progress
          ↓
Installation Completed
          ↓
Payout Pending ← NO PM SURYA, NO NET METER, NO SUBSIDY
          ↓
Payout Completed
          ↓
Project Completed
```

---

## Implementation Guide

### 1. Run Database Migration

```bash
# Execute the migration SQL
psql -h <host> -U <user> -d <database> -f database/migration_42_status_workflow.sql
```

Or use Supabase:
```bash
# Copy contents of migration_42_status_workflow.sql
# Paste into Supabase SQL Editor
# Run
```

### 2. Update Lead Status

When updating lead status:

```typescript
import { isSubsidyEligible, getNextStatuses } from '@/types/lead-new';

// Check if lead is subsidy eligible
const eligible = isSubsidyEligible(lead.solar_system_type, lead.grid_type);

// Get next possible statuses
const nextStatuses = getNextStatuses(lead.status, eligible);

// Update status and create history
await supabase.from('leads').update({ 
  status: newStatus 
}).eq('id', leadId);

await supabase.from('lead_status_history').insert({
  lead_id: leadId,
  old_status: currentStatus,
  new_status: newStatus,
  changed_by: userId,
  changed_by_name: userName,
  notes: 'Status updated by user',
  metadata: { /* any additional data */ }
});
```

### 3. Track Payments

**For Finance:**
```typescript
// Can add multiple banks for same lead
await supabase.from('lead_payments').insert({
  lead_id: leadId,
  payment_type: 'finance',
  bank_name: 'HDFC Bank',
  ifsc_code: 'HDFC0001234',
  sanctioned_amount: 500000,
  disbursed_amount: 500000,
  disbursement_date: '2025-11-13',
  pending_amount: 0,
  account_number: 'XXXXXX1234',
  vendor_name: 'Solar Vendor Pvt Ltd',
  approval_status: 'approved'
});
```

**For Cash:**
```typescript
await supabase.from('lead_payments').insert({
  lead_id: leadId,
  payment_type: 'cash',
  total_amount: 500000,
  paid_amount: 100000,
  pending_cash_amount: 400000,
  payment_mode: 'upi',
  payment_date: '2025-11-13',
  payment_reference: 'UPI/123456789'
});
```

### 4. Track PM Surya Portal

```typescript
await supabase.from('lead_pm_suryaghar').insert({
  lead_id: leadId,
  portal_login_id: 'PM123456',
  registration_date: '2025-11-13',
  application_number: 'APP/2025/001',
  consumer_number: 'CONS123456',
  discom_name: 'State DISCOM',
  sanction_load_kw: 5.0,
  feasibility_status: 'approved',
  feasibility_approval_date: '2025-11-20'
});
```

### 5. Track Net Meter

```typescript
await supabase.from('lead_net_meter').insert({
  lead_id: leadId,
  application_number: 'NM/2025/001',
  application_date: '2025-11-25',
  approval_date: '2025-12-01',
  installation_date: '2025-12-05',
  meter_number: 'MTR123456',
  meter_type: 'Bi-directional',
  discom_name: 'State DISCOM',
  agreement_signed: true,
  agreement_date: '2025-12-01',
  commissioning_date: '2025-12-06',
  first_generation_date: '2025-12-07',
  monthly_generation_kwh: 650
});
```

---

## Status Validation Rules

1. **PM Surya statuses** only available when:
   - `is_subsidy_eligible = true`
   - `solar_system_type = 'residential'`
   - `grid_type IN ('on_grid', 'hybrid')`

2. **Net Meter statuses** only available when:
   - `is_subsidy_eligible = true`

3. **Subsidy statuses** only available when:
   - `is_subsidy_eligible = true`
   - Net meter is commissioned

4. **Finance OR Cash** - mutually exclusive:
   - Lead can have EITHER finance payments OR cash payments
   - But not both simultaneously

5. **Multiple bank applications**:
   - One lead can apply to multiple banks
   - Each bank application is tracked separately
   - All can be approved, but typically one is selected for disbursement

---

## Key Features

✅ **42 comprehensive statuses** covering entire lifecycle  
✅ **Automatic subsidy eligibility** based on system type and category  
✅ **Complete audit trail** with status history  
✅ **Multiple bank applications** per lead  
✅ **Both finance and cash** payment tracking  
✅ **PM Surya portal** integration  
✅ **Net meter tracking** with generation data  
✅ **Subsidy workflow** from application to disbursement  
✅ **Row Level Security** on all tables  
✅ **Automatic timestamps** with triggers  

---

## Notes

- All new tables have RLS policies matching branch-based access
- Status history is automatically created on every status change
- Payment records can be updated as amounts are disbursed/received
- PM Surya and Net Meter tables have UNIQUE constraint on lead_id
- Lead can have multiple payment records for multiple banks
- Helper functions in TypeScript validate workflow transitions

---

## Support

For questions or issues, refer to:
- `src/types/lead-new.ts` - TypeScript types and helper functions
- `database/migration_42_status_workflow.sql` - Database schema
- `src/types/database.ts` - Supabase type definitions
