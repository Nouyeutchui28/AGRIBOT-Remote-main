-- Insforge Backend Setup for AgriBot
-- Run these SQL commands via: npx @insforge/cli db query < insforge-schema.sql

-- Create SensorReading table
CREATE TABLE IF NOT EXISTS sensor_readings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  node_id VARCHAR(50) NOT NULL,
  temperature FLOAT,
  humidity FLOAT,
  soil_moisture FLOAT,
  ph_level FLOAT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT sensor_readings_node_not_empty CHECK (node_id != '')
);

-- Index for faster node lookups and ordering
CREATE INDEX IF NOT EXISTS idx_sensor_readings_node_timestamp 
  ON sensor_readings(node_id, created_at DESC);

-- Enable Row Level Security
ALTER TABLE sensor_readings ENABLE ROW LEVEL SECURITY;

-- RLS Policy: Authenticated users can read all sensor data
CREATE POLICY sensor_readings_authenticated_read 
  ON sensor_readings FOR SELECT 
  TO authenticated 
  USING (true);

-- RLS Policy: Anonymous/ESP32 device can insert sensor data with device key
-- (validated via Edge Function)
CREATE POLICY sensor_readings_anon_insert 
  ON sensor_readings FOR INSERT 
  TO anon 
  WITH CHECK (true);

-- Function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_sensor_readings_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to automatically update the updated_at field
CREATE TRIGGER update_sensor_readings_timestamp_trigger
  BEFORE UPDATE ON sensor_readings
  FOR EACH ROW
  EXECUTE FUNCTION update_sensor_readings_timestamp();

-- Create view for latest reading per node (convenient for mobile queries)
CREATE OR REPLACE VIEW latest_sensor_readings AS
SELECT DISTINCT ON (node_id)
  id,
  node_id,
  temperature,
  humidity,
  soil_moisture,
  ph_level,
  created_at,
  updated_at
FROM sensor_readings
ORDER BY node_id, created_at DESC;
