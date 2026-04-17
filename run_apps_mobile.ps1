# run_apps_mobile.ps1
$ErrorActionPreference = "Stop"

Write-Host "Starting Event Staffing Stack for Mobile (Expo Go)..." -ForegroundColor Cyan

# Define paths
$root = Get-Location
$backendPath = Join-Path $root "backend"
$customerPath = Join-Path $root "customer-app"
$workerPath = Join-Path $root "worker-app"

function Start-App {
    param($Name, $Path, $Command)
    Write-Host "[*] Launching $Name..." -ForegroundColor Yellow
    if (Test-Path $Path) {
        Start-Process powershell -WorkingDirectory $Path -ArgumentList "-NoExit", "-Command", $Command
    } else {
        Write-Warning "Directory not found: $Path"
    }
}

# 1. Start Backend
Start-App "Backend" $backendPath "npm run dev"

# 2. Start Customer App (Standard mode for QR code)
Start-App "Customer App" $customerPath "npx expo start"

# 3. Start Worker App (Standard mode for QR code)
Start-App "Worker App" $workerPath "npx expo start"

Write-Host "`nAll processes launched in separate windows." -ForegroundColor Green
Write-Host "Scan the QR codes in each window using the Expo Go app on your phone."
Write-Host "`nEnsure your phone is connected to the SAME Wi-Fi as your computer."
Write-Host "Local IP being used: 192.168.1.35"
