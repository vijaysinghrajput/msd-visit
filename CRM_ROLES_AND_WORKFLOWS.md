# CRM Roles & Workflows

This document defines the organisational hierarchy, role responsibilities, and daily hand-offs for the Sarkari Solar Seva CRM. Use it as the single source of truth when configuring permissions, navigation, and automations across the web app and the upcoming Expo mobile client.

---

## 1. Reporting Hierarchy

```
Directors / Founders
        ↓
Sales Head (National)
        ↓
Business Operations Head (National)
        ↓
State Manager
        ↓
Regional Manager
        ↓
Area Manager
        ↓
Branch Manager
        ↓
┌───────────────────────────────────────────────┐
│  Sales Team    Subsidy Team    Installation   │
│  (Field &      (Documentation   Team          │
│  Telecalling)  & Portal)        (Technical)   │
│                                           ↓   │
│                          Office Admin / Staff │
└───────────────────────────────────────────────┘
```

### Top-Level Leadership

| Role | Responsibility |
|------|----------------|
| **Directors / Founders** | Vision, investment, strategic partnerships, high-level approvals |
| **Sales Head (National)** | Owns national sales performance, pricing models, revenue targets |
| **Business Operations Head (National)** | Subsidy operations, installation timelines, vendor management |
| **HR Head** | Recruitment, payroll, training, performance reviews, compliance |

### State & Regional Management

| Role | Responsibility |
|------|----------------|
| **State Manager** | Achieves state targets, manages branch managers, resolves escalations |
| **Regional Manager** | Oversees 4–10 districts, coordinates area managers, monitors subsidy SLAs |
| **Area Manager** | Supervises multiple branches in a district, enforces daily reporting, tracks installations |

### Branch-Level Team (Local Office / Kendra)

| Role | Responsibility |
|------|----------------|
| **Branch Manager** | Complete ownership from lead intake → conversion → subsidy → installation → payment closure |
| **Sales Personnel (Field / Telecaller / Advisor)** | Customer visits, quotation creation, follow-up, EMI & subsidy explanation |
| **Subsidy Team (Documentation & Portal)** | KYC verification, PM Surya portal uploads, subsidy tracking |
| **Installation Team (Technical)** | Site survey, installation, net-meter coordination, after-sales support |
| **Staff / Office Admin** | Attendance, registers, payment receipts, daily MIS to area manager |

---

## 2. Daily Workflow & Handoffs

| Step | Primary Owner | Description |
|------|---------------|-------------|
| **Lead Assignment** | Branch Manager / Area Manager | Assigns lead to sales personnel |
| **Customer Visit & Final Quotation** | Sales Personnel | Present system options, pricing, EMI/subsidy proposal |
| **KYC & Bill Verification** | Subsidy Team | Validate electricity bill name, collect full documentation |
| **Finance / Loan (Optional)** | Sales + Finance Partner | Arrange loan approval and disbursement |
| **Installation** | Installation Team | Site survey, installation execution, initiate net-meter request |
| **Subsidy Upload & Claim** | Subsidy Team | Upload docs to PM Surya portal, track claim, follow up |
| **Final Payment & Closure** | Branch Manager | Confirm payment receipt, customer acknowledgement, mark lead Closed |

Each step should map to a CRM stage (`lead_stage_progress`) with clear entry/exit criteria, required documents, and automated reminders.

---

## 3. CRM Role Matrix

The table below aligns business roles with CRM permissions. Use it to extend `src/config/roles.ts`, `menuConfig.ts`, and Supabase Row Level Security policies.

| CRM Role Key | Covers | Core Permissions |
|--------------|--------|------------------|
| `director` | Directors / Founders | System-wide dashboards, approvals, financial insights |
| `sales_head` | National Sales Head | View all sales metrics, manage pricing & targets |
| `ops_head` | Business Ops Head | Oversee subsidy pipelines, installation SLAs, vendor data |
| `hr_head` | HR Head | User provisioning, branch staffing, payroll exports |
| `state_manager` | State Manager | Full access to state branches, escalate issues |
| `regional_manager` | Regional Manager | Access branches in assigned region(s), monitor subsidies |
| `area_manager` | Area Manager | Manage assigned branches, assign leads, review MIS |
| `branch_manager` | Branch Manager | CRUD on branch leads, documents, payments, installation status |
| `sales_staff` | Field & tele sales | Own leads, update quotations, trigger finance requests |
| `subsidy_staff` | Subsidy processing team | Manage documents, PM Surya uploads, subsidy tracking |
| `installation_team` | Installation technicians | Update surveys, installation progress, photos |
| `admin_staff` | Office admin / staff | Upload receipts, maintain registers, daily MIS submissions |

> **Action Items:**
> 1. Extend the `UserRole` enum and `rolePermissions` map with the row-set above.
> 2. Update `menuConfig.ts` to reflect new role access (e.g. subsidy screens for `subsidy_staff`).
> 3. Mirror this matrix in Supabase user records (`users.role`) and RLS policies.

---

## 4. CRM Implementation Checklist

1. **Roles & Permissions:**
   - Update `src/config/roles.ts` to include new hierarchies.
   - Align Supabase `users.role` values with CRM role keys.

2. **Navigation & UI:**
   - Customize menu via `menuConfig.ts` to expose screens per role.
   - Ensure branch-scoped roles only see their data (branch filters on queries).

3. **Workflow Automation:**
   - Map daily workflow steps to `lead_stage_progress` stages.
   - Set required documents per stage in `types/lead-new.ts` (`STATUS_WORKFLOW`).
   - Trigger notifications (email/SMS/push) when a stage is waiting on another team.

4. **Reporting:**
   - Implement dashboards per hierarchy level (state vs regional vs branch).
   - Provide daily MIS exports for admin staff and area managers.

5. **Mobile (Expo) App Parity:**
   - Reuse this document to drive mobile navigation and offline tasks.
   - Ensure role-based access and stage transitions are identical on mobile.

---

Maintaining this document ensures consistency across leadership expectations, operational workflows, and CRM permissions. Update it whenever organisational structures or processes evolve.


