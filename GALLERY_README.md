# Company Gallery System

A comprehensive gallery system for managing and sharing company photos and videos including branches, travels, celebrations, office meetings, interviews, training sessions, and other company activities.

## Features

### 📸 Media Management
- **Image Support**: JPEG, PNG, GIF, WebP (max 10MB)
- **Video Support**: MP4, WebM, MOV, AVI (max 100MB)
- **Automatic thumbnails** for videos
- **File validation** and size restrictions

### 🗂️ Categories
- **Branches** - Branch offices, openings, and facilities
- **Business Travels** - Site visits, business trips
- **Celebrations** - Festivals, birthdays, achievements
- **Office Meetings** - Team meetings, conferences
- **Interviews** - Recruitment activities
- **Training Sessions** - Workshops, skill development
- **Company Events** - Seminars, special occasions
- **Project Work** - Project milestones
- **Team Activities** - Team building, outings
- **Awards & Recognition** - Achievements, awards
- **Solar Installations** - Project completions
- **Others** - Miscellaneous content

### 🔐 Access Control
- **Public/Private** visibility settings
- **Role-based access** control
- **Branch-specific** content filtering
- **Upload permissions** by role

### 🎯 Features
- **Search and Filter** by category, date, location, branch
- **Like and Comment** system
- **View tracking** and analytics
- **Album organization** for collections
- **Real-time updates** with Supabase
- **Mobile-responsive** design

## Database Schema

### Core Tables
- `gallery_items` - Main media storage
- `gallery_albums` - Album collections
- `album_items` - Album-item relationships
- `gallery_comments` - User comments
- `gallery_likes` - Like tracking
- `gallery_views` - View analytics

### Storage
- Supabase Storage bucket: `gallery`
- Organized by user folders
- Automatic cleanup on deletion

## API Endpoints

### POST `/api/gallery`
Upload new gallery item
```typescript
FormData: {
  file: File,
  title: string,
  description?: string,
  category: GalleryCategory,
  branch_id?: string,
  location?: string,
  event_date?: string,
  is_public: boolean
}
```

### DELETE `/api/gallery?id={itemId}`
Delete gallery item and associated file

## Usage

### Upload Media
1. Navigate to Gallery page
2. Click "Upload Media" button
3. Select file (image/video)
4. Fill in details:
   - Title (required)
   - Description
   - Category (required)
   - Branch
   - Location
   - Event Date
   - Visibility (Public/Private)
5. Click "Upload"

### View Media
- **Grid View**: Default tile layout
- **Category Tabs**: Filter by category
- **Search**: Find by title/description
- **Click to view**: Full-size modal view

### Manage Content
- **Like/Unlike**: Click heart icon
- **Comment**: Add comments to items
- **Delete**: Remove items (own content or admin)
- **Share**: Copy link to share

## Permissions

### All Users
- View public content
- Upload own content
- Like and comment
- View own uploads

### Management Roles
- View all content
- Delete any content
- Manage visibility settings
- Access analytics

### Branch Managers
- View branch-specific content
- Manage branch uploads
- Assign content to albums

## File Organization

```
gallery/
├── {user-id}/
│   ├── {timestamp}_{random}.jpg
│   ├── {timestamp}_{random}.mp4
│   └── ...
└── albums/
    ├── covers/
    └── thumbnails/
```

## Categories Guide

### 🏢 Branches
Perfect for:
- Branch opening ceremonies
- Office infrastructure photos
- New facility tours
- Branch team photos

### 🚗 Business Travels
Great for:
- Site visit documentation
- Client meeting photos
- Travel memories
- Field work documentation

### 🎉 Celebrations
Ideal for:
- Festival celebrations
- Birthday parties
- Achievement celebrations
- Company anniversaries
- Award ceremonies

### 👥 Office Meetings
Use for:
- Team meetings
- Board meetings
- Strategy sessions
- Departmental meetings

### 🎯 Training Sessions
Perfect for:
- Skill development workshops
- Technical training
- Onboarding sessions
- Knowledge sharing

### ⚡ Solar Installations
Document:
- Project progress
- Completed installations
- Technical achievements
- Before/after comparisons

## Best Practices

### File Naming
- Use descriptive titles
- Include date and location
- Mention event context

### Content Guidelines
- Keep content professional
- Respect privacy
- Get consent for people photos
- Follow company guidelines

### Organization
- Use appropriate categories
- Add meaningful descriptions
- Tag with relevant keywords
- Set proper visibility

## Technical Implementation

### Frontend
- React with Ant Design components
- TypeScript for type safety
- Image/Video preview components
- Responsive grid layout

### Backend
- Next.js API routes
- Supabase database
- File upload handling
- Row Level Security (RLS)

### Storage
- Supabase Storage
- Automatic file organization
- Public URL generation
- Cleanup on deletion

## Security Features

### Authentication
- User must be logged in
- Role-based access control
- Upload restrictions by role

### File Validation
- File type checking
- Size limitations
- Malware scanning (planned)

### Privacy Controls
- Public/private settings
- Role-based visibility
- Branch-specific access

## Future Enhancements

### Planned Features
- [ ] Advanced search with AI tags
- [ ] Automatic face recognition
- [ ] Video compression
- [ ] Bulk upload
- [ ] Export functionality
- [ ] Mobile app
- [ ] Advanced analytics
- [ ] Content moderation
- [ ] Watermarking
- [ ] Integration with social media

### Performance Optimizations
- [ ] CDN integration
- [ ] Image optimization
- [ ] Lazy loading
- [ ] Caching strategies

## Support

For technical support or feature requests, contact the development team or create an issue in the project repository.