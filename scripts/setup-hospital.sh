#!/usr/bin/env bash
set -euo pipefail

read -r -p "Hospital ID: " HOSPITAL_ID
read -r -p "Hospital name: " HOSPITAL_NAME
read -r -p "Supabase project URL: " VITE_SUPABASE_URL
read -r -p "Supabase publishable key: " VITE_SUPABASE_PUBLISHABLE_KEY
read -r -p "Supabase project ID: " VITE_SUPABASE_PROJECT_ID
read -r -p "Cloud hospital UUID (leave blank if not configured): " CLOUD_HOSPITAL_ID
read -r -s -p "Database password: " DB_PASSWORD; printf '\n'
read -r -s -p "Hospital API key: " API_KEY; printf '\n'
read -r -s -p "JWT signing secret (Supabase legacy JWT secret): " JWT_SECRET; printf '\n'
read -r -s -p "Cloudflare tunnel token: " CLOUDFLARE_TUNNEL_TOKEN; printf '\n'

if [[ -z "$HOSPITAL_ID" || -z "$HOSPITAL_NAME" || -z "$DB_PASSWORD" || -z "$API_KEY" || -z "$JWT_SECRET" || -z "$CLOUDFLARE_TUNNEL_TOKEN" ]]; then
  echo "Hospital ID, name, database password, API key, JWT secret, and tunnel token are required." >&2
  exit 1
fi

umask 077
ENCRYPTION_KEY="$(openssl rand -hex 32)"
cat > .env <<EOF
HOSPITAL_ID='$HOSPITAL_ID'
HOSPITAL_NAME='$HOSPITAL_NAME'
CLOUD_HOSPITAL_ID='$CLOUD_HOSPITAL_ID'
DB_PASSWORD='$DB_PASSWORD'
API_KEY='$API_KEY'
JWT_SECRET='$JWT_SECRET'
ENCRYPTION_KEY='$ENCRYPTION_KEY'
CORS_ORIGIN='https://${HOSPITAL_ID}-local.dcoramed.com'
CLOUDFLARE_TUNNEL_TOKEN='$CLOUDFLARE_TUNNEL_TOKEN'
VITE_SUPABASE_URL='$VITE_SUPABASE_URL'
VITE_SUPABASE_PUBLISHABLE_KEY='$VITE_SUPABASE_PUBLISHABLE_KEY'
VITE_SUPABASE_PROJECT_ID='$VITE_SUPABASE_PROJECT_ID'
NEXT_PUBLIC_API_URL='http://localhost:8000'
VITE_LOCAL_API_URL='http://localhost:8000'
VITE_HOSPITAL_ID='$HOSPITAL_ID'
VITE_HOSPITAL_NAME='$HOSPITAL_NAME'
EOF

docker compose up -d --build
printf '\nDcoraMed is running at http://localhost:3000 and health at http://localhost:8000/health\n'
