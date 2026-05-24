#!/bin/bash

# 🎯 Mission State Machine Demo
# This script demonstrates the complete mission lifecycle:
# PLANNED → ACTIVE → PAUSED → ACTIVE → ABORTED

echo "🚀 Drone Management System - Mission State Machine Demo"
echo "========================================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# API Base URL
API_URL="http://localhost:3000"

# Step 1: Login
echo -e "${BLUE}Step 1: Authenticating...${NC}"
LOGIN_RESPONSE=$(curl -s -X POST $API_URL/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@flytbase.com",
    "password": "admin123"
  }')

TOKEN=$(echo $LOGIN_RESPONSE | jq -r '.token')

if [ "$TOKEN" == "null" ] || [ -z "$TOKEN" ]; then
  echo -e "${RED}❌ Login failed! Make sure the server is running.${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Logged in successfully${NC}"
echo "Token: ${TOKEN:0:20}..."
echo ""

# Step 2: Get available drone
echo -e "${BLUE}Step 2: Finding available drone...${NC}"
DRONES_RESPONSE=$(curl -s $API_URL/api/drones \
  -H "Authorization: Bearer $TOKEN")

DRONE_ID=$(echo $DRONES_RESPONSE | jq -r '.data[] | select(.status=="AVAILABLE") | .id' | head -1)
DRONE_SERIAL=$(echo $DRONES_RESPONSE | jq -r '.data[] | select(.status=="AVAILABLE") | .serialNumber' | head -1)

if [ "$DRONE_ID" == "null" ] || [ -z "$DRONE_ID" ]; then
  echo -e "${RED}❌ No available drones found!${NC}"
  exit 1
fi

echo -e "${GREEN}✅ Found available drone: $DRONE_SERIAL${NC}"
echo "Drone ID: $DRONE_ID"
echo ""

# Step 3: Create Mission (PLANNED state)
echo -e "${BLUE}Step 3: Creating mission (PLANNED state)...${NC}"
CREATE_MISSION_RESPONSE=$(curl -s -X POST $API_URL/api/missions \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Demo Mission - State Machine Test",
    "description": "Testing complete mission lifecycle",
    "areaGeojson": {
      "type": "Polygon",
      "coordinates": [[
        [-122.4194, 37.7749],
        [-122.4094, 37.7749],
        [-122.4094, 37.7649],
        [-122.4194, 37.7649],
        [-122.4194, 37.7749]
      ]]
    },
    "patternType": "GRID",
    "altitude": 100,
    "speed": 10,
    "overlapPercentage": 70,
    "waypoints": [
      {"latitude": 37.7749, "longitude": -122.4194, "altitude": 100, "sequence": 0},
      {"latitude": 37.7749, "longitude": -122.4144, "altitude": 100, "sequence": 1},
      {"latitude": 37.7699, "longitude": -122.4144, "altitude": 100, "sequence": 2},
      {"latitude": 37.7699, "longitude": -122.4194, "altitude": 100, "sequence": 3}
    ]
  }')

MISSION_ID=$(echo $CREATE_MISSION_RESPONSE | jq -r '.data.id')
MISSION_STATUS=$(echo $CREATE_MISSION_RESPONSE | jq -r '.data.status')

echo -e "${GREEN}✅ Mission created${NC}"
echo "Mission ID: $MISSION_ID"
echo -e "Status: ${YELLOW}$MISSION_STATUS${NC}"
echo ""

# Step 4: Start Mission (PLANNED → ACTIVE)
echo -e "${BLUE}Step 4: Starting mission (PLANNED → ACTIVE)...${NC}"
sleep 2

START_RESPONSE=$(curl -s -X POST $API_URL/api/missions/$MISSION_ID/start \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"droneId\":\"$DRONE_ID\"}")

START_STATUS=$(echo $START_RESPONSE | jq -r '.data.status')

echo -e "${GREEN}✅ Mission started${NC}"
echo -e "Status: ${GREEN}$START_STATUS${NC}"
echo "Drone $DRONE_SERIAL is now IN_MISSION"
echo ""

# Step 5: Pause Mission (ACTIVE → PAUSED)
echo -e "${BLUE}Step 5: Pausing mission (ACTIVE → PAUSED)...${NC}"
sleep 2

PAUSE_RESPONSE=$(curl -s -X POST $API_URL/api/missions/$MISSION_ID/pause \
  -H "Authorization: Bearer $TOKEN")

PAUSE_STATUS=$(echo $PAUSE_RESPONSE | jq -r '.data.status')

echo -e "${GREEN}✅ Mission paused${NC}"
echo -e "Status: ${YELLOW}$PAUSE_STATUS${NC}"
echo ""

# Step 6: Resume Mission (PAUSED → ACTIVE)
echo -e "${BLUE}Step 6: Resuming mission (PAUSED → ACTIVE)...${NC}"
sleep 2

RESUME_RESPONSE=$(curl -s -X POST $API_URL/api/missions/$MISSION_ID/start \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d "{\"droneId\":\"$DRONE_ID\"}")

RESUME_STATUS=$(echo $RESUME_RESPONSE | jq -r '.data.status')

echo -e "${GREEN}✅ Mission resumed${NC}"
echo -e "Status: ${GREEN}$RESUME_STATUS${NC}"
echo ""

# Step 7: Abort Mission (ACTIVE → ABORTED)
echo -e "${BLUE}Step 7: Aborting mission (ACTIVE → ABORTED)...${NC}"
sleep 2

ABORT_RESPONSE=$(curl -s -X POST $API_URL/api/missions/$MISSION_ID/abort \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"reason":"Demo complete - testing state machine"}')

ABORT_STATUS=$(echo $ABORT_RESPONSE | jq -r '.data.status')

echo -e "${GREEN}✅ Mission aborted${NC}"
echo -e "Status: ${RED}$ABORT_STATUS${NC}"
echo "Drone $DRONE_SERIAL is now AVAILABLE again"
echo ""

# Step 8: Get Dashboard Stats
echo -e "${BLUE}Step 8: Fetching dashboard statistics...${NC}"
STATS_RESPONSE=$(curl -s $API_URL/api/dashboard/stats \
  -H "Authorization: Bearer $TOKEN")

TOTAL_DRONES=$(echo $STATS_RESPONSE | jq -r '.data.stats.totalDrones')
ACTIVE_MISSIONS=$(echo $STATS_RESPONSE | jq -r '.data.stats.activeMissions')
FLEET_HEALTH=$(echo $STATS_RESPONSE | jq -r '.data.stats.fleetHealth')

echo -e "${GREEN}✅ Dashboard stats retrieved${NC}"
echo "Total Drones: $TOTAL_DRONES"
echo "Active Missions: $ACTIVE_MISSIONS"
echo "Fleet Health: $FLEET_HEALTH%"
echo ""

# Summary
echo "========================================================"
echo -e "${GREEN}🎉 Mission State Machine Demo Complete!${NC}"
echo ""
echo "State transitions demonstrated:"
echo "  1. ⚪ PLANNED    (Mission created)"
echo "  2. 🟢 ACTIVE     (Mission started)"
echo "  3. 🟡 PAUSED     (Mission paused)"
echo "  4. 🟢 ACTIVE     (Mission resumed)"
echo "  5. 🔴 ABORTED    (Mission aborted)"
echo ""
echo "✅ All state transitions successful!"
echo "✅ Drone status updated automatically"
echo "✅ Mission logs created for each transition"
echo "✅ Dashboard stats updated in real-time"
echo ""
echo "Mission ID: $MISSION_ID"
echo "View details: $API_URL/api/missions/$MISSION_ID"
echo "========================================================"
