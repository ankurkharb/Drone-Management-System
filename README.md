# 🚁 Drone Survey Management System

A comprehensive full-stack web application for managing drone fleets, planning survey missions, and monitoring real-time operations. Built with Next.js 15, PostgreSQL, Prisma ORM, and featuring a unique Neo-Brutalism design system.

## 🌐 Live Demo

**🚀 [View Live Application](https://drone-management-system.vercel.app/)**

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-15.1.6-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Latest-blue)

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Getting Started](#-getting-started)
- [Database Setup](#-database-setup)
- [Environment Variables](#-environment-variables)
- [Project Structure](#-project-structure)
- [API Documentation](#-api-documentation)
- [How It Works](#-how-it-works)
- [Design System](#-design-system)
- [Deployment](#-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### 🎯 Core Functionality

#### **1. Dashboard**
- Real-time fleet statistics and metrics
- Active mission monitoring
- Fleet health overview
- Recent activity feed
- Quick action buttons

#### **2. Fleet Management**
- Complete CRUD operations for drones
- Real-time drone status tracking
- Battery level monitoring
- Location tracking (GPS coordinates)
- Drone availability management
- Serial number and model tracking

#### **3. Mission Planning**
- Interactive map-based mission creation
- Multiple flight patterns:
  - Grid Pattern (systematic coverage)
  - Crosshatch Pattern (overlapping coverage)
  - Perimeter Pattern (boundary inspection)
  - Custom Pattern (manual waypoint placement)
- Area drawing with polygon tools
- Automatic waypoint generation
- Configurable parameters:
  - Altitude (10-500m)
  - Speed (1-20 m/s)
  - Overlap percentage (0-100%)
- Mission preview before creation

#### **4. Live Monitoring**
- Real-time mission tracking
- Interactive map with:
  - Color-coded waypoints (Completed/Current/Next/Pending)
  - Animated drone marker with pulsing effect
  - Flight path visualization (completed vs planned)
  - Detailed waypoint popups
  - Hover tooltips
  - Map legend
- Live telemetry:
  - Drone position (Lat/Lng)
  - Battery level
  - Mission progress
  - Current waypoint
  - ETA calculation
- Mission controls:
  - Pause mission
  - Abort mission
  - Resume mission
- Simulation mode for testing

#### **5. Reports & Analytics**
- Automated report generation
- Mission metrics:
  - Total distance covered
  - Flight duration
  - Area coverage
  - Completion rate
  - Average speed
  - Battery consumption
- Downloadable reports
- Historical data analysis

---

## 🛠 Tech Stack

### **Frontend**
- **Framework:** Next.js 15.1.6 (App Router)
- **Language:** TypeScript 5.0
- **Styling:** Tailwind CSS 3.4
- **Maps:** Leaflet + React-Leaflet
- **UI Components:** Custom Neo-Brutalism Design System
- **State Management:** React Hooks (useState, useEffect, useCallback)
- **HTTP Client:** Fetch API

### **Backend**
- **Runtime:** Node.js
- **Framework:** Next.js API Routes
- **Database:** PostgreSQL (Neon Serverless)
- **ORM:** Prisma 6.19.2
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **Validation:** Zod

### **DevOps & Tools**
- **Version Control:** Git
- **Package Manager:** npm
- **Linting:** ESLint
- **Code Formatting:** Prettier (via ESLint)
- **Deployment:** Vercel (Frontend) + Neon (Database)

---

## 🏗 Architecture

### **System Architecture**

```
┌─────────────────────────────────────────────────────────────┐
│                         CLIENT LAYER                         │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │Dashboard │  │  Fleet   │  │ Missions │  │Monitoring│   │
│  │   Page   │  │   Page   │  │   Page   │  │   Page   │   │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  └────┬─────┘   │
└───────┼─────────────┼─────────────┼─────────────┼──────────┘
        │             │             │             │
        └─────────────┴─────────────┴─────────────┘
                          │
        ┌─────────────────▼─────────────────┐
        │      API SERVICE LAYER             │
        │  (lib/services/api-service.ts)     │
        └─────────────────┬─────────────────┘
                          │
        ┌─────────────────▼─────────────────┐
        │         API ROUTES LAYER           │
        │  ┌──────────┐  ┌──────────┐       │
        │  │ /drones  │  │/missions │       │
        │  │ /reports │  │/dashboard│       │
        │  └──────────┘  └──────────┘       │
        └─────────────────┬─────────────────┘
                          │
        ┌─────────────────▼─────────────────┐
        │       DATABASE LAYER (Prisma)      │
        │  ┌──────────────────────────────┐  │
        │  │   PostgreSQL (Neon)          │  │
        │  │  - Organizations             │  │
        │  │  - Users                     │  │
        │  │  - Drones                    │  │
        │  │  - Missions                  │  │
        │  │  - Waypoints                 │  │
        │  │  - MissionLogs               │  │
        │  │  - Reports                   │  │
        │  └──────────────────────────────┘  │
        └───────────────────────────────────┘
```

### **Data Flow**

1. **User Interaction** → User interacts with UI components
2. **API Service Call** → Frontend calls API service functions
3. **HTTP Request** → Service sends request to Next.js API route
4. **Database Query** → API route uses Prisma to query PostgreSQL
5. **Response** → Data flows back through the layers
6. **UI Update** → React state updates and re-renders UI

---

## 🚀 Getting Started

### **Prerequisites**

- Node.js 18+ installed
- PostgreSQL database (or Neon account)
- Git installed
- npm or yarn package manager

### **Installation**

1. **Clone the repository**
```bash
git clone https://github.com/ankurkharb/Drone-Management-System.git
cd Drone-Management-System
```

2. **Install dependencies**
```bash
npm install
```

3. **Set up environment variables**
```bash
cp .env.example .env
```

Edit `.env` and add your database URL:
```env
DATABASE_URL="postgresql://user:password@host:5432/dbname"
```

4. **Set up the database**
```bash
npx prisma generate
npx prisma db push
npx prisma db seed
```

5. **Run the development server**
```bash
npm run dev
```

6. **Open your browser**
```
http://localhost:3000
```

---

## 🗄 Database Setup

### **Database Schema**

The application uses 7 main tables:

#### **1. Organization**
- Stores company/organization information
- Fields: id, name, region, timestamps

#### **2. User**
- User accounts with role-based access
- Fields: id, email, password (hashed), name, role, organizationId, timestamps
- Roles: ADMIN, OPERATOR, VIEWER

#### **3. Drone**
- Drone fleet inventory
- Fields: id, serialNumber, model, batteryLevel, status, latitude, longitude, altitude, lastHeartbeat, organizationId, timestamps
- Status: AVAILABLE, IN_MISSION, MAINTENANCE, OFFLINE

#### **4. Mission**
- Survey mission definitions
- Fields: id, name, description, areaGeojson, patternType, altitude, speed, overlapPercentage, status, startTime, endTime, estimatedDuration, organizationId, timestamps
- Status: PLANNED, ACTIVE, PAUSED, COMPLETED, ABORTED

#### **5. Waypoint**
- Individual waypoints for missions
- Fields: id, missionId, latitude, longitude, altitude, sequence, action, duration, timestamp

#### **6. MissionLog**
- Real-time mission telemetry
- Fields: id, missionId, droneId, status, progress, currentWaypoint, latitude, longitude, altitude, batteryLevel, speed, errorMessage, timestamp

#### **7. Report**
- Mission completion reports
- Fields: id, missionId, totalDistance, duration, areaCovered, completionRate, averageSpeed, maxAltitude, minAltitude, batteryUsed, issuesEncountered, recommendations, timestamp

### **Relationships**

```
Organization (1) ──→ (N) Users
Organization (1) ──→ (N) Drones
Organization (1) ──→ (N) Missions

Mission (1) ──→ (N) Waypoints
Mission (1) ──→ (N) MissionLogs
Mission (1) ──→ (N) Reports

Drone (1) ──→ (N) MissionLogs
```

### **Seeding Data**

The seed script creates:
- 1 default organization
- 1 admin user (email: admin@example.com, password: admin123)
- 8 sample drones with various statuses
- 3 sample missions (PLANNED, ACTIVE, COMPLETED)
- Waypoints for each mission
- Mission logs for active mission
- 1 sample report

---

## 🔐 Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="postgresql://username:password@host:5432/database"

JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

NODE_ENV="development"
```

### **Variable Descriptions**

- **DATABASE_URL**: PostgreSQL connection string (required)
- **JWT_SECRET**: Secret key for JWT token generation (required for auth)
- **NODE_ENV**: Environment mode (development/production)

---

## 📁 Project Structure

```
DroneManagement/
├── app/                          # Next.js App Router pages
│   ├── api/                      # API routes
│   │   ├── auth/                 # Authentication endpoints
│   │   ├── dashboard/            # Dashboard stats
│   │   ├── drones/               # Drone CRUD operations
│   │   │   └── [id]/             # Individual drone operations
│   │   ├── missions/             # Mission CRUD operations
│   │   │   └── [id]/             # Individual mission operations
│   │   │       ├── start/        # Start mission
│   │   │       ├── pause/        # Pause mission
│   │   │       └── abort/        # Abort mission
│   │   └── reports/              # Report generation
│   ├── dashboard/                # Dashboard page
│   ├── fleet/                    # Fleet management page
│   ├── missions/                 # Mission planning page
│   ├── monitoring/               # Live monitoring page
│   ├── reports/                  # Reports page
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Home page
│   └── globals.css               # Global styles
│
├── components/                   # React components
│   ├── brutal/                   # Neo-Brutalism UI components
│   │   ├── BrutalButton.tsx      # Button component
│   │   ├── BrutalCard.tsx        # Card component
│   │   ├── BrutalInput.tsx       # Input component
│   │   ├── BrutalBadge.tsx       # Badge component
│   │   ├── BrutalModal.tsx       # Modal component
│   │   ├── BrutalNavbar.tsx      # Navigation bar
│   │   └── BrutalTable.tsx       # Table component
│   └── maps/                     # Map components
│       ├── MapContainer.tsx      # Base map container
│       ├── MissionPlanner.tsx    # Mission planning map
│       └── LiveMissionMap.tsx    # Live monitoring map
│
├── lib/                          # Utility libraries
│   ├── auth/                     # Authentication utilities
│   │   ├── jwt.ts                # JWT token functions
│   │   ├── password.ts           # Password hashing
│   │   ├── middleware.ts         # Auth middleware
│   │   └── helpers.ts            # Auth helper functions
│   ├── db/                       # Database utilities
│   │   └── prisma.ts             # Prisma client instance
│   └── services/                 # API service layer
│       └── api-service.ts        # Frontend API client
│
├── prisma/                       # Prisma ORM files
│   ├── schema.prisma             # Database schema
│   └── seed.ts                   # Database seeding script
│
├── public/                       # Static assets
├── .env                          # Environment variables (not in git)
├── .env.example                  # Environment template
├── .gitignore                    # Git ignore rules
├── next.config.js                # Next.js configuration
├── tailwind.config.ts            # Tailwind CSS configuration
├── tsconfig.json                 # TypeScript configuration
├── package.json                  # Dependencies and scripts
└── README.md                     # This file
```

---

## 📡 API Documentation

### **Authentication**

All API routes work without authentication for ease of use. Authentication is optional.

### **Endpoints**

#### **Dashboard**
```
GET /api/dashboard/stats
```
Returns: Fleet statistics, active missions, recent activity

#### **Drones**
```
GET    /api/drones              # List all drones
POST   /api/drones              # Create new drone
GET    /api/drones/[id]         # Get single drone
PUT    /api/drones/[id]         # Update drone
DELETE /api/drones/[id]         # Delete drone
```

#### **Missions**
```
GET    /api/missions            # List all missions
POST   /api/missions            # Create new mission
GET    /api/missions/[id]       # Get single mission
PUT    /api/missions/[id]       # Update mission
DELETE /api/missions/[id]       # Delete mission

POST   /api/missions/[id]/start # Start mission
POST   /api/missions/[id]/pause # Pause mission
POST   /api/missions/[id]/abort # Abort mission
```

#### **Reports**
```
GET    /api/reports             # List all reports
POST   /api/reports             # Generate new report
```

### **Request/Response Examples**

#### **Create Drone**
```http
POST /api/drones
Content-Type: application/json

{
  "serialNumber": "DRN-001",
  "model": "DJI Phantom 5",
  "batteryLevel": 100,
  "status": "AVAILABLE",
  "latitude": 37.7749,
  "longitude": -122.4194,
  "altitude": 0
}
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "clx...",
    "serialNumber": "DRN-001",
    "model": "DJI Phantom 5",
    "batteryLevel": 100,
    "status": "AVAILABLE",
    "latitude": 37.7749,
    "longitude": -122.4194,
    "altitude": 0,
    "organizationId": "...",
    "createdAt": "2024-01-28T00:00:00.000Z",
    "updatedAt": "2024-01-28T00:00:00.000Z"
  }
}
```

#### **Create Mission**
```http
POST /api/missions
Content-Type: application/json

{
  "name": "Site Survey Alpha",
  "description": "Grid pattern survey",
  "areaGeojson": {
    "type": "Polygon",
    "coordinates": [[...]]
  },
  "patternType": "GRID",
  "altitude": 100,
  "speed": 10,
  "overlapPercentage": 70,
  "waypoints": [
    {
      "latitude": 37.7749,
      "longitude": -122.4194,
      "altitude": 100,
      "sequence": 0
    }
  ]
}
```

---

## 🔧 How It Works

### **1. Dashboard**

**Purpose:** Provides an at-a-glance view of the entire drone operation.

**How it works:**
1. Page loads and calls `/api/dashboard/stats`
2. API aggregates data from multiple tables:
   - Counts total drones, active missions
   - Calculates fleet health (average battery)
   - Fetches recent drones and missions
3. Data is displayed in cards with real-time metrics
4. Auto-refreshes every 30 seconds

**Key Components:**
- `BrutalCard` - Displays stat cards
- `BrutalBadge` - Shows status indicators
- `BrutalTable` - Lists recent activity

---

### **2. Fleet Management**

**Purpose:** Manage the drone fleet with full CRUD operations.

**How it works:**

**Viewing Drones:**
1. Page calls `GET /api/drones`
2. API queries database with Prisma: `prisma.drone.findMany()`
3. Returns array of drones with organization data
4. Displays in table with status badges

**Adding Drone:**
1. User clicks "Add Drone" button
2. Modal opens with form (BrutalModal)
3. User fills: serial number, model, battery, status, coordinates
4. Form submits to `POST /api/drones`
5. API validates data and creates drone: `prisma.drone.create()`
6. Success: Modal closes, table refreshes
7. Error: Shows error message (e.g., duplicate serial number)

**Editing Drone:**
1. User clicks "Edit" button on drone row
2. Modal opens pre-filled with drone data
3. User modifies fields
4. Form submits to `PUT /api/drones/[id]`
5. API updates drone: `prisma.drone.update()`
6. Table refreshes with new data

**Deleting Drone:**
1. User clicks "Delete" button
2. Confirmation dialog appears
3. User confirms deletion
4. Calls `DELETE /api/drones/[id]`
5. API deletes related mission logs first (foreign key constraint)
6. Then deletes drone: `prisma.drone.delete()`
7. Table refreshes

**Status Filtering:**
- Dropdown filters drones by status
- Updates query parameter: `?status=AVAILABLE`
- API filters results: `where: { status: 'AVAILABLE' }`

---

### **3. Mission Planning**

**Purpose:** Create survey missions with interactive map-based planning.

**How it works:**

**Drawing Survey Area:**
1. User clicks "Draw Area" button
2. Map enters drawing mode
3. User clicks on map to add polygon points
4. Each click adds a marker and draws lines
5. Coordinates stored in state: `setAreaCoordinates([...])`
6. User clicks "Finish Area"
7. Polygon is completed and displayed

**Generating Waypoints:**
1. User selects flight pattern (Grid/Crosshatch/Perimeter/Custom)
2. Sets parameters: altitude, speed, overlap
3. Clicks "Generate Waypoints"
4. Algorithm calculates waypoint positions:
   - **Grid:** Back-and-forth rows across area
   - **Crosshatch:** Grid + perpendicular passes
   - **Perimeter:** Follows polygon boundary
   - **Custom:** User-placed waypoints
5. Waypoints displayed as numbered markers
6. Flight path shown as dashed line

**Creating Mission:**
1. User clicks "Create Mission"
2. Data package created:
   ```javascript
   {
     name, description,
     areaGeojson: { type: 'Polygon', coordinates: [...] },
     patternType, altitude, speed, overlapPercentage,
     waypoints: [{ lat, lng, altitude, sequence }, ...]
   }
   ```
3. Submits to `POST /api/missions`
4. API creates mission and waypoints in transaction:
   ```typescript
   await prisma.mission.create({
     data: {
       ...missionData,
       waypoints: { create: waypointsArray }
     }
   })
   ```
5. Success: Redirects to missions list

**Map Technology:**
- **Leaflet:** Open-source mapping library
- **OpenStreetMap:** Free tile provider
- **React-Leaflet:** React wrapper for Leaflet
- **Dynamic Import:** Prevents SSR issues (`ssr: false`)

---

### **4. Live Monitoring**

**Purpose:** Track active missions in real-time with visual feedback.

**How it works:**

**Loading Active Missions:**
1. Page calls `GET /api/missions?status=ACTIVE`
2. API returns active missions with waypoints and drone data
3. If no active missions, shows demo data for testing
4. First mission auto-selected

**Map Visualization:**
1. **Waypoints** rendered with color coding:
   - 🟢 Green: Completed (progress passed this waypoint)
   - 🟠 Orange: Current (drone heading here) - Pulsing animation
   - 🔵 Blue: Next waypoint
   - ⚪ Gray: Pending (not yet reached)
2. **Flight Paths:**
   - Dashed gray line: Full planned route
   - Solid green line: Completed portion
3. **Drone Marker:**
   - Red pulsing marker (🚁)
   - Positioned at current lat/lng
   - Auto-pans map to follow drone

**Waypoint Popups:**
- Click any waypoint to see:
  - Status (Completed/In Progress/Next/Pending)
  - Sequence number (e.g., "5 of 25")
  - Exact coordinates
  - Altitude
  - Action & duration (if specified)
- Current waypoint popup auto-opens

**Real-time Simulation:**
1. User clicks "Start Simulation"
2. Interval timer starts (2 seconds)
3. Each tick:
   - Progress increases 5%
   - Battery decreases 1%
   - Drone position calculated:
     ```typescript
     waypointIndex = floor((progress / 100) * totalWaypoints)
     currentWP = waypoints[waypointIndex]
     nextWP = waypoints[waypointIndex + 1]
     
     progressInSegment = ((progress / 100) * totalWaypoints) - waypointIndex
     newLat = currentWP.lat + (nextWP.lat - currentWP.lat) * progressInSegment
     newLng = currentWP.lng + (nextWP.lng - currentWP.lng) * progressInSegment
     ```
   - State updates trigger re-render
   - Map smoothly animates drone movement

**Mission Controls:**
- **Pause:** Calls `POST /api/missions/[id]/pause`
  - Updates status to PAUSED
- **Abort:** Calls `POST /api/missions/[id]/abort`
  - Updates status to ABORTED
  - Sets endTime
  - Returns drone to AVAILABLE
  - Creates abort log entry

**Telemetry Display:**
- Drone status card shows:
  - Serial number
  - Battery level (color-coded bar)
  - Current position
- Mission progress card shows:
  - Status badge
  - Completion percentage
  - Total waypoints
  - ETA calculation

---

### **5. Reports & Analytics**

**Purpose:** Generate comprehensive mission reports with metrics.

**How it works:**

**Viewing Reports:**
1. Page calls `GET /api/reports`
2. API returns all reports with mission data
3. Displays in table with key metrics

**Generating Report:**
1. User selects completed mission
2. Clicks "Generate Report"
3. Calls `POST /api/reports` with missionId
4. API fetches mission with all waypoints and logs
5. Calculates metrics:
   ```typescript
   totalDistance = sum of distances between waypoints
   duration = endTime - startTime
   areaCovered = polygon area calculation
   completionRate = (completed waypoints / total) * 100
   averageSpeed = totalDistance / duration
   batteryUsed = startBattery - endBattery
   ```
6. Creates report: `prisma.report.create()`
7. Returns report data
8. Displays in UI

**Metrics Explained:**
- **Total Distance:** Haversine formula between waypoints
- **Duration:** Time difference in minutes
- **Area Covered:** GeoJSON polygon area
- **Completion Rate:** Percentage of waypoints reached
- **Average Speed:** Distance / time
- **Battery Used:** Initial - final battery level

---

## 🎨 Design System

### **Neo-Brutalism Principles**

The application uses a custom Neo-Brutalism design system characterized by:

1. **Bold Black Borders:** All elements have thick (2-4px) black borders
2. **High Contrast:** Vibrant colors against white backgrounds
3. **No Rounded Corners:** Sharp, geometric shapes
4. **Drop Shadows:** Offset shadows for depth (4px 4px 0)
5. **Bold Typography:** Uppercase headings, heavy font weights
6. **Flat Colors:** No gradients (except for special effects)

### **Color Palette**

```css
--brutal-black: #000000
--brutal-white: #FFFFFF
--brutal-blue: #00B4D8
--brutal-green: #10B981
--brutal-yellow: #F59E0B
--brutal-red: #EF4444
--brutal-purple: #8B5CF6
```

### **Component Library**

All UI components follow the Neo-Brutalism design:

- **BrutalButton:** Variants (default, primary, success, warning, danger)
- **BrutalCard:** Container with border and shadow
- **BrutalInput:** Form inputs with bold borders
- **BrutalBadge:** Status indicators
- **BrutalModal:** Overlay dialogs
- **BrutalNavbar:** Navigation header
- **BrutalTable:** Data tables

### **Typography**

- **Headings:** Uppercase, font-black (900 weight)
- **Body:** Normal case, font-medium (500 weight)
- **Monospace:** Used for coordinates and technical data

---

## 🚀 Deployment

### **Vercel Deployment (Frontend)**

1. **Push to GitHub**
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

2. **Connect to Vercel**
- Go to [vercel.com](https://vercel.com)
- Import your GitHub repository
- Configure project:
  - Framework: Next.js
  - Root Directory: ./
  - Build Command: `npm run build`
  - Output Directory: .next

3. **Add Environment Variables**
- Add `DATABASE_URL` in Vercel dashboard
- Add `JWT_SECRET`

4. **Deploy**
- Vercel auto-deploys on push to main

### **Neon Database (PostgreSQL)**

1. **Create Neon Project**
- Go to [neon.tech](https://neon.tech)
- Create new project
- Copy connection string

2. **Update Environment**
- Add DATABASE_URL to `.env`
- Add to Vercel environment variables

3. **Run Migrations**
```bash
npx prisma db push
npx prisma db seed
```

### **Post-Deployment**

1. **Verify Database Connection**
- Check Vercel logs
- Test API endpoints

2. **Test Application**
- Create test drone
- Create test mission
- Verify all features work

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### **Code Standards**

- Use TypeScript for type safety
- Follow ESLint rules
- Write descriptive commit messages
- Add comments for complex logic
- Test all features before PR

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

## 🙏 Acknowledgments

- **Next.js Team** - Amazing React framework
- **Vercel** - Hosting platform
- **Neon** - Serverless PostgreSQL
- **Leaflet** - Open-source mapping
- **Prisma** - Modern ORM
- **OpenStreetMap** - Free map tiles

---

## 📞 Support

For issues, questions, or suggestions:

- Open an issue on GitHub
- Contact: ankurkharb1234@gmail.com

---

## 🗺 Roadmap

Future enhancements planned:

- [ ] Real-time WebSocket updates
- [ ] Multi-user collaboration
- [ ] Advanced analytics dashboard
- [ ] Mobile app (React Native)
- [ ] Drone camera feed integration
- [ ] Weather API integration
- [ ] Automated flight scheduling
- [ ] 3D terrain visualization
- [ ] Export to KML/GeoJSON
- [ ] Integration with drone SDKs

---

**Built with ❤️ by Ankur Kharb using Next.js and Neo-Brutalism Design**
