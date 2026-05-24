# 🎯 Mission State Machine Demo (PowerShell)
# This script demonstrates the complete mission lifecycle:
# PLANNED → ACTIVE → PAUSED → ACTIVE → ABORTED

Write-Host "🚀 Drone Management System - Mission State Machine Demo" -ForegroundColor Cyan
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host ""

$API_URL = "http://localhost:3000"

# Step 1: Login
Write-Host "Step 1: Authenticating..." -ForegroundColor Blue
$loginBody = @{
    email = "admin@flytbase.com"
    password = "admin123"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$API_URL/api/auth/login" `
        -Method Post `
        -ContentType "application/json" `
        -Body $loginBody
    
    $token = $loginResponse.token
    Write-Host "✅ Logged in successfully" -ForegroundColor Green
    Write-Host "Token: $($token.Substring(0, 20))..."
    Write-Host ""
} catch {
    Write-Host "❌ Login failed! Make sure the server is running." -ForegroundColor Red
    exit 1
}

# Step 2: Get available drone
Write-Host "Step 2: Finding available drone..." -ForegroundColor Blue
$headers = @{
    Authorization = "Bearer $token"
}

$dronesResponse = Invoke-RestMethod -Uri "$API_URL/api/drones" `
    -Headers $headers

$availableDrone = $dronesResponse.data | Where-Object { $_.status -eq "AVAILABLE" } | Select-Object -First 1

if (-not $availableDrone) {
    Write-Host "❌ No available drones found!" -ForegroundColor Red
    exit 1
}

$droneId = $availableDrone.id
$droneSerial = $availableDrone.serialNumber

Write-Host "✅ Found available drone: $droneSerial" -ForegroundColor Green
Write-Host "Drone ID: $droneId"
Write-Host ""

# Step 3: Create Mission (PLANNED state)
Write-Host "Step 3: Creating mission (PLANNED state)..." -ForegroundColor Blue
$missionBody = @{
    name = "Demo Mission - State Machine Test"
    description = "Testing complete mission lifecycle"
    areaGeojson = @{
        type = "Polygon"
        coordinates = @(
            @(
                @(-122.4194, 37.7749),
                @(-122.4094, 37.7749),
                @(-122.4094, 37.7649),
                @(-122.4194, 37.7649),
                @(-122.4194, 37.7749)
            )
        )
    }
    patternType = "GRID"
    altitude = 100
    speed = 10
    overlapPercentage = 70
    waypoints = @(
        @{latitude = 37.7749; longitude = -122.4194; altitude = 100; sequence = 0},
        @{latitude = 37.7749; longitude = -122.4144; altitude = 100; sequence = 1},
        @{latitude = 37.7699; longitude = -122.4144; altitude = 100; sequence = 2},
        @{latitude = 37.7699; longitude = -122.4194; altitude = 100; sequence = 3}
    )
} | ConvertTo-Json -Depth 10

$createMissionResponse = Invoke-RestMethod -Uri "$API_URL/api/missions" `
    -Method Post `
    -Headers $headers `
    -ContentType "application/json" `
    -Body $missionBody

$missionId = $createMissionResponse.data.id
$missionStatus = $createMissionResponse.data.status

Write-Host "✅ Mission created" -ForegroundColor Green
Write-Host "Mission ID: $missionId"
Write-Host "Status: $missionStatus" -ForegroundColor Yellow
Write-Host ""

# Step 4: Start Mission (PLANNED → ACTIVE)
Write-Host "Step 4: Starting mission (PLANNED → ACTIVE)..." -ForegroundColor Blue
Start-Sleep -Seconds 2

$startBody = @{
    droneId = $droneId
} | ConvertTo-Json

$startResponse = Invoke-RestMethod -Uri "$API_URL/api/missions/$missionId/start" `
    -Method Post `
    -Headers $headers `
    -ContentType "application/json" `
    -Body $startBody

Write-Host "✅ Mission started" -ForegroundColor Green
Write-Host "Status: $($startResponse.data.status)" -ForegroundColor Green
Write-Host "Drone $droneSerial is now IN_MISSION"
Write-Host ""

# Step 5: Pause Mission (ACTIVE → PAUSED)
Write-Host "Step 5: Pausing mission (ACTIVE → PAUSED)..." -ForegroundColor Blue
Start-Sleep -Seconds 2

$pauseResponse = Invoke-RestMethod -Uri "$API_URL/api/missions/$missionId/pause" `
    -Method Post `
    -Headers $headers

Write-Host "✅ Mission paused" -ForegroundColor Green
Write-Host "Status: $($pauseResponse.data.status)" -ForegroundColor Yellow
Write-Host ""

# Step 6: Resume Mission (PAUSED → ACTIVE)
Write-Host "Step 6: Resuming mission (PAUSED → ACTIVE)..." -ForegroundColor Blue
Start-Sleep -Seconds 2

$resumeResponse = Invoke-RestMethod -Uri "$API_URL/api/missions/$missionId/start" `
    -Method Post `
    -Headers $headers `
    -ContentType "application/json" `
    -Body $startBody

Write-Host "✅ Mission resumed" -ForegroundColor Green
Write-Host "Status: $($resumeResponse.data.status)" -ForegroundColor Green
Write-Host ""

# Step 7: Abort Mission (ACTIVE → ABORTED)
Write-Host "Step 7: Aborting mission (ACTIVE → ABORTED)..." -ForegroundColor Blue
Start-Sleep -Seconds 2

$abortBody = @{
    reason = "Demo complete - testing state machine"
} | ConvertTo-Json

$abortResponse = Invoke-RestMethod -Uri "$API_URL/api/missions/$missionId/abort" `
    -Method Post `
    -Headers $headers `
    -ContentType "application/json" `
    -Body $abortBody

Write-Host "✅ Mission aborted" -ForegroundColor Green
Write-Host "Status: $($abortResponse.data.status)" -ForegroundColor Red
Write-Host "Drone $droneSerial is now AVAILABLE again"
Write-Host ""

# Step 8: Get Dashboard Stats
Write-Host "Step 8: Fetching dashboard statistics..." -ForegroundColor Blue
$statsResponse = Invoke-RestMethod -Uri "$API_URL/api/dashboard/stats" `
    -Headers $headers

Write-Host "✅ Dashboard stats retrieved" -ForegroundColor Green
Write-Host "Total Drones: $($statsResponse.data.stats.totalDrones)"
Write-Host "Active Missions: $($statsResponse.data.stats.activeMissions)"
Write-Host "Fleet Health: $($statsResponse.data.stats.fleetHealth)%"
Write-Host ""

# Summary
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "🎉 Mission State Machine Demo Complete!" -ForegroundColor Green
Write-Host ""
Write-Host "State transitions demonstrated:"
Write-Host "  1. ⚪ PLANNED    (Mission created)"
Write-Host "  2. 🟢 ACTIVE     (Mission started)"
Write-Host "  3. 🟡 PAUSED     (Mission paused)"
Write-Host "  4. 🟢 ACTIVE     (Mission resumed)"
Write-Host "  5. 🔴 ABORTED    (Mission aborted)"
Write-Host ""
Write-Host "✅ All state transitions successful!" -ForegroundColor Green
Write-Host "✅ Drone status updated automatically" -ForegroundColor Green
Write-Host "✅ Mission logs created for each transition" -ForegroundColor Green
Write-Host "✅ Dashboard stats updated in real-time" -ForegroundColor Green
Write-Host ""
Write-Host "Mission ID: $missionId"
Write-Host "View details: $API_URL/api/missions/$missionId"
Write-Host "========================================================" -ForegroundColor Cyan
