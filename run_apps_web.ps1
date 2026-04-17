# run_apps_web.ps1
$ErrorActionPreference = "Stop"

Write-Host "Starting Event Staffing Stack with Logging..." -ForegroundColor Cyan

# Define paths
$root = Get-Location
$backendPath = Join-Path $root "backend"
$customerPath = Join-Path $root "customer-app"
$workerPath = Join-Path $root "worker-app"

function Start-App {
    param($Name, $Path, $Command, $LogFile)
    Write-Host "[*] Launching $Name..." -ForegroundColor Yellow
    if (Test-Path $Path) {
        # Using Start-Process with redirection to log files for debugging
        Start-Process powershell -WorkingDirectory $Path -ArgumentList "-NoExit", "-Command", "$Command 2>&1 | Tee-Object -FilePath $LogFile"
    } else {
        Write-Warning "Directory not found: $Path"
    }
}

# 1. Start Backend
Start-App "Backend" $backendPath "npm run dev" "server.log"

# 2. Start Customer App
Start-App "Customer App" $customerPath "npx expo start --web --port 8081" "web.log"

# 3. Start Worker App
Start-App "Worker App" $workerPath "npx expo start --web --port 8082" "web.log"

Write-Host "`nAll processes launched in separate windows." -ForegroundColor Green
Write-Host "If a window closes or stays blank, check the following logs:"
Write-Host " - Backend:  backend\server.log"
Write-Host " - Customer: customer-app\web.log"
Write-Host " - Worker:   worker-app\web.log"
Write-Host "`nURLs:"
Write-Host " - http://localhost:8081"
Write-Host " - http://localhost:8082"
Write-Host " - http://localhost:5000/api"
