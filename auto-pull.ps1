Set-Location "C:\Users\vicar hospital\Desktop\dcoramed-source"
$date = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
Add-Content -Path "auto-pull.log" -Value "[$date] Checking..."
git pull origin main >> auto-pull.log 2>&1
$date2 = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
Add-Content -Path "auto-pull.log" -Value "[$date2] Done"
