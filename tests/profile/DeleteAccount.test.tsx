import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import DeleteAccount from '@/components/Profile/DeleteAccount';

describe('DeleteAccount', () => {
	const userEmail = 'user@example.com';
	const mockOnDeleteAccount = vi.fn<() => Promise<void>>();

	const renderDeleteAccount = () =>
		render(
			<DeleteAccount
				userEmail={userEmail}
				onDeleteAccount={mockOnDeleteAccount}
			/>,
		);
	beforeEach(() => {
		mockOnDeleteAccount.mockReset();
		mockOnDeleteAccount.mockResolvedValue(undefined);
	});
	it('renders the Delete Account heading', () => {
		renderDeleteAccount();

		expect(
			screen.getByRole('heading', { name: 'Delete Account' }),
		).toBeInTheDocument();
	});

	it('displays the user email', () => {
		renderDeleteAccount();

		expect(screen.getByText(userEmail)).toBeInTheDocument();
	});

	it('displays the account deletion warning', () => {
		renderDeleteAccount();

		expect(
			screen.getByText(/this action cannot be undone/i),
		).toBeInTheDocument();
	});

	it('starts with the confirmation section hidden', () => {
		renderDeleteAccount();

		expect(screen.queryByLabelText(/type DELETE/i)).not.toBeInTheDocument();
	});

	it('opens the confirmation section when Delete Account is clicked', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		expect(screen.getByLabelText(/type DELETE/i)).toBeInTheDocument();
	});

	it('disables the permanent delete button until DELETE is entered', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		expect(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		).toBeDisabled();
	});

	it('enables the permanent delete button when DELETE is entered', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		await user.type(screen.getByLabelText(/type DELETE/i), 'DELETE');

		expect(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		).toBeEnabled();
	});

	it('does not enable deletion for an incorrect confirmation phrase', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		await user.type(screen.getByLabelText(/type DELETE/i), 'delete');

		expect(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		).toBeDisabled();
	});

	it('allows the user to cancel confirmation', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		await user.type(screen.getByLabelText(/type DELETE/i), 'DELETE');

		await user.click(screen.getByRole('button', { name: 'Cancel' }));

		expect(screen.queryByLabelText(/type DELETE/i)).not.toBeInTheDocument();

		expect(
			screen.getByRole('button', { name: 'Delete Account' }),
		).toBeInTheDocument();
	});

	it('clears the confirmation input when cancelled and reopened', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		const input = screen.getByLabelText(/type DELETE/i);
		await user.type(input, 'DELETE');

		await user.click(screen.getByRole('button', { name: 'Cancel' }));

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		expect(screen.getByLabelText(/type DELETE/i)).toHaveValue('');
	});

	it('calls onDeleteAccount when confirmation is valid', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		await user.type(screen.getByLabelText(/type DELETE/i), 'DELETE');

		await user.click(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		);

		await waitFor(() => {
			expect(mockOnDeleteAccount).toHaveBeenCalledTimes(1);
		});
	});

	it('shows a loading state while deletion is pending', async () => {
		const user = userEvent.setup();

		let resolveDeletion!: () => void;

		mockOnDeleteAccount.mockReturnValue(
			new Promise<void>((resolve) => {
				resolveDeletion = resolve;
			}),
		);

		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		await user.type(screen.getByLabelText(/type DELETE/i), 'DELETE');

		await user.click(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		);

		expect(
			screen.getByRole('button', { name: 'Deleting...' }),
		).toBeDisabled();

		expect(screen.getByLabelText(/type DELETE/i)).toBeDisabled();

		resolveDeletion();
	});

	it('displays an error when account deletion fails', async () => {
		const user = userEvent.setup();

		mockOnDeleteAccount.mockRejectedValueOnce(new Error('Deletion failed'));

		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		await user.type(screen.getByLabelText(/type DELETE/i), 'DELETE');

		await user.click(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		);

		expect(await screen.findByRole('alert')).toHaveTextContent(
			'Something went wrong while deleting your account. Please try again.',
		);
	});

	it('allows the user to retry after a failed deletion', async () => {
		const user = userEvent.setup();

		mockOnDeleteAccount
			.mockRejectedValueOnce(new Error('Deletion failed'))
			.mockResolvedValueOnce(undefined);

		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		await user.type(screen.getByLabelText(/type DELETE/i), 'DELETE');

		await user.click(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		);

		expect(await screen.findByRole('alert')).toBeInTheDocument();

		await user.click(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		);

		await waitFor(() => {
			expect(mockOnDeleteAccount).toHaveBeenCalledTimes(2);
		});
	});

	it('does not call onDeleteAccount when confirmation is invalid', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		await user.type(screen.getByLabelText(/type DELETE/i), 'WRONG');

		expect(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		).toBeDisabled();

		expect(mockOnDeleteAccount).not.toHaveBeenCalled();
	});

	it('does not allow more than the required confirmation length', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		const input = screen.getByLabelText(/type DELETE/i);

		expect(input).toHaveAttribute('maxLength', '6');
	});

	it('does not show an error when the deletion callback is successful', async () => {
		const user = userEvent.setup();
		renderDeleteAccount();

		await user.click(
			screen.getByRole('button', { name: 'Delete Account' }),
		);

		await user.type(screen.getByLabelText(/type DELETE/i), 'DELETE');

		await user.click(
			screen.getByRole('button', { name: 'Permanently Delete' }),
		);

		await waitFor(() => {
			expect(mockOnDeleteAccount).toHaveBeenCalled();
		});

		expect(screen.queryByRole('alert')).not.toBeInTheDocument();
	});
});
