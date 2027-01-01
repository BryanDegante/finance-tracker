import { beforeEach, describe, expect, it, vi } from 'vitest';
import { removeAccount } from '@/app/actions/accounts';
import { getAuthenticatedUser } from '@/utils/supabase/getAuthenticatedUser';
import { revalidatePath } from 'next/cache';

const { mocks } = vi.hoisted(() => {
	const query = {
		delete: vi.fn(),
		eq: vi.fn(),
		select: vi.fn(),
		maybeSingle: vi.fn(),
	};

	return {
		mocks: {
			query,
			from: vi.fn(),
			getAuthenticatedUser: vi.fn(),
			revalidatePath: vi.fn(),
		},
	};
});

vi.mock('next/cache', () => ({
	revalidatePath: mocks.revalidatePath,
}));

vi.mock('@/utils/supabase/getAuthenticatedUser', () => ({
	getAuthenticatedUser: mocks.getAuthenticatedUser,
}));

describe('removeAccount', () => {
	const user = {
		id: 'user-123',
	};

	const accountId = 'account-456';

	const account = {
		id: accountId,
	};

	const supabase = {
		from: mocks.from,
	};

	beforeEach(() => {
		vi.resetAllMocks();

		mocks.getAuthenticatedUser.mockResolvedValue({
			supabase,
			user,
		});

		mocks.from.mockReturnValue(mocks.query);

		mocks.query.delete.mockReturnValue(mocks.query);
		mocks.query.eq.mockReturnValue(mocks.query);
		mocks.query.select.mockReturnValue(mocks.query);

		mocks.query.maybeSingle.mockResolvedValue({
			data: account,
			error: null,
		});
	});

	it('removes an account successfully', async () => {
		const result = await removeAccount({ id: accountId });

		expect(result).toEqual({ success: true });

		expect(mocks.from).toHaveBeenCalledWith('accounts');
		expect(mocks.query.delete).toHaveBeenCalled();

		expect(mocks.query.eq).toHaveBeenNthCalledWith(1, 'id', accountId);

		expect(mocks.query.eq).toHaveBeenNthCalledWith(2, 'user_id', user.id);

		expect(mocks.query.eq).toHaveBeenNthCalledWith(3, 'is_main', false);

		expect(mocks.query.select).toHaveBeenCalledWith('id');
		expect(mocks.query.maybeSingle).toHaveBeenCalled();

		expect(mocks.revalidatePath).toHaveBeenCalledWith('/accounts');
	});

	it('rejects a missing input', async () => {
		const result = await removeAccount(
			undefined as unknown as { id: string },
		);

		expect(result).toEqual({
			success: false,
			error: 'Invalid account information.',
		});

		expect(mocks.getAuthenticatedUser).not.toHaveBeenCalled();
		expect(mocks.revalidatePath).not.toHaveBeenCalled();
	});

	it('rejects a null input', async () => {
		const result = await removeAccount(null as unknown as { id: string });

		expect(result).toEqual({
			success: false,
			error: 'Invalid account information.',
		});

		expect(mocks.getAuthenticatedUser).not.toHaveBeenCalled();
	});

	it('rejects an empty account ID', async () => {
		const result = await removeAccount({ id: '' });

		expect(result).toEqual({
			success: false,
			error: 'Invalid account.',
		});

		expect(mocks.getAuthenticatedUser).not.toHaveBeenCalled();
	});

	it('rejects an account ID containing only whitespace', async () => {
		const result = await removeAccount({ id: '   ' });

		expect(result).toEqual({
			success: false,
			error: 'Invalid account.',
		});

		expect(mocks.getAuthenticatedUser).not.toHaveBeenCalled();
	});

	it('trims whitespace from the account ID', async () => {
		const result = await removeAccount({
			id: ` ${accountId} `,
		});

		expect(result).toEqual({ success: true });

		expect(mocks.query.eq).toHaveBeenNthCalledWith(1, 'id', accountId);
	});

	it('does not remove an account when no matching account is found', async () => {
		mocks.query.maybeSingle.mockResolvedValue({
			data: null,
			error: null,
		});

		const result = await removeAccount({ id: accountId });

		expect(result).toEqual({
			success: false,
			error: 'Account not found or you do not have permission to remove it.',
		});

		expect(mocks.revalidatePath).not.toHaveBeenCalled();
	});

	it('does not remove an account when the database returns an error', async () => {
		mocks.query.maybeSingle.mockResolvedValue({
			data: null,
			error: { message: 'Database error' },
		});

		const result = await removeAccount({ id: accountId });

		expect(result).toEqual({
			success: false,
			error: 'Unable to remove your account. Please try again.',
		});

		expect(mocks.revalidatePath).not.toHaveBeenCalled();
	});

	it('does not revalidate the accounts page when removal fails', async () => {
		mocks.query.maybeSingle.mockResolvedValue({
			data: null,
			error: { message: 'Deletion failed' },
		});

		await removeAccount({ id: accountId });

		expect(mocks.revalidatePath).not.toHaveBeenCalled();
	});

	it('revalidates the accounts page after successful removal', async () => {
		mocks.query.maybeSingle.mockResolvedValue({
			data: account,
			error: null,
		});

		const result = await removeAccount({ id: accountId });

		expect(result).toEqual({ success: true });
		expect(mocks.revalidatePath).toHaveBeenCalledTimes(1);
		expect(mocks.revalidatePath).toHaveBeenCalledWith('/accounts');
	});
});
