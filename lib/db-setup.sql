-- Create places table
CREATE TABLE IF NOT EXISTS places (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  lat FLOAT NOT NULL,
  lng FLOAT NOT NULL,
  threat_level VARCHAR(50) DEFAULT 'unknown',
  threat_description TEXT,
  threat_updated_at TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Enable RLS
ALTER TABLE places ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (remove in production, add auth)
CREATE POLICY "Enable read access for all users" ON places
  FOR SELECT USING (true);

CREATE POLICY "Enable insert for all users" ON places
  FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all users" ON places
  FOR UPDATE USING (true);

CREATE POLICY "Enable delete for all users" ON places
  FOR DELETE USING (true);
