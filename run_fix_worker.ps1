# run_fix_worker.ps1
$ErrorActionPreference = "Stop"

Write-Host "Fixing corrupted Worker App dependencies..." -ForegroundColor Cyan

$workerPath = Join-Path (Get-Location) "worker-app"
if (!(Test-Path $workerPath)) {
    Write-Host "Cannot find worker-app directory" -ForegroundColor Red
    exit
}

Set-Location $workerPath

Write-Host "[-] Deleting corrupted node_modules..." -ForegroundColor Yellow
if (Test-Path "node_modules") { Remove-Item -Recurse -Force "node_modules" }

Write-Host "[-] Deleting package-lock.json..." -ForegroundColor Yellow
if (Test-Path "package-lock.json") { Remove-Item -Force "package-lock.json" }

Write-Host "[*] Reinstalling clean dependencies (This will take a minute)..." -ForegroundColor Yellow
npm install

Write-Host "[+] Dependencies installed! Restarting Metro bundler with cleared cache..." -ForegroundColor Green
npx expo start -c
