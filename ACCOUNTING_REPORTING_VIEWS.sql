-- =========================================
-- ACCOUNTING CRM - REPORTING VIEWS
-- Financial Statements & Dashboard Views
-- =========================================

-- =========================================
-- 1. TRIAL BALANCE VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_trial_balance AS
SELECT 
    a.account_code,
    a.account_name,
    a.account_type,
    a.account_category,
    COALESCE(SUM(jel.debit), 0) as total_debit,
    COALESCE(SUM(jel.credit), 0) as total_credit,
    a.current_balance,
    CASE 
        WHEN a.account_type IN ('asset', 'expense') THEN 
            COALESCE(a.current_balance, 0)
        ELSE 0
    END as debit_balance,
    CASE 
        WHEN a.account_type IN ('liability', 'equity', 'income') THEN 
            COALESCE(a.current_balance, 0)
        ELSE 0
    END as credit_balance
FROM accounts a
LEFT JOIN journal_entry_lines jel ON a.id = jel.account_id
LEFT JOIN journal_entries je ON jel.journal_entry_id = je.id 
    AND je.status = 'posted'
WHERE a.is_active = true
GROUP BY a.id, a.account_code, a.account_name, a.account_type, 
         a.account_category, a.current_balance
ORDER BY a.account_code;

-- =========================================
-- 2. PROFIT & LOSS STATEMENT VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_profit_loss AS
WITH income_accounts AS (
    SELECT 
        a.account_name,
        a.account_category,
        ABS(a.current_balance) as amount
    FROM accounts a
    WHERE a.account_type = 'income'
      AND a.is_active = true
),
expense_accounts AS (
    SELECT 
        a.account_name,
        a.account_category,
        ABS(a.current_balance) as amount
    FROM accounts a
    WHERE a.account_type = 'expense'
      AND a.is_active = true
),
income_summary AS (
    SELECT 
        'INCOME' as section,
        account_name,
        account_category,
        amount
    FROM income_accounts
),
expense_summary AS (
    SELECT 
        'EXPENSE' as section,
        account_name,
        account_category,
        amount
    FROM expense_accounts
),
totals AS (
    SELECT 
        (SELECT COALESCE(SUM(amount), 0) FROM income_accounts) as total_income,
        (SELECT COALESCE(SUM(amount), 0) FROM expense_accounts) as total_expenses
)
SELECT 
    section,
    account_name,
    account_category,
    amount,
    (SELECT total_income FROM totals) as total_income,
    (SELECT total_expenses FROM totals) as total_expenses,
    ((SELECT total_income FROM totals) - (SELECT total_expenses FROM totals)) as net_profit
FROM (
    SELECT * FROM income_summary
    UNION ALL
    SELECT * FROM expense_summary
) combined
ORDER BY section DESC, account_category, account_name;

-- =========================================
-- 3. BALANCE SHEET VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_balance_sheet AS
WITH assets_summary AS (
    SELECT 
        account_category,
        account_name,
        current_balance as amount
    FROM accounts
    WHERE account_type = 'asset'
      AND is_active = true
),
liabilities_summary AS (
    SELECT 
        account_category,
        account_name,
        ABS(current_balance) as amount
    FROM accounts
    WHERE account_type = 'liability'
      AND is_active = true
),
equity_summary AS (
    SELECT 
        account_category,
        account_name,
        ABS(current_balance) as amount
    FROM accounts
    WHERE account_type = 'equity'
      AND is_active = true
),
totals AS (
    SELECT 
        COALESCE(SUM(current_balance), 0) as total_assets
    FROM accounts
    WHERE account_type = 'asset' AND is_active = true
),
liab_eq_totals AS (
    SELECT 
        COALESCE(SUM(ABS(current_balance)), 0) as total_liabilities
    FROM accounts
    WHERE account_type = 'liability' AND is_active = true
),
equity_totals AS (
    SELECT 
        COALESCE(SUM(ABS(current_balance)), 0) as total_equity
    FROM accounts
    WHERE account_type = 'equity' AND is_active = true
)
SELECT 
    'ASSETS' as section,
    account_category,
    account_name,
    amount,
    (SELECT total_assets FROM totals) as section_total
FROM assets_summary
UNION ALL
SELECT 
    'LIABILITIES' as section,
    account_category,
    account_name,
    amount,
    (SELECT total_liabilities FROM liab_eq_totals) as section_total
FROM liabilities_summary
UNION ALL
SELECT 
    'EQUITY' as section,
    account_category,
    account_name,
    amount,
    (SELECT total_equity FROM equity_totals) as section_total
FROM equity_summary
ORDER BY section DESC, account_category, account_name;

-- =========================================
-- 4. CASH FLOW STATEMENT VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_cash_flow AS
WITH operating_activities AS (
    SELECT 
        ct.transaction_date,
        ct.description,
        CASE 
            WHEN ct.transaction_type = 'income' THEN ct.amount
            ELSE 0
        END as cash_inflow,
        CASE 
            WHEN ct.transaction_type = 'expense' THEN ct.amount
            ELSE 0
        END as cash_outflow
    FROM company_transactions ct
    WHERE ct.status = 'completed'
      AND ct.transaction_type IN ('income', 'expense')
),
investing_activities AS (
    SELECT 
        a.created_at::date as transaction_date,
        'Asset Purchase: ' || a.asset_name as description,
        0 as cash_inflow,
        a.purchase_cost as cash_outflow
    FROM assets a
    WHERE a.status = 'active'
),
financing_activities AS (
    SELECT 
        el.disbursement_date as transaction_date,
        'Loan Disbursement' as description,
        el.sanctioned_amount as cash_inflow,
        0 as cash_outflow
    FROM employee_loans el
    WHERE el.status IN ('disbursed', 'repaying', 'closed')
    UNION ALL
    SELECT 
        lr.payment_date as transaction_date,
        'Loan Repayment' as description,
        0 as cash_inflow,
        lr.amount as cash_outflow
    FROM loan_repayments lr
)
SELECT 
    'Operating Activities' as activity_type,
    transaction_date,
    description,
    cash_inflow,
    cash_outflow,
    (cash_inflow - cash_outflow) as net_cash_flow
FROM operating_activities
UNION ALL
SELECT 
    'Investing Activities',
    transaction_date,
    description,
    cash_inflow,
    cash_outflow,
    (cash_inflow - cash_outflow)
FROM investing_activities
UNION ALL
SELECT 
    'Financing Activities',
    transaction_date,
    description,
    cash_inflow,
    cash_outflow,
    (cash_inflow - cash_outflow)
FROM financing_activities
ORDER BY activity_type, transaction_date DESC;

-- =========================================
-- 5. EXPENSE ANALYSIS VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_expense_analysis AS
SELECT 
    ec.name as category_name,
    ec.code as category_code,
    COUNT(DISTINCT be.id) as transaction_count,
    COALESCE(SUM(be.amount), 0) as total_amount,
    COALESCE(AVG(be.amount), 0) as average_amount,
    MIN(be.amount) as min_amount,
    MAX(be.amount) as max_amount,
    COUNT(DISTINCT be.branch_id) as branches_count,
    COUNT(DISTINCT be.created_by) as unique_users,
    DATE_TRUNC('month', MIN(be.expense_date))::date as first_expense_date,
    DATE_TRUNC('month', MAX(be.expense_date))::date as last_expense_date
FROM expense_categories ec
LEFT JOIN branch_expenses be ON ec.id = be.category_id
    AND be.status = 'approved'
WHERE ec.is_active = true
GROUP BY ec.id, ec.name, ec.code
ORDER BY total_amount DESC;

-- =========================================
-- 6. MONTHLY EXPENSE TREND VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_monthly_expense_trend AS
SELECT 
    EXTRACT(YEAR FROM be.expense_date) as year,
    EXTRACT(MONTH FROM be.expense_date) as month,
    TO_CHAR(be.expense_date, 'Mon YYYY') as period,
    ec.name as category,
    COUNT(*) as expense_count,
    SUM(be.amount) as total_amount,
    AVG(be.amount) as average_amount
FROM branch_expenses be
JOIN expense_categories ec ON be.category_id = ec.id
WHERE be.status = 'approved'
GROUP BY 
    EXTRACT(YEAR FROM be.expense_date),
    EXTRACT(MONTH FROM be.expense_date),
    TO_CHAR(be.expense_date, 'Mon YYYY'),
    ec.name
ORDER BY year DESC, month DESC, total_amount DESC;

-- =========================================
-- 7. REVENUE ANALYSIS VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_revenue_analysis AS
WITH quotation_revenue AS (
    SELECT 
        EXTRACT(YEAR FROM q.quotation_date) as year,
        EXTRACT(MONTH FROM q.quotation_date) as month,
        TO_CHAR(q.quotation_date, 'Mon YYYY') as period,
        q.branch_id,
        b.name as branch_name,
        COUNT(*) as quotation_count,
        SUM(q.total_amount) as total_quotation_value,
        SUM(CASE WHEN q.status = 'approved' THEN q.total_amount ELSE 0 END) as approved_value,
        SUM(q.commission_amount) as total_commission,
        AVG(q.total_amount) as average_deal_size
    FROM quotations q
    LEFT JOIN branches b ON q.branch_id = b.id
    GROUP BY 
        EXTRACT(YEAR FROM q.quotation_date),
        EXTRACT(MONTH FROM q.quotation_date),
        TO_CHAR(q.quotation_date, 'Mon YYYY'),
        q.branch_id,
        b.name
),
invoice_revenue AS (
    SELECT 
        EXTRACT(YEAR FROM i.invoice_date) as year,
        EXTRACT(MONTH FROM i.invoice_date) as month,
        TO_CHAR(i.invoice_date, 'Mon YYYY') as period,
        i.branch_id,
        COUNT(*) as invoice_count,
        SUM(i.total_amount) as total_invoice_amount,
        SUM(i.amount_paid) as total_paid,
        SUM(i.balance_due) as total_outstanding
    FROM invoices i
    GROUP BY 
        EXTRACT(YEAR FROM i.invoice_date),
        EXTRACT(MONTH FROM i.invoice_date),
        TO_CHAR(i.invoice_date, 'Mon YYYY'),
        i.branch_id
)
SELECT 
    qr.year,
    qr.month,
    qr.period,
    qr.branch_id,
    qr.branch_name,
    qr.quotation_count,
    qr.total_quotation_value,
    qr.approved_value,
    COALESCE(ir.invoice_count, 0) as invoice_count,
    COALESCE(ir.total_invoice_amount, 0) as invoice_amount,
    COALESCE(ir.total_paid, 0) as collected_amount,
    COALESCE(ir.total_outstanding, 0) as outstanding_amount,
    qr.total_commission,
    qr.average_deal_size,
    CASE 
        WHEN qr.total_quotation_value > 0 
        THEN (qr.approved_value / qr.total_quotation_value * 100)
        ELSE 0 
    END as conversion_rate
FROM quotation_revenue qr
LEFT JOIN invoice_revenue ir ON qr.year = ir.year 
    AND qr.month = ir.month 
    AND qr.branch_id = ir.branch_id
ORDER BY qr.year DESC, qr.month DESC, qr.total_quotation_value DESC;

-- =========================================
-- 8. BUDGET VS ACTUAL VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_budget_variance AS
SELECT 
    b.budget_name,
    b.budget_type,
    ec.name as category_name,
    d.name as department_name,
    b.fiscal_year,
    b.total_budget as budgeted_amount,
    b.total_spent as actual_spent,
    b.total_remaining as remaining,
    (b.total_spent / NULLIF(b.total_budget, 0) * 100) as utilization_percent,
    (b.total_spent - b.total_budget) as variance_amount,
    CASE 
        WHEN b.total_spent > b.total_budget THEN 'Over Budget'
        WHEN b.total_spent = b.total_budget THEN 'On Budget'
        WHEN (b.total_spent / NULLIF(b.total_budget, 0) * 100) > 90 THEN 'Near Limit'
        ELSE 'Within Budget'
    END as budget_status,
    b.status,
    b.start_date,
    b.end_date
FROM budgets b
LEFT JOIN expense_categories ec ON b.category_id = ec.id
LEFT JOIN departments d ON b.department_id = d.id
WHERE b.status = 'active'
ORDER BY utilization_percent DESC;

-- =========================================
-- 9. ACCOUNTS RECEIVABLE AGING VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_ar_aging AS
SELECT 
    i.invoice_number,
    i.invoice_date,
    i.due_date,
    i.customer_name,
    i.total_amount,
    i.amount_paid,
    i.balance_due,
    CURRENT_DATE - i.due_date as days_overdue,
    CASE 
        WHEN i.payment_status = 'paid' THEN 'Paid'
        WHEN CURRENT_DATE <= i.due_date THEN 'Current'
        WHEN CURRENT_DATE - i.due_date BETWEEN 1 AND 30 THEN '1-30 Days'
        WHEN CURRENT_DATE - i.due_date BETWEEN 31 AND 60 THEN '31-60 Days'
        WHEN CURRENT_DATE - i.due_date BETWEEN 61 AND 90 THEN '61-90 Days'
        ELSE '90+ Days'
    END as aging_bucket,
    i.status,
    i.payment_status,
    i.branch_id,
    b.name as branch_name
FROM invoices i
LEFT JOIN branches b ON i.branch_id = b.id
WHERE i.payment_status != 'paid'
  AND i.status != 'cancelled'
ORDER BY days_overdue DESC;

-- =========================================
-- 10. PAYROLL SUMMARY VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_payroll_summary AS
SELECT 
    pr.month,
    pr.year,
    TO_CHAR(pr.from_date, 'Mon YYYY') as period,
    pr.total_employees,
    pr.total_gross,
    pr.total_deductions,
    pr.total_net,
    pr.status as payroll_status,
    COUNT(pd.id) as processed_count,
    SUM(CASE WHEN pd.payment_status = 'paid' THEN 1 ELSE 0 END) as paid_count,
    SUM(CASE WHEN pd.payment_status = 'pending' THEN 1 ELSE 0 END) as pending_count,
    AVG(pd.gross_salary) as avg_gross_salary,
    AVG(pd.net_salary) as avg_net_salary,
    SUM(pd.tds) as total_tds,
    SUM(pd.professional_tax) as total_pt,
    pr.processed_at,
    pr.approved_at,
    u_proc.name as processed_by_name,
    u_appr.name as approved_by_name
FROM payroll_runs pr
LEFT JOIN payroll_details pd ON pr.id = pd.payroll_run_id
LEFT JOIN users u_proc ON pr.processed_by = u_proc.id
LEFT JOIN users u_appr ON pr.approved_by = u_appr.id
GROUP BY 
    pr.id, pr.month, pr.year, pr.from_date, pr.total_employees,
    pr.total_gross, pr.total_deductions, pr.total_net, pr.status,
    pr.processed_at, pr.approved_at, u_proc.name, u_appr.name
ORDER BY pr.year DESC, pr.month DESC;

-- =========================================
-- 11. EMPLOYEE LOAN STATUS VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_employee_loan_status AS
SELECT 
    el.id,
    u.name as employee_name,
    u.email as employee_email,
    el.loan_type,
    el.amount as requested_amount,
    el.sanctioned_amount,
    el.interest_rate,
    el.tenure_months,
    el.emi_amount,
    el.total_paid,
    el.outstanding,
    el.status,
    el.applied_date,
    el.approved_date,
    el.disbursement_date,
    CASE 
        WHEN el.outstanding <= 0 THEN 100
        WHEN el.sanctioned_amount > 0 THEN (el.total_paid / el.sanctioned_amount * 100)
        ELSE 0
    END as repayment_percent,
    COUNT(lr.id) as repayments_made,
    el.tenure_months - COUNT(lr.id) as remaining_emis
FROM employee_loans el
JOIN users u ON el.user_id = u.id
LEFT JOIN loan_repayments lr ON el.id = lr.loan_id
WHERE el.status IN ('disbursed', 'repaying', 'closed')
GROUP BY el.id, u.name, u.email, el.loan_type, el.amount, 
         el.sanctioned_amount, el.interest_rate, el.tenure_months,
         el.emi_amount, el.total_paid, el.outstanding, el.status,
         el.applied_date, el.approved_date, el.disbursement_date
ORDER BY el.outstanding DESC;

-- =========================================
-- 12. BRANCH PERFORMANCE DASHBOARD VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_branch_performance AS
WITH branch_expenses_summary AS (
    SELECT 
        branch_id,
        COUNT(*) as expense_count,
        SUM(amount) as total_expenses
    FROM branch_expenses
    WHERE status = 'approved'
      AND EXTRACT(YEAR FROM expense_date) = EXTRACT(YEAR FROM CURRENT_DATE)
    GROUP BY branch_id
),
branch_revenue_summary AS (
    SELECT 
        branch_id,
        COUNT(*) as quotation_count,
        SUM(total_amount) as total_revenue
    FROM quotations
    WHERE status = 'approved'
      AND EXTRACT(YEAR FROM quotation_date) = EXTRACT(YEAR FROM CURRENT_DATE)
    GROUP BY branch_id
),
branch_invoice_summary AS (
    SELECT 
        branch_id,
        COUNT(*) as invoice_count,
        SUM(total_amount) as invoiced_amount,
        SUM(amount_paid) as collected_amount
    FROM invoices
    WHERE EXTRACT(YEAR FROM invoice_date) = EXTRACT(YEAR FROM CURRENT_DATE)
    GROUP BY branch_id
)
SELECT 
    b.id as branch_id,
    b.name as branch_name,
    b.manager_name,
    b.city,
    b.state,
    b.is_active,
    -- Expense metrics
    COALESCE(bes.expense_count, 0) as expense_count,
    COALESCE(bes.total_expenses, 0) as total_expenses,
    b.monthly_expense_limit,
    CASE 
        WHEN b.monthly_expense_limit > 0 
        THEN (COALESCE(bes.total_expenses, 0) / b.monthly_expense_limit * 100)
        ELSE 0 
    END as expense_utilization_percent,
    -- Revenue metrics
    COALESCE(brs.quotation_count, 0) as quotation_count,
    COALESCE(brs.total_revenue, 0) as revenue,
    COALESCE(bis.invoice_count, 0) as invoice_count,
    COALESCE(bis.invoiced_amount, 0) as invoiced_amount,
    COALESCE(bis.collected_amount, 0) as collected_amount,
    -- Performance metrics
    (COALESCE(brs.total_revenue, 0) - COALESCE(bes.total_expenses, 0)) as net_performance,
    CASE 
        WHEN COALESCE(brs.total_revenue, 0) > 0 
        THEN (COALESCE(bes.total_expenses, 0) / COALESCE(brs.total_revenue, 0) * 100)
        ELSE 0 
    END as expense_to_revenue_ratio,
    CASE 
        WHEN COALESCE(bis.invoiced_amount, 0) > 0 
        THEN (COALESCE(bis.collected_amount, 0) / COALESCE(bis.invoiced_amount, 0) * 100)
        ELSE 0 
    END as collection_efficiency
FROM branches b
LEFT JOIN branch_expenses_summary bes ON b.id = bes.branch_id
LEFT JOIN branch_revenue_summary brs ON b.id = brs.branch_id
LEFT JOIN branch_invoice_summary bis ON b.id = bis.branch_id
WHERE b.is_active = true
ORDER BY net_performance DESC;

-- =========================================
-- 13. COMMISSION PAYOUT STATUS VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_commission_status AS
SELECT 
    cp.id,
    u.name as employee_name,
    u.email,
    cp.role,
    q.quotation_number,
    q.customer_name,
    q.total_amount as deal_value,
    cp.commission_percentage,
    cp.commission_amount,
    cp.payment_status,
    cp.payment_date,
    cp.payment_reference,
    CASE 
        WHEN cp.payment_status = 'paid' THEN 0
        ELSE CURRENT_DATE - q.quotation_date::date
    END as days_pending,
    q.status as quotation_status,
    q.branch_id,
    b.name as branch_name
FROM commission_payments cp
JOIN users u ON cp.user_id = u.id
JOIN quotations q ON cp.quotation_id = q.id
LEFT JOIN branches b ON q.branch_id = b.id
ORDER BY cp.payment_status, days_pending DESC;

-- =========================================
-- 14. ASSET DEPRECIATION SCHEDULE VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_asset_depreciation_schedule AS
SELECT 
    a.asset_code,
    a.asset_name,
    a.asset_category,
    a.purchase_date,
    a.purchase_cost,
    a.useful_life_years,
    a.salvage_value,
    a.depreciation_method,
    a.accumulated_depreciation,
    a.book_value,
    (a.purchase_cost - COALESCE(a.salvage_value, 0)) as depreciable_amount,
    CASE 
        WHEN a.depreciation_method = 'straight_line' AND a.useful_life_years > 0
        THEN (a.purchase_cost - COALESCE(a.salvage_value, 0)) / a.useful_life_years
        ELSE 0 
    END as annual_depreciation,
    CASE 
        WHEN a.depreciation_method = 'straight_line' AND a.useful_life_years > 0
        THEN (a.purchase_cost - COALESCE(a.salvage_value, 0)) / (a.useful_life_years * 12)
        ELSE 0 
    END as monthly_depreciation,
    EXTRACT(YEAR FROM AGE(CURRENT_DATE, a.purchase_date)) as age_years,
    a.useful_life_years - EXTRACT(YEAR FROM AGE(CURRENT_DATE, a.purchase_date)) as remaining_life_years,
    a.location,
    u.name as assigned_to_name,
    a.status
FROM assets a
LEFT JOIN users u ON a.assigned_to = u.id
WHERE a.status = 'active'
ORDER BY a.book_value DESC;

-- =========================================
-- 15. VENDOR PAYMENT SUMMARY VIEW
-- =========================================

CREATE OR REPLACE VIEW vw_vendor_payment_summary AS
SELECT 
    bv.vendor_name,
    bv.vendor_code,
    bv.vendor_type,
    bv.contact_person,
    bv.phone,
    bv.email,
    b.name as branch_name,
    COUNT(DISTINCT be.id) as transaction_count,
    SUM(be.amount) as total_paid,
    MIN(be.expense_date) as first_transaction,
    MAX(be.expense_date) as last_transaction,
    bv.bank_name,
    bv.account_number,
    bv.upi_id,
    bv.gst_number,
    bv.is_active,
    bv.notes
FROM branch_vendors bv
LEFT JOIN branch_expenses be ON bv.id = be.vendor_id
    AND be.status = 'approved'
    AND be.payment_status = 'paid'
LEFT JOIN branches b ON bv.branch_id = b.id
WHERE bv.is_active = true
GROUP BY 
    bv.id, bv.vendor_name, bv.vendor_code, bv.vendor_type,
    bv.contact_person, bv.phone, bv.email, b.name,
    bv.bank_name, bv.account_number, bv.upi_id,
    bv.gst_number, bv.is_active, bv.notes
ORDER BY total_paid DESC;

-- =========================================
-- GRANT PERMISSIONS (Adjust as needed)
-- =========================================

-- Grant SELECT on all views to authenticated users
GRANT SELECT ON vw_trial_balance TO authenticated;
GRANT SELECT ON vw_profit_loss TO authenticated;
GRANT SELECT ON vw_balance_sheet TO authenticated;
GRANT SELECT ON vw_cash_flow TO authenticated;
GRANT SELECT ON vw_expense_analysis TO authenticated;
GRANT SELECT ON vw_monthly_expense_trend TO authenticated;
GRANT SELECT ON vw_revenue_analysis TO authenticated;
GRANT SELECT ON vw_budget_variance TO authenticated;
GRANT SELECT ON vw_ar_aging TO authenticated;
GRANT SELECT ON vw_payroll_summary TO authenticated;
GRANT SELECT ON vw_employee_loan_status TO authenticated;
GRANT SELECT ON vw_branch_performance TO authenticated;
GRANT SELECT ON vw_commission_status TO authenticated;
GRANT SELECT ON vw_asset_depreciation_schedule TO authenticated;
GRANT SELECT ON vw_vendor_payment_summary TO authenticated;

-- =========================================
-- COMPLETION MESSAGE
-- =========================================

DO $$
BEGIN
    RAISE NOTICE '✅ All reporting views created successfully!';
    RAISE NOTICE '📊 Financial statement views ready';
    RAISE NOTICE '📈 Dashboard and analytics views ready';
    RAISE NOTICE '🔍 Query these views for instant insights';
END $$;
