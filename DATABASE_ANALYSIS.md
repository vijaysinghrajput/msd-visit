# Database Tables Analysis

## Overview
Total Tables: 23 tables in public schema

## Core Tables

### 1. **leads** (Main table for customer leads)
**Required Fields:**
- `customer_name` (varchar) - REQUIRED
- `mobile` (varchar) - REQUIRED

**Optional Fields:**
- `email`, `address`, `city`, `state`, `pincode`
- `capacity_kw`, `system_type`, `property_type`, `monthly_bill`
- `source`, `branch_id`, `notes`, `created_by`

**Enums:**
- `system_type`: on_grid, off_grid, hybrid
- `source`: website, facebook, google, instagram, referral, walk_in, staff, agent, other
- `status`: new, pm_suryaghar_login, finance_pending, cash_payment, installation_pending, installation_completed, payout_completed, subsidy_applied, completed, cancelled, finance, cash, installation, payout, subsidy_claimed
- `solar_category`: residential, commercial, solar_atta_chakki

**Foreign Keys:**
- `branch_id` → branches
- `created_by` → users
- `state_id`, `district_id`, `city_id`, `area_id` → location tables
- `source_user_id`, `installation_team_id` → users

### 2. **users** (System users)
**Required Fields:**
- `email` (unique), `name`

**Roles:** admin, branch_manager, staff, agent, salesperson, installation_team, subsidy_team

### 3. **branches** (Business branches)
Stores branch information with location details

### 4. **Location Tables** (Hierarchical)
- `states` → `districts` → `cities` → `areas`

### 5. **Related Tables**
- `lead_activities` - Tracks lead interactions
- `lead_documents` - Stores documents for leads
- `quotations` - Quotes generated from leads
- `installations` - Installation records
- `subsidy_claims` - Subsidy applications
- `commission_payments` - Commission tracking

### 6. **Product Tables**
- `product_brands`
- `product_categories`
- `products`
- `solar_systems`
- `solar_system_products` (junction table)

### 7. **Business Tables**
- `vendors` - Vendor management
- `distributors` - Distributor management
- `raw_materials` - Raw material inventory
- `raw_material_allocations` - Material allocation for installations

### 8. **Financial Tables**
- `commission_structure` - Commission rates by role
- `commission_payments` - Commission payments

## Key Relationships
```
leads → branch_id → branches
leads → created_by → users
leads → state_id/district_id/city_id/area_id → location hierarchy
leads → quotations → installations → subsidy_claims
```

## RLS (Row Level Security)
All tables have RLS enabled for security.
