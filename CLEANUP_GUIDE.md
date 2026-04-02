# Finance Portal Cleanup Guide

## Old Finance CRM Code to Remove

The following directories are deprecated finance CRM modules focused on lending products and should be removed:

### To Delete

1. **`/dashboard/finance/accounting/`**
   - Old accounting journal entries system
   - Replaced by expense categorization

2. **`/dashboard/finance/applications/`**
   - Finance application workflow (lending)
   - Not relevant to operations

3. **`/dashboard/finance/assets/`**
   - Legacy asset management (different scope)
   - Replaced by asset-expenses

4. **`/dashboard/finance/cash-flow/`**
   - Old cash flow forecasting
   - Not aligned with operations focus

5. **`/dashboard/finance/categories/`**
   - Legacy finance product categories
   - Not needed for operations

6. **`/dashboard/finance/credit-notes/`**
   - Lending credit notes
   - Not relevant

7. **`/dashboard/finance/documents/`**
   - KYC/lending document tracking
   - Not aligned with operations

8. **`/dashboard/finance/expenses/`**
   - Old generic expenses (conflicting with new structure)
   - Replaced by specific expense types

9. **`/dashboard/finance/invoices/`**
   - Old invoice management
   - Should integrate with purchases if needed

10. **`/dashboard/finance/journal-entries/`**
    - Accounting journal entries
    - Not aligned with operations tracking

11. **`/dashboard/finance/lead-expenses/`**
    - Sales lead-related expenses
    - Not part of operations finance

12. **`/dashboard/finance/leads/`**
    - Finance entity management
    - Old CRM module

13. **`/dashboard/finance/partners/`**
    - Finance partner (bank/NBFC) management
    - Legacy lending system

14. **`/dashboard/finance/products/`**
    - Lending product catalog
    - Not relevant to operations

### Old Service Files to Replace

1. **`/src/services/branch-expense.service.ts`**
   - Outdated expense service
   - Replaced by `operations-finance.service.ts`

2. **`/src/services/branch-vendor.service.ts`**
   - Outdated vendor service
   - Data now in expense records

### Old Component Files to Remove

1. **`/src/components/FinanceGuard.tsx`** ✓
   - Keep - Needed for authorization

2. **`/src/components/MarginMoneyIntegration.tsx`**
   - Legacy margin money tracking
   - Not aligned with operations

3. **`/src/components/lead-details/`**
   - Old lead management UI
   - Not needed

### Keep/Preserve

1. **`/src/components/FinanceGuard.tsx`** ✓
   - Access control component
   - Still needed for new pages

2. **`/src/components/AntdProvider.tsx`** ✓
   - Ant Design theme setup
   - Required

3. **`/src/components/ConnectionStatus.tsx`** ✓
   - Network status indicator
   - Keep for reliability

4. **`/src/components/NotificationBell.tsx`** ✓
   - Notification center
   - Useful for alerts

5. **`/src/components/Sidebar.tsx`** ✓
   - Navigation sidebar
   - Update to include new routes

## Files to Update

### 1. Navigation Structure - `/src/components/Sidebar.tsx`
Add new routes:
- Asset Expenses → `/dashboard/finance/asset-expenses`
- Transportation → `/dashboard/finance/transportation-expenses`
- Purchase Orders → `/dashboard/finance/purchase-expenses`
- Net Metering → `/dashboard/finance/net-metering`
- Bank Expenses → `/dashboard/finance/bank-expenses`

Remove old routes:
- Accounting
- Applications
- Categories
- Documents
- Invoices
- Journal Entries
- Lead Expenses
- Leads
- Partners
- Products
- Credit Notes
- Cash Flow

### 2. Main Dashboard - `/src/app/dashboard/finance/page.tsx`
Update to point to new operations finance dashboard

### 3. Remove Old Type Definitions
Check `/src/types/` for:
- Old finance CRM types
- Lead-related types
- Partner types
- Application types

## Deletion Checklist

- [ ] Delete `/dashboard/finance/accounting/`
- [ ] Delete `/dashboard/finance/applications/`
- [ ] Delete `/dashboard/finance/assets/`
- [ ] Delete `/dashboard/finance/cash-flow/`
- [ ] Delete `/dashboard/finance/categories/`
- [ ] Delete `/dashboard/finance/credit-notes/`
- [ ] Delete `/dashboard/finance/documents/`
- [ ] Delete `/dashboard/finance/expenses/`
- [ ] Delete `/dashboard/finance/invoices/`
- [ ] Delete `/dashboard/finance/journal-entries/`
- [ ] Delete `/dashboard/finance/lead-expenses/`
- [ ] Delete `/dashboard/finance/leads/`
- [ ] Delete `/dashboard/finance/partners/`
- [ ] Delete `/dashboard/finance/products/`
- [ ] Delete `/src/services/branch-expense.service.ts`
- [ ] Delete `/src/services/branch-vendor.service.ts`
- [ ] Delete `/src/components/MarginMoneyIntegration.tsx`
- [ ] Delete `/src/components/lead-details/`
- [ ] Update `/src/components/Sidebar.tsx`
- [ ] Verify all imports still work
- [ ] Test navigation

## Communication Points

The new Operations Finance Portal focuses on:

✅ **Asset Expenses** - Equipment, vehicles, facilities
✅ **Transportation** - Fuel, tolls, maintenance, insurance
✅ **Purchase Orders** - Vendor payments, material tracking
✅ **Net Metering** - Utility billing and analysis
✅ **Bank Expenses** - Fees, charges, transaction costs

❌ **Removed** - Lending products, finance applications, KYC documents, CRM workflows

## Post-Cleanup Verification

1. **Build Check**
   ```bash
   npm run build
   ```

2. **Lint Check**
   ```bash
   npm run lint
   ```

3. **Type Check**
   ```bash
   npm run type-check
   ```

4. **Manual Testing**
   - [ ] Navigate to all new pages
   - [ ] Create/edit expenses in each module
   - [ ] Filter and sort data
   - [ ] Check dashboard metrics

## Additional Notes

The mobile app (`mudrabase-opration-app`) already has these operations screens:
- Bank Expense Management
- Net Metering Management
- Purchase Orders
- Shipments
- Installations
- Inventory Management

The web portal now provides the finance analysis and payment tracking layer for these operations, creating a unified system for operations management and financial tracking.
