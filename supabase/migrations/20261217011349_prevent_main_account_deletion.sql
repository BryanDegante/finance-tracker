-- Prevent deletion of the Main Account.
CREATE OR REPLACE FUNCTION public.prevent_main_account_deletion()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    IF OLD.is_main = TRUE THEN
        RAISE EXCEPTION 'The Main Account cannot be deleted.'
            USING ERRCODE = '23514';
    END IF;

    RETURN OLD;
END;
$$;

-- Run the protection before any account deletion.
CREATE TRIGGER prevent_main_account_deletion
BEFORE DELETE ON public.accounts
FOR EACH ROW
EXECUTE FUNCTION public.prevent_main_account_deletion();