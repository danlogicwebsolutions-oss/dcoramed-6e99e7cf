select cron.schedule('provider-availability-weekly-reminder', '0 8 * * 1', $cron$
  select net.http_post(
    url := 'https://project--8b5e3236-6c57-40d2-9734-8f8680a9d252.lovable.app/api/public/hooks/availability-reminders',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name = 'cron_hook_secret')),
    body := '{}'::jsonb
  );
$cron$);