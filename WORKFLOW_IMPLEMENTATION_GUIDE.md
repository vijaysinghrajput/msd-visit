# 42-Status Workflow Implementation Guide

## ✅ Implementation Complete

Your Solar CRM now has a comprehensive 42-status workflow system fully integrated into the lead management page!

## 🎯 What's Been Implemented

### 1. **Core Workflow System**
- ✅ **leadWorkflowManager.ts** - Backend workflow logic with status transitions, payment tracking, PM Surya, and net meter management
- ✅ **useLeadWorkflow.ts** - React hook providing easy-to-use API for all workflow operations
- ✅ **WorkflowTracker.tsx** - Visual workflow progress component with timeline and status tracking

### 2. **Lead Management Integration** (`/dashboard/solar/leads/page.tsx`)
- ✅ Integrated `useLeadWorkflow` hook for each lead
- ✅ Replaced old workflow tab with new `WorkflowTracker` component
- ✅ Added separate tabs for Payments, PM Surya, and Net Meter
- ✅ Status change validation with user-friendly error messages

### 3. **Form Components** (`WorkflowForms.tsx`)
- ✅ **PaymentForms** - Finance and Cash payment forms with automatic calculation
- ✅ **PMSuryaForm** - PM Surya Ghar portal data entry form
- ✅ **NetMeterForm** - Net meter tracking and commissioning form

### 4. **Table Updates** (`LeadsTable.tsx`)
- ✅ Integrated with `STATUS_LABELS` and `STATUS_COLORS` from type system
- ✅ Shows proper status labels for all 42 statuses
- ✅ Color-coded status tags

## 📋 How to Use the New Workflow System

### Opening a Lead
1. Click **Edit** on any lead in the table
2. Modal opens with 6 tabs:
   - **Details** - Lead information
   - **Documents** - Document management
   - **Workflow** - Visual workflow tracker
   - **Payments** - Finance & cash payments
   - **PM Surya** - PM Surya Ghar portal (subsidy-eligible only)
   - **Net Meter** - Net meter tracking (subsidy-eligible only)

### Changing Lead Status
1. Go to **Workflow** tab
2. View current stage and progress
3. Click on allowed next statuses (shown as buttons)
4. System validates if transition is allowed
5. Confirm the status change
6. Status updates automatically

### Adding Payments

#### Cash Payment:
1. Go to **Payments** tab
2. Select "Cash Payment" option
3. Fill in:
   - Total Amount (auto-filled from estimated cost)
   - Paid Amount
   - Payment Mode (Cash/UPI/Card/Bank Transfer/Cheque)
   - Payment Date
   - Payment Reference
   - Notes
4. Click "Add Cash Payment"

#### Finance Payment:
1. Go to **Payments** tab
2. Select "Finance" option
3. Fill in:
   - Bank Name
   - IFSC Code
   - Sanctioned Amount
   - Disbursed Amount (optional)
   - Account Number
   - Vendor Name
   - Notes
4. Click "Add Finance Application"
5. Can add multiple banks (for multiple loan applications)

### PM Surya Ghar (Subsidy Eligible Only)
1. Go to **PM Surya** tab
2. Fill in portal details:
   - Portal Login ID
   - Application Number
   - Consumer Number
   - DISCOM Name
   - Feasibility Status (Pending/Approved/Rejected)
   - Feasibility Approval Date
   - Notes
3. Click "Save PM Surya Details"

### Net Meter (Subsidy Eligible Only)
1. Go to **Net Meter** tab
2. Fill in meter details:
   - Application Number
   - Meter Number
   - Meter Type
   - DISCOM Name
   - Agreement Details
   - Commissioning Date
   - Monthly Generation (kWh)
   - Notes
3. Click "Save Net Meter Details"

## 🔄 Complete Workflow Flow

### For Subsidy-Eligible Leads (Residential + On-Grid/Hybrid):

```
Initial Stage (6 statuses)
├─ new → Lead created
├─ contacted → First contact made
├─ site_survey_scheduled → Survey scheduled
├─ site_survey_completed → Survey done
├─ quotation_prepared → Quote ready
└─ quotation_sent → Quote sent to customer

↓ Customer Decision ↓

PM Surya Ghar (4 statuses)
├─ pm_portal_registered → Portal account created
├─ pm_application_submitted → Application submitted
├─ pm_feasibility_approved → Feasibility cleared
└─ pm_installation_approved → Installation approved

↓ Finance Route ↓

Finance Route (5 statuses)          OR      Cash Route (3 statuses)
├─ finance_applied                          ├─ cash_payment_received
├─ finance_approved                         ├─ cash_partial_payment
├─ finance_sanctioned                       └─ cash_full_payment
├─ finance_disbursement_partial
└─ finance_disbursement_complete

↓ Installation ↓

Installation (3 statuses)
├─ installation_scheduled → Team assigned
├─ installation_in_progress → Work ongoing
└─ installation_completed → System installed

↓ Net Meter ↓

Net Meter (4 statuses)
├─ net_meter_applied → Application submitted
├─ net_meter_approved → DISCOM approved
├─ net_meter_installed → Meter installed
└─ net_meter_commissioned → System live

↓ Subsidy ↓

Subsidy (5 statuses)
├─ subsidy_documents_prepared → Docs ready
├─ subsidy_applied → Application submitted
├─ subsidy_under_review → Review in progress
├─ subsidy_approved → Subsidy sanctioned
└─ subsidy_received → Money credited

↓ Final ↓

Completion (3 statuses)
├─ project_completed → All done
├─ warranty_active → Under warranty
└─ handover_completed → Handed to customer

Other States (3 statuses)
├─ on_hold → Paused
├─ cancelled → Cancelled
└─ lost → Deal lost
```

### For Non-Subsidy Leads (Commercial/Off-Grid):

```
Initial (6) → Finance/Cash (5/3) → Installation (3) → Completion (3)
```

## 🎨 Visual Features

### WorkflowTracker Component Shows:
- **8 Main Stages** - Visual progress through workflow
- **Current Status** - Highlighted current position
- **Progress Percentage** - Overall completion
- **Status History Timeline** - All past status changes with timestamps
- **Next Actions** - Buttons for allowed next statuses
- **Quick Stats** - Status counts and payment info

### Color Coding:
- 🔵 **Blue** - Initial/New statuses
- 🟣 **Purple** - PM Surya related
- 🟡 **Gold** - Finance related
- 🟢 **Green** - Completed/Success
- 🟠 **Orange** - In Progress
- 🔴 **Red** - Cancelled/Lost/On Hold
- 💰 **Cyan** - Cash payment related

## 🔐 Validation Rules

The system automatically validates:
- ✅ Status transitions are allowed (can't skip stages)
- ✅ Required documents are uploaded before status change
- ✅ Payment amounts don't exceed total cost
- ✅ Subsidy workflow only for eligible leads
- ✅ Finance details complete before disbursement
- ✅ PM Surya data complete before moving forward

## 💾 Database Tables Used

1. **lead_status_history** - Tracks all status changes
2. **lead_payments** - Stores finance & cash payments
3. **lead_pm_suryaghar** - PM Surya portal data
4. **lead_net_meter** - Net meter & commissioning info

## 🚀 Quick Start Examples

### Example 1: Simple Cash Lead
```typescript
1. Create lead → status: new
2. Send quotation → status: quotation_sent
3. Add cash payment → status: cash_payment_received
4. Schedule installation → status: installation_scheduled
5. Complete installation → status: installation_completed
6. Project complete → status: project_completed
```

### Example 2: Subsidy-Eligible Lead
```typescript
1. Create lead → status: new
2. Register PM portal → status: pm_portal_registered
3. Submit PM application → status: pm_application_submitted
4. Get feasibility → status: pm_feasibility_approved
5. Apply finance → status: finance_applied
6. Get approval → status: finance_approved
7. Install system → status: installation_completed
8. Install net meter → status: net_meter_installed
9. Apply subsidy → status: subsidy_applied
10. Receive subsidy → status: subsidy_received
11. Complete → status: project_completed
```

## 📊 Benefits of New System

✅ **Complete Tracking** - 42 statuses cover entire solar installation lifecycle
✅ **Subsidy Support** - Dedicated PM Surya Ghar workflow
✅ **Payment Flexibility** - Finance (multiple banks) + Cash payments
✅ **Visual Progress** - Easy-to-understand workflow tracker
✅ **Validation** - Prevents invalid transitions
✅ **Audit Trail** - Complete history of all changes
✅ **User-Friendly** - Simple forms and clear next actions
✅ **Type-Safe** - Full TypeScript support

## 🎯 Key Files Reference

| File | Purpose |
|------|---------|
| `/src/types/lead-new.ts` | Type definitions, constants, helpers |
| `/src/lib/workflow/leadWorkflowManager.ts` | Workflow backend logic |
| `/src/lib/workflow/useLeadWorkflow.ts` | React hook for workflow |
| `/src/components/WorkflowTracker.tsx` | Visual workflow component |
| `/src/app/dashboard/solar/leads/components/WorkflowForms.tsx` | Payment/PM Surya/Net Meter forms |
| `/src/app/dashboard/solar/leads/page.tsx` | Main leads management page |
| `/src/app/dashboard/solar/leads/components/LeadsTable.tsx` | Leads listing table |
| `/database/migration_42_status_workflow.sql` | Database migration |

## 🔧 Troubleshooting

**Q: Status change not working?**
A: Check validation errors in the modal. Ensure required documents are uploaded.

**Q: PM Surya tab not showing?**
A: Lead must be Residential + (On-Grid OR Hybrid) system type.

**Q: Can't add multiple bank applications?**
A: You can! Just fill the form again after first submission.

**Q: Progress percentage stuck?**
A: Each status has a weight. Subsidy-eligible leads have more stages.

## 🎉 You're All Set!

Your Solar CRM now has enterprise-grade workflow management. Start managing leads with the new system right away!

For questions or customizations, refer to the code files listed above.
