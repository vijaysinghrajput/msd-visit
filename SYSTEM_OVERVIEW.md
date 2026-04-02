# Sarkari Solar Seva - Solar CRM System Overview

## Company Profile
**Sarkari Solar Seva** is a comprehensive solar installation company specializing in:
- Residential Solar Solutions
- Commercial Solar Solutions  
- On-Grid, Off-Grid, and Hybrid Solar Systems
- All major solar brands and components
- PM Surya Yojana subsidy processing
- Government scheme integration

## System Architecture

### 1. Multi-Branch Operations
- **10 Branches** across different cities
- Multiple branches can operate in the same city
- Centralized admin control with branch autonomy
- Each branch has dedicated teams and inventory

### 2. Role-Based Access Control

#### **Super Admin**
- Complete system control
- Manage all branches, products, and users
- Set commission structures
- Monitor system-wide analytics
- Process subsidy claims
- Vendor/distributor management

#### **Branch Admin**
- Manage their specific branch
- Handle branch agents and teams
- Local inventory management
- Branch-level reporting
- Customer installations

#### **Agents/Sales Team**
- Lead generation and conversion
- Customer relationship management
- Commission earning through sales
- File management for customers

#### **Installation Team**
- Technical installation services
- Site surveys and assessments
- Installation completion certificates
- Post-installation support

#### **Telecaller Team**
- Lead generation through calls
- Follow-up with prospects
- Appointment scheduling
- Lead qualification

#### **Operations Team**
- Installation scheduling
- Inventory management
- Vendor coordination
- Quality control

#### **Accounts Team**
- Commission calculations
- Payment processing
- Financial reporting
- Subsidy claim processing

### 3. Product Management System

#### **Product Catalog**
- Solar Panels (all brands)
- Inverters (On-grid, Off-grid, Hybrid)
- Batteries and Energy Storage
- Mounting Structures
- Cables and Accessories
- Monitoring Systems

#### **Brand Management**
- Multiple brand partnerships
- Brand-specific pricing
- Warranty management
- Technical specifications

#### **Inventory Control**
- Multi-location inventory
- Stock transfer between branches
- Low stock alerts
- Purchase order automation

#### **Solar System Packages**
- Pre-configured system packages
- Brand-wise packages
- Capacity-based options (1kW, 3kW, 5kW, 10kW+)
- Complete solution pricing

### 4. Commission Management

#### **Multi-Level Commission Structure**
```
Admin → Branch → Agent/Sales Team
```

#### **Commission Types**
- Product Sales Commission
- Installation Commission
- Subsidy Processing Commission
- Lead Generation Commission

#### **Configurable Rates**
- Product category-wise rates
- Volume-based incentives
- Performance-based bonuses
- Time-based promotions

#### **Wallet System**
- Digital wallet for each entity
- Real-time balance tracking
- Automated payouts
- Transaction history

### 5. Order & Installation Management

#### **Order Processing**
- Lead to order conversion
- Product/package selection
- Custom quotations
- Payment processing

#### **Installation Workflow**
1. Site survey
2. Design approval
3. Material dispatch
4. Installation scheduling
5. Team assignment
6. Installation execution
7. Testing and commissioning
8. Customer handover
9. Documentation

#### **Quality Control**
- Pre-installation checklist
- Installation progress tracking
- Post-installation verification
- Customer satisfaction surveys

### 6. Subsidy Management (PM Surya Yojana)

#### **Government Schemes**
- PM Surya Ghar Yojana
- KUSUM Scheme
- State-specific subsidies
- MNRE programs

#### **Document Management**
- Automated document collection
- Verification workflows
- Government portal integration
- Status tracking

#### **Claim Processing**
1. Customer eligibility verification
2. Document collection
3. Application submission
4. Progress tracking
5. Approval confirmation
6. Disbursement processing

### 7. Vendor & Distributor Network

#### **Vendor Types**
- Manufacturers
- Distributors
- Wholesalers
- Service Providers

#### **Procurement Management**
- Purchase orders
- Price negotiations
- Quality agreements
- Delivery tracking

#### **Relationship Management**
- Vendor performance tracking
- Payment terms management
- Bulk order discounts
- Partnership agreements

### 8. Analytics & Reporting

#### **Business Intelligence**
- Real-time dashboards
- Performance metrics
- Financial reports
- Trend analysis

#### **Key Performance Indicators**
- Branch performance
- Agent productivity
- Installation efficiency
- Customer satisfaction
- Revenue tracking
- Commission analytics

### 9. Technology Stack

#### **Frontend**
- Next.js 15
- TypeScript
- Ant Design
- Tailwind CSS
- React Hook Form

#### **Backend**
- Supabase (PostgreSQL)
- Real-time subscriptions
- Row Level Security (RLS)
- Edge Functions

#### **Storage**
- AWS S3 (via R2)
- Document management
- Image storage
- Backup systems

#### **Authentication**
- Supabase Auth
- Role-based permissions
- Multi-factor authentication
- Session management

### 10. Key Features

#### **For Administrators**
- Complete system oversight
- Multi-branch management
- Commission structure configuration
- Vendor relationship management
- Financial analytics
- Policy configuration

#### **For Branch Managers**
- Local team management
- Inventory control
- Customer installations
- Performance tracking
- Local reporting

#### **For Sales Teams**
- Lead management
- Customer relationship tools
- Commission tracking
- Sales analytics
- Mobile-friendly interface

#### **For Installation Teams**
- Job scheduling
- Technical documentation
- Installation checklist
- Progress tracking
- Photo documentation

#### **For Customers**
- Order tracking
- Installation progress
- Document access
- Support system
- Subsidy status

### 11. Compliance & Security

#### **Data Security**
- Encrypted data storage
- Secure API endpoints
- Access logging
- Backup systems

#### **Regulatory Compliance**
- GST compliance
- Government scheme requirements
- Electrical safety standards
- Environmental regulations

#### **Documentation**
- Installation certificates
- Warranty documents
- Compliance reports
- Audit trails

### 12. Scalability Features

#### **Growth Support**
- Easy branch addition
- User role expansion
- Product catalog scaling
- Performance optimization

#### **Integration Capabilities**
- Government portal APIs
- Payment gateway integration
- ERP system connectivity
- Third-party tool integration

This comprehensive system provides Sarkari Solar Seva with complete control over their solar installation business while maintaining operational efficiency across all branches and teams.
