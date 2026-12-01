SELECT
    'accounts without profiles' AS check_name,
    COUNT(*) AS orphan_count
FROM public.accounts a
LEFT JOIN public.profiles p ON p.id = a.user_id
WHERE p.id IS NULL

UNION ALL

SELECT
    'income sources without profiles',
    COUNT(*)
FROM public.income_sources i
LEFT JOIN public.profiles p ON p.id = i.user_id
WHERE p.id IS NULL

UNION ALL

SELECT
    'profiles without auth users',
    COUNT(*)
FROM public.profiles p
LEFT JOIN auth.users u ON u.id = p.id
WHERE u.id IS NULL;