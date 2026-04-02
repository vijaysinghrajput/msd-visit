# 📋 Solar Quotation System - Modular Architecture

## 🏗️ Project Structure

This is a completely reorganized and modular solar quotation management system with clean separation of concerns and best practices.

```
src/
├── types/
│   └── quotations.ts                 # Type definitions for the entire quotation system
├── hooks/
│   └── quotations/
│       └── useQuotations.ts          # Custom hook for quotation state management
├── utils/
│   └── quotations/
│       └── pdfGenerator.ts           # PDF generation utilities
├── components/
│   └── quotations/
│       ├── forms/                    # Reusable form components
│       │   ├── LeadModeToggle.tsx    # Toggle between select/create lead
│       │   ├── LeadSelector.tsx      # Lead selection dropdown
│       │   ├── QuickLeadForm.tsx     # Quick lead creation form
│       │   └── SelectedLeadPreview.tsx # Preview selected lead
│       ├── steps/                    # Step-by-step wizard components
│       │   ├── Step1LeadSelection.tsx      # Lead selection step
│       │   ├── Step2Configuration.tsx      # Vendor & system config
│       │   ├── Step3SystemSelection.tsx    # Solar system selection
│       │   └── Step4Review.tsx            # Final review step
│       ├── table/                    # Table components
│       │   └── QuotationsTable.tsx   # Main quotations table
│       ├── modals/                   # Modal components
│       │   ├── QuotationModal.tsx    # Create/edit quotation modal
│       │   └── QuotationViewModal.tsx # View quotation details
│       ├── styles.css               # Component-specific styles
│       └── index.ts                 # Barrel exports
└── app/dashboard/solar/quotations/
    ├── page.tsx                     # Original monolithic component (kept for reference)
    └── page-new.tsx                 # New modular implementation
```

## 🎯 Key Features

### ✅ Modular Architecture
- **Separation of Concerns**: Each component has a single responsibility
- **Reusable Components**: Form components can be reused across the application
- **Type Safety**: Comprehensive TypeScript interfaces
- **Custom Hooks**: Centralized state management with `useQuotations`

### ✅ Component Organization

#### **Form Components** (`/forms/`)
- `LeadModeToggle` - Switch between selecting existing leads or creating new ones
- `LeadSelector` - Searchable dropdown for lead selection
- `QuickLeadForm` - Inline form for quick lead creation
- `SelectedLeadPreview` - Card component showing selected lead details

#### **Step Components** (`/steps/`)
- `Step1LeadSelection` - Complete lead selection process
- `Step2Configuration` - Vendor and system configuration
- `Step3SystemSelection` - Solar system selection with filtering
- `Step4Review` - Final review and quotation creation

#### **Table Components** (`/table/`)
- `QuotationsTable` - Feature-rich table with sorting, filtering, and actions

#### **Modal Components** (`/modals/`)
- `QuotationModal` - Multi-step quotation creation wizard
- `QuotationViewModal` - Detailed quotation view with print/download

### ✅ Advanced Features

#### **PDF Generation** (`/utils/pdfGenerator.ts`)
- Professional PDF generation with `jsPDF` and `html2canvas`
- Dynamic vendor branding and logos
- Comprehensive product breakdown
- Print functionality with optimized layouts

#### **State Management** (`/hooks/useQuotations.ts`)
- Centralized data fetching and caching
- CRUD operations for quotations
- Real-time data updates
- Error handling and loading states

#### **Type Safety** (`/types/quotations.ts`)
- Complete TypeScript interfaces
- Relationship mapping between entities
- Form validation types
- Action callback types

## 🚀 Usage

### Basic Implementation

```tsx
import React from 'react'
import { QuotationsTable, QuotationModal, useQuotations } from '@/components/quotations'

export default function QuotationsPage() {
  const {
    quotations,
    loading,
    createQuotation,
    // ... other hooks
  } = useQuotations()

  return (
    <div>
      <QuotationsTable
        quotations={quotations}
        loading={loading}
        actions={{
          onView: handleView,
          onEdit: handleEdit,
          onDelete: handleDelete,
          onDownload: handleDownload
        }}
      />
      
      <QuotationModal
        visible={modalVisible}
        onCancel={() => setModalVisible(false)}
        onSubmit={handleSubmit}
        // ... other props
      />
    </div>
  )
}
```

### Custom Hook Usage

```tsx
const {
  // State
  quotations,
  leads,
  vendors,
  brands,
  solarSystems,
  loading,
  currentUser,
  
  // Actions
  fetchData,
  createQuotation,
  updateQuotation,
  deleteQuotation,
  fetchProductDetails,
  generateQuotationNumber
} = useQuotations()
```

### PDF Generation

```tsx
import { generateProfessionalPDF, printQuotation } from '@/utils/quotations/pdfGenerator'

// Generate and download PDF
await generateProfessionalPDF(quotation, productDetails)

// Print quotation
await printQuotation(quotation, productDetails)
```

## 🎨 Styling

### CSS Architecture
- **Component-specific styles** in `styles.css`
- **Responsive design** with mobile-first approach
- **Dark mode support** with CSS media queries
- **Smooth animations** and transitions

### Key Style Classes
```css
.step-header          /* Step wizard headers */
.lead-select          /* Lead selection dropdown */
.selected-system      /* Highlighted selected system */
.quotation-view       /* Modal view styles */
.price-item          /* Pricing display rows */
```

## 🔧 Technical Implementation

### Component Props Pattern
```tsx
interface ComponentProps {
  // Data props
  data: DataType[]
  loading: boolean
  
  // Action props
  onAction: (item: DataType) => void
  
  // UI state props
  visible?: boolean
  disabled?: boolean
}
```

### Error Handling
```tsx
// In useQuotations hook
try {
  const result = await apiCall()
  message.success('Operation successful')
  return result
} catch (error: any) {
  console.error('Operation failed:', error)
  message.error('Operation failed: ' + error.message)
  throw error
}
```

### Performance Optimization
- **Lazy loading** of product details
- **Memoized components** for expensive operations
- **Efficient re-renders** with proper dependency arrays
- **Debounced search** in form components

## 📱 Responsive Design

### Breakpoints
- **Mobile**: `< 768px` - Stacked layouts, full-width components
- **Tablet**: `768px - 1024px` - Grid layouts, optimized spacing
- **Desktop**: `> 1024px` - Full feature set, side-by-side layouts

### Mobile Optimizations
- **Touch-friendly** button sizes (48px minimum)
- **Simplified navigation** with slide animations
- **Reduced content density** for better readability
- **Gesture support** for modal interactions

## 🔄 Migration from Monolithic Structure

### Benefits of New Architecture
1. **Maintainability** - Smaller, focused components
2. **Testability** - Isolated component testing
3. **Reusability** - Components can be used in other pages
4. **Performance** - Better code splitting and lazy loading
5. **Developer Experience** - Easier to understand and modify

### Migration Steps
1. **Keep original** `page.tsx` for reference
2. **Implement new** `page-new.tsx` with modular components
3. **Test thoroughly** with existing data
4. **Replace original** when confident
5. **Remove old code** after successful migration

## 🧪 Testing Strategy

### Component Testing
```tsx
// Example test structure
describe('QuotationsTable', () => {
  test('renders quotations correctly', () => {
    // Test implementation
  })
  
  test('handles actions properly', () => {
    // Test action callbacks
  })
})
```

### Integration Testing
- **End-to-end workflows** from lead selection to quotation creation
- **Data persistence** testing with Supabase
- **PDF generation** testing with different data scenarios

## 🚀 Future Enhancements

### Planned Features
- **Advanced filtering** and search capabilities
- **Bulk operations** for multiple quotations
- **Template system** for reusable quotation templates
- **Integration** with external systems (CRM, ERP)
- **Real-time collaboration** features
- **Advanced analytics** and reporting

### Performance Improvements
- **Virtual scrolling** for large datasets
- **Progressive loading** of images and assets
- **Service worker** for offline capabilities
- **Optimistic updates** for better UX

---

## 📝 Notes

This modular architecture provides a solid foundation for scaling the quotation system. Each component is designed to be:
- **Independent** and reusable
- **Well-typed** with TypeScript
- **Performant** with proper optimization
- **Accessible** following best practices
- **Maintainable** with clear separation of concerns

The new structure makes it easy to add features, fix bugs, and modify functionality without affecting other parts of the system.