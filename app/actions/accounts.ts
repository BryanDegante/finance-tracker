'use server';

import { revalidatePath } from 'next/cache';
import { getAuthenticatedUser } from '@/utils/supabase/getAuthenticatedUser';

type AccountType = 'checking' | 'savings';

type CreateAccountInput = {
	name: string;
	accountType: AccountType;
	initialBalance: string;
};

type CreateAccountResult =
	| { success: true }
	| { success: false; error: string };

const MAX_ACCOUNTS = 5;
const MAX_BALANCE = 9999999999.99;

export async function createAccount(
	input: CreateAccountInput,
): Promise<CreateAccountResult> {
	if (!input || typeof input !== 'object') {
		return {
			success: false,
			error: 'Invalid account information.',
		};
	}

	const { name, accountType, initialBalance } = input;

	if (typeof name !== 'string') {
		return {
			success: false,
			error: 'Please enter a valid account name.',
		};
	}

	const trimmedName = name.trim();

	if (!trimmedName) {
		return {
			success: false,
			error: 'Please enter an account name.',
		};
	}

	if (trimmedName.length > 60) {
		return {
			success: false,
			error: 'Account names must be 60 characters or fewer.',
		};
	}

	if (!['checking', 'savings'].includes(accountType)) {
		return {
			success: false,
			error: 'Please select a valid account type.',
		};
	}

	if (
		typeof initialBalance !== 'string' ||
		!/^\d+(\.\d{1,2})?$/.test(initialBalance)
	) {
		return {
			success: false,
			error: 'Enter a valid nonnegative balance with up to two decimal places.',
		};
	}

	const balance = Number(initialBalance);

	if (!Number.isFinite(balance) || balance > MAX_BALANCE) {
		return {
			success: false,
			error: 'The balance exceeds the maximum allowed amount.',
		};
	}

	const { supabase, user } = await getAuthenticatedUser();

	// Check the user's current account count.
	const { count, error: countError } = await supabase
		.from('accounts')
		.select('id', { count: 'exact', head: true })
		.eq('user_id', user.id);

	if (countError || count === null) {
		return {
			success: false,
			error: 'Unable to verify your account limit. Please try again.',
		};
	}

	if (count >= MAX_ACCOUNTS) {
		return {
			success: false,
			error: 'You can only have a maximum of 5 accounts.',
		};
	}

	// Create the account.
	const { error: insertError } = await supabase.from('accounts').insert({
		user_id: user.id,
		name: trimmedName,
		account_type: accountType,
		initial_balance: balance,
		actual_balance: balance,
	});

	if (insertError) {
		return {
			success: false,
			error: 'Unable to create your account. Please try again.',
		};
	}

	revalidatePath('/accounts');

	return { success: true };
}
