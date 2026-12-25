Set-Location "C:\Users\vicar hospital\Desktop\dcoramed-source"
$date = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
Add-Content -Path "auto-pull.log" -Value "[$date] Checking..."
$before = git rev-parse HEAD
git pull origin main >> auto-pull.log 2>&1
$after = git rev-parse HEAD
if ($before -ne $after) {
  Add-Content -Path "auto-pull.log" -Value "[$date] New code found - restarting app..."
  Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
  Start-Sleep -Seconds 2
  npm install --legacy-peer-deps >> auto-pull.log 2>&1
  Start-Process powershell -WindowStyle Hidden -ArgumentList '-NoExit -Command npm run dev' -WorkingDirectory "C:\Users\vicar hospital\Desktop\dcoramed-source"
  Add-Content -Path "auto-pull.log" -Value "[$date] App restarted"
} else {
  Add-Content -Path "auto-pull.log" -Value "[$date] No change - no restart"
}
