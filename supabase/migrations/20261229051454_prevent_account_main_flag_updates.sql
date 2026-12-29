
CREATE OR REPLACE FUNCTION public.prevent_account_main_flag_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
BEGIN
    IF NEW.is_main IS DISTINCT FROM OLD.is_main THEN
        RAISE EXCEPTION 'The Main Account status cannot be changed.';
    END IF;

    RETURN NEW;
END;
$function$;

DROP TRIGGER IF EXISTS prevent_account_main_flag_update
ON public.accounts;

CREATE TRIGGER prevent_account_main_flag_update
BEFORE UPDATE OF is_main
ON public.accounts
FOR EACH ROW
EXECUTE FUNCTION public.prevent_account_main_flag_update();
