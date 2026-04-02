# Operations Finance Portal - Quick Start Guide

## Overview

The **Operations Finance Portal** is the web-based financial management system for the Mudrabase Operations App ecosystem. It tracks, analyzes, and reports on all operational expenses including assets, transportation, purchases, utilities, and bank charges.

## Synchronized with Mobile App

This portal works in parallel with:
- **mudrabase-opration-app** (Mobile) - Field data entry and operations management
- **mudrabase-finace-portal** (Web) - Financial analysis and reporting

Both apps share the same Supabase database, ensuring real-time data synchronization.

## Getting Started

### 1. Environment Setup

Ensure your `.env.local` has:
```env
NEXT_PUBLIC_SUPABASE_URL=https://skprvyuhxnlwyhjhukpr.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### 2. Install Dependencies

```bash
npm install
# or
yarn install
```

### 3. Start Development Server

```bash
npm run dev
```

Access at: `http://localhost:3000`

Navigate to: `/dashboard/finance-operations`

## Main Features

### 📊 Operations Finance Dashboard
**Route:** `/dashboard/finance-operations`

Real-time overview of:
- Total operational expenses
- Pending payment tracking
- Paid vs outstanding amounts
- Overdue payment alerts
- Expense breakdown by category
- Payment status distribution

### 💰 Asset Expenses
**Route:** `/dashboard/finance/asset-expenses`

Track expenses for:
- Vehicles (Trucks, Vans, Cars)
- Equipment and tools
- Buildings and facilities
- Solar panels and batteries
- Other fixed assets

**Expense Categories:**
- Maintenance
- Repair
- Replacement
- Upgrade
- Depreciation

### 🚗 Transportation Expenses
**Route:** `/dashboard/finance/transportation-expenses`

Monitor vehicle operating costs:
- Fuel consumption and costs
- Maintenance and servicing
- Tolls and parking
- Insurance premiums
- Vehicle registration
- Repair and replacement

**Filters:**
- By vehicle number
- By vehicle type
- By expense type
- By date range
- By payment status

### 📦 Purchase Order Expenses
**Route:** `/dashboard/finance/purchase-expenses`

Manage procurement finances:
- PO amount tracking
- Payment status monitoring
- Invoice management
- GST calculation
- Partial payment tracking
- Overdue PO alerts

**Key Metrics:**
- Total PO value
- Amount paid
- Outstanding balance
- Payment terms

### ⚡ Net Metering Analysis
**Route:** `/dashboard/finance/net-metering`

Track utility consumption:
- Units consumed per billing period
- Units generated (solar)
- Net unit calculation
- Billing amount tracking
- Multiple meter management
- Utility provider management

**Analysis Includes:**
- Consumption trends
- Generation metrics
- Payment status
- Credited amounts

### 🏦 Bank Expenses
**Route:** `/dashboard/finance/bank-expenses`

Monitor banking costs:
- Interest charges
- Processing fees
- Transaction fees
- Account maintenance
- Penalties and disputes
- Multi-account tracking

**Analysis Features:**
- Breakdown by expense type
- By account type
- Monthly trend analysis
- Cost optimization insights

## Core Data Models

### Asset Expense
```typescript
{
  id: string
  asset_type: 'vehicle' | 'equipment' | 'building' | 'solar_panel' | 'battery' | 'other'
  expense_category: 'maintenance' | 'repair' | 'replacement' | 'upgrade'
  amount: number
  payment_status: 'pending' | 'partial' | 'paid'
  expense_date: string
  vendor_name: string
}
```

### Transportation Expense
```typescript
{
  id: string
  vehicle_number: string
  vehicle_type: 'truck' | 'van' | 'car' | 'bike' | 'auto'
  expense_type: 'fuel' | 'maintenance' | 'toll' | 'insurance' | 'repair'
  amount: number
  payment_status: 'pending' | 'partial' | 'paid'
  driver_name: string
}
```

### Purchase Expense
```typescript
{
  id: string
  po_number: string
  distributor_name: string
  total_amount: number
  amount_paid: number
  payment_status: 'pending' | 'partial' | 'paid' | 'overdue'
  invoice_number: string
}
```

### Net Metering Expense
```typescript
{
  id: string
  meter_id: string
  units_consumed: number
  units_generated: number
  total_amount: number
  payment_status: 'pending' | 'paid'
  billing_period_start: string
  billing_period_end: string
}
```

### Bank Expense
```typescript
{
  id: string
  bank_name: string
  expense_type: 'interest' | 'fee' | 'penalty'
  amount: number
  transaction_date: string
  account_type: 'current' | 'savings' | 'loan' | 'credit_card'
}
```

## Common Workflows

### Adding an Expense

1. Navigate to the relevant module
2. Click "Add Expense" button
3. Fill in the form with:
   - Date
   - Amount
   - Category/Type
   - Vendor/Bank/Vehicle info
   - Payment status
   - Additional notes
4. Submit form
5. Data syncs to mobile app

### Tracking Payment Progress

1. Go to any expense list
2. Filter by `payment_status = 'pending'`
3. View outstanding amounts
4. Update status as payments are made
5. Track partial payments

### Generating Reports

1. Select date range using date picker
2. Filter by category or vendor
3. View aggregated statistics
4. Export data (future feature)

## Integration with Mobile App

### Data Synchronization
- Mobile app creates expenses in field
- Web portal provides financial analysis
- Both share same Supabase database
- Real-time updates via React Query

### Recommended Workflow
```
Mobile App (Field Entry)
    ↓
Supabase (Shared Database)
    ↓
Web Portal (Analysis & Reporting)
    ↓
Charts, Reports, Alerts
```

## Key Dashboard Metrics

### Total Expenses
Sum of all operational expenses across all categories

### Pending Payments
Invoices and bills awaiting payment

### Paid Expenses
Successfully completed transactions

### Overdue Amount
Bills past their due date

### By Category Breakdown
- Asset: Equipment and facility costs
- Transportation: Vehicle operating costs
- Purchase: Procurement expenses
- Net Metering: Utility costs
- Bank: Banking service fees

## Best Practices

### 1. Data Entry
- Record expenses on mobile app in the field
- Review and approve in web portal
- Track payment status consistently

### 2. Payment Management
- Update status as payments are made
- Track partial payments accurately
- Monitor due dates for overdue alerts

### 3. Cost Control
- Review monthly trends
- Identify overages and anomalies
- Compare with budget (future feature)

### 4. Documentation
- Add detailed notes for unusual expenses
- Link to invoices and receipts
- Track vendor information

## Troubleshooting

### Data Not Syncing
1. Check internet connection
2. Refresh the page
3. Verify Supabase credentials
4. Check browser console for errors

### Missing Vendors/Vehicles
1. Ensure master data is created in mobile app first
2. Soft-delete is used - check filters
3. Verify branch/location settings

### Performance Issues
1. Filter by date range to reduce data
2. Use pagination controls
3. Clear browser cache
4. Check Supabase API limits

## Configuration

### Environment Variables
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
```

### Build & Deploy
```bash
# Build for production
npm run build

# Type check
npm run type-check

# Lint
npm run lint

# Start production server
npm start
```

## Support & Next Steps

### Additional Features (Roadmap)
- ✅ Core expense tracking
- ✅ Payment status monitoring
- ⏳ PDF report generation
- ⏳ Budget vs. actual analysis
- ⏳ Vendor performance metrics
- ⏳ Payment approval workflows
- ⏳ Automated billing reconciliation

### Documentation
1. **OPERATIONS_FINANCE_PORTAL.md** - Detailed architecture
2. **CLEANUP_GUIDE.md** - Migration from old finance system
3. **README.md** - Project overview

### Support Contacts
- Architecture: See OPERATIONS_FINANCE_PORTAL.md
- Database: Supabase documentation
- Frontend: Ant Design + React documentation

## Version Info

- **Portal Version:** 1.0.0
- **Mobile App Sync:** mudrabase-opration-app v1.0+
- **Database:** Supabase (PostgreSQL)
- **Frontend Framework:** Next.js 15 + React 18
- **UI Library:** Ant Design 5
- **Data Fetching:** TanStack React Query
