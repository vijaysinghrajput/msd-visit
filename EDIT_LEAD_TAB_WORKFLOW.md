# Edit Lead Modal - Tab Workflow

## Tab Sequence (Reorganized)

The tabs now follow the actual solar installation workflow:

```
┌─────────────────────────────────────────────────────────────┐
│                    EDIT LEAD MODAL                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. DETAILS          → Basic lead information              │
│  2. DOCUMENTS        → Upload required documents           │
│  3. WORKFLOW         → Track status changes                │
│                                                             │
│  ┌──────────── IF SUBSIDY ELIGIBLE ────────────┐           │
│  │  4. PM SURYA     → Subsidy application      │           │
│  └─────────────────────────────────────────────┘           │
│                                                             │
│  5. PAYMENTS         → Finance or Cash payment             │
│  6. INSTALLATION     → Installation tracking               │
│                                                             │
│  ┌──────────── IF SUBSIDY ELIGIBLE ────────────┐           │
│  │  7. NET METER    → Net metering application │           │
│  │  8. SUBSIDY      → Subsidy tracking         │           │
│  └─────────────────────────────────────────────┘           │
│                                                             │
│  9. PAYOUT           → All payments & disbursements        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

## Workflow Logic

### Always Visible (All Leads)
1. **Details** - Create/edit basic lead information
2. **Documents** - Upload identity, property documents
3. **Workflow** - Status progression tracking
5. **Payments** - Finance approval or cash payments
6. **Installation** - Track installation progress
9. **Payout** - All payment disbursements (subsidy + customer payments)

### Conditional (Subsidy Eligible Only)
**Eligibility**: Residential property + (On-Grid OR Hybrid system)

4. **PM Surya** - PM Surya Ghar application (before payments)
7. **Net Meter** - Net metering application (after installation)
8. **Subsidy** - Subsidy application tracking

## Business Flow

```
START
  ↓
1. Details (Create lead)
  ↓
2. Documents (Upload required docs)
  ↓
3. Workflow (Move through statuses)
  ↓
4. PM Surya? (If subsidy eligible)
  ├─ Yes → Register on PM portal
  └─ No  → Skip to Payments
  ↓
5. Payments (Finance or Cash)
  ↓
6. Installation (Schedule & complete)
  ↓
7. Net Meter? (If subsidy eligible)
  ├─ Yes → Apply for net meter
  └─ No  → Skip to Payout
  ↓
8. Subsidy? (If eligible & applied)
  ├─ Yes → Track subsidy application
  └─ No  → Skip to Payout
  ↓
9. Payout (All payment tracking)
  - Track subsidy disbursement (if applicable)
  - Track customer payments (finance/cash)
  - View complete financial summary
  ↓
END
```

## Tab Features

### 1. Details
- Customer information
- Location details
- System specifications
- Lead source
- **Action**: Create/Update lead

### 2. Documents
- Document categories based on status
- Upload/View/Delete
- Document verification status
- **Required for**: Site survey, installation, subsidy

### 3. Workflow
- Visual status timeline
- Progress percentage
- Status change history
- Next available statuses
- **Action**: Change lead status

### 4. PM Surya (Conditional)
- Application number
- Registration status
- Feasibility approval
- **Only for**: Residential + (On-Grid/Hybrid)

### 5. Payments
- Finance applications (bank loans)
- Cash payments (advance/full)
- Payment history
- **Action**: Record payments

### 6. Installation
- Installation scheduling
- Team assignment
- Progress tracking
- Completion verification
- **Action**: Track installation

### 7. Net Meter (Conditional)
- DISCOM application
- Consumer number
- Sanctioned load
- Meter installation
- **Only for**: Subsidy-eligible leads

### 8. Subsidy (Conditional)
- Subsidy application status
- Document submission
- Review progress
- Approval tracking
- **Only for**: PM Surya registered

### 9. Payout (All Leads)
- **Subsidy Section** (if eligible):
  - Expected subsidy amount
  - Disbursement status
  - Application tracking
- **Customer Payments Section**:
  - Finance disbursements
  - Cash payment tracking
  - Pending amounts
  - Payment references
- **Summary Dashboard**:
  - Total subsidy expected
  - Total customer payments received
- **For**: All leads (shows both subsidy and regular payments)

## Implementation Notes

- Tabs dynamically show/hide based on eligibility
- Each tab loads data only when accessed
- Subsidy tabs (4, 7, 8, 9) check `workflow.isSubsidyEligible`
- Empty states shown for new leads (not saved yet)
- All forms include validation and error handling
