
-- =========================================================
-- Protect account creation before onboarding is completed.
-- =========================================================

CREATE OR REPLACE FUNCTION public.enforce_account_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $function$
DECLARE
    account_total integer;
    v_onboarding_completed boolean;
    v_is_onboarding_main boolean;
BEGIN
    -- Verify the authenticated user's identity.
    IF auth.uid() IS NULL
       OR NEW.user_id IS DISTINCT FROM auth.uid() THEN
        RAISE EXCEPTION 'You can only create accounts for yourself.'
            USING ERRCODE = '42501';
    END IF;

    -- Lock and inspect the owner's profile.
    SELECT onboarding_completed
    INTO v_onboarding_completed
    FROM public.profiles
    WHERE id = NEW.user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Unable to verify account owner.'
            USING ERRCODE = 'P0001';
    END IF;

    -- Only the onboarding RPC can authorize this exception.
    v_is_onboarding_main :=
        current_setting('budgetier.onboarding_main_account', true) = 'true'
        AND NEW.is_main IS TRUE
        AND NEW.name = 'Main Account'
        AND NEW.account_type = 'checking';

    -- Incomplete users cannot create ordinary accounts.
    IF NOT v_onboarding_completed
       AND NOT v_is_onboarding_main THEN
        RAISE EXCEPTION 'Complete onboarding before creating accounts.'
            USING ERRCODE = '42501';
    END IF;

    -- Preserve the five-account maximum.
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
$function$;


-- =========================================================
-- Update onboarding to authorize its own Main Account insert.
-- =========================================================

CREATE OR REPLACE FUNCTION public.complete_onboarding(
    p_full_name text,
    p_display_name text,
    p_starting_balance numeric,
    p_theme text
)
RETURNS void
LANGUAGE plpgsql
SET search_path TO ''
AS $function$
DECLARE
    v_user_id uuid;
    v_onboarding_completed boolean;
    v_full_name text;
    v_display_name text;
    v_has_main_account boolean;
BEGIN
    -- 1. Verify the authenticated user's identity.
    v_user_id := (SELECT auth.uid());

    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Authentication required';
    END IF;

    -- 2. Normalize and validate names.
    v_full_name := NULLIF(btrim(p_full_name), '');
    v_display_name := NULLIF(btrim(p_display_name), '');

    IF v_full_name IS NULL THEN
        RAISE EXCEPTION 'Full name is required';
    END IF;

    IF char_length(v_full_name) > 60 THEN
        RAISE EXCEPTION 'Full name must be 60 characters or fewer';
    END IF;

    IF v_display_name IS NOT NULL
       AND char_length(v_display_name) > 60 THEN
        RAISE EXCEPTION 'Display name must be 60 characters or fewer';
    END IF;

    v_display_name := COALESCE(v_display_name, v_full_name);

    -- 3. Validate theme.
    IF p_theme IS NULL
       OR p_theme NOT IN ('light', 'dark') THEN
        RAISE EXCEPTION 'Invalid theme';
    END IF;

    -- 4. Validate starting balance.
    IF p_starting_balance IS NOT NULL
       AND (
           p_starting_balance < 0
           OR p_starting_balance > 9999999999.99
           OR p_starting_balance <> round(p_starting_balance, 2)
       ) THEN
        RAISE EXCEPTION 'Invalid starting balance';
    END IF;

    -- 5. Lock the profile and check onboarding status.
    SELECT onboarding_completed
    INTO v_onboarding_completed
    FROM public.profiles
    WHERE id = v_user_id
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Profile not found';
    END IF;

    IF v_onboarding_completed THEN
        RETURN;
    END IF;

    -- 6. Update the profile.
    UPDATE public.profiles
    SET
        full_name = v_full_name,
        display_name = v_display_name,
        theme = p_theme
    WHERE id = v_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Profile update failed';
    END IF;

    -- 7. Check whether the Main Account already exists.
    SELECT EXISTS (
        SELECT 1
        FROM public.accounts
        WHERE user_id = v_user_id
          AND is_main = TRUE
    )
    INTO v_has_main_account;

    -- 8. Create the Main Account if it doesn't exist.
    IF NOT v_has_main_account THEN
        PERFORM set_config(
            'budgetier.onboarding_main_account',
            'true',
            true
        );

        INSERT INTO public.accounts (
            user_id,
            name,
            account_type,
            initial_balance,
            actual_balance,
            is_main
        )
        VALUES (
            v_user_id,
            'Main Account',
            'checking',
            COALESCE(p_starting_balance, 0),
            COALESCE(p_starting_balance, 0),
            TRUE
        );

        PERFORM set_config(
            'budgetier.onboarding_main_account',
            'false',
            true
        );
    END IF;

    -- 9. Mark onboarding complete.
    UPDATE public.profiles
    SET onboarding_completed = TRUE
    WHERE id = v_user_id;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Could not complete onboarding';
    END IF;
END;
$function$;
