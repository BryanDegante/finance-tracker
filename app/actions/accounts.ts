'use server';

import { revalidatePath } from 'next/cache';
import { getAuthenticatedUser } from '@/utils/supabase/getAuthenticatedUser';

type AccountType = 'checking' | 'savings';

type CreateAccountInput = {
	name: string;
	accountType: AccountType;
	initialBalance: string;
};

type AccountActionResult =
	| { success: true }
	| { success: false; error: string };

const MAX_ACCOUNTS = 5;
const MAX_BALANCE = 9999999999.99;

export async function createAccount(
	input: CreateAccountInput,
): Promise<AccountActionResult> {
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

type UpdateAccountInput = {
	id: string;
	name: string;
	accountType: AccountType;
};

export async function updateAccount(
	input: UpdateAccountInput,
): Promise<AccountActionResult> {
	if (!input || typeof input !== 'object') {
		return {
			success: false,
			error: 'Invalid account information.',
		};
	}

	const { id, name, accountType } = input;

	if (typeof id !== 'string' || !id.trim()) {
		return {
			success: false,
			error: 'Invalid account.',
		};
	}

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

	const { supabase, user } = await getAuthenticatedUser();

	const { data, error } = await supabase
		.from('accounts')
		.update({
			name: trimmedName,
			account_type: accountType,
		})
		.eq('id', id)
		.eq('user_id', user.id)
		.select('id')
		.maybeSingle();

	if (error) {
		return {
			success: false,
			error: 'Unable to update your account. Please try again.',
		};
	}

	if (!data) {
		return {
			success: false,
			error: 'Account not found or you do not have permission to update it.',
		};
	}

	revalidatePath('/accounts');

	return { success: true };
}

type RemoveAccountInput = {
	id: string;
};

export async function removeAccount(
	input: RemoveAccountInput,
): Promise<AccountActionResult> {
	if (!input || typeof input !== 'object') {
		return {
			success: false,
			error: 'Invalid account information.',
		};
	}

	const { id } = input;

	if (typeof id !== 'string' || !id.trim()) {
		return {
			success: false,
			error: 'Invalid account.',
		};
	}

	const { supabase, user } = await getAuthenticatedUser();

	const { data, error } = await supabase
		.from('accounts')
		.delete()
		.eq('id', id.trim())
		.eq('user_id', user.id)
		.eq('is_main', false)
		.select('id')
		.maybeSingle();

	if (error) {
		return {
			success: false,
			error: 'Unable to remove your account. Please try again.',
		};
	}

	if (!data) {
		return {
			success: false,
			error: 'Account not found or you do not have permission to remove it.',
		};
	}

	revalidatePath('/accounts');

	return { success: true };
}
