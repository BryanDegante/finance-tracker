
BEGIN;

CREATE TEMP TABLE main_account_test_results (
    test_name TEXT,
    result TEXT
);

DO $$
DECLARE
    test_user_id UUID := '048427ce-7031-469c-a91d-5780507f3255';
    removal_blocked BOOLEAN := FALSE;
    cascade_succeeded BOOLEAN := FALSE;
BEGIN
    -- Test 1: Individual Main Account removal
    BEGIN
        DELETE FROM public.accounts
        WHERE user_id = test_user_id
          AND is_main = TRUE;

    EXCEPTION
        WHEN check_violation THEN
            removal_blocked := TRUE;
    END;

    INSERT INTO main_account_test_results
    VALUES (
        'Individual Main Account removal',
        CASE WHEN removal_blocked THEN 'PASS' ELSE 'FAIL' END
    );

    -- Test 2: Full Auth user deletion and account cascade
    BEGIN
        DELETE FROM auth.users
        WHERE id = test_user_id;

        cascade_succeeded := NOT EXISTS (
            SELECT 1
            FROM public.accounts
            WHERE user_id = test_user_id
        );

    EXCEPTION
        WHEN OTHERS THEN
            cascade_succeeded := FALSE;
    END;

    INSERT INTO main_account_test_results
    VALUES (
        'Full Auth user deletion',
        CASE WHEN cascade_succeeded THEN 'PASS' ELSE 'FAIL' END
    );
END;
$$;

SELECT * FROM main_account_test_results;

ROLLBACK;
