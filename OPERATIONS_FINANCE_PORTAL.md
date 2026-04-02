# Operations Finance Portal - Architecture Guide

## Overview
The Operations Finance Portal is a web-based finance management system designed to track all operational expenses including assets, transportation, purchases, net metering, and bank charges.

## Project Structure

### `/src/types/operations-finance.types.ts`
Comprehensive TypeScript types for all finance operations:
- **AssetExpense**: Vehicle, equipment, and facility maintenance costs
- **TransportationExpense**: Fuel, tolls, maintenance for vehicles
- **PurchaseExpense**: Purchase order tracking and payment management
- **NetMeteringExpense**: Utility billing and net metering analysis
- **BankExpense**: Bank fees, charges, and transaction costs
- **ExpenseReport**: Comprehensive reporting across all categories
- **ExpenseDashboardMetrics**: Aggregated metrics for dashboard

### `/src/services/operations-finance.service.ts`
Core service layer with CRUD and analysis operations:

#### Asset Expenses Service
- `getAll()` - Get all asset expenses with filters
- `create()` - Add new asset expense
- `update()` - Modify existing expense
- `delete()` - Remove expense
- `getStatistics()` - Calculate by category statistics

#### Transportation Expenses Service
- `getAll()` - Get all vehicle expenses
- `getVehicleStats()` - Get stats for specific vehicle
- Full CRUD operations

#### Purchase Expenses Service
- `getAll()` - Get all PO expenses
- `getPaymentStatus()` - Track payment progress
- Full CRUD operations

#### Net Metering Expenses Service
- `getAll()` - Get all billing records
- `getAnalysis()` - Unit consumption and generation analysis
- Full CRUD operations

#### Bank Expenses Service
- `getAll()` - Get all bank charges
- `getAnalysis()` - Breakdown by type and account
- Full CRUD operations

#### Finance Dashboard Service
- `getMetrics()` - Aggregated dashboard metrics from all expense types

## Pages & Routes

### Dashboard Pages

#### `/dashboard/finance-operations`
Main operations finance dashboard with:
- Total expenses KPI
- Pending payments tracking
- Paid expenses summary
- Overdue amount alerts
- Expense breakdown by category
- Payment status distribution
- Module navigation cards

#### `/dashboard/finance/asset-expenses`
Asset expense management:
- List all asset expenses (vehicles, equipment, buildings)
- Add/edit/delete asset expenses
- Filter by asset type and payment status
- Statistics by category

#### `/dashboard/finance/transportation-expenses`
Vehicle fleet finance tracking:
- Track fuel, maintenance, insurance costs
- Organize by vehicle number
- Expense type categorization (fuel, toll, repair, etc.)
- Vehicle statistics and trends

#### `/dashboard/finance/purchase-expenses`
Purchase order finance management:
- Track PO amounts and payments
- Monitor overdue payments
- Payment status visualization
- Outstanding amount tracking

#### `/dashboard/finance/net-metering`
Utility billing analysis:
- Track unit consumption and generation
- Billing period summaries
- Payment status monitoring
- Utility provider tracking

#### `/dashboard/finance/bank-expenses`
Bank charge analysis:
- Track all bank fees
- Breakdown by expense type
- Account-wise analysis
- Monthly charge tracking

## Database Schema

### Tables
All services interact with Supabase tables:
- `operations_asset_expenses`
- `operations_transportation_expenses`
- `operations_purchase_expenses`
- `operations_net_metering_expenses`
- `operations_bank_expenses`

### Common Fields
All expense tables include:
- `id` (UUID) - Primary key
- `amount` (numeric) - Expense amount
- `currency` (string) - Currency code
- `payment_status` - 'pending', 'partial', 'paid', etc.
- `created_at` / `updated_at` - Timestamps
- `notes` - Additional details

## Integration Points

### Mobile App Sync
- Uses same Supabase database
- Synchronizes expense data
- Real-time updates across platforms

### Dashboard Metrics
- Aggregates data from all expense types
- Provides KPI summaries
- Supports date range filtering

## Development Workflow

### Adding New Expense Type
1. Create type in `operations-finance.types.ts`
2. Add service methods in `operations-finance.service.ts`
3. Create page in `/dashboard/finance/[type]/page.tsx`
4. Update dashboard navigation

### Customizing Filters
- Modify service queries for additional filters
- Update Form fields for new attributes
- Add to database table schema

### Reports
- Use `ExpenseReport` type for custom reports
- Leverage `ExpenseDashboardMetrics` for aggregations
- Extend `financeDashboardService` for new analysis

## Features

### Real-time Sync
- Uses React Query for automatic updates
- Supabase real-time subscriptions ready
- Configurable stale time intervals

### Payment Tracking
- Multiple payment status options
- Partial payment tracking
- Overdue payment alerts

### Analytics & Reports
- Category-wise breakdowns
- Time-based analysis
- Vendor/bank performance metrics

### Multi-entity Support
- Branch-wise filtering
- Department tracking
- User attribution

## Security
- Row Level Security (RLS) in Supabase
- FinanceGuard component for access control
- User-based filtering in queries

## Error Handling
- Try-catch patterns in all services
- User-friendly error messages
- Query failure handling with React Query

## Performance Optimization
- Query caching with React Query
- Optimized pagination
- Lazy loading of data
- Indexed database queries

## Future Enhancements
1. **Advanced Analytics**
   - Predictive expense forecasting
   - Budget vs. actual comparisons
   - Vendor performance metrics

2. **Export & Reporting**
   - PDF report generation
   - Excel export functionality
   - Email scheduling

3. **Approval Workflows**
   - Multi-level expense approvals
   - Audit trails
   - Delegation support

4. **Mobile Integration**
   - Mobile-first expense entry
   - Offline mode support
   - Photo receipts

5. **Integrations**
   - Bank API connections
   - Accounting software linkage
   - Payment gateway integration
