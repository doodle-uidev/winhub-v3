# =============================================================================
# WINHUB Renewal Rollback Script
# Usage: powershell -ExecutionPolicy Bypass -File .\scripts\rollback.ps1
# =============================================================================
$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $PSScriptRoot
$BackupDir = Join-Path $Root "backups\pre-renewal"

if (-not (Test-Path $BackupDir)) {
  Write-Error "Backup directory not found: $BackupDir"
  exit 1
}

Write-Host "Restoring original files from backups\pre-renewal..." -ForegroundColor Cyan

Copy-Item "$BackupDir\index.html" "$Root\index.html" -Force
Copy-Item "$BackupDir\assets\css\*" "$Root\assets\css\" -Recurse -Force
Copy-Item "$BackupDir\assets\js\custom.js" "$Root\assets\js\custom.js" -Force
Copy-Item "$BackupDir\assets\js\main.js" "$Root\assets\js\main.js" -Force
Copy-Item "$BackupDir\components\*" "$Root\components\" -Recurse -Force
Copy-Item "$BackupDir\pages\*" "$Root\pages\" -Recurse -Force

Write-Host "Rollback complete! Original pre-renewal state has been restored." -ForegroundColor Green

