# update_ip.ps1
$ErrorActionPreference = "Stop"

Write-Host "Detecting your current IPv4 address..." -ForegroundColor Cyan

# Get the most likely correct IPv4 address for Wi-Fi or Ethernet
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 -Type Unicast | Where-Object { $_.InterfaceAlias -like "*Wi-Fi*" -or $_.InterfaceAlias -like "*Ethernet*" } | Select-Object -First 1).IPAddress

if (-not $ipAddress) {
    Write-Host "Could not automatically detect your Wi-Fi IP address. Please check your network connection." -ForegroundColor Red
    exit
}

Write-Host "Your computer's current IP address is: $ipAddress" -ForegroundColor Green
Write-Host "Updating configuration files..." -ForegroundColor Yellow

$filesToUpdate = @(
    "c:\Users\Lingesh\Downloads\all_apps\expo\customer-app\api\config.ts",
    "c:\Users\Lingesh\Downloads\all_apps\expo\worker-app\src\api\config.js",
    "c:\Users\Lingesh\Downloads\all_apps\expo\run_apps_mobile.ps1"
)

foreach ($file in $filesToUpdate) {
    if (Test-Path $file) {
        $content = Get-Content $file
        $newContent = $content -replace "192.168.1.35", $ipAddress
        Set-Content -Path $file -Value $newContent
        Write-Host " [?] Updated $file"
    }
}

Write-Host "`nAll files successfully updated to $ipAddress!" -ForegroundColor Green
Write-Host "Please restart your Expo bundler (Ctrl+C and run again) so the app uses the new IP address." -ForegroundColor Cyan
