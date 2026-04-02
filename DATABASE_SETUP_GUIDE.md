# Database Setup Checklist for Operations Finance Portal

## 🗄️ Supabase Tables to Create

### Priority: CRITICAL (Required for deployment)

The following tables must be created in Supabase for the Operations Finance Portal to function.

---

## 1. operations_asset_expenses

**Table for tracking asset-related expenses (vehicles, equipment, buildings)**

```sql
CREATE TABLE operations_asset_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id VARCHAR(100) UNIQUE NOT NULL,
  asset_type VARCHAR(50) NOT NULL CHECK (asset_type IN ('vehicle', 'equipment', 'building', 'solar_panel', 'battery', 'other')),
  asset_name VARCHAR(255) NOT NULL,
  asset_id UUID,
  expense_category VARCHAR(50) NOT NULL CHECK (expense_category IN ('maintenance', 'repair', 'replacement', 'upgrade', 'depreciation')),
  description TEXT,
  amount DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  expense_date DATE NOT NULL,
  paid_date DATE,
  invoice_number VARCHAR(100),
  vendor_id UUID,
  vendor_name VARCHAR(255),
  payment_method VARCHAR(50) CHECK (payment_method IN ('cash', 'check', 'bank_transfer', 'credit_card', 'online')),
  payment_status VARCHAR(50) NOT NULL CHECK (payment_status IN ('pending', 'partial', 'paid')) DEFAULT 'pending',
  amount_paid DECIMAL(12, 2),
  due_date DATE,
  branch_id UUID,
  created_by UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for common queries
CREATE INDEX idx_asset_expenses_branch_id ON operations_asset_expenses(branch_id);
CREATE INDEX idx_asset_expenses_expense_date ON operations_asset_expenses(expense_date);
CREATE INDEX idx_asset_expenses_payment_status ON operations_asset_expenses(payment_status);
CREATE INDEX idx_asset_expenses_asset_id ON operations_asset_expenses(asset_id);
```

---

## 2. operations_transportation_expenses

**Table for tracking vehicle operation costs**

```sql
CREATE TABLE operations_transportation_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id VARCHAR(100) UNIQUE NOT NULL,
  vehicle_id UUID NOT NULL,
  vehicle_number VARCHAR(50) NOT NULL,
  vehicle_type VARCHAR(50) NOT NULL CHECK (vehicle_type IN ('truck', 'van', 'car', 'bike', 'auto')),
  driver_name VARCHAR(255),
  driver_id UUID,
  trip_id UUID,
  shipment_id UUID,
  expense_type VARCHAR(50) NOT NULL CHECK (expense_type IN ('fuel', 'maintenance', 'toll', 'insurance', 'registration', 'parking', 'repair', 'other')),
  description TEXT,
  amount DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  expense_date DATE NOT NULL,
  paid_date DATE,
  invoice_number VARCHAR(100),
  vendor_id UUID,
  vendor_name VARCHAR(255),
  payment_method VARCHAR(50) CHECK (payment_method IN ('cash', 'check', 'bank_transfer', 'credit_card', 'online')),
  payment_status VARCHAR(50) NOT NULL CHECK (payment_status IN ('pending', 'partial', 'paid')) DEFAULT 'pending',
  amount_paid DECIMAL(12, 2),
  due_date DATE,
  branch_id UUID,
  created_by UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_transp_expenses_vehicle_id ON operations_transportation_expenses(vehicle_id);
CREATE INDEX idx_transp_expenses_expense_date ON operations_transportation_expenses(expense_date);
CREATE INDEX idx_transp_expenses_payment_status ON operations_transportation_expenses(payment_status);
CREATE INDEX idx_transp_expenses_branch_id ON operations_transportation_expenses(branch_id);
```

---

## 3. operations_purchase_expenses

**Table for tracking purchase order finances**

```sql
CREATE TABLE operations_purchase_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_order_id UUID NOT NULL,
  po_number VARCHAR(100) NOT NULL UNIQUE,
  distributor_id UUID NOT NULL,
  distributor_name VARCHAR(255) NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  subtotal DECIMAL(12, 2),
  gst_amount DECIMAL(12, 2),
  other_charges DECIMAL(12, 2),
  currency VARCHAR(3) DEFAULT 'INR',
  po_date DATE NOT NULL,
  expected_delivery_date DATE,
  actual_delivery_date DATE,
  invoice_number VARCHAR(100),
  invoice_date DATE,
  payment_status VARCHAR(50) NOT NULL CHECK (payment_status IN ('pending', 'partial', 'paid', 'overdue')) DEFAULT 'pending',
  amount_paid DECIMAL(12, 2),
  payment_terms VARCHAR(100),
  next_payment_due DATE,
  payment_method VARCHAR(50) CHECK (payment_method IN ('bank_transfer', 'check', 'cash', 'credit_line', 'online')),
  branch_id UUID,
  created_by UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_purchase_expenses_po_number ON operations_purchase_expenses(po_number);
CREATE INDEX idx_purchase_expenses_payment_status ON operations_purchase_expenses(payment_status);
CREATE INDEX idx_purchase_expenses_po_date ON operations_purchase_expenses(po_date);
CREATE INDEX idx_purchase_expenses_distributor_id ON operations_purchase_expenses(distributor_id);
CREATE INDEX idx_purchase_expenses_branch_id ON operations_purchase_expenses(branch_id);
```

---

## 4. operations_net_metering_expenses

**Table for tracking utility billing and net metering**

```sql
CREATE TABLE operations_net_metering_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id VARCHAR(100) UNIQUE NOT NULL,
  site_id UUID,
  site_name VARCHAR(255),
  meter_id VARCHAR(100) NOT NULL,
  billing_period_start DATE NOT NULL,
  billing_period_end DATE NOT NULL,
  units_consumed DECIMAL(12, 2) NOT NULL,
  units_generated DECIMAL(12, 2),
  net_units DECIMAL(12, 2),
  rate_per_unit DECIMAL(12, 4) NOT NULL,
  total_amount DECIMAL(12, 2) NOT NULL,
  tax_amount DECIMAL(12, 2),
  currency VARCHAR(3) DEFAULT 'INR',
  billing_date DATE NOT NULL,
  due_date DATE NOT NULL,
  payment_status VARCHAR(50) NOT NULL CHECK (payment_status IN ('pending', 'paid', 'overdue', 'credited')) DEFAULT 'pending',
  amount_paid DECIMAL(12, 2),
  payment_date DATE,
  payment_method VARCHAR(50) CHECK (payment_method IN ('bank_transfer', 'check', 'cash', 'online')),
  utility_provider VARCHAR(255),
  bill_reference_number VARCHAR(100),
  branch_id UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_net_metering_meter_id ON operations_net_metering_expenses(meter_id);
CREATE INDEX idx_net_metering_payment_status ON operations_net_metering_expenses(payment_status);
CREATE INDEX idx_net_metering_billing_period ON operations_net_metering_expenses(billing_period_start, billing_period_end);
CREATE INDEX idx_net_metering_site_id ON operations_net_metering_expenses(site_id);
CREATE INDEX idx_net_metering_branch_id ON operations_net_metering_expenses(branch_id);
```

---

## 5. operations_bank_expenses

**Table for tracking bank charges and fees**

```sql
CREATE TABLE operations_bank_expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  expense_id VARCHAR(100) UNIQUE NOT NULL,
  bank_name VARCHAR(255) NOT NULL,
  account_id VARCHAR(100),
  account_type VARCHAR(50) NOT NULL CHECK (account_type IN ('current', 'savings', 'loan', 'credit_card')),
  expense_type VARCHAR(50) NOT NULL CHECK (expense_type IN ('interest', 'processing_fee', 'transaction_fee', 'maintenance', 'penalty', 'other')),
  description TEXT,
  amount DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'INR',
  transaction_date DATE NOT NULL,
  posting_date DATE,
  reference_number VARCHAR(100),
  merchant VARCHAR(255),
  category VARCHAR(100),
  payment_status VARCHAR(50) NOT NULL CHECK (payment_status IN ('cleared', 'pending', 'disputed', 'reversed', 'cancelled')),
  related_po_id UUID,
  related_invoice_id UUID,
  branch_id UUID,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_bank_expenses_bank_name ON operations_bank_expenses(bank_name);
CREATE INDEX idx_bank_expenses_account_type ON operations_bank_expenses(account_type);
CREATE INDEX idx_bank_expenses_transaction_date ON operations_bank_expenses(transaction_date);
CREATE INDEX idx_bank_expenses_payment_status ON operations_bank_expenses(payment_status);
CREATE INDEX idx_bank_expenses_branch_id ON operations_bank_expenses(branch_id);
```

---

## 🔐 Row Level Security (RLS) Setup

### Enable RLS on all tables:

```sql
ALTER TABLE operations_asset_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE operations_transportation_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE operations_purchase_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE operations_net_metering_expenses ENABLE ROW LEVEL SECURITY;
ALTER TABLE operations_bank_expenses ENABLE ROW LEVEL SECURITY;
```

### Create RLS policies (example for asset_expenses):

```sql
-- Allow authenticated users to view their branch data
CREATE POLICY "Users can view branch expenses"
  ON operations_asset_expenses
  FOR SELECT
  USING (
    auth.uid()::text = created_by::text
    OR 
    EXISTS (
      SELECT 1 FROM branches 
      WHERE branches.id = operations_asset_expenses.branch_id
      AND branches.manager_id = auth.uid()
    )
  );

-- Allow users to insert expenses for their branch
CREATE POLICY "Users can add branch expenses"
  ON operations_asset_expenses
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM branches
      WHERE branches.id = branch_id
      AND branches.manager_id = auth.uid()
    )
  );

-- Allow users to update their own expenses
CREATE POLICY "Users can update own expenses"
  ON operations_asset_expenses
  FOR UPDATE
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());
```

Repeat similar policies for other tables.

---

## 📋 Implementation Steps

### Step 1: Create Tables
1. Open Supabase dashboard
2. Go to SQL Editor
3. Copy each CREATE TABLE statement above
4. Execute each one
5. Verify tables appear in Table Editor

### Step 2: Create Indexes
1. Indexes are included in CREATE TABLE statements
2. Verify indexes in Table structure

### Step 3: Enable RLS
1. For each table:
   - Go to Table Editor
   - Click on table name
   - Toggle "RLS" to ON
   - Click "Create policy"
   - Set up policies (see examples above)

### Step 4: Test Data Import
1. Use mobile app to create expenses
2. Verify data appears in Supabase
3. Check all fields are populated correctly

### Step 5: Verify Sync
1. Load web portal dashboard
2. Check if data appears
3. Verify React Query caching works
4. Test CRUD operations

---

## ✅ Verification Checklist

### After Table Creation
- [ ] All 5 tables created
- [ ] All indexes created
- [ ] RLS enabled on all tables
- [ ] RLS policies created
- [ ] Table relationships verified

### After Data Import
- [ ] Sample data in each table
- [ ] No NULL constraint violations
- [ ] Check constraint values valid
- [ ] Foreign keys working (if applicable)

### After Portal Deploy
- [ ] Dashboard loads without errors
- [ ] All pages accessible
- [ ] Data displays correctly
- [ ] CRUD operations work
- [ ] Filters work as expected
- [ ] Analytics calculate correctly

---

## 🔧 Additional Configuration

### Enable Realtime (Optional)
If you want real-time updates between mobile and web:

```sql
-- Enable realtime
ALTER PUBLICATION supabase_realtime ADD TABLE operations_asset_expenses;
ALTER PUBLICATION supabase_realtime ADD TABLE operations_transportation_expenses;
ALTER PUBLICATION supabase_realtime ADD TABLE operations_purchase_expenses;
ALTER PUBLICATION supabase_realtime ADD TABLE operations_net_metering_expenses;
ALTER PUBLICATION supabase_realtime ADD TABLE operations_bank_expenses;
```

### Create Views (Optional)
For advanced analytics:

```sql
-- Expense summary by month
CREATE VIEW expense_monthly_summary AS
SELECT
  DATE_TRUNC('month', asset_expenses.expense_date) as month,
  asset_expenses.asset_type,
  SUM(asset_expenses.amount) as total,
  COUNT(*) as count
FROM operations_asset_expenses
GROUP BY DATE_TRUNC('month', expense_date), asset_type;
```

---

## 📞 Connection Details

**Supabase Project:** `skprvyuhxnlwyhjhukpr`
**Database:** PostgreSQL
**Region:** Nearest available

**Connection Test:**
```bash
# From web app
curl "https://skprvyuhxnlwyhjhukpr.supabase.co/rest/v1/operations_asset_expenses?limit=1" \
  -H "apikey: YOUR_ANON_KEY"
```

---

## 📈 Performance Optimization

### Current Indexes
✅ Primary keys
✅ Foreign key lookups
✅ Payment status filtering
✅ Date range queries
✅ Branch-based queries

### Future Optimizations
- [ ] Materialized views for analytics
- [ ] Full-text search indexes
- [ ] Partition tables by month
- [ ] Archive old data

---

## 🚨 Troubleshooting

### Tables Not Showing
- Check RLS is not blocking query
- Verify auth token is valid
- Check user has read permissions
- Look at Supabase logs

### Data Not Syncing
- Verify insert policy allows writes
- Check timestamp fields
- Verify created_by field is populated
- Check for constraint violations

### Performance Issues
- Verify indexes exist
- Check query execution plans
- Add more indexes if needed
- Consider partitioning

---

**Ready to create these tables in Supabase!**

Once complete, the Operations Finance Portal will be fully functional and ready for testing with real data.
