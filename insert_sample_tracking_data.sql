-- Sample tracking data for testing the live tracking map
-- This creates some test tracking sessions and location points

-- First, let's make sure we have some users
INSERT INTO profiles (id, email, full_name, role, created_at) 
VALUES 
    ('user1', 'john.doe@company.com', 'John Doe', 'sales_staff', NOW()),
    ('user2', 'jane.smith@company.com', 'Jane Smith', 'sales_staff', NOW()),
    ('user3', 'mike.wilson@company.com', 'Mike Wilson', 'installation_team', NOW())
ON CONFLICT (id) DO UPDATE SET 
    email = EXCLUDED.email,
    full_name = EXCLUDED.full_name,
    role = EXCLUDED.role;

-- Create some active tracking sessions
INSERT INTO tracking_sessions (id, user_id, session_start, status, created_at) 
VALUES 
    ('session1', 'user1', NOW() - INTERVAL '2 hours', 'active', NOW() - INTERVAL '2 hours'),
    ('session2', 'user2', NOW() - INTERVAL '1 hour', 'active', NOW() - INTERVAL '1 hour'),
    ('session3', 'user3', NOW() - INTERVAL '30 minutes', 'active', NOW() - INTERVAL '30 minutes')
ON CONFLICT (id) DO UPDATE SET 
    status = EXCLUDED.status;

-- Insert recent location tracking points (Delhi area coordinates)
INSERT INTO location_tracking (id, user_id, latitude, longitude, accuracy, timestamp, created_at)
VALUES 
    -- John Doe's locations (moving through Connaught Place area)
    ('loc1', 'user1', 28.6304, 77.2177, 15, NOW() - INTERVAL '5 minutes', NOW() - INTERVAL '5 minutes'),
    ('loc2', 'user1', 28.6289, 77.2183, 12, NOW() - INTERVAL '3 minutes', NOW() - INTERVAL '3 minutes'),
    ('loc3', 'user1', 28.6275, 77.2190, 18, NOW() - INTERVAL '1 minute', NOW() - INTERVAL '1 minute'),
    
    -- Jane Smith's locations (around India Gate)
    ('loc4', 'user2', 28.6129, 77.2295, 10, NOW() - INTERVAL '8 minutes', NOW() - INTERVAL '8 minutes'),
    ('loc5', 'user2', 28.6139, 77.2290, 14, NOW() - INTERVAL '4 minutes', NOW() - INTERVAL '4 minutes'),
    ('loc6', 'user2', 28.6148, 77.2285, 16, NOW() - INTERVAL '2 minutes', NOW() - INTERVAL '2 minutes'),
    
    -- Mike Wilson's locations (Karol Bagh area)
    ('loc7', 'user3', 28.6515, 77.1892, 20, NOW() - INTERVAL '10 minutes', NOW() - INTERVAL '10 minutes'),
    ('loc8', 'user3', 28.6501, 77.1885, 12, NOW() - INTERVAL '6 minutes', NOW() - INTERVAL '6 minutes'),
    ('loc9', 'user3', 28.6488, 77.1878, 15, NOW() - INTERVAL '1 minute', NOW() - INTERVAL '1 minute')
ON CONFLICT (id) DO UPDATE SET 
    latitude = EXCLUDED.latitude,
    longitude = EXCLUDED.longitude,
    accuracy = EXCLUDED.accuracy,
    timestamp = EXCLUDED.timestamp;

-- Insert attendance logs for these users
INSERT INTO attendance_logs (id, user_id, session_start, status, created_at)
VALUES 
    ('att1', 'user1', NOW() - INTERVAL '2 hours', 'active', NOW() - INTERVAL '2 hours'),
    ('att2', 'user2', NOW() - INTERVAL '1 hour', 'active', NOW() - INTERVAL '1 hour'),
    ('att3', 'user3', NOW() - INTERVAL '30 minutes', 'active', NOW() - INTERVAL '30 minutes')
ON CONFLICT (id) DO UPDATE SET 
    status = EXCLUDED.status;

-- Insert some tracking points for the sessions
INSERT INTO tracking_points (id, session_id, latitude, longitude, accuracy, recorded_at, created_at)
VALUES 
    -- John Doe's session points
    ('tp1', 'session1', 28.6304, 77.2177, 15, NOW() - INTERVAL '5 minutes', NOW() - INTERVAL '5 minutes'),
    ('tp2', 'session1', 28.6289, 77.2183, 12, NOW() - INTERVAL '3 minutes', NOW() - INTERVAL '3 minutes'),
    ('tp3', 'session1', 28.6275, 77.2190, 18, NOW() - INTERVAL '1 minute', NOW() - INTERVAL '1 minute'),
    
    -- Jane Smith's session points
    ('tp4', 'session2', 28.6129, 77.2295, 10, NOW() - INTERVAL '8 minutes', NOW() - INTERVAL '8 minutes'),
    ('tp5', 'session2', 28.6139, 77.2290, 14, NOW() - INTERVAL '4 minutes', NOW() - INTERVAL '4 minutes'),
    ('tp6', 'session2', 28.6148, 77.2285, 16, NOW() - INTERVAL '2 minutes', NOW() - INTERVAL '2 minutes'),
    
    -- Mike Wilson's session points
    ('tp7', 'session3', 28.6515, 77.1892, 20, NOW() - INTERVAL '10 minutes', NOW() - INTERVAL '10 minutes'),
    ('tp8', 'session3', 28.6501, 77.1885, 12, NOW() - INTERVAL '6 minutes', NOW() - INTERVAL '6 minutes'),
    ('tp9', 'session3', 28.6488, 77.1878, 15, NOW() - INTERVAL '1 minute', NOW() - INTERVAL '1 minute')
ON CONFLICT (id) DO UPDATE SET 
    latitude = EXCLUDED.latitude,
    longitude = EXCLUDED.longitude,
    accuracy = EXCLUDED.accuracy,
    recorded_at = EXCLUDED.recorded_at;