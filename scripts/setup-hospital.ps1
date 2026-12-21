$ErrorActionPreference = "Stop"

function Read-RequiredValue([string]$Prompt, [bool]$Secret = $false) {
  if ($Secret) {
    $SecureValue = Read-Host $Prompt -AsSecureString
    $Pointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($SecureValue)
    try {
      $Value = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($Pointer)
    } finally {
      [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($Pointer)
    }
  } else {
    $Value = Read-Host $Prompt
  }
  if ([string]::IsNullOrWhiteSpace($Value)) { throw "$Prompt is required." }
  return $Value
}

$HospitalId = Read-RequiredValue "Hospital ID"
$HospitalName = Read-RequiredValue "Hospital name"
$SupabaseUrl = Read-Host "Supabase project URL"
$SupabaseKey = Read-Host "Supabase publishable key"
$SupabaseProjectId = Read-Host "Supabase project ID"
$CloudHospitalId = Read-Host "Cloud hospital UUID (leave blank if not configured)"
$DbPassword = Read-RequiredValue "Database password" $true
$ApiKey = Read-RequiredValue "Hospital API key" $true
$JwtSecret = Read-RequiredValue "JWT signing secret (Supabase legacy JWT secret)" $true
$TunnelToken = Read-RequiredValue "Cloudflare tunnel token" $true
$RandomBytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Fill($RandomBytes)
$EncryptionKey = [Convert]::ToHexString($RandomBytes).ToLowerInvariant()
$CorsOrigin = "https://$HospitalId-local.dcoramed.com"

$EnvLines = @(
  "HOSPITAL_ID='$HospitalId'"
  "HOSPITAL_NAME='$HospitalName'"
  "CLOUD_HOSPITAL_ID='$CloudHospitalId'"
  "DB_PASSWORD='$DbPassword'"
  "API_KEY='$ApiKey'"
  "JWT_SECRET='$JwtSecret'"
  "ENCRYPTION_KEY='$EncryptionKey'"
  "CORS_ORIGIN='$CorsOrigin'"
  "CLOUDFLARE_TUNNEL_TOKEN='$TunnelToken'"
  "VITE_SUPABASE_URL='$SupabaseUrl'"
  "VITE_SUPABASE_PUBLISHABLE_KEY='$SupabaseKey'"
  "VITE_SUPABASE_PROJECT_ID='$SupabaseProjectId'"
  "NEXT_PUBLIC_API_URL='http://localhost:8000'"
  "VITE_LOCAL_API_URL='http://localhost:8000'"
  "VITE_HOSPITAL_ID='$HospitalId'"
  "VITE_HOSPITAL_NAME='$HospitalName'"
)
Set-Content -Path ".env" -Value $EnvLines -Encoding ascii
docker compose up -d --build
Write-Host "`nDcoraMed is running at http://localhost:3000 and health at http://localhost:8000/health"
