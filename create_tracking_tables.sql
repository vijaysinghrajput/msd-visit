-- Create tracking system tables
-- This creates the necessary tables for the location tracking and attendance system

-- Create location tracking table
CREATE TABLE IF NOT EXISTS location_tracking (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    accuracy DECIMAL(10, 2), -- GPS accuracy in meters
    altitude DECIMAL(10, 2),
    speed DECIMAL(10, 2), -- Speed in m/s
    heading DECIMAL(5, 2), -- Direction in degrees
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create attendance logs table
CREATE TABLE IF NOT EXISTS attendance_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    session_start TIMESTAMP WITH TIME ZONE NOT NULL,
    session_end TIMESTAMP WITH TIME ZONE,
    total_hours DECIMAL(5, 2),
    status VARCHAR(20) DEFAULT 'active', -- active, completed, cancelled
    break_duration DECIMAL(5, 2), -- Total break time in hours
    location_start TEXT,
    location_end TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create tracking sessions table (for detailed session management)
CREATE TABLE IF NOT EXISTS tracking_sessions (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id),
    branch_id UUID REFERENCES branches(id),
    session_start TIMESTAMP WITH TIME ZONE NOT NULL,
    session_end TIMESTAMP WITH TIME ZONE,
    status VARCHAR(20) DEFAULT 'active', -- active, completed, cancelled
    total_distance_m DECIMAL(10, 2), -- Total distance in meters
    travel_minutes DECIMAL(8, 2), -- Travel time in minutes
    idle_minutes DECIMAL(8, 2), -- Idle time in minutes
    stops_count INTEGER DEFAULT 0,
    ai_summary TEXT,
    ai_notes JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create tracking points table (for detailed session tracking)
CREATE TABLE IF NOT EXISTS tracking_points (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES tracking_sessions(id) ON DELETE CASCADE,
    latitude DECIMAL(10, 8) NOT NULL,
    longitude DECIMAL(11, 8) NOT NULL,
    accuracy DECIMAL(10, 2),
    altitude DECIMAL(10, 2),
    speed DECIMAL(10, 2),
    heading DECIMAL(5, 2),
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create tracking stops table (for break/stop management)
CREATE TABLE IF NOT EXISTS tracking_stops (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES tracking_sessions(id) ON DELETE CASCADE,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    stop_type VARCHAR(50), -- break, lunch, client_visit, etc.
    duration_minutes DECIMAL(8, 2),
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_location_tracking_user_time ON location_tracking(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_location_tracking_time ON location_tracking(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_attendance_logs_user ON attendance_logs(user_id, session_start DESC);
CREATE INDEX IF NOT EXISTS idx_tracking_sessions_user ON tracking_sessions(user_id, session_start DESC);
CREATE INDEX IF NOT EXISTS idx_tracking_sessions_status ON tracking_sessions(status);
CREATE INDEX IF NOT EXISTS idx_tracking_points_session ON tracking_points(session_id, recorded_at DESC);
CREATE INDEX IF NOT EXISTS idx_tracking_stops_session ON tracking_stops(session_id, start_time DESC);

-- Create updated_at trigger for tracking tables
CREATE OR REPLACE FUNCTION set_updated_at_tracking()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Add triggers for updated_at
CREATE TRIGGER attendance_logs_updated_at
    BEFORE UPDATE ON attendance_logs
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at_tracking();

CREATE TRIGGER tracking_sessions_updated_at
    BEFORE UPDATE ON tracking_sessions
    FOR EACH ROW
    EXECUTE FUNCTION set_updated_at_tracking();