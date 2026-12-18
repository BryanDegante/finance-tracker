ALTER TABLE public.accounts
ADD COLUMN is_main BOOLEAN NOT NULL DEFAULT FALSE;

UPDATE public.accounts
SET is_main = TRUE
WHERE name = 'Main Account';

DROP INDEX IF EXISTS public.accounts_one_main_account_per_user;

CREATE UNIQUE INDEX accounts_one_main_account_per_user
ON public.accounts (user_id)
WHERE is_main = TRUE;