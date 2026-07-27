# ==============================================================================
# AI Customer Support Portal - Development Setup & Verification Script
# ==============================================================================

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   Setting up AI Customer Support Portal Environment...   " -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Check if Docker is installed and running
Write-Host "`n[1/4] Checking Docker Status..." -ForegroundColor Yellow
& docker info > $null 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Docker is not running or not installed. Please start Docker Desktop and try again." -ForegroundColor Red
    Exit 1
}
Write-Host "Docker is running." -ForegroundColor Green

# 2. Check for .env file
Write-Host "`n[2/4] Setting up Environment Configuration..." -ForegroundColor Yellow
if (-not (Test-Path "../.env")) {
    Write-Host ".env file not found. Copying from .env.example..." -ForegroundColor Gray
    Copy-Item "../.env.example" "../.env"
    Write-Host ".env created successfully." -ForegroundColor Green
} else {
    Write-Host ".env file already exists. Skipping copy." -ForegroundColor Green
}

# 3. Spin up PostgreSQL and LocalStack infrastructure
Write-Host "`n[3/4] Spinning up Database and AWS LocalStack Services..." -ForegroundColor Yellow
# Run Docker Compose from the root workspace folder
Push-Location ..
& docker compose up -d db localstack
Pop-Location
if ($LASTEXITCODE -ne 0) {
    Write-Host "ERROR: Failed to launch Docker Compose services." -ForegroundColor Red
    Exit 1
}

# 4. Wait for database to be healthy
Write-Host "`n[4/4] Verifying Database Health..." -ForegroundColor Yellow
$retries = 10
$healthy = $false
while ($retries -gt 0) {
    Write-Host "Waiting for database to report healthy... ($retries retries left)" -ForegroundColor Gray
    $status = & docker inspect --format='{{json .State.Health.Status}}' ai_support_db 2>&1
    if ($status -eq '"healthy"') {
        $healthy = $true
        break
    }
    Start-Sleep -Seconds 3
    $retries--
}

if ($healthy) {
    Write-Host "`nDatabase is healthy and listening on port 5432!" -ForegroundColor Green
    Write-Host "`nLocalStack is running on port 4566!" -ForegroundColor Green
    Write-Host "`nEnvironment setup is complete!" -ForegroundColor Cyan
    Write-Host "==========================================================" -ForegroundColor Cyan
} else {
    Write-Host "`nWARNING: Database failed to report healthy in the allotted time. Check Docker logs: 'docker compose logs db'" -ForegroundColor Red
}
