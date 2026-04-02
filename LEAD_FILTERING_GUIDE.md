# Lead Filtering and Search System - Implementation Guide

## Overview

This document describes the **role-based lead filtering and search system** implemented for the Solar CRM. The system provides intelligent, context-aware filtering that adapts to each user's role and permissions.

## Key Features

### 1. **Role-Based Data Access Control**
Every user sees only the leads they're authorized to view:

| Role | Data Access |
|------|-------------|
| **Director, Sales Head, Ops Head** | All leads across all branches |
| **HR Head** | All leads (read-only for reporting) |
| **State Manager** | All leads within their state |
| **Regional Manager** | All leads within their region |
| **Area Manager** | All leads from branches in their territory |
| **Branch Manager** | Only leads from their branch |
| **Sales Staff** | Only leads assigned to them or created by them |
| **Subsidy Staff** | Only leads in subsidy workflow stages |
| **Installation Team** | Only leads in installation/net-meter stages |
| **Admin Staff** | Only leads from their branch |

### 2. **Comprehensive Filter Options**

#### **Primary Filters** (Always Visible)
- **Search Bar**: Multi-field text search (name, mobile, email, address, city)
- **Status**: Multi-select from 42 workflow statuses (grouped by stage)
- **Solar Category**: Residential, Commercial, Industrial, Solar Atta Chakki
- **Source**: Website, Facebook, Google, Instagram, Referral, Walk-in, Staff, Agent

#### **Advanced Filters** (Expandable)
- **System Type**: On-Grid, Off-Grid, Hybrid
- **Payment Type**: Cash, Finance
- **Subsidy Eligible**: Yes/No
- **Location Hierarchy**: State → District → City → Area/Pincode
- **Branch**: Filter by specific branch
- **Created By**: Filter by user who created the lead
- **Date Range**: Filter by creation date

### 3. **Role-Based Quick Filters**

Each role gets contextual quick filters:

**Sales Staff:**
- My Leads (new, contacted, site_survey_scheduled)
- Follow-ups (quotation_sent, quotation_approved)

**Subsidy Staff:**
- PM Portal Pending
- Subsidy Processing

**Installation Team:**
- Pending Installation
- In Progress

**Branch/Area Managers:**
- New Leads
- Active Pipeline
- Pending Finance
- Installation Due

### 4. **Real-Time Analytics Dashboard**

Visual insights update automatically as filters change:
- Total leads and key metrics
- Total/Average system capacity (kW)
- Subsidy eligible count and percentage
- Total estimated project value
- Status breakdown with progress bars
- Source distribution
- Category and payment type splits

### 5. **Data Export**

Export filtered leads to CSV with one click:
- Includes all visible columns
- Filename auto-generated with date
- Respects current filter state

## Architecture

### Component Structure

```
src/app/dashboard/solar/leads/
├── page.tsx                          # Main page component
├── components/
    ├── LeadFilters.tsx               # Filter UI component
    ├── LeadAnalytics.tsx             # Analytics dashboard
    ├── LeadsTable.tsx                # Data table
    └── LeadModal.tsx                 # Add/Edit modal

src/lib/
└── leadFilterUtils.ts                # Filter logic and utilities
```

### Key Functions

#### `buildLeadQuery(supabaseClient, currentUser)`
Builds a Supabase query with automatic role-based restrictions.

```typescript
// Automatically restricts data based on user role
const query = buildLeadQuery(supabase, currentUser);
```

#### `applyFilters(query, filters)`
Applies all active filters to the query.

```typescript
// Applies search, status, location, date filters, etc.
const filteredQuery = applyFilters(query, filterValues);
```

#### `getLeadAnalytics(leads)`
Calculates analytics from lead array.

```typescript
const analytics = getLeadAnalytics(filteredLeads);
// Returns: { total, byStatus, bySource, totalCapacity, ... }
```

#### `exportLeadsToCSV(leads, filename)`
Exports leads to CSV file.

```typescript
exportLeadsToCSV(filteredLeads, 'leads_export_2025-01-15.csv');
```

## Implementation Details

### Filter State Management

```typescript
const [filters, setFilters] = useState<LeadFilterValues>({});
const [allLeads, setAllLeads] = useState<Lead[]>([]);
const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);

// Filters trigger automatic data refresh
useEffect(() => {
  if (currentUser && currentUser.id) {
    fetchData();
  }
}, [currentUser, filters]);
```

### Role-Based Query Building

```typescript
switch (currentUser.role) {
  case UserRole.BRANCH_MANAGER:
    // Restrict to user's branch
    query = query.eq('branch_id', currentUser.branch_id);
    break;
    
  case UserRole.SALES_STAFF:
    // Only assigned or created leads
    query = query.or(`assigned_to.eq.${userId},created_by.eq.${userId}`);
    break;
    
  case UserRole.SUBSIDY_STAFF:
    // Only subsidy workflow stages
    query = query.in('status', subsidyStatuses);
    break;
}
```

### Cascading Location Filters

Location filters cascade automatically:
1. Select State → Districts load
2. Select District → Cities load
3. Select City → Areas load
4. Changing parent resets children

```typescript
useEffect(() => {
  if (filters.stateId) {
    fetchDistricts(filters.stateId);
  }
}, [filters.stateId]);
```

## Usage Examples

### Example 1: Branch Manager View
A branch manager logs in:
- Automatically sees only leads from their branch
- Cannot change branch filter (disabled)
- Can filter by status, source, date within their branch
- Quick filters show "New Leads", "Active Pipeline", etc.

### Example 2: Sales Staff Search
A sales person searches for a customer:
1. Types "Sharma" in search bar
2. Applies status filter: "contacted", "quotation_sent"
3. Sees only their assigned leads matching criteria
4. Analytics show their pipeline metrics

### Example 3: State Manager Analytics
A state manager analyzes subsidy eligible leads:
1. Filters by State (auto-set to their state)
2. Selects "Subsidy Eligible: Yes"
3. Views analytics showing total capacity and estimated value
4. Exports filtered list to CSV

### Example 4: Director Dashboard
A director reviews all operations:
1. No restrictions - sees all leads
2. Filters by multiple branches
3. Date range: Last 30 days
4. Analytics show company-wide metrics
5. Exports comprehensive report

## Performance Optimization

### Server-Side Filtering
- All filtering happens in Supabase queries
- Role restrictions applied at database level
- Minimal data transfer

### Client-Side Optimization
- Debounced search input (prevents excessive queries)
- Cached location data (states, districts, cities)
- Progressive loading for large datasets

### Index Recommendations

Ensure these database indexes exist:
```sql
CREATE INDEX idx_leads_branch_id ON leads(branch_id);
CREATE INDEX idx_leads_status ON leads(status);
CREATE INDEX idx_leads_created_by ON leads(created_by);
CREATE INDEX idx_leads_assigned_to ON leads(assigned_to);
CREATE INDEX idx_leads_state_id ON leads(state_id);
CREATE INDEX idx_leads_created_at ON leads(created_at);
CREATE INDEX idx_leads_source ON leads(source);
CREATE INDEX idx_leads_solar_category ON leads(solar_category);
```

## Security Considerations

### Row-Level Security (RLS)

The filter system works WITH Supabase RLS policies. Recommended policies:

```sql
-- Branch managers see only their branch
CREATE POLICY "branch_manager_select" ON leads
FOR SELECT
USING (
  auth.jwt() ->> 'role' = 'branch_manager'
  AND branch_id = (auth.jwt() ->> 'branch_id')::uuid
);

-- Sales staff see assigned/created leads
CREATE POLICY "sales_staff_select" ON leads
FOR SELECT
USING (
  auth.jwt() ->> 'role' = 'sales_staff'
  AND (
    assigned_to = auth.uid()
    OR created_by = auth.uid()
  )
);
```

### Data Sanitization

- All search inputs are sanitized
- SQL injection prevented by Supabase parameterization
- User roles validated server-side
- Export limits enforced

## Extending the System

### Adding New Filter Types

1. **Update Filter Interface**:
```typescript
// In LeadFilters.tsx
export interface LeadFilterValues {
  // ... existing filters
  customField?: string;
}
```

2. **Add Filter UI**:
```tsx
<Select
  placeholder="Custom Filter"
  onChange={(value) => handleFilterChange('customField', value)}
/>
```

3. **Apply in Query**:
```typescript
// In leadFilterUtils.ts
if (filters.customField) {
  query = query.eq('custom_field', filters.customField);
}
```

### Adding Role-Specific Quick Filters

```typescript
// In LeadFilters.tsx getQuickFilters()
case UserRole.NEW_ROLE:
  quickFilters.push(
    { label: 'My Custom View', status: ['status1', 'status2'] }
  );
  break;
```

### Custom Analytics Metrics

```typescript
// In leadFilterUtils.ts getLeadAnalytics()
analytics.customMetric = leads.reduce((sum, lead) => 
  sum + (lead.custom_field || 0), 0
);
```

## Troubleshooting

### Issue: No leads showing
**Solution**: Check user's role and branch assignment in database

### Issue: Filters not working
**Solution**: Verify filter state is updating and triggering useEffect

### Issue: Slow performance
**Solution**: 
1. Check database indexes
2. Reduce number of selected filters
3. Optimize RLS policies

### Issue: Export failing
**Solution**: Check browser's download permissions and popup blockers

## Testing Checklist

- [ ] Each role sees correct data
- [ ] Quick filters work for each role
- [ ] Search finds leads across all fields
- [ ] Location cascade works properly
- [ ] Date range filtering accurate
- [ ] Analytics calculate correctly
- [ ] Export produces valid CSV
- [ ] Filters persist on page refresh (if implemented)
- [ ] Mobile responsive layout
- [ ] Performance acceptable with 10,000+ leads

## Future Enhancements

1. **Saved Filters**: Allow users to save frequently used filter combinations
2. **Filter Presets**: Admin-defined filter templates per role
3. **Advanced Analytics**: Charts, graphs, trend analysis
4. **Bulk Actions**: Act on filtered leads (assign, update status)
5. **Real-time Updates**: WebSocket support for live data
6. **Filter History**: Track and replay previous filter states
7. **AI Recommendations**: Suggest relevant filters based on usage patterns

## Conclusion

This lead filtering system provides a powerful, role-aware search and analytics platform that scales with your organization. Each user gets a personalized view optimized for their workflow, while maintaining data security and performance.

For questions or support, contact the development team.
