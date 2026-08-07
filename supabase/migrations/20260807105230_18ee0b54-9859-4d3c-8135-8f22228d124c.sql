select vault.create_secret('18c5d29eeab723241ead37d87ef27bebddb52222b819eeeab3dd60ad00365326', 'cron_hook_secret', 'Shared secret for /api/public/hooks/* cron endpoints');

select cron.unschedule('booking-reminders');
select cron.unschedule('booking-maintenance-sweep');
select cron.unschedule('credential-expiry-checker');

select cron.schedule('booking-reminders', '*/15 * * * *', $cron$
  select net.http_post(
    url := 'https://project--8b5e3236-6c57-40d2-9734-8f8680a9d252.lovable.app/api/public/hooks/booking-reminders',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name = 'cron_hook_secret')),
    body := '{}'::jsonb
  );
$cron$);

select cron.schedule('booking-maintenance-sweep', '*/10 * * * *', $cron$
  select net.http_post(
    url := 'https://project--8b5e3236-6c57-40d2-9734-8f8680a9d252.lovable.app/api/public/hooks/booking-maintenance',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name = 'cron_hook_secret')),
    body := '{}'::jsonb
  );
$cron$);

select cron.schedule('credential-expiry-checker', '0 7 * * *', $cron$
  select net.http_post(
    url := 'https://project--8b5e3236-6c57-40d2-9734-8f8680a9d252.lovable.app/api/public/hooks/credential-expiry',
    headers := jsonb_build_object('Content-Type','application/json','x-cron-secret',(select decrypted_secret from vault.decrypted_secrets where name = 'cron_hook_secret')),
    body := '{}'::jsonb
  );
$cron$);