
CREATE OR REPLACE FUNCTION public.enforce_account_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    account_total integer;
BEGIN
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

CREATE TRIGGER enforce_account_limit_before_insert
BEFORE INSERT ON public.accounts
FOR EACH ROW
EXECUTE FUNCTION public.enforce_account_limit();
