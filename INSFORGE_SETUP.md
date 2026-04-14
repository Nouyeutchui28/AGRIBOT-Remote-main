# Insforge Backend Setup Guide

This document provides step-by-step instructions to set up Insforge as the backend for AgriBot authentication, database, and sensor data ingestion.

## Prerequisites

- Node.js and npm installed
- `npx` available (should be included with npm)
- Insforge CLI installed globally (or use `npx @insforge/cli`)
- Project ID: `309b928e-5cdb-4e74-96d7-f054c946ed4a`

## Step 1: Link the Project to Insforge

From the project root directory:

```bash
npx @insforge/cli link 309b928e-5cdb-4e74-96d7-f054c946ed4a -y
```

This creates `.insforge/project.json` with your project configuration.

## Step 2: Verify Authentication

```bash
npx @insforge/cli whoami
npx @insforge/cli current
```

You should see your user and project information. If not authenticated, run:

```bash
npx @insforge/cli login
```

## Step 3: Create Database Schema

Run the SQL schema to set up the sensor_readings table and policies:

```bash
npx @insforge/cli db query < insforge-schema.sql
```

Verify the tables were created:

```bash
npx @insforge/cli db tables
```

You should see:
- `sensor_readings` table
- `latest_sensor_readings` view

## Step 4: Set Up Authentication

Insforge provides built-in authentication. Verify auth is configured:

```bash
npx @insforge/cli metadata --json | grep -i auth
```

### Create a Test User (Optional)

Use the Insforge dashboard to create test users, or let the mobile app's signup screen handle it.

## Step 5: Get Your Insforge Credentials

Get your project's API key and URL:

```bash
npx @insforge/cli metadata --json
```

Look for:
- `url` — Your Insforge API base URL (e.g., `https://abc.us-east.insforge.app`)
- `anonKey` — The anonymous public key

Or from the Insforge Dashboard:
1. Go to Project Settings
2. Copy the **base URL** and **anon key**

## Step 6: Update Environment Variables

### Mobile App `.env`

```bash
EXPO_PUBLIC_INSFORGE_URL=https://YOUR_PROJECT_KEY.us-east.insforge.app
EXPO_PUBLIC_INSFORGE_ANON_KEY=YOUR_ANON_KEY_HERE
EXPO_PUBLIC_INSFORGE_PROJECT_ID=309b928e-5cdb-4e74-96d7-f054c946ed4a
```

Example:

```bash
EXPO_PUBLIC_INSFORGE_URL=https://xyzabc.us-east.insforge.app
EXPO_PUBLIC_INSFORGE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
EXPO_PUBLIC_INSFORGE_PROJECT_ID=309b928e-5cdb-4e74-96d7-f054c946ed4a
```

## Step 7: Deploy the Edge Function (Optional)

For ESP32 sensor data ingestion, deploy an Edge Function:

```bash
npx @insforge/cli functions deploy sensor-data
```

This will prompt you to configure the function. Use `functions/sensor-data.ts` as the source.

Set environment variables for the function:

```bash
npx @insforge/cli secrets add DEVICE_API_KEY "agribot-esp-secret-key-change-me"
npx @insforge/cli secrets add INSFORGE_URL "https://YOUR_PROJECT_KEY.us-east.insforge.app"
npx @insforge/cli secrets add INSFORGE_ANON_KEY "YOUR_ANON_KEY_HERE"
```

### ESP32 Firmware Update

Update the ESP32 sketch to post to the Edge Function:

```cpp
// Change the API endpoint from Django to Insforge Function
#define API_HOST "your-project.fly.dev"  // Or use Insforge's function URL
#define API_POST_ENDPOINT "/functions/sensor-data"
```

## Step 8: Test the Setup

### Test Authentication (Mobile)

1. Start the mobile app: `npm start` from `/mobile`
2. Go to the signup screen
3. Create a new account with email and password
4. Should redirect to the dashboard

### Test Sensor Data (esp32 or curl)

```bash
curl -X POST https://YOUR_EDGE_FUNCTION_URL/functions/sensor-data \
  -H "Content-Type: application/json" \
  -H "X-Device-Key: agribot-esp-secret-key-change-me" \
  -d '{
    "node_id": "AG-01-DELTA",
    "temperature": 24.5,
    "humidity": 62.0,
    "soil_moisture": 45.0,
    "ph_level": 6.8
  }'
```

## Step 9: Configure Row Level Security (RLS) [Optional but Recommended]

RLS is already enabled in `insforge-schema.sql`. To customize access:

```bash
npx @insforge/cli db query "SELECT * FROM sensor_readings LIMIT 1;"
```

If you need to adjust policies:

```bash
npx @insforge/cli db policies
```

## Step 10: Monitor & Debug

### View Database Logs

```bash
npx @insforge/cli logs postgres.logs --limit 20
```

### View Function Logs

```bash
npx @insforge/cli logs function.logs --limit 20
```

### Check Backend Health

```bash
npx @insforge/cli diagnose
```

## Troubleshooting

### `EACCES: permission denied, open '.insforge/project.json'`

**Solution:** Remove and re-link the project:

```bash
rm -rf .insforge
npx @insforge/cli link 309b928e-5cdb-4e74-96d7-f054c946ed4a -y
```

### Authentication not working on mobile

**Check:**
1. `.env` variables are set correctly
2. Run `npx @insforge/cli metadata` to verify the project is linked
3. Check mobile logs: `npx expo logs`

### Sensor data not being inserted

**Check:**
1. Device API key matches in both ESP32 sketch and Insforge secrets
2. Edge Function is deployed: `npx @insforge/cli functions list`
3. Function logs: `npx @insforge/cli logs function.logs`
4. RLS policies allow anon inserts: `npx @insforge/cli db policies`

### ESP32 connection timeout

**Check:**
1. ESP32 is on the same WiFi network
2. Update `API_HOST` to public Insforge URL (not localhost)
3. WiFiClientSecure is configured correctly
4. Device API key matches server

## Production Checklist

- [ ] Change `DEVICE_API_KEY` to a secure random string
- [ ] Enable RLS on all tables
- [ ] Set up email verification for user signups
- [ ] Configure backups in Insforge Dashboard
- [ ] Set up monitoring and alerts
- [ ] Use production Insforge project (separate from dev)
- [ ] Store secrets in environment, not in code
- [ ] Enable HTTPS/SSL for all communications
- [ ] Review RLS policies for security

## References

- [Insforge CLI Documentation](https://insforge.dev/docs/cli)
- [Insforge Auth Docs](https://insforge.dev/docs/auth)
- [Insforge Database Queries](https://insforge.dev/docs/database)
- [Insforge Edge Functions](https://insforge.dev/docs/functions)
