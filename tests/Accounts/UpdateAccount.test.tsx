
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { updateAccount } from '@/app/actions/accounts';

const mocks = vi.hoisted(() => ({
	getAuthenticatedUser: vi.fn(),
	revalidatePath: vi.fn(),
	from: vi.fn(),
	update: vi.fn(),
	eq: vi.fn(),
	select: vi.fn(),
	maybeSingle: vi.fn(),
}));

vi.mock('@/utils/supabase/getAuthenticatedUser', () => ({
	getAuthenticatedUser: mocks.getAuthenticatedUser,
}));

vi.mock('next/cache', () => ({
	revalidatePath: mocks.revalidatePath,
}));

describe('updateAccount', () => {
	const userId = 'user-123';
	const accountId = 'account-123';

	const validInput = {
		id: accountId,
		name: 'Updated Checking',
		accountType: 'checking' as const,
	};

	beforeEach(() => {
		vi.clearAllMocks();

		const queryBuilder = {
			update: mocks.update,
			eq: mocks.eq,
			select: mocks.select,
			maybeSingle: mocks.maybeSingle,
		};

		mocks.from.mockReturnValue(queryBuilder);
		mocks.update.mockReturnValue(queryBuilder);
		mocks.eq.mockReturnValue(queryBuilder);
		mocks.select.mockReturnValue(queryBuilder);

		mocks.maybeSingle.mockResolvedValue({
			data: { id: accountId },
			error: null,
		});

		mocks.getAuthenticatedUser.mockResolvedValue({
			supabase: {
				from: mocks.from,
			},
			user: {
				id: userId,
			},
		});
	});

	describe('Input validation', () => {
		it('rejects null input', async () => {
			const result = await updateAccount(null as never);

			expect(result).toEqual({
				success: false,
				error: 'Invalid account information.',
			});

			expect(mocks.getAuthenticatedUser).not.toHaveBeenCalled();
		});

		it('rejects an invalid account ID', async () => {
			const result = await updateAccount({
				...validInput,
				id: '',
			});

			expect(result).toEqual({
				success: false,
				error: 'Invalid account.',
			});

			expect(mocks.getAuthenticatedUser).not.toHaveBeenCalled();
		});

		it('rejects a non-string account ID', async () => {
			const result = await updateAccount({
				...validInput,
				id: 123 as never,
			});

			expect(result).toEqual({
				success: false,
				error: 'Invalid account.',
			});
		});

		it('rejects a non-string account name', async () => {
			const result = await updateAccount({
				...validInput,
				name: 123 as never,
			});

			expect(result).toEqual({
				success: false,
				error: 'Please enter a valid account name.',
			});
		});

		it('rejects an empty account name', async () => {
			const result = await updateAccount({
				...validInput,
				name: '',
			});

			expect(result).toEqual({
				success: false,
				error: 'Please enter an account name.',
			});
		});

		it('rejects an account name containing only whitespace', async () => {
			const result = await updateAccount({
				...validInput,
				name: '   ',
			});

			expect(result).toEqual({
				success: false,
				error: 'Please enter an account name.',
			});
		});

		it('rejects account names longer than 60 characters', async () => {
			const result = await updateAccount({
				...validInput,
				name: 'A'.repeat(61),
			});

			expect(result).toEqual({
				success: false,
				error: 'Account names must be 60 characters or fewer.',
			});
		});

		it('accepts an account name containing exactly 60 characters', async () => {
			const result = await updateAccount({
				...validInput,
				name: 'A'.repeat(60),
			});

			expect(result).toEqual({
				success: true,
			});
		});

		it('rejects an invalid account type', async () => {
			const result = await updateAccount({
				...validInput,
				accountType: 'investment' as never,
			});

			expect(result).toEqual({
				success: false,
				error: 'Please select a valid account type.',
			});

			expect(mocks.getAuthenticatedUser).not.toHaveBeenCalled();
		});
	});

	describe('Database updates', () => {
		it('successfully updates an account', async () => {
			const result = await updateAccount(validInput);

			expect(result).toEqual({
				success: true,
			});
		});

		it('authenticates the user before updating', async () => {
			await updateAccount(validInput);

			expect(mocks.getAuthenticatedUser).toHaveBeenCalledTimes(1);
		});

		it('updates the accounts table', async () => {
			await updateAccount(validInput);

			expect(mocks.from).toHaveBeenCalledWith('accounts');
		});

		it('updates the account name and type', async () => {
			await updateAccount(validInput);

			expect(mocks.update).toHaveBeenCalledWith({
				name: 'Updated Checking',
				account_type: 'checking',
			});
		});

		it('trims whitespace from the account name', async () => {
			await updateAccount({
				...validInput,
				name: '  Updated Checking  ',
			});

			expect(mocks.update).toHaveBeenCalledWith({
				name: 'Updated Checking',
				account_type: 'checking',
			});
		});

		it('filters the update by account ID', async () => {
			await updateAccount(validInput);

			expect(mocks.eq).toHaveBeenCalledWith('id', accountId);
		});

		it('filters the update by authenticated user ID', async () => {
			await updateAccount(validInput);

			expect(mocks.eq).toHaveBeenCalledWith('user_id', userId);
		});

		it('requests the updated account ID', async () => {
			await updateAccount(validInput);

			expect(mocks.select).toHaveBeenCalledWith('id');
			expect(mocks.maybeSingle).toHaveBeenCalledTimes(1);
		});

		it('does not update account balances', async () => {
			await updateAccount(validInput);

			const updateValues = mocks.update.mock.calls[0][0];

			expect(updateValues).not.toHaveProperty('initial_balance');
			expect(updateValues).not.toHaveProperty('actual_balance');
		});

		it('revalidates the accounts page after a successful update', async () => {
			await updateAccount(validInput);

			expect(mocks.revalidatePath).toHaveBeenCalledWith('/accounts');
		});

		it('does not revalidate when validation fails', async () => {
			await updateAccount({
				...validInput,
				name: '',
			});

			expect(mocks.revalidatePath).not.toHaveBeenCalled();
		});
	});

	describe('Database errors', () => {
		it('returns an error when the database update fails', async () => {
			mocks.maybeSingle.mockResolvedValue({
				data: null,
				error: { message: 'Database error' },
			});

			const result = await updateAccount(validInput);

			expect(result).toEqual({
				success: false,
				error: 'Unable to update your account. Please try again.',
			});
		});

		it('returns an error when the account does not exist', async () => {
			mocks.maybeSingle.mockResolvedValue({
				data: null,
				error: null,
			});

			const result = await updateAccount(validInput);

			expect(result).toEqual({
				success: false,
				error: 'Account not found or you do not have permission to update it.',
			});
		});

		it('does not revalidate when the database update fails', async () => {
			mocks.maybeSingle.mockResolvedValue({
				data: null,
				error: { message: 'Database error' },
			});

			await updateAccount(validInput);

			expect(mocks.revalidatePath).not.toHaveBeenCalled();
		});

		it('does not revalidate when the account is not found', async () => {
			mocks.maybeSingle.mockResolvedValue({
				data: null,
				error: null,
			});

			await updateAccount(validInput);

			expect(mocks.revalidatePath).not.toHaveBeenCalled();
		});
	});
});

