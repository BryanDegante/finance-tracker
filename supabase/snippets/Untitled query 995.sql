SELECT
    trigger_name,
    event_manipulation,
    action_timing
FROM information_schema.triggers
WHERE event_object_schema = 'public'
  AND event_object_table = 'accounts'
  AND trigger_name = 'prevent_account_main_flag_update';