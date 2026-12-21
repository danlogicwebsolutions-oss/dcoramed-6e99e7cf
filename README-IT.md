# DCORAMED LOCAL INSTALL - FOR HOSPITAL IT

## Install

1. Install Docker Desktop.
2. Unzip the hospital-specific package to `C:\dcoramed` (or a suitable Linux directory).
3. Configure the hospital's permanent Cloudflare Tunnel in the Cloudflare dashboard:
   - `https://<hospital>-local.dcoramed.com` -> `http://web:3000`
   - Add an API hostname/route -> `http://api:8000` if the web app needs remote API access.
   - Use a named, permanent tunnel. Do not use `trycloudflare.com` links.
4. Run `scripts\setup-hospital.bat` on Windows, or `bash scripts/setup-hospital.sh` on Linux. The setup prompts for hospital values, Supabase public project settings, and secrets, writes a private `.env`, then builds and starts Docker Compose.
5. Wait for the containers to become healthy, then open `http://localhost:3000`.
6. Test `http://localhost:8000/health`; the API returns `status: ok` and the configured hospital ID.
7. Keep the PC on 24/7 and do not close Docker Desktop.
8. For logs, run `docker compose logs -f`.

## Important configuration

- `HOSPITAL_ID` is the local hospital code shown by `/health`; `CLOUD_HOSPITAL_ID` is the UUID used by the existing Supabase hospital records. Set it to the correct UUID when using cloud login and sync.
- The API accepts Supabase-issued HS256 JWTs only when their trusted claims include `hospital_id` and `app_metadata.role` (or `user_role`). Configure a trusted Supabase access-token hook to add those claims; never put the role or tenant claim in user-editable metadata. Configure the API's `JWT_SECRET` with the matching Supabase JWT signing secret.
- Patient sync uses the user's JWT and Supabase's publishable/anon key, so existing Supabase Row Level Security remains in force. It syncs patient records only; clinical encounters, prescriptions, billing, and other data are not included in this initial mapping.
- `ENCRYPTION_KEY` is generated locally and protects stored remote API keys. Back it up securely with the database; losing it makes those stored keys unrecoverable.
- Database RLS policies require an authenticated request claim. Do not connect application code as a `BYPASSRLS` PostgreSQL role.
- The Cloudflare Tunnel's public hostnames and service routes are managed in Cloudflare's tunnel configuration; the container command runs the permanent tunnel token but does not create DNS/hostname routes.
- The existing `.env` file is not included in Docker build context. Keep the generated `.env` private and do not send it with the IT package.

## Troubleshooting

- Check services: `docker compose ps`
- Follow logs: `docker compose logs -f`
- Restart services: `docker compose restart`
- Rebuild after an update: `docker compose up -d --build`
- Do not delete the `dcoramed_data` volume during routine troubleshooting; it contains the local hospital database.
