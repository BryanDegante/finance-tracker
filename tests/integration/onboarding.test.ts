import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { loadEnv } from 'vite';

const env = loadEnv('development', process.cwd(), '');

const supabaseUrl = env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

const testEmail = env.SUPABASE_ONBOARDING_TEST_EMAIL;
const testPassword = env.SUPABASE_ONBOARDING_TEST_PASSWORD;

if (!supabaseUrl || !supabaseKey || !testEmail || !testPassword) {
	throw new Error(
		'Missing Supabase integration test environment variables. ' +
			'Configure the test account in .env.local.',
	);
}

const supabase: SupabaseClient = createClient(supabaseUrl, supabaseKey, {
	auth: {
		storageKey: 'budgetier-onboarding-integration-test',
		persistSession: false,
		autoRefreshToken: false,
		detectSessionInUrl: false,
	},
});

const anonymousSupabase: SupabaseClient = createClient(
	supabaseUrl,
	supabaseKey,
	{
		auth: {
			storageKey: 'budgetier-anonymous-integration-test',
			persistSession: false,
			autoRefreshToken: false,
			detectSessionInUrl: false,
		},
	},
);

let testUserId = '';

/**
 * Reset the dedicated test account without removing
 * its protected Main Account.
 */
async function resetTestAccount() {
	// Remove any non-main accounts belonging to the test user.
	const { error: removeAccountsError } = await supabase
		.from('accounts')
		.delete()
		.eq('user_id', testUserId)
		.eq('is_main', false);

	if (removeAccountsError) {
		throw new Error(
			`Could not reset the test accounts: ${removeAccountsError.message}`,
		);
	}

	// Reset the existing Main Account.
	const { data: mainAccount, error: mainAccountError } = await supabase
		.from('accounts')
		.update({
			name: 'Main Account',
			account_type: 'checking',
			initial_balance: 0,
			actual_balance: 0,
		})
		.eq('user_id', testUserId)
		.eq('is_main', true)
		.select('id')
		.maybeSingle();

	if (mainAccountError) {
		throw new Error(
			`Could not reset the Main Account: ${mainAccountError.message}`,
		);
	}

	if (!mainAccount) {
		throw new Error(
			'The onboarding test user does not have a Main Account.',
		);
	}

	const { error: profileError } = await supabase
		.from('profiles')
		.update({
			full_name: null,
			display_name: null,
			onboarding_completed: false,
			theme: 'light',
		})
		.eq('id', testUserId);

	if (profileError) {
		throw new Error(
			`Could not reset the test profile: ${profileError.message}`,
		);
	}
}

describe('complete_onboarding integration tests', () => {
	beforeAll(async () => {
		const { error: signInError } = await supabase.auth.signInWithPassword({
			email: testEmail,
			password: testPassword,
		});

		if (signInError) {
			throw new Error(
				`Test user authentication failed: ${signInError.message}`,
			);
		}

		const { data: userData, error: userError } =
			await supabase.auth.getUser();

		if (userError || !userData.user) {
			throw new Error(
				'Could not verify the identity of the onboarding test user.',
			);
		}

		testUserId = userData.user.id;

		const { data: profile, error: profileError } = await supabase
			.from('profiles')
			.select('id')
			.eq('id', testUserId)
			.single();

		if (profileError || !profile) {
			throw new Error(
				`Could not load the test user's profile: ${profileError?.message}`,
			);
		}

		// Check whether the test user already has a Main Account.
		const { data: mainAccount, error: mainAccountError } = await supabase
			.from('accounts')
			.select('id')
			.eq('user_id', testUserId)
			.eq('is_main', true)
			.maybeSingle();

		if (mainAccountError) {
			throw new Error(
				`Could not check for the test user's Main Account: ${mainAccountError.message}`,
			);
		}

		// Initialize onboarding only when the Main Account is missing.
		if (!mainAccount) {
			const { error: onboardingError } = await supabase.rpc(
				'complete_onboarding',
				{
					p_full_name: 'Integration Test',
					p_display_name: 'Integration Test',
					p_starting_balance: 0,
					p_theme: 'light',
				},
			);

			if (onboardingError) {
				throw new Error(
					`Could not initialize the test user's Main Account: ${onboardingError.message}`,
				);
			}
		}

		const { data: anonymousSession } =
			await anonymousSupabase.auth.getSession();

		if (anonymousSession.session) {
			throw new Error(
				'Anonymous integration test client unexpectedly has a session.',
			);
		}

		await resetTestAccount();
	});

	afterAll(async () => {
		await Promise.all([
			supabase.auth.signOut(),
			anonymousSupabase.auth.signOut(),
		]);
	});

	// --------------------------------------------------
	// AUTHENTICATION
	// --------------------------------------------------

	it('rejects unauthenticated onboarding requests', async () => {
		const { data: sessionData } = await anonymousSupabase.auth.getSession();

		expect(sessionData.session).toBeNull();

		const { error } = await anonymousSupabase.rpc('complete_onboarding', {
			p_full_name: 'Unauthorized User',
			p_display_name: 'Unauthorized',
			p_starting_balance: 100,
			p_theme: 'light',
		});

		expect(error).not.toBeNull();
	});

	// --------------------------------------------------
	// FULL NAME VALIDATION
	// --------------------------------------------------

	it('rejects an empty full name', async () => {
		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: '',
			p_display_name: 'Test User',
			p_starting_balance: 100,
			p_theme: 'light',
		});

		expect(error).not.toBeNull();
		expect(error?.message).toContain('Full name is required');
	});

	it('rejects a full name longer than 60 characters', async () => {
		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: 'A'.repeat(61),
			p_display_name: 'Test User',
			p_starting_balance: 100,
			p_theme: 'light',
		});

		expect(error).not.toBeNull();
		expect(error?.message).toContain(
			'Full name must be 60 characters or fewer',
		);
	});

	// --------------------------------------------------
	// DISPLAY NAME VALIDATION
	// --------------------------------------------------

	it('rejects a display name longer than 60 characters', async () => {
		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: 'Integration Test',
			p_display_name: 'A'.repeat(61),
			p_starting_balance: 100,
			p_theme: 'light',
		});

		expect(error).not.toBeNull();
		expect(error?.message).toContain(
			'Display name must be 60 characters or fewer',
		);
	});

	// --------------------------------------------------
	// STARTING BALANCE VALIDATION
	// --------------------------------------------------

	it('rejects a negative starting balance', async () => {
		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: 'Integration Test',
			p_display_name: 'Test User',
			p_starting_balance: -10,
			p_theme: 'light',
		});

		expect(error).not.toBeNull();
		expect(error?.message).toContain('Invalid starting balance');
	});

	it('rejects a balance with more than two decimal places', async () => {
		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: 'Integration Test',
			p_display_name: 'Test User',
			p_starting_balance: 10.123,
			p_theme: 'light',
		});

		expect(error).not.toBeNull();
		expect(error?.message).toContain('Invalid starting balance');
	});

	it('rejects a balance exceeding the maximum permitted amount', async () => {
		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: 'Integration Test',
			p_display_name: 'Test User',
			p_starting_balance: 10000000000,
			p_theme: 'light',
		});

		expect(error).not.toBeNull();
		expect(error?.message).toContain('Invalid starting balance');
	});

	// --------------------------------------------------
	// THEME VALIDATION
	// --------------------------------------------------

	it('rejects an invalid theme', async () => {
		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: 'Integration Test',
			p_display_name: 'Test User',
			p_starting_balance: 100,
			p_theme: 'purple',
		});

		expect(error).not.toBeNull();
		expect(error?.message).toContain('Invalid theme');
	});

	// --------------------------------------------------
	// SUCCESSFUL ONBOARDING
	// --------------------------------------------------

	it('stores the full name and custom display name correctly', async () => {
		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: 'Alex Johnson',
			p_display_name: 'Alex',
			p_starting_balance: 500,
			p_theme: 'light',
		});

		expect(error).toBeNull();

		const { data: profile, error: profileError } = await supabase
			.from('profiles')
			.select('full_name, display_name, onboarding_completed, theme')
			.eq('id', testUserId)
			.single();

		expect(profileError).toBeNull();

		expect(profile).toEqual({
			full_name: 'Alex Johnson',
			display_name: 'Alex',
			onboarding_completed: true,
			theme: 'light',
		});
	});

	it('preserves the existing Main Account during onboarding', async () => {
		const { data: account, error } = await supabase
			.from('accounts')
			.select(
				'name, account_type, initial_balance, actual_balance, is_main',
			)
			.eq('user_id', testUserId)
			.eq('is_main', true)
			.single();

		expect(error).toBeNull();

		expect(account).toEqual({
			name: 'Main Account',
			account_type: 'checking',
			initial_balance: 0,
			actual_balance: 0,
			is_main: true,
		});
	});

	// --------------------------------------------------
	// ONBOARDING IDEMPOTENCY
	// --------------------------------------------------

	it('does not overwrite completed onboarding when called again', async () => {
		const { data: profileBefore, error: profileBeforeError } =
			await supabase
				.from('profiles')
				.select('full_name, display_name, theme, onboarding_completed')
				.eq('id', testUserId)
				.single();

		expect(profileBeforeError).toBeNull();
		expect(profileBefore?.onboarding_completed).toBe(true);

		const { data: accountsBefore, error: accountsBeforeError } =
			await supabase
				.from('accounts')
				.select('id, name, account_type, initial_balance')
				.eq('user_id', testUserId)
				.eq('is_main', true);

		expect(accountsBeforeError).toBeNull();
		expect(accountsBefore).toHaveLength(1);

		const { error: secondCallError } = await supabase.rpc(
			'complete_onboarding',
			{
				p_full_name: 'Changed Name',
				p_display_name: 'Changed',
				p_starting_balance: 999,
				p_theme: 'dark',
			},
		);

		expect(secondCallError).toBeNull();

		const { data: profileAfter, error: profileAfterError } = await supabase
			.from('profiles')
			.select('full_name, display_name, theme, onboarding_completed')
			.eq('id', testUserId)
			.single();

		expect(profileAfterError).toBeNull();
		expect(profileAfter).toEqual(profileBefore);

		const { data: accountsAfter, error: accountsAfterError } =
			await supabase
				.from('accounts')
				.select('id, name, account_type, initial_balance')
				.eq('user_id', testUserId)
				.eq('is_main', true);

		expect(accountsAfterError).toBeNull();
		expect(accountsAfter).toEqual(accountsBefore);
	});

	// --------------------------------------------------
	// DISPLAY NAME FALLBACK
	// --------------------------------------------------

	it('uses the full name when the display name is blank', async () => {
		await resetTestAccount();

		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: 'Jordan Smith',
			p_display_name: '   ',
			p_starting_balance: 0,
			p_theme: 'dark',
		});

		expect(error).toBeNull();

		const { data: profile, error: profileError } = await supabase
			.from('profiles')
			.select('full_name, display_name, onboarding_completed, theme')
			.eq('id', testUserId)
			.single();

		expect(profileError).toBeNull();

		expect(profile).toEqual({
			full_name: 'Jordan Smith',
			display_name: 'Jordan Smith',
			onboarding_completed: true,
			theme: 'dark',
		});
	});

	// --------------------------------------------------
	// DEFAULT STARTING BALANCE
	// --------------------------------------------------

	it('accepts a zero starting balance', async () => {
		await resetTestAccount();

		const { error } = await supabase.rpc('complete_onboarding', {
			p_full_name: 'Taylor Smith',
			p_display_name: 'Taylor',
			p_starting_balance: 0,
			p_theme: 'light',
		});

		expect(error).toBeNull();

		const { data: account, error: accountError } = await supabase
			.from('accounts')
			.select('initial_balance, actual_balance')
			.eq('user_id', testUserId)
			.eq('is_main', true)
			.single();

		expect(accountError).toBeNull();
		expect(account).toEqual({
			initial_balance: 0,
			actual_balance: 0,
		});
	});
});
