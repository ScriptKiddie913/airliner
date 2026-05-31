# Threat Level Monitoring App - Setup Guide

## IMPORTANT: First-Time Setup Required

**You MUST complete this step for the app to work:**

### Create the Database Table in Supabase

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Click on **SQL Editor** in the left sidebar
4. Click **New Query**
5. Copy and paste the SQL from `lib/db-setup.sql`
6. Click **Run** to execute

This creates:
- `places` table with columns: id, name, lat, lng, threat_level, threat_description, threat_updated_at
- RLS policies for public access (for demo - update for production!)

Once the table is created, the app will work immediately.

## Features

### Add Places
- Click the "Add" button in the sidebar
- Enter any place name (city, address, landmark)
- The app automatically geocodes it to latitude/longitude using OpenStreetMap
- Threat level is assessed using AI analyzing news feeds

### Threat Levels
- **Safe** (Green): No security concerns
- **Low** (Yellow): Minor incidents, generally safe
- **Medium** (Orange): Some concerns, exercise caution
- **High** (Red): Serious threats, avoid area
- **Unknown** (Gray): Assessment in progress

### Delete Places
- Hover over any place card in the sidebar
- Click the trash icon to delete

### Automatic Threat Updates
The app fetches threat levels for all places every 30 minutes using:
- Free RSS news feeds (BBC, Guardian)
- AI analysis of threat indicators
- No paid APIs required

To manually trigger an update:
```
GET /api/cron/update-threats
```

## API Endpoints

- `GET /api/places` - Fetch all places
- `POST /api/places` - Add a new place (body: {name, lat, lng})
- `DELETE /api/places?id=<id>` - Delete a place
- `GET /api/cron/update-threats` - Manually update threat levels

## Environment Variables

Make sure these are set in your Vercel/project settings:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` (optional)
- `SUPABASE_SERVICE_ROLE_KEY` (required for API routes)
