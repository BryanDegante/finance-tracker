SELECT indexname, indexdef
FROM pg_indexes
WHERE schemaname = 'public'
  AND tablename = 'accounts'
  AND indexdef ILIKE '%unique%';