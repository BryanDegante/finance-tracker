CREATE OR REPLACE FUNCTION public.prevent_main_account_deletion()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
    IF OLD.is_main = TRUE
       AND EXISTS (
           SELECT 1
           FROM auth.users
           WHERE id = OLD.user_id
       )
    THEN
        RAISE EXCEPTION 'The Main Account cannot be deleted.'
            USING ERRCODE = '23514';
    END IF;

    RETURN OLD;
END;
$$;