-- =========================================
-- ACCOUNTING CRM - AUTOMATION SCRIPTS
-- Complete Database Triggers & Functions
-- =========================================

-- =========================================
-- 1. AUTO-UPDATE ACCOUNT BALANCES
-- =========================================

-- Function to update account balance when journal entry is posted
CREATE OR REPLACE FUNCTION update_account_balance_from_journal()
RETURNS TRIGGER AS $$ 
BEGIN
    -- Update account balance based on account type
    UPDATE accounts
    SET current_balance = CASE
        -- Assets and Expenses increase with Debit
        WHEN account_type IN ('asset', 'expense') THEN 
            current_balance + NEW.debit - NEW.credit
        -- Liabilities, Equity and Income increase with Credit
        WHEN account_type IN ('liability', 'equity', 'income') THEN 
            current_balance + NEW.credit - NEW.debit
        ELSE current_balance
    END,
    updated_at = NOW()
    WHERE id = NEW.account_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for journal entry lines
CREATE TRIGGER trg_update_account_balance
AFTER INSERT OR UPDATE ON journal_entry_lines
FOR EACH ROW
EXECUTE FUNCTION update_account_balance_from_journal();

-- =========================================
-- 2. AUTO-CREATE JOURNAL ENTRIES
-- =========================================

-- Function to create journal entry for expense
CREATE OR REPLACE FUNCTION create_journal_entry_for_expense()
RETURNS TRIGGER AS $$
DECLARE
    v_journal_id UUID;
    v_expense_account_id UUID;
    v_cash_account_id UUID;
BEGIN
    -- Only create journal when expense is approved and paid
    IF NEW.status = 'approved' AND NEW.payment_status = 'paid' AND 
       (OLD.payment_status IS NULL OR OLD.payment_status != 'paid') THEN
        
        -- Get expense account based on category
        SELECT account_id INTO v_expense_account_id
        FROM expense_categories
        WHERE id = NEW.category_id;
        
        -- Get cash/bank account (default to Cash in Hand)
        SELECT id INTO v_cash_account_id
        FROM accounts
        WHERE account_code = '1110' -- Cash in Hand
        LIMIT 1;
        
        -- Create journal entry
        INSERT INTO journal_entries (
            entry_number,
            entry_date,
            entry_type,
            reference_type,
            reference_id,
            reference_number,
            description,
            total_debit,
            total_credit,
            status,
            created_by
        ) VALUES (
            'JE-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || SUBSTRING(NEW.id::TEXT, 1, 8),
            NEW.payment_date,
            'system',
            'branch_expense',
            NEW.id,
            NEW.expense_number,
            'Expense: ' || NEW.description,
            NEW.amount,
            NEW.amount,
            'posted',
            NEW.created_by
        ) RETURNING id INTO v_journal_id;
        
        -- Create debit line (Expense)
        INSERT INTO journal_entry_lines (
            journal_entry_id,
            account_id,
            debit,
            credit,
            description,
            line_order
        ) VALUES (
            v_journal_id,
            v_expense_account_id,
            NEW.amount,
            0,
            'Expense debit',
            1
        );
        
        -- Create credit line (Cash/Bank)
        INSERT INTO journal_entry_lines (
            journal_entry_id,
            account_id,
            debit,
            credit,
            description,
            line_order
        ) VALUES (
            v_journal_id,
            v_cash_account_id,
            0,
            NEW.amount,
            'Cash/Bank credit',
            2
        );
        
        -- Update transaction_id in expense
        UPDATE branch_expenses
        SET transaction_id = v_journal_id
        WHERE id = NEW.id;
        
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for branch expenses
CREATE TRIGGER trg_create_journal_for_expense
AFTER UPDATE ON branch_expenses
FOR EACH ROW
EXECUTE FUNCTION create_journal_entry_for_expense();

-- =========================================
-- 3. AUTO-UPDATE BUDGET SPENT AMOUNT
-- =========================================

CREATE OR REPLACE FUNCTION update_budget_spent()
RETURNS TRIGGER AS $$
BEGIN
    -- Update budget spent when expense is approved
    IF NEW.status = 'approved' AND (OLD.status IS NULL OR OLD.status != 'approved') THEN
        
        -- Update category budget if exists
        UPDATE budgets
        SET total_spent = total_spent + NEW.amount,
            total_remaining = total_budget - (total_spent + NEW.amount),
            updated_at = NOW()
        WHERE category_id = NEW.category_id
          AND status = 'active'
          AND EXTRACT(YEAR FROM NEW.expense_date) = fiscal_year;
        
        -- Update branch budget if exists  
        UPDATE budgets
        SET total_spent = total_spent + NEW.amount,
            total_remaining = total_budget - (total_spent + NEW.amount),
            updated_at = NOW()
        WHERE branch_id = NEW.branch_id
          AND category_id IS NULL
          AND status = 'active'
          AND EXTRACT(YEAR FROM NEW.expense_date) = fiscal_year;
          
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add branch_id to budgets if not exists
ALTER TABLE budgets ADD COLUMN IF NOT EXISTS branch_id UUID REFERENCES branches(id);

-- Create trigger
CREATE TRIGGER trg_update_budget_spent
AFTER UPDATE ON branch_expenses
FOR EACH ROW
EXECUTE FUNCTION update_budget_spent();

-- =========================================
-- 4. AUTO-UPDATE INVOICE PAYMENT STATUS
-- =========================================

CREATE OR REPLACE FUNCTION update_invoice_payment_status()
RETURNS TRIGGER AS $$
DECLARE
    v_total_paid NUMERIC;
    v_invoice_total NUMERIC;
BEGIN
    -- Calculate total paid for the invoice
    SELECT COALESCE(SUM(amount), 0) INTO v_total_paid
    FROM payments
    WHERE invoice_id = NEW.invoice_id
      AND status IN ('verified', 'cleared');
    
    -- Get invoice total
    SELECT total_amount INTO v_invoice_total
    FROM invoices
    WHERE id = NEW.invoice_id;
    
    -- Update invoice payment status
    UPDATE invoices
    SET 
        amount_paid = v_total_paid,
        balance_due = v_invoice_total - v_total_paid,
        payment_status = CASE
            WHEN v_total_paid = 0 THEN 'pending'
            WHEN v_total_paid < v_invoice_total THEN 'partial'
            WHEN v_total_paid >= v_invoice_total THEN 'paid'
            ELSE 'pending'
        END,
        status = CASE
            WHEN v_total_paid >= v_invoice_total THEN 'paid'
            ELSE status
        END,
        updated_at = NOW()
    WHERE id = NEW.invoice_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER trg_update_invoice_payment
AFTER INSERT OR UPDATE ON payments
FOR EACH ROW
WHEN (NEW.invoice_id IS NOT NULL)
EXECUTE FUNCTION update_invoice_payment_status();

-- =========================================
-- 5. AUTO-CALCULATE DEPRECIATION
-- =========================================

CREATE OR REPLACE FUNCTION calculate_monthly_depreciation()
RETURNS void AS $$
DECLARE
    asset_record RECORD;
    monthly_depreciation NUMERIC;
    new_accumulated NUMERIC;
    new_book_value NUMERIC;
BEGIN
    -- Loop through all active assets
    FOR asset_record IN 
        SELECT * FROM assets 
        WHERE status = 'active' 
          AND depreciation_method = 'straight_line'
          AND useful_life_years > 0
    LOOP
        -- Calculate monthly depreciation (straight line)
        monthly_depreciation := (asset_record.purchase_cost - COALESCE(asset_record.salvage_value, 0)) 
                              / (asset_record.useful_life_years * 12);
        
        new_accumulated := COALESCE(asset_record.accumulated_depreciation, 0) + monthly_depreciation;
        new_book_value := asset_record.purchase_cost - new_accumulated;
        
        -- Insert depreciation record
        INSERT INTO asset_depreciation (
            asset_id,
            depreciation_date,
            depreciation_amount,
            accumulated_depreciation,
            book_value,
            created_at
        ) VALUES (
            asset_record.id,
            CURRENT_DATE,
            monthly_depreciation,
            new_accumulated,
            new_book_value,
            NOW()
        );
        
        -- Update asset
        UPDATE assets
        SET 
            accumulated_depreciation = new_accumulated,
            book_value = new_book_value,
            updated_at = NOW()
        WHERE id = asset_record.id;
        
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Schedule to run monthly (setup in cron or pg_cron extension)
-- SELECT cron.schedule('monthly-depreciation', '0 0 1 * *', 'SELECT calculate_monthly_depreciation()');

-- =========================================
-- 6. AUTO-UPDATE LOAN OUTSTANDING
-- =========================================

CREATE OR REPLACE FUNCTION update_loan_outstanding()
RETURNS TRIGGER AS $$
BEGIN
    UPDATE employee_loans
    SET 
        total_paid = total_paid + NEW.amount,
        outstanding = sanctioned_amount - (total_paid + NEW.amount),
        status = CASE
            WHEN (sanctioned_amount - (total_paid + NEW.amount)) <= 0 THEN 'closed'
            ELSE status
        END,
        updated_at = NOW()
    WHERE id = NEW.loan_id;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER trg_update_loan_outstanding
AFTER INSERT ON loan_repayments
FOR EACH ROW
EXECUTE FUNCTION update_loan_outstanding();

-- =========================================
-- 7. VALIDATE JOURNAL ENTRY BALANCE
-- =========================================

CREATE OR REPLACE FUNCTION validate_journal_balance()
RETURNS TRIGGER AS $$
DECLARE
    v_total_debit NUMERIC;
    v_total_credit NUMERIC;
BEGIN
    -- Calculate totals for the journal entry
    SELECT 
        COALESCE(SUM(debit), 0),
        COALESCE(SUM(credit), 0)
    INTO v_total_debit, v_total_credit
    FROM journal_entry_lines
    WHERE journal_entry_id = NEW.id;
    
    -- Update journal entry totals
    UPDATE journal_entries
    SET 
        total_debit = v_total_debit,
        total_credit = v_total_credit
    WHERE id = NEW.id;
    
    -- Validate balance
    IF ABS(v_total_debit - v_total_credit) > 0.01 THEN
        RAISE EXCEPTION 'Journal entry % is not balanced: Debit = %, Credit = %', 
            NEW.entry_number, v_total_debit, v_total_credit;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
CREATE TRIGGER trg_validate_journal_balance
AFTER INSERT OR UPDATE ON journal_entries
FOR EACH ROW
WHEN (NEW.status = 'posted')
EXECUTE FUNCTION validate_journal_balance();

-- =========================================
-- 8. AUTO-NUMBER GENERATION
-- =========================================

-- Expense number generation
CREATE OR REPLACE FUNCTION generate_expense_number()
RETURNS TRIGGER AS $$
DECLARE
    v_year TEXT;
    v_month TEXT;
    v_count INTEGER;
    v_number TEXT;
BEGIN
    IF NEW.expense_number IS NULL OR NEW.expense_number = '' THEN
        v_year := TO_CHAR(NEW.expense_date, 'YYYY');
        v_month := TO_CHAR(NEW.expense_date, 'MM');
        
        -- Get count for the month
        SELECT COUNT(*) + 1 INTO v_count
        FROM branch_expenses
        WHERE EXTRACT(YEAR FROM expense_date) = EXTRACT(YEAR FROM NEW.expense_date)
          AND EXTRACT(MONTH FROM expense_date) = EXTRACT(MONTH FROM NEW.expense_date);
        
        v_number := 'EXP-' || v_year || v_month || '-' || LPAD(v_count::TEXT, 4, '0');
        NEW.expense_number := v_number;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_generate_expense_number
BEFORE INSERT ON branch_expenses
FOR EACH ROW
EXECUTE FUNCTION generate_expense_number();

-- Invoice number generation
CREATE OR REPLACE FUNCTION generate_invoice_number()
RETURNS TRIGGER AS $$
DECLARE
    v_year TEXT;
    v_count INTEGER;
    v_number TEXT;
BEGIN
    IF NEW.invoice_number IS NULL OR NEW.invoice_number = '' THEN
        v_year := TO_CHAR(NEW.invoice_date, 'YYYY');
        
        SELECT COUNT(*) + 1 INTO v_count
        FROM invoices
        WHERE EXTRACT(YEAR FROM invoice_date) = EXTRACT(YEAR FROM NEW.invoice_date);
        
        v_number := 'INV-' || v_year || '-' || LPAD(v_count::TEXT, 5, '0');
        NEW.invoice_number := v_number;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_generate_invoice_number
BEFORE INSERT ON invoices
FOR EACH ROW
EXECUTE FUNCTION generate_invoice_number();

-- =========================================
-- 9. AUDIT TRAIL TRIGGERS
-- =========================================

-- Add audit columns if not exists
ALTER TABLE branch_expenses ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id);
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id);
ALTER TABLE payments ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES users(id);

-- Generic audit function
CREATE OR REPLACE FUNCTION update_audit_fields()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at := NOW();
    -- Set updated_by from session if available
    -- NEW.updated_by := current_setting('app.user_id', true)::UUID;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply to relevant tables
CREATE TRIGGER trg_audit_branch_expenses
BEFORE UPDATE ON branch_expenses
FOR EACH ROW
EXECUTE FUNCTION update_audit_fields();

CREATE TRIGGER trg_audit_invoices
BEFORE UPDATE ON invoices
FOR EACH ROW
EXECUTE FUNCTION update_audit_fields();

-- =========================================
-- 10. COMPANY TRANSACTION AUTO-CREATION
-- =========================================

CREATE OR REPLACE FUNCTION create_company_transaction_from_payment()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.status = 'cleared' AND (OLD.status IS NULL OR OLD.status != 'cleared') THEN
        INSERT INTO company_transactions (
            transaction_number,
            transaction_date,
            transaction_type,
            amount,
            branch_id,
            reference_type,
            reference_id,
            reference_number,
            payment_mode,
            payment_reference,
            party_type,
            party_name,
            description,
            status,
            created_by,
            created_at
        ) VALUES (
            'CT-' || TO_CHAR(NOW(), 'YYYYMMDD') || '-' || SUBSTRING(NEW.id::TEXT, 1, 8),
            NEW.payment_date,
            'income',
            NEW.amount,
            NEW.branch_id,
            'payment',
            NEW.id,
            NEW.payment_number,
            NEW.payment_mode,
            NEW.payment_reference,
            'customer',
            NEW.customer_name,
            'Payment received against invoice',
            'completed',
            NEW.received_by,
            NOW()
        );
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_create_company_transaction_payment
AFTER UPDATE ON payments
FOR EACH ROW
EXECUTE FUNCTION create_company_transaction_from_payment();

-- =========================================
-- 11. BUDGET ALERT FUNCTION
-- =========================================

CREATE OR REPLACE FUNCTION check_budget_before_expense()
RETURNS TRIGGER AS $$
DECLARE
    v_budget_remaining NUMERIC;
    v_budget_name VARCHAR;
    v_utilization_percent NUMERIC;
BEGIN
    -- Check if expense amount exceeds remaining budget
    SELECT 
        b.total_remaining,
        b.budget_name,
        ((b.total_spent + NEW.amount) / b.total_budget * 100)
    INTO v_budget_remaining, v_budget_name, v_utilization_percent
    FROM budgets b
    WHERE b.category_id = NEW.category_id
      AND b.status = 'active'
      AND EXTRACT(YEAR FROM NEW.expense_date) = b.fiscal_year
    LIMIT 1;
    
    -- Warn if budget exceeds 80%
    IF v_utilization_percent > 80 THEN
        RAISE WARNING 'Budget % is %.2f%% utilized. Remaining: %', 
            v_budget_name, v_utilization_percent, v_budget_remaining;
    END IF;
    
    -- Prevent if budget exceeded (optional - uncomment to enforce)
    -- IF NEW.amount > v_budget_remaining THEN
    --     RAISE EXCEPTION 'Insufficient budget. Available: %, Required: %', 
    --         v_budget_remaining, NEW.amount;
    -- END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_check_budget_before_expense
BEFORE INSERT OR UPDATE ON branch_expenses
FOR EACH ROW
WHEN (NEW.status = 'approved')
EXECUTE FUNCTION check_budget_before_expense();

-- =========================================
-- 12. BANK BALANCE AUTO-UPDATE
-- =========================================

CREATE OR REPLACE FUNCTION update_bank_account_balance()
RETURNS TRIGGER AS $$
BEGIN
    -- Update bank account balance on payment
    IF NEW.payment_mode IN ('bank_transfer', 'cheque', 'online') THEN
        UPDATE bank_accounts
        SET current_balance = current_balance + NEW.amount,
            updated_at = NOW()
        WHERE bank_name = NEW.bank_name
          AND account_number = COALESCE(NEW.transaction_id, account_number)
          AND is_active = true
        LIMIT 1;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_bank_balance_payment
AFTER INSERT ON payments
FOR EACH ROW
WHEN (NEW.status = 'cleared')
EXECUTE FUNCTION update_bank_account_balance();

-- =========================================
-- 13. COMMISSION CALCULATION TRIGGER
-- =========================================

CREATE OR REPLACE FUNCTION calculate_commission_on_quotation()
RETURNS TRIGGER AS $$
DECLARE
    v_commission_structure RECORD;
BEGIN
    -- Only calculate when quotation is invoiced and paid
    IF NEW.status = 'invoiced' AND (OLD.status IS NULL OR OLD.status != 'invoiced') THEN
        
        -- Get commission structure forthe user's role
        FOR v_commission_structure IN 
            SELECT * FROM commission_structure WHERE is_active = true
        LOOP
            -- Insert commission payment record
            INSERT INTO commission_payments (
                quotation_id,
                user_id,
                role,
                commission_percentage,
                commission_amount,
                payment_status,
                notes,
                created_at
            ) VALUES (
                NEW.id,
                NEW.created_by,
                v_commission_structure.role,
                v_commission_structure.commission_percentage,
                (NEW.total_amount * v_commission_structure.commission_percentage / 100),
                'pending',
                'Auto-calculated commission',
                NOW()
            );
        END LOOP;
        
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_calculate_commission
AFTER UPDATE ON quotations
FOR EACH ROW
EXECUTE FUNCTION calculate_commission_on_quotation();

-- =========================================
-- UTILITY FUNCTIONS
-- =========================================

-- Function to get account balance
CREATE OR REPLACE FUNCTION get_account_balance(p_account_id UUID)
RETURNS NUMERIC AS $$
DECLARE
    v_balance NUMERIC;
BEGIN
    SELECT current_balance INTO v_balance
    FROM accounts
    WHERE id = p_account_id;
    
    RETURN COALESCE(v_balance, 0);
END;
$$ LANGUAGE plpgsql;

-- Function to get budget utilization
CREATE OR REPLACE FUNCTION get_budget_utilization(p_budget_id UUID)
RETURNS NUMERIC AS $$
DECLARE
    v_utilization NUMERIC;
BEGIN
    SELECT (total_spent / NULLIF(total_budget, 0) * 100) INTO v_utilization
    FROM budgets
    WHERE id = p_budget_id;
    
    RETURN COALESCE(v_utilization, 0);
END;
$$ LANGUAGE plpgsql;

-- Function to get pending approvals count
CREATE OR REPLACE FUNCTION get_pending_approvals(p_user_id UUID)
RETURNS INTEGER AS $$
DECLARE
    v_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO v_count
    FROM (
        SELECT id FROM branch_expenses WHERE status = 'submitted'
        UNION ALL
        SELECT id FROM expense_claims WHERE status = 'submitted'
    ) pending;
    
    RETURN v_count;
END;
$$ LANGUAGE plpgsql;

-- =========================================
-- INDEXES FOR PERFORMANCE
-- =========================================

-- Accounting indexes
CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_journal_entries_type ON journal_entries(entry_type);
CREATE INDEX IF NOT EXISTS idx_journal_entries_status ON journal_entries(status);
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_account ON journal_entry_lines(account_id);

-- Expense indexes
CREATE INDEX IF NOT EXISTS idx_branch_expenses_date ON branch_expenses(expense_date);
CREATE INDEX IF NOT EXISTS idx_branch_expenses_status ON branch_expenses(status);
CREATE INDEX IF NOT EXISTS idx_branch_expenses_branch ON branch_expenses(branch_id);
CREATE INDEX IF NOT EXISTS idx_branch_expenses_category ON branch_expenses(category_id);

-- Invoice indexes
CREATE INDEX IF NOT EXISTS idx_invoices_date ON invoices(invoice_date);
CREATE INDEX IF NOT EXISTS idx_invoices_status ON invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_payment_status ON invoices(payment_status);
CREATE INDEX IF NOT EXISTS idx_invoices_customer ON invoices(customer_name);

-- Payment indexes
CREATE INDEX IF NOT EXISTS idx_payments_date ON payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_payments_invoice ON payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

-- Budget indexes
CREATE INDEX IF NOT EXISTS idx_budgets_year ON budgets(fiscal_year);
CREATE INDEX IF NOT EXISTS idx_budgets_category ON budgets(category_id);
CREATE INDEX IF NOT EXISTS idx_budgets_status ON budgets(status);

-- =========================================
-- DATA VALIDATION CONSTRAINTS
-- =========================================

-- Ensure journal entries are balanced
ALTER TABLE journal_entries 
ADD CONSTRAINT chk_journal_balanced 
CHECK (ABS(total_debit - total_credit) < 0.01);

-- Ensure positive amounts
ALTER TABLE branch_expenses 
ADD CONSTRAINT chk_expense_amount_positive 
CHECK (amount > 0);

ALTER TABLE invoices 
ADD CONSTRAINT chk_invoice_amount_positive 
CHECK (total_amount >= 0);

ALTER TABLE payments 
ADD CONSTRAINT chk_payment_amount_positive 
CHECK (amount > 0);

-- Ensure valid dates
ALTER TABLE invoices 
ADD CONSTRAINT chk_invoice_due_date 
CHECK (due_date >= invoice_date);

ALTER TABLE budgets 
ADD CONSTRAINT chk_budget_date_range 
CHECK (end_date >= start_date);

-- =========================================
-- COMMENTS FOR DOCUMENTATION
-- =========================================

COMMENT ON FUNCTION update_account_balance_from_journal() IS 
'Automatically updates account balances when journal entries are posted';

COMMENT ON FUNCTION create_journal_entry_for_expense() IS 
'Creates double-entry journal entries for approved expenses';

COMMENT ON FUNCTION update_budget_spent() IS 
'Tracks budget utilization as expenses are approved';

COMMENT ON FUNCTION calculate_monthly_depreciation() IS 
'Calculates and records monthly depreciation for all active assets';

-- =========================================
-- COMPLETION MESSAGE
-- =========================================

DO $$
BEGIN
    RAISE NOTICE '✅ All accounting automation triggers and functions created successfully!';
    RAISE NOTICE '📊 System is now fully automated for financial transactions';
    RAISE NOTICE '🔒 Validation constraints applied';
    RAISE NOTICE '⚡ Performance indexes created';
END $$;
