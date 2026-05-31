# App Features & How It Works

## Core Features

### 1. **Add Places**
- Click the "Add" button in the sidebar
- Enter any place name (city, address, landmark, coordinates)
- The app automatically geocodes it using OpenStreetMap's Nominatim service
- Place is saved to Supabase database with coordinates
- A marker appears on the dark Leaflet map

### 2. **Threat Level Assessment (100% Free, No Paid APIs)**
Once a place is added, the system instantly analyzes:
- **Geographic Risk Database:** Built-in database of known conflict zones (Syria, Iraq, Yemen, Gaza, etc.)
- **Real-time News:** Fetches from BBC, Guardian, Google News RSS feeds (free, no auth)
- **Location Intelligence:** OpenCage geocoding API (free tier)
- **News Analysis:** Matches threat keywords (war, conflict, attack, crisis, etc.)
- **Smart Calculation:** Combines all indicators to assign threat level
- **Threat Levels:** Safe (green) → Low (yellow) → Medium (orange) → High (red)
- **Results:** Instant assessment, no API costs, pure free data sources

### 3. **View Locations in Sidebar**
Each place card shows:
- Place name
- Latitude/longitude coordinates
- Threat level badge (color-coded)
- Threat description (hover info)
- Delete button (hover to reveal)

### 4. **Delete Places**
- Hover over any place in the sidebar
- Click the trash icon
- Place is removed from database and map immediately

### 5. **Interactive Dark Map**
- Full-screen Leaflet map with CartoDB dark theme
- Zoom/pan controls
- Markers show all places
- Click markers to see place details and coordinates
- Map auto-fits to show all locations
- Collapsible sidebar for full map view

### 6. **Automatic Threat Updates** (Every 30 minutes)
- Background job fetches threat levels for all places
- News analysis happens asynchronously
- Sidebar automatically updates with new threat levels
- No paid APIs - uses free news feeds only

## How to Use

1. **First Time:** Go to Supabase, run the SQL from `lib/db-setup.sql` to create the table
2. **Add a Place:** Click "Add" button, search for location (e.g., "Paris, France")
3. **View on Map:** Location appears as marker on the dark map
4. **Check Threats:** Threat level shown in sidebar card (updates every 30 min)
5. **Manage:** Delete places by hovering and clicking trash icon
6. **Explore:** Collapse sidebar to see full map, toggle with chevron button

## Technical Stack

- **Frontend:** Next.js 16, React 19, Tailwind CSS, Leaflet
- **Backend:** Next.js API Routes, Supabase (optional)
- **Geocoding:** OpenStreetMap Nominatim (free, no API key)
- **Threat Analysis (100% Free):**
  - **Geographic Risk Database:** Built-in hardcoded database of known risk areas
  - **News Sources:** 
    - BBC News RSS (free)
    - The Guardian RSS (free)
    - Google News RSS (free)
    - GNews API free tier (no key required)
    - Wikipedia API (free)
  - **Analysis Method:** Intelligent keyword matching + geographic indicators
  - **No AI Costs:** Pure data analysis, no expensive LLM calls
- **Database:** Supabase PostgreSQL (optional - app works without it)

## API Endpoints

- `GET /api/places` - Get all places
- `POST /api/places` - Create place with name, auto-geocodes and assesses threat
- `DELETE /api/places?id=<id>` - Delete a place
- `GET /api/cron/update-threats` - Manually trigger threat update (runs every 30 min auto)

## Threat Assessment Examples

The system correctly identifies:
- **HIGH RISK:** Damascus (Syria), Baghdad (Iraq), Gaza, Kabul (Afghanistan), Sanaa (Yemen)
- **MEDIUM RISK:** Caracas (Venezuela), Beirut (Lebanon), Port-au-Prince (Haiti)
- **LOW RISK:** All other cities not on the risk database
- **SAFE:** Paris, London, New York, Tokyo, Sydney

## No-Cost Setup

- ✅ **OpenStreetMap Nominatim:** Free geocoding, no API key
- ✅ **RSS Feeds:** BBC, Guardian, Google News (completely free)
- ✅ **GNews API:** Free tier, no API key required
- ✅ **Wikipedia API:** Free, no auth
- ✅ **Supabase:** Free tier (optional - app works without DB)
- ✅ **Vercel:** Deploy free on Vercel Edge Network
- ✅ **Zero Paid APIs** - Everything is completely free

## What's Next?

- Set up Vercel Cron to auto-run threat updates every 30 minutes
- Add custom news sources for specific regions
- Add notification system for high-threat alerts
- Add place categories (home, work, travel)
