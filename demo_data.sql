-- Insert demo branches
INSERT INTO public.branches (id, name, address, city, state, pincode, phone, email, is_active, latitude, longitude) VALUES
    ('b1234567-89ab-cdef-0123-456789abcdef', 'Delhi Central Branch', '123 CP, New Delhi', 'New Delhi', 'Delhi', '110001', '+91-11-12345678', 'delhi@sarkarsolarseva.com', true, 28.6304, 77.2177),
    ('b2234567-89ab-cdef-0123-456789abcdef', 'Mumbai West Branch', '456 Andheri West, Mumbai', 'Mumbai', 'Maharashtra', '400058', '+91-22-12345678', 'mumbai@sarkarsolarseva.com', true, 19.1290, 72.8331),
    ('b3234567-89ab-cdef-0123-456789abcdef', 'Pune North Branch', '789 Aundh, Pune', 'Pune', 'Maharashtra', '411007', '+91-20-12345678', 'pune@sarkarsolarseva.com', true, 18.5605, 73.8037),
    ('b4234567-89ab-cdef-0123-456789abcdef', 'Bangalore South Branch', '321 Koramangala, Bangalore', 'Bangalore', 'Karnataka', '560034', '+91-80-12345678', 'bangalore@sarkarsolarseva.com', true, 12.9352, 77.6245),
    ('b5234567-89ab-cdef-0123-456789abcdef', 'Chennai East Branch', '654 Adyar, Chennai', 'Chennai', 'Tamil Nadu', '600020', '+91-44-12345678', 'chennai@sarkarsolarseva.com', true, 13.0067, 80.2570);

-- Note: Users will be created through Supabase Auth signup process
-- These are the demo accounts that should be created:

-- 1. Admin user: admin@sarkarsolarseva.com (password: 123456)
--    - Role: admin
--    - Branch: NULL (can access all branches)
--    - Name: Admin User

-- 2. Branch Manager user: manager@sarkarsolarseva.com (password: 123456)
--    - Role: branch_manager
--    - Branch: Delhi Central Branch
--    - Name: Branch Manager

-- 3. Staff user: staff@sarkarsolarseva.com (password: 123456)
--    - Role: staff
--    - Branch: Delhi Central Branch
--    - Name: Staff User

-- Insert demo leads
INSERT INTO public.leads (id, customer_name, email, phone, address, city, state, pincode, system_capacity, system_type, property_type, monthly_bill, source, status, branch_id, notes) VALUES
    ('l1234567-89ab-cdef-0123-456789abcdef', 'Rajesh Sharma', 'rajesh.sharma@email.com', '+91-9876543210', '123 Sector 15, Gurgaon', 'Gurgaon', 'Haryana', '122001', 5.0, 'On-Grid', 'Residential', 8500.00, 'Website', 'qualified', 'b1234567-89ab-cdef-0123-456789abcdef', 'Interested in 5kW solar system'),
    ('l2234567-89ab-cdef-0123-456789abcdef', 'Priya Patel', 'priya.patel@email.com', '+91-9876543211', '456 Bandra West, Mumbai', 'Mumbai', 'Maharashtra', '400050', 3.0, 'On-Grid', 'Residential', 6500.00, 'Referral', 'new', 'b2234567-89ab-cdef-0123-456789abcdef', 'Referred by existing customer'),
    ('l3234567-89ab-cdef-0123-456789abcdef', 'Suresh Kumar', 'suresh.kumar@email.com', '+91-9876543212', '789 Whitefield, Bangalore', 'Bangalore', 'Karnataka', '560066', 8.0, 'Hybrid', 'Residential', 12000.00, 'Advertisement', 'proposal_sent', 'b4234567-89ab-cdef-0123-456789abcdef', 'Proposal for 8kW hybrid system sent'),
    ('l4234567-89ab-cdef-0123-456789abcdef', 'Anita Singh', 'anita.singh@email.com', '+91-9876543213', '321 MG Road, Pune', 'Pune', 'Maharashtra', '411001', 4.0, 'On-Grid', 'Residential', 7200.00, 'Social Media', 'contacted', 'b3234567-89ab-cdef-0123-456789abcdef', 'Initial contact made, follow-up scheduled');

-- Insert demo lead activities
INSERT INTO public.lead_activities (lead_id, activity_type, description) VALUES
    ('l1234567-89ab-cdef-0123-456789abcdef', 'Call', 'Initial consultation call completed'),
    ('l1234567-89ab-cdef-0123-456789abcdef', 'Site Visit', 'Site survey scheduled for next week'),
    ('l2234567-89ab-cdef-0123-456789abcdef', 'Email', 'Welcome email sent with company brochure'),
    ('l3234567-89ab-cdef-0123-456789abcdef', 'Proposal', 'Detailed proposal with pricing sent'),
    ('l4234567-89ab-cdef-0123-456789abcdef', 'Call', 'Follow-up call scheduled for tomorrow');

-- Insert demo subsidy claims
INSERT INTO public.subsidy_claims (id, lead_id, customer_name, system_capacity, installation_cost, subsidy_amount, subsidy_percentage, status, application_number, branch_id, documents_required, documents_submitted) VALUES
    ('s1234567-89ab-cdef-0123-456789abcdef', 'l1234567-89ab-cdef-0123-456789abcdef', 'Rajesh Sharma', 5.0, 350000.00, 78000.00, 22.3, 'approved', 'PM-SY-2024-001', 'b1234567-89ab-cdef-0123-456789abcdef', 
     ARRAY['Aadhar Card', 'Electricity Bill', 'Property Papers', 'Bank Details'], 
     ARRAY['Aadhar Card', 'Electricity Bill', 'Property Papers']),
    ('s2234567-89ab-cdef-0123-456789abcdef', 'l3234567-89ab-cdef-0123-456789abcdef', 'Suresh Kumar', 8.0, 560000.00, 78000.00, 13.9, 'under_review', 'PM-SY-2024-002', 'b4234567-89ab-cdef-0123-456789abcdef',
     ARRAY['Aadhar Card', 'Electricity Bill', 'Property Papers', 'Bank Details'], 
     ARRAY['Aadhar Card', 'Electricity Bill']);

-- Finance demo partners
INSERT INTO public.finance_partners (id, name, partner_code, partner_type, description, contact_person, contact_email, contact_phone, payout_cycle_days, is_active)
VALUES
    ('fpar1111-89ab-cdef-0123-456789abcdef', 'Sunrise Bank', 'SUN001', 'bank', 'Tier-1 banking partner for rooftop solar loans', 'Megha Sharma', 'megha.sharma@sunrisebank.in', '+91-9988776655', 30, true),
    ('fpar2222-89ab-cdef-0123-456789abcdef', 'BrightFuture NBFC', 'BRF002', 'nbfc', 'NBFC offering flexible EMI options for solar customers', 'Rohit Mehta', 'rohit.mehta@brightfuture.in', '+91-8877665544', 21, true),
    ('fpar3333-89ab-cdef-0123-456789abcdef', 'ProtectSure Insurance', 'PSI003', 'insurance', 'Insurance partner covering solar assets and rooftop equipment', 'Neha Verma', 'neha.verma@protectsure.com', '+91-7766554433', 45, true);

-- Finance product categories
INSERT INTO public.finance_product_categories (id, product_type, parent_id, name, slug, description, display_order, is_active)
VALUES
    ('fcat1111-89ab-cdef-0123-456789abcdef', 'loan', NULL, 'Solar Rooftop Loans', 'solar-rooftop-loans', 'Secured and unsecured loans for residential rooftop installations', 1, true),
    ('fcat2222-89ab-cdef-0123-456789abcdef', 'loan', 'fcat1111-89ab-cdef-0123-456789abcdef', 'Homeowner Solar Loan', 'homeowner-solar-loan', 'Loan products tailored for homeowners installing rooftop solar', 2, true),
    ('fcat3333-89ab-cdef-0123-456789abcdef', 'loan', 'fcat1111-89ab-cdef-0123-456789abcdef', 'Commercial Solar Loan', 'commercial-solar-loan', 'Finance options for SMEs and commercial rooftops', 3, true),
    ('fcat4444-89ab-cdef-0123-456789abcdef', 'credit_card', NULL, 'Solar Credit Cards', 'solar-credit-cards', 'Co-branded credit cards with solar cashback and EMI offers', 4, true),
    ('fcat5555-89ab-cdef-0123-456789abcdef', 'insurance', NULL, 'Solar Asset Insurance', 'solar-asset-insurance', 'Insurance products covering solar equipment and installations', 5, true);

-- Finance products
INSERT INTO public.finance_products (id, partner_id, name, product_code, product_type, category_id, description, min_amount, max_amount, interest_rate, tenure_months, processing_fee, metadata, is_active)
VALUES
    ('fprod1111-89ab-cdef-0123-456789abcdef', 'fpar1111-89ab-cdef-0123-456789abcdef', 'Sunrise Rooftop Loan - Flexi', 'SUN-FLX-01', 'loan', 'fcat2222-89ab-cdef-0123-456789abcdef', 'Low interest rooftop loan with doorstep verification.', 150000.00, 1500000.00, 10.25, 84, 1.50, '{"prepayment": "allowed_after_12_months", "collateral": "property_mortgage"}', true),
    ('fprod2222-89ab-cdef-0123-456789abcdef', 'fpar2222-89ab-cdef-0123-456789abcdef', 'BrightFuture EMI Solar Loan', 'BRF-EMI-02', 'loan', 'fcat2222-89ab-cdef-0123-456789abcdef', 'NBFC EMI-based loan with relaxed credit scores.', 75000.00, 900000.00, 12.75, 60, 2.25, '{"min_credit_score": 650, "documentation": "basic_kyc"}', true),
    ('fprod3333-89ab-cdef-0123-456789abcdef', 'fpar3333-89ab-cdef-0123-456789abcdef', 'ProtectSure Solar Shield', 'PSI-SHLD-03', 'insurance', 'fcat5555-89ab-cdef-0123-456789abcdef', 'Insurance cover for panel theft, fire, and natural calamities.', 25000.00, 1000000.00, NULL, 12, 0.00, '{"coverage": ["fire", "theft", "calamity"], "claim_process": "48_hours"}', true),
    ('fprod4444-89ab-cdef-0123-456789abcdef', 'fpar1111-89ab-cdef-0123-456789abcdef', 'Sunrise Solar Rewards Card', 'SUN-CRD-04', 'credit_card', 'fcat4444-89ab-cdef-0123-456789abcdef', 'Credit card with cashback on solar purchases and 0% EMI options.', NULL, NULL, 0.00, NULL, 0.00, '{"cashback": "5_percent_on_solar", "emi": "0_percent_for_9_months"}', true);

-- Finance document requirements
INSERT INTO public.finance_product_document_requirements (id, product_id, document_type, requirement, notes)
VALUES
    ('fdreq1111-89ab-cdef-0123-456789abcdef', 'fprod1111-89ab-cdef-0123-456789abcdef', 'pan_card', 'required', 'PAN copy of primary applicant'),
    ('fdreq2222-89ab-cdef-0123-456789abcdef', 'fprod1111-89ab-cdef-0123-456789abcdef', 'bank_statement', 'required', 'Last 6 months bank statement'),
    ('fdreq3333-89ab-cdef-0123-456789abcdef', 'fprod2222-89ab-cdef-0123-456789abcdef', 'aadhaar_card', 'required', 'Aadhaar card for KYC verification'),
    ('fdreq4444-89ab-cdef-0123-456789abcdef', 'fprod2222-89ab-cdef-0123-456789abcdef', 'income_proof', 'conditional', 'Salary slips or IT returns'),
    ('fdreq5555-89ab-cdef-0123-456789abcdef', 'fprod3333-89ab-cdef-0123-456789abcdef', 'identity_proof', 'required', 'Any government-issued ID proof'),
    ('fdreq6666-89ab-cdef-0123-456789abcdef', 'fprod4444-89ab-cdef-0123-456789abcdef', 'address_proof', 'optional', 'Required if residence address differs from billing address');

-- Finance leads
INSERT INTO public.finance_leads (id, customer_name, customer_email, customer_phone, date_of_birth, address, city, state, pincode, occupation, annual_income, product_type, requested_amount, category, lead_source, branch_id, partner_id, product_id, status, status_notes, documents_status, expected_payout, is_documents_complete, is_kyc_complete, created_at, updated_at)
VALUES
    ('flead1111-89ab-cdef-0123-456789abcdef', 'Ankit Verma', 'ankit.verma@email.com', '+91-9876500011', '1990-05-12', '12A Green Park', 'New Delhi', 'Delhi', '110016', 'IT Professional', 1250000.00, 'loan', 450000.00, 'Residential Rooftop', 'Branch Walk-in', 'b1234567-89ab-cdef-0123-456789abcdef', 'fpar1111-89ab-cdef-0123-456789abcdef', 'fprod1111-89ab-cdef-0123-456789abcdef', 'in_partner_review', 'Awaiting bank underwriting decision', 'documents_verified', 18000.00, true, true, timezone('utc', now()) - interval '12 days', timezone('utc', now()) - interval '2 days'),
    ('flead2222-89ab-cdef-0123-456789abcdef', 'Sneha Kulkarni', 'sneha.kulkarni@email.com', '+91-9876500022', '1988-09-04', '44 Sunrise Towers', 'Mumbai', 'Maharashtra', '400053', 'Entrepreneur', 850000.00, 'loan', 250000.00, 'Residential Rooftop', 'Digital Campaign', 'b2234567-89ab-cdef-0123-456789abcdef', 'fpar2222-89ab-cdef-0123-456789abcdef', 'fprod2222-89ab-cdef-0123-456789abcdef', 'documents_collected', 'Pending verification of income proof', 'documents_pending', 12500.00, false, false, timezone('utc', now()) - interval '8 days', timezone('utc', now()) - interval '1 day'),
    ('flead3333-89ab-cdef-0123-456789abcdef', 'Ramesh Patel', 'ramesh.patel@email.com', '+91-9876500033', '1979-01-22', '78 Industrial Estate', 'Ahmedabad', 'Gujarat', '380015', 'Factory Owner', 2400000.00, 'insurance', 120000.00, 'Commercial Rooftop', 'Partner Referral', 'b5234567-89ab-cdef-0123-456789abcdef', 'fpar3333-89ab-cdef-0123-456789abcdef', 'fprod3333-89ab-cdef-0123-456789abcdef', 'approved', 'Insurance proposal approved and awaiting payment', 'documents_verified', 7800.00, true, true, timezone('utc', now()) - interval '15 days', timezone('utc', now()) - interval '4 days');

-- Finance applications
INSERT INTO public.finance_applications (id, finance_lead_id, partner_id, product_id, application_number, application_status, partner_rm_name, partner_rm_contact, submitted_at, decision_at, approved_amount, disbursed_amount, partner_commission_amount, partner_commission_received_at, provider_payout_amount, provider_payout_paid_at, payout_reference, notes, created_at, updated_at)
VALUES
    ('fapp1111-89ab-cdef-0123-456789abcdef', 'flead1111-89ab-cdef-0123-456789abcdef', 'fpar1111-89ab-cdef-0123-456789abcdef', 'fprod1111-89ab-cdef-0123-456789abcdef', 'SUN-APP-2024-001', 'in_review', 'Kunal Singh', '+91-9000011122', timezone('utc', now()) - interval '10 days', NULL, 450000.00, NULL, 12000.00, NULL, NULL, NULL, NULL, 'Bank docs verified, awaiting sanction note', timezone('utc', now()) - interval '10 days', timezone('utc', now()) - interval '2 days'),
    ('fapp2222-89ab-cdef-0123-456789abcdef', 'flead2222-89ab-cdef-0123-456789abcdef', 'fpar2222-89ab-cdef-0123-456789abcdef', 'fprod2222-89ab-cdef-0123-456789abcdef', 'BRF-APP-2024-014', 'submitted_to_partner', 'Priya Nair', '+91-9333311122', timezone('utc', now()) - interval '5 days', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Awaiting NBFC tele-verification completion', timezone('utc', now()) - interval '5 days', timezone('utc', now()) - interval '1 day'),
    ('fapp3333-89ab-cdef-0123-456789abcdef', 'flead3333-89ab-cdef-0123-456789abcdef', 'fpar3333-89ab-cdef-0123-456789abcdef', 'fprod3333-89ab-cdef-0123-456789abcdef', 'PSI-APP-2024-051', 'disbursed', 'Anita Rao', '+91-9555511133', timezone('utc', now()) - interval '12 days', timezone('utc', now()) - interval '3 days', 120000.00, 120000.00, 6000.00, timezone('utc', now()) - interval '3 days', 4000.00, timezone('utc', now()) - interval '2 days', 'PSI-TXN-987654', 'Insurance cover active for 12 months', timezone('utc', now()) - interval '12 days', timezone('utc', now()) - interval '2 days');

-- Finance lead documents
INSERT INTO public.finance_lead_documents (id, finance_lead_id, document_type, document_name, file_path, file_size, mime_type, verification_status, notes, uploaded_by, uploaded_at)
VALUES
    ('fldoc1111-89ab-cdef-0123-456789abcdef', 'flead1111-89ab-cdef-0123-456789abcdef', 'pan_card', 'PAN-Ankit-Verma.pdf', 'finance/leads/flead1111/pan.pdf', 245678, 'application/pdf', 'verified', 'Verified by Sunrise Bank underwriter', NULL, timezone('utc', now()) - interval '11 days'),
    ('fldoc2222-89ab-cdef-0123-456789abcdef', 'flead1111-89ab-cdef-0123-456789abcdef', 'bank_statement', 'BankStmt-Nov2024.pdf', 'finance/leads/flead1111/bank-statement.pdf', 556783, 'application/pdf', 'pending', 'Need bank seal on final page', NULL, timezone('utc', now()) - interval '9 days'),
    ('fldoc3333-89ab-cdef-0123-456789abcdef', 'flead2222-89ab-cdef-0123-456789abcdef', 'aadhaar_card', 'Aadhaar-Sneha.pdf', 'finance/leads/flead2222/aadhaar.pdf', 198234, 'application/pdf', 'verified', NULL, NULL, timezone('utc', now()) - interval '7 days');

-- Create a function to get dashboard statistics
CREATE OR REPLACE FUNCTION get_dashboard_stats(user_id UUID)
RETURNS JSON AS $$
DECLARE
    user_role TEXT;
    user_branch_id UUID;
    stats JSON;
BEGIN
    -- Get user role and branch
    SELECT role, branch_id INTO user_role, user_branch_id
    FROM public.users WHERE id = user_id;
    
    -- Calculate stats based on user role
    IF user_role = 'admin' THEN
        -- Admin can see all data
        SELECT json_build_object(
            'total_leads', (SELECT COUNT(*) FROM public.leads),
            'total_branches', (SELECT COUNT(*) FROM public.branches WHERE is_active = true),
            'total_users', (SELECT COUNT(*) FROM public.users WHERE is_active = true),
            'pending_subsidies', (SELECT COUNT(*) FROM public.subsidy_claims WHERE status = 'pending'),
            'approved_subsidies', (SELECT COUNT(*) FROM public.subsidy_claims WHERE status = 'approved'),
            'total_subsidy_amount', (SELECT COALESCE(SUM(subsidy_amount), 0) FROM public.subsidy_claims WHERE status = 'approved')
        ) INTO stats;
    ELSE
        -- Branch level data
        SELECT json_build_object(
            'branch_leads', (SELECT COUNT(*) FROM public.leads WHERE branch_id = user_branch_id),
            'branch_users', (SELECT COUNT(*) FROM public.users WHERE branch_id = user_branch_id AND is_active = true),
            'branch_pending_subsidies', (SELECT COUNT(*) FROM public.subsidy_claims WHERE branch_id = user_branch_id AND status = 'pending'),
            'branch_approved_subsidies', (SELECT COUNT(*) FROM public.subsidy_claims WHERE branch_id = user_branch_id AND status = 'approved'),
            'branch_subsidy_amount', (SELECT COALESCE(SUM(subsidy_amount), 0) FROM public.subsidy_claims WHERE branch_id = user_branch_id AND status = 'approved')
        ) INTO stats;
    END IF;
    
    RETURN stats;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Grant necessary permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;
GRANT EXECUTE ON FUNCTION get_dashboard_stats(UUID) TO authenticated;
