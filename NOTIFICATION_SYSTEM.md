# Notification System Documentation

## Overview

The notification system provides real-time updates to users about lead activities through multiple channels:
- **Database notifications** (always stored)
- **Expo Push Notifications** (for mobile app users)
- **SMS** (for high-priority events)

## Lead Source User Notifications 🎯

### What is a Lead Source User?

A **lead source user** is the person who originally submitted/created the lead, typically from the mobile app. This is tracked in the `leads.source_user_id` field.

### When Do Source Users Get Notified?

Source users receive notifications for **ALL** changes to their leads made by CRM users:

1. **Status Changes** 🔄
   - When CRM users change lead status
   - Shows old status → new status
   - Includes who made the change

2. **Document Uploads** 📄
   - When documents are uploaded to their lead
   - Shows document type
   - Includes who uploaded it

3. **Payment Received** 💰
   - When payments are recorded
   - Shows payment amount and type
   - **Includes SMS notification** for important updates

4. **Lead Assignment** 👤
   - When their lead is assigned to a CRM user
   - Shows who assigned and who received

## Notification Priority System

The notification system notifies users in this priority order:

### Priority 1: Lead Source User (HIGHEST)
```typescript
if (lead.source_user_id && lead.source_user_id !== changedBy) {
  usersToNotify.add(lead.source_user_id);
}
```
The person who originally submitted the lead **always** gets notified.

### Priority 2: Assigned User
```typescript
if (lead.assigned_to && lead.assigned_to !== changedBy) {
  usersToNotify.add(lead.assigned_to);
}
```
The CRM user currently assigned to the lead.

### Priority 3: Lead Creator
```typescript
if (lead.created_by && 
    lead.created_by !== changedBy && 
    lead.created_by !== lead.source_user_id) {
  usersToNotify.add(lead.created_by);
}
```
The user who created the lead record in the CRM (if different from source user).

## Notification Channels

### Database Notifications
- **Always enabled** for all notification types
- Stored in `notifications` table
- Viewable via NotificationBell component
- Supports real-time subscriptions

### Push Notifications (Expo)
- Requires user to have `expo_push_token` configured
- Sent for status changes, documents, payments, assignments
- User can configure preferences in `notification_preferences` field
- Uses Expo Push Notification API

### SMS Notifications
- **Only for high-priority events**:
  - Lead assignments
  - Payment received
- Requires user to have phone number
- User can opt-out via preferences
- Currently using placeholder (needs Twilio/AWS SNS setup)

## Database Schema

### Users Table
```sql
ALTER TABLE users
ADD COLUMN expo_push_token TEXT,
ADD COLUMN fcm_token TEXT,
ADD COLUMN notification_preferences JSONB DEFAULT '{"push": true, "sms": true, "email": true}'::jsonb;
```

### Notifications Table
```sql
ALTER TABLE notifications
ADD COLUMN sms_sent BOOLEAN DEFAULT false,
ADD COLUMN sms_sent_at TIMESTAMPTZ,
ADD COLUMN sms_error TEXT,
ADD COLUMN channels JSONB DEFAULT '{"database": true, "push": false, "sms": false}'::jsonb;
```

### Leads Table
```sql
-- Already has these fields:
- source_user_id: UUID (references users)
- source_user_name: VARCHAR
- created_by: UUID (references users)
- assigned_to: UUID (references users)
```

## Usage Examples

### 1. When CRM User Changes Lead Status

```typescript
import { notifyLeadStatusChange } from '@/lib/notificationService';

await notifyLeadStatusChange(
  leadId,
  'new',           // oldStatus
  'contacted',     // newStatus
  userId,          // changedBy
  'John Doe'       // changedByName
);
```

**Result**: 
- ✅ Source user gets notification
- ✅ Assigned user gets notification (if different)
- ✅ Creator gets notification (if different from above two)
- ❌ Person who made the change does NOT get notified

### 2. When Document is Uploaded

```typescript
import { notifyDocumentUploaded } from '@/lib/notificationService';

await notifyDocumentUploaded(
  leadId,
  'Aadhar Card',   // documentType
  userId,          // uploadedBy
  'Jane Smith'     // uploadedByName
);
```

**Result**:
- ✅ Source user gets push notification
- ✅ Database notification created
- ❌ No SMS (not high priority)

### 3. When Payment is Received

```typescript
import { notifyPaymentReceived } from '@/lib/notificationService';

await notifyPaymentReceived(
  leadId,
  50000,           // amount in rupees
  'Token Amount',  // paymentType
  userId,          // receivedBy
  'Admin User'     // receivedByName
);
```

**Result**:
- ✅ Source user gets push notification
- ✅ Source user gets SMS (high priority)
- ✅ Database notification created
- ✅ Assigned user also gets notified

## Real-Time Updates

### Frontend Hook

```typescript
import { useNotifications } from '@/lib/useNotifications';

function MyComponent() {
  const { notifications, unreadCount, markAsRead, deleteNotification } = useNotifications();
  
  return (
    <div>
      <Badge count={unreadCount}>
        <BellOutlined />
      </Badge>
      {/* Notification list */}
    </div>
  );
}
```

### Features
- Real-time Supabase subscriptions
- Automatic unread count updates
- Browser notifications for new alerts
- 30-second polling fallback

## NotificationBell Component

Located at: `src/components/NotificationBell.tsx`

### Features
- Dropdown with notification list
- Badge showing unread count
- Mark as read functionality
- Delete notifications
- Click to navigate to action URL
- Time ago display (e.g., "2 hours ago")

### Integration

Add to your dashboard layout:

```typescript
import NotificationBell from '@/components/NotificationBell';

<Header>
  <NotificationBell />
</Header>
```

## Mobile App Integration

### Setting Up Expo Push Token

When user logs in via mobile app:

```typescript
// In mobile app
import * as Notifications from 'expo-notifications';

const token = await Notifications.getExpoPushTokenAsync();

// Update user profile
await supabase
  .from('users')
  .update({ expo_push_token: token.data })
  .eq('id', userId);
```

### Receiving Notifications

```typescript
// In mobile app
Notifications.addNotificationReceivedListener(notification => {
  console.log('Notification received:', notification);
  // Show in-app alert or update UI
});

Notifications.addNotificationResponseReceivedListener(response => {
  // User tapped notification
  const { actionUrl } = response.notification.request.content.data;
  // Navigate to actionUrl
});
```

## User Preferences

Users can configure notification preferences:

```typescript
// Update preferences
await supabase
  .from('users')
  .update({
    notification_preferences: {
      push: true,  // Receive push notifications
      sms: true,   // Receive SMS for high-priority
      email: true  // Receive email (future)
    }
  })
  .eq('id', userId);
```

The notification service respects these preferences before sending.

## Testing Notifications

### Test Database Notification

```sql
INSERT INTO notifications (
  user_id,
  type,
  priority,
  title,
  message,
  lead_id,
  action_url
) VALUES (
  'user-uuid-here',
  'lead_status_changed',
  'normal',
  'Test Notification',
  'This is a test message',
  'lead-uuid-here',
  '/dashboard/solar/leads?id=lead-uuid-here'
);
```

### Test Expo Push

```typescript
// In notificationService.ts sendExpoPushNotification function
// Temporarily add console.log to see push notification payload
console.log('Sending push notification:', {
  to: expoPushToken,
  sound: 'default',
  title,
  body: message,
  data: { actionUrl, ...actionData }
});
```

## Troubleshooting

### Notifications Not Appearing

1. **Check user has expo_push_token**:
```sql
SELECT id, email, expo_push_token FROM users WHERE id = 'user-uuid';
```

2. **Check notification preferences**:
```sql
SELECT notification_preferences FROM users WHERE id = 'user-uuid';
```

3. **Check recent notifications**:
```sql
SELECT * FROM notifications WHERE user_id = 'user-uuid' ORDER BY created_at DESC LIMIT 5;
```

### Push Notifications Not Working

- Verify Expo push token is valid
- Check if user granted notification permissions in mobile app
- Verify expo_push_token is being set correctly
- Check Expo console for delivery errors

### SMS Not Sending

- Currently using placeholder - needs Twilio/AWS SNS setup
- Ensure user has phone number configured
- Check SMS preferences enabled
- Verify SMS provider credentials

## Future Enhancements

- [ ] Email notifications
- [ ] In-app notification preferences UI
- [ ] Notification templates
- [ ] Batch notifications
- [ ] Notification history/archive
- [ ] Notification sound customization
- [ ] Rich notifications with images
- [ ] Action buttons in notifications
