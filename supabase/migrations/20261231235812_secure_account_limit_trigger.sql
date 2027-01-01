CREATE OR REPLACE FUNCTION public.enforce_account_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    account_total integer;
BEGIN
    -- Only allow users to create accounts for themselves.
    IF auth.uid() IS NULL
       OR NEW.user_id IS DISTINCT FROM auth.uid() THEN
        RAISE EXCEPTION 'You can only create accounts for yourself.'
            USING ERRCODE = '42501';
    END IF;

    -- Serialize account creation for this user.
    PERFORM 1
    FROM public.profiles
    WHERE id = NEW.user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Unable to verify account owner.'
            USING ERRCODE = 'P0001';
    END IF;

    -- Count the user's existing accounts.
    SELECT COUNT(*)
    INTO account_total
    FROM public.accounts
    WHERE user_id = NEW.user_id;

    IF account_total >= 5 THEN
        RAISE EXCEPTION 'Maximum of 5 accounts reached.'
            USING ERRCODE = 'P0001';
    END IF;

    RETURN NEW;
END;
$$;